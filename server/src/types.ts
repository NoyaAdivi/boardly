export type Role = 'owner' | 'editor' | 'viewer';

export interface Card {
  id: string;
  title: string;
  description: string;
  color: string;
  createdBy: string;
  updatedAt: number;
}

export interface Column {
  id: string;
  title: string;
  cardIds: string[];
}

export interface Activity {
  id: string;
  at: number;
  user: string;
  color: string;
  text: string;
}

export interface Board {
  id: string;
  title: string;
  createdAt: number;
  columns: Column[];
  cards: Record<string, Card>;
  activity: Activity[];
  version: number;
}

export interface StoredBoard extends Board {
  tokens: Record<Role, string>;
}

export interface PresenceUser {
  socketId: string;
  name: string;
  role: Role;
  color: string;
}

export type Action =
  | { type: 'card:create'; columnId: string; title: string }
  | { type: 'card:update'; cardId: string; title?: string; description?: string; color?: string }
  | { type: 'card:move'; cardId: string; toColumnId: string; toIndex: number }
  | { type: 'card:delete'; cardId: string }
  | { type: 'column:create'; title: string }
  | { type: 'column:rename'; columnId: string; title: string }
  | { type: 'column:delete'; columnId: string }
  | { type: 'board:rename'; title: string };

export const CARD_COLORS = ['#FDE2E4', '#DFF3EA', '#DFE7FD', '#FFF1C1', '#EADFF7', '#FFE5D0'];
export const USER_COLORS = ['#F4A6B7', '#8FD3B6', '#9BB7F0', '#F6C96B', '#B79CE8', '#F5A97F', '#7FC8D9'];
