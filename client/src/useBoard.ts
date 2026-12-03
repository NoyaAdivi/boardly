import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { Action, Board, DragInfo, PresenceUser, Role } from './types';
import { SERVER_URL, toast } from './utils';

type Status = 'connecting' | 'online' | 'offline';

const ERRORS: Record<string, string> = {
  BOARD_NOT_FOUND: 'הלוח לא נמצא. ייתכן שהוא נמחק.',
  BAD_TOKEN: 'קישור ההזמנה לא תקין.',
  NO_NAME: 'צריך שם כדי להצטרף.',
};

export function useBoard(boardId: string, token: string, name: string) {
  const [board, setBoard] = useState<Board | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [me, setMe] = useState<PresenceUser | null>(null);
  const [tokens, setTokens] = useState<Partial<Record<Role, string>>>({});
  const [presence, setPresence] = useState<PresenceUser[]>([]);
  const [drags, setDrags] = useState<Record<string, DragInfo>>({});
  const [status, setStatus] = useState<Status>('connecting');
  const [fatal, setFatal] = useState<string | null>(null);

  const socketRef = useRef<Socket | null>(null);
  const serverBoard = useRef<Board | null>(null);
  const dragging = useRef(false);

  useEffect(() => {
    const opts = { auth: { boardId, token, name } };
    const s = SERVER_URL ? io(SERVER_URL, opts) : io(opts);
    socketRef.current = s;

    s.on('connect', () => setStatus('online'));
    s.on('disconnect', () => setStatus('offline'));
    s.on('connect_error', (err: Error) => {
      setStatus('offline');
      if (ERRORS[err.message]) {
        setFatal(ERRORS[err.message]);
        s.disconnect();
      }
    });
    s.on('hello', (data: { role: Role; me: PresenceUser; board: Board; tokens: Partial<Record<Role, string>> }) => {
      setRole(data.role);
      setMe(data.me);
      setTokens(data.tokens);
      serverBoard.current = data.board;
      setBoard(data.board);
    });
    s.on('board', (b: Board) => {
      serverBoard.current = b;
      if (!dragging.current) setBoard(b);
    });
    s.on('presence', (list: PresenceUser[]) => setPresence(list));
    s.on('drag', (d: DragInfo) =>
      setDrags((prev) => {
        const next = { ...prev };
        if (d.cardId) next[d.socketId] = d;
        else delete next[d.socketId];
        return next;
      }),
    );

    return () => {
      s.disconnect();
    };
  }, [boardId, token, name]);

  const send = useCallback((action: Action) => {
    const s = socketRef.current;
    if (!s?.connected) {
      toast('אין חיבור לשרת כרגע');
      if (serverBoard.current) setBoard(serverBoard.current);
      return;
    }
    s.emit('action', action, (res: { ok: boolean; error?: string }) => {
      if (!res.ok) {
        toast(res.error ?? 'הפעולה נכשלה');
        if (serverBoard.current) setBoard(serverBoard.current);
      }
    });
  }, []);

  const setDragging = useCallback((cardId: string | null) => {
    dragging.current = cardId !== null;
    socketRef.current?.emit('drag', cardId);
  }, []);

  const resync = useCallback(() => {
    if (serverBoard.current) setBoard(serverBoard.current);
  }, []);

  return { board, setBoard, resync, role, me, tokens, presence, drags, status, fatal, send, setDragging };
}
