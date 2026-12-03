import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { CARD_COLORS, type Action, type Board, type Role, type StoredBoard } from './types';

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
const FILE = path.join(DATA_DIR, 'boards.json');
const boards = new Map<string, StoredBoard>();

const MAX_COLUMNS = 12;
const MAX_CARDS = 500;
const MAX_ACTIVITY = 200;

export const uid = (n = 10) => crypto.randomBytes(n).toString('base64url').slice(0, n);
const clean = (s: unknown, max: number) => String(s ?? '').trim().slice(0, max);

export class ActionError extends Error {}

export function load() {
  try {
    const list = JSON.parse(fs.readFileSync(FILE, 'utf8')) as StoredBoard[];
    list.forEach((b) => boards.set(b.id, b));
    console.log(`Loaded ${list.length} boards`);
  } catch {
    console.log('Starting with an empty store');
  }
}

let timer: NodeJS.Timeout | null = null;
export function save() {
  if (timer) return;
  timer = setTimeout(() => {
    timer = null;
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify([...boards.values()]));
  }, 500);
}

export function getBoard(id: string) {
  return boards.get(id);
}

export function publicBoard(b: StoredBoard): Board {
  const { tokens: _tokens, ...rest } = b;
  return rest;
}

export function roleFor(b: StoredBoard, token: string): Role | null {
  return (Object.keys(b.tokens) as Role[]).find((r) => b.tokens[r] === token) ?? null;
}

export function createBoard(title: string, ownerName: string): StoredBoard {
  const col = (t: string) => ({ id: uid(), title: t, cardIds: [] as string[] });
  const board: StoredBoard = {
    id: uid(8),
    title: clean(title, 60) || 'לוח חדש',
    createdAt: Date.now(),
    columns: [col('לעשות'), col('בתהליך'), col('בוצע')],
    cards: {},
    activity: [],
    version: 1,
    tokens: { owner: uid(16), editor: uid(16), viewer: uid(16) },
  };
  log(board, clean(ownerName, 30) || 'מישהו', '#B79CE8', 'יצר/ה את הלוח');
  boards.set(board.id, board);
  save();
  return board;
}

function log(b: Board, user: string, color: string, text: string) {
  b.activity.unshift({ id: uid(), at: Date.now(), user, color, text });
  if (b.activity.length > MAX_ACTIVITY) b.activity.length = MAX_ACTIVITY;
}

const EDIT: Role[] = ['owner', 'editor'];
const NEED: Record<Action['type'], Role[]> = {
  'card:create': EDIT,
  'card:update': EDIT,
  'card:move': EDIT,
  'card:delete': EDIT,
  'column:create': EDIT,
  'column:rename': EDIT,
  'column:delete': ['owner'],
  'board:rename': ['owner'],
};

export function moveCard(b: Board, cardId: string, toColumnId: string, toIndex: number) {
  const from = b.columns.find((c) => c.cardIds.includes(cardId));
  const to = b.columns.find((c) => c.id === toColumnId);
  if (!from || !to) throw new ActionError('הכרטיס או העמודה לא נמצאו');
  from.cardIds = from.cardIds.filter((id) => id !== cardId);
  const i = Math.max(0, Math.min(Math.floor(Number(toIndex) || 0), to.cardIds.length));
  to.cardIds.splice(i, 0, cardId);
  return { from, to };
}

export function applyAction(b: StoredBoard, role: Role, user: string, color: string, a: Action) {
  if (!a || !NEED[a.type]) throw new ActionError('פעולה לא מוכרת');
  if (!NEED[a.type].includes(role)) throw new ActionError('אין לך הרשאה לפעולה הזו');
  const card = (id: string) => {
    const c = b.cards[id];
    if (!c) throw new ActionError('הכרטיס לא נמצא');
    return c;
  };
  const column = (id: string) => {
    const c = b.columns.find((x) => x.id === id);
    if (!c) throw new ActionError('העמודה לא נמצאה');
    return c;
  };

  switch (a.type) {
    case 'card:create': {
      const col = column(a.columnId);
      const title = clean(a.title, 120);
      if (!title) throw new ActionError('צריך כותרת לכרטיס');
      if (Object.keys(b.cards).length >= MAX_CARDS) throw new ActionError('הגעת למספר הכרטיסים המקסימלי');
      const id = uid();
      b.cards[id] = { id, title, description: '', color: CARD_COLORS[0], createdBy: user, updatedAt: Date.now() };
      col.cardIds.push(id);
      log(b, user, color, `הוסיף/ה את "${title}" ל"${col.title}"`);
      break;
    }
    case 'card:update': {
      const c = card(a.cardId);
      if (a.title !== undefined) {
        const t = clean(a.title, 120);
        if (!t) throw new ActionError('צריך כותרת לכרטיס');
        c.title = t;
      }
      if (a.description !== undefined) c.description = clean(a.description, 2000);
      if (a.color !== undefined) {
        if (!CARD_COLORS.includes(a.color)) throw new ActionError('צבע לא חוקי');
        c.color = a.color;
      }
      c.updatedAt = Date.now();
      log(b, user, color, `עדכן/ה את "${c.title}"`);
      break;
    }
    case 'card:move': {
      const c = card(a.cardId);
      const { from, to } = moveCard(b, a.cardId, a.toColumnId, a.toIndex);
      log(b, user, color, from.id === to.id ? `סידר/ה מחדש את "${c.title}"` : `העביר/ה את "${c.title}" מ"${from.title}" ל"${to.title}"`);
      break;
    }
    case 'card:delete': {
      const c = card(a.cardId);
      b.columns.forEach((col) => (col.cardIds = col.cardIds.filter((id) => id !== a.cardId)));
      delete b.cards[a.cardId];
      log(b, user, color, `מחק/ה את "${c.title}"`);
      break;
    }
    case 'column:create': {
      const title = clean(a.title, 40);
      if (!title) throw new ActionError('צריך שם לעמודה');
      if (b.columns.length >= MAX_COLUMNS) throw new ActionError('הגעת למספר העמודות המקסימלי');
      b.columns.push({ id: uid(), title, cardIds: [] });
      log(b, user, color, `הוסיף/ה עמודה "${title}"`);
      break;
    }
    case 'column:rename': {
      const col = column(a.columnId);
      const title = clean(a.title, 40);
      if (!title) throw new ActionError('צריך שם לעמודה');
      log(b, user, color, `שינה/תה את שם העמודה "${col.title}" ל"${title}"`);
      col.title = title;
      break;
    }
    case 'column:delete': {
      const col = column(a.columnId);
      col.cardIds.forEach((id) => delete b.cards[id]);
      b.columns = b.columns.filter((x) => x.id !== col.id);
      log(b, user, color, `מחק/ה את העמודה "${col.title}"`);
      break;
    }
    case 'board:rename': {
      const title = clean(a.title, 60);
      if (!title) throw new ActionError('צריך שם ללוח');
      b.title = title;
      log(b, user, color, `שינה/תה את שם הלוח ל"${title}"`);
      break;
    }
  }
  b.version++;
  save();
}
