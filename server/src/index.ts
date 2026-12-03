import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { ActionError, applyAction, createBoard, getBoard, load, publicBoard, roleFor } from './store';
import { USER_COLORS, type Action, type PresenceUser, type Role } from './types';

const PORT = Number(process.env.PORT) || 3001;
const ORIGIN = process.env.CLIENT_ORIGIN?.split(',') ?? '*';

load();
const app = express();
app.use(cors({ origin: ORIGIN }));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.post('/api/boards', (req, res) => {
  const b = createBoard(req.body?.title, req.body?.name);
  res.json({ boardId: b.id, token: b.tokens.owner, title: b.title });
});

app.get('/api/boards/:id', (req, res) => {
  const b = getBoard(req.params.id);
  const role = b && roleFor(b, String(req.query.t ?? ''));
  if (!b || !role) return res.status(404).json({ error: 'הקישור לא תקין או שהלוח נמחק' });
  res.json({ title: b.title, role });
});

const http = createServer(app);
const io = new Server(http, { cors: { origin: ORIGIN } });

interface SocketData {
  boardId: string;
  role: Role;
  name: string;
  color: string;
}

io.use((socket, next) => {
  const { boardId, token, name } = (socket.handshake.auth ?? {}) as Record<string, string>;
  const b = getBoard(String(boardId));
  if (!b) return next(new Error('BOARD_NOT_FOUND'));
  const role = roleFor(b, String(token));
  if (!role) return next(new Error('BAD_TOKEN'));
  const cleanName = String(name ?? '').trim().slice(0, 30);
  if (!cleanName) return next(new Error('NO_NAME'));
  const data: SocketData = {
    boardId: b.id,
    role,
    name: cleanName,
    color: USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)],
  };
  socket.data = data;
  next();
});

async function broadcastPresence(boardId: string) {
  const sockets = await io.in(boardId).fetchSockets();
  const list: PresenceUser[] = sockets.map((s) => {
    const d = s.data as SocketData;
    return { socketId: s.id, name: d.name, role: d.role, color: d.color };
  });
  io.to(boardId).emit('presence', list);
}

io.on('connection', (socket) => {
  const me = socket.data as SocketData;
  const board = getBoard(me.boardId)!;
  socket.join(me.boardId);

  const shareable: Partial<Record<Role, string>> =
    me.role === 'owner' ? board.tokens : me.role === 'editor' ? { editor: board.tokens.editor, viewer: board.tokens.viewer } : { viewer: board.tokens.viewer };

  socket.emit('hello', {
    role: me.role,
    me: { socketId: socket.id, name: me.name, role: me.role, color: me.color },
    board: publicBoard(board),
    tokens: shareable,
  });
  broadcastPresence(me.boardId);

  socket.on('action', (action: Action, ack?: (r: { ok: boolean; error?: string }) => void) => {
    const b = getBoard(me.boardId);
    if (!b) return ack?.({ ok: false, error: 'הלוח לא נמצא' });
    try {
      applyAction(b, me.role, me.name, me.color, action);
      io.to(me.boardId).emit('board', publicBoard(b));
      ack?.({ ok: true });
    } catch (e) {
      ack?.({ ok: false, error: e instanceof ActionError ? e.message : 'משהו השתבש' });
    }
  });

  socket.on('drag', (cardId: string | null) => {
    socket.to(me.boardId).emit('drag', { socketId: socket.id, name: me.name, color: me.color, cardId: cardId ?? null });
  });

  socket.on('disconnect', () => {
    socket.to(me.boardId).emit('drag', { socketId: socket.id, name: me.name, color: me.color, cardId: null });
    broadcastPresence(me.boardId);
  });
});

http.listen(PORT, () => console.log(`Boardly server on http://localhost:${PORT}`));
