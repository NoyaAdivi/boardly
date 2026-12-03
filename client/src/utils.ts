import type { Board, Role } from './types';

export const SERVER_URL = import.meta.env.VITE_SERVER_URL ?? '';

export interface SavedBoard {
  id: string;
  title: string;
  token: string;
  role: Role;
}

const read = <T,>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, v: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage unavailable */
  }
};

export const getName = () => read<string>('boardly:name', '');
export const setName = (n: string) => write('boardly:name', n);

export const getMyBoards = () => read<SavedBoard[]>('boardly:boards', []);
export function rememberBoard(b: SavedBoard) {
  const list = getMyBoards().filter((x) => x.id !== b.id);
  write('boardly:boards', [b, ...list].slice(0, 30));
}
export function forgetBoard(id: string) {
  write('boardly:boards', getMyBoards().filter((x) => x.id !== id));
}

export const boardUrl = (id: string, token: string) =>
  `${location.origin}/?b=${encodeURIComponent(id)}&t=${encodeURIComponent(token)}`;

export function timeAgo(at: number) {
  const s = Math.round((Date.now() - at) / 1000);
  if (s < 45) return 'עכשיו';
  const m = Math.round(s / 60);
  if (m < 60) return m === 1 ? 'לפני דקה' : `לפני ${m} דקות`;
  const h = Math.round(m / 60);
  if (h < 24) return h === 1 ? 'לפני שעה' : `לפני ${h} שעות`;
  const d = Math.round(h / 24);
  return d === 1 ? 'אתמול' : `לפני ${d} ימים`;
}

/** Same logic as the server, used for optimistic updates. */
export function moveCard(b: Board, cardId: string, toColumnId: string, toIndex: number): Board {
  const columns = b.columns.map((c) => ({ ...c, cardIds: c.cardIds.filter((id) => id !== cardId) }));
  const to = columns.find((c) => c.id === toColumnId);
  if (!to) return b;
  const i = Math.max(0, Math.min(toIndex, to.cardIds.length));
  to.cardIds.splice(i, 0, cardId);
  return { ...b, columns };
}

export function toast(message: string) {
  window.dispatchEvent(new CustomEvent('boardly:toast', { detail: message }));
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('');
