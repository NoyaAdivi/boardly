import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import ColumnView from './ColumnView';
import { CardFace } from './CardItem';
import CardModal from './CardModal';
import ShareDialog from './ShareDialog';
import ActivityPanel from './ActivityPanel';
import { useBoard } from '../useBoard';
import { ROLE_LABEL, type DragInfo } from '../types';
import { initials, moveCard, rememberBoard } from '../utils';

interface Props {
  boardId: string;
  token: string;
  name: string;
  onRename: () => void;
}

export default function BoardView({ boardId, token, name, onRename }: Props) {
  const { board, setBoard, resync, role, me, tokens, presence, drags, status, fatal, send, setDragging } = useBoard(boardId, token, name);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [openCard, setOpenCard] = useState<string | null>(null);
  const [showShare, setShowShare] = useState(false);
  const [showActivity, setShowActivity] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [newColumn, setNewColumn] = useState('');
  const dragStart = useRef<{ columnId: string; index: number } | null>(null);

  const canEdit = role === 'owner' || role === 'editor';
  const isOwner = role === 'owner';

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] },
    }),
  );

  useEffect(() => {
    if (board && role) rememberBoard({ id: board.id, title: board.title, token, role });
    if (board) document.title = `${board.title} | Boardly`;
  }, [board?.title, role]); // eslint-disable-line react-hooks/exhaustive-deps

  // who is dragging which card (other users)
  const remoteDrags = useMemo(() => {
    const map: Record<string, DragInfo> = {};
    Object.values(drags).forEach((d) => d.cardId && (map[d.cardId] = d));
    return map;
  }, [drags]);

  if (fatal) {
    return (
      <main className="center-page">
        <div className="card-panel join">
          <h2>אופס 😕</h2>
          <p>{fatal}</p>
          <a className="btn primary" href="/">
            לדף הבית
          </a>
        </div>
      </main>
    );
  }

  if (!board || !role) {
    return (
      <main className="center-page">
        <div className="loader" aria-label="מתחבר ללוח" />
      </main>
    );
  }

  const findColumn = (id: string) => board.columns.find((c) => c.id === id) ?? board.columns.find((c) => c.cardIds.includes(id));

  function onDragStart(e: DragStartEvent) {
    const id = String(e.active.id);
    const col = findColumn(id);
    dragStart.current = col ? { columnId: col.id, index: col.cardIds.indexOf(id) } : null;
    setActiveId(id);
    setDragging(id);
  }

  function onDragOver(e: DragOverEvent) {
    const { active, over } = e;
    if (!over || !board) return;
    const from = findColumn(String(active.id));
    const to = findColumn(String(over.id));
    if (!from || !to || from.id === to.id) return;
    const overIndex = to.cardIds.indexOf(String(over.id));
    setBoard(moveCard(board, String(active.id), to.id, overIndex >= 0 ? overIndex : to.cardIds.length));
  }

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    setActiveId(null);
    setDragging(null);
    if (!over || !board) return resync();
    const cardId = String(active.id);
    const to = findColumn(String(over.id));
    if (!to) return resync();
    const overIndex = to.cardIds.indexOf(String(over.id));
    const index = overIndex >= 0 ? overIndex : to.cardIds.length - 1;
    const start = dragStart.current;
    if (start && start.columnId === to.id && start.index === index) return resync();
    setBoard(moveCard(board, cardId, to.id, index));
    send({ type: 'card:move', cardId, toColumnId: to.id, toIndex: index });
  }

  function onDragCancel() {
    setActiveId(null);
    setDragging(null);
    resync();
  }

  function renameBoard(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const t = new FormData(e.currentTarget).get('title')?.toString().trim();
    if (t && t !== board!.title) send({ type: 'board:rename', title: t });
    setEditingTitle(false);
  }

  function addColumn(e: FormEvent) {
    e.preventDefault();
    if (!newColumn.trim()) return;
    send({ type: 'column:create', title: newColumn });
    setNewColumn('');
  }

  const activeCard = activeId ? board.cards[activeId] : null;
  const cardCount = Object.keys(board.cards).length;

  return (
    <div className="board-page">
      <header className="board-header">
        <div className="board-header-start">
          <Logo size={34} />
          <span className="divider" />
          {editingTitle ? (
            <form onSubmit={renameBoard} className="title-form">
              <input name="title" defaultValue={board.title} maxLength={60} autoFocus onBlur={(e) => e.currentTarget.form?.requestSubmit()} aria-label="שם הלוח" />
            </form>
          ) : (
            <h1 className="board-title">
              {board.title}
              {isOwner && (
                <button className="icon-btn small" onClick={() => setEditingTitle(true)} aria-label="שינוי שם הלוח" title="שינוי שם">
                  ✏️
                </button>
              )}
            </h1>
          )}
          <span className={`role-tag ${role}`}>{ROLE_LABEL[role]}</span>
        </div>

        <div className="board-header-end">
          <span className={`status-dot ${status}`} title={status === 'online' ? 'מחובר' : status === 'connecting' ? 'מתחבר...' : 'מנותק, מנסה שוב'} />
          <div className="avatars" aria-label={`${presence.length} מחוברים`}>
            {presence.slice(0, 6).map((p) => (
              <span key={p.socketId} className={`avatar ${p.socketId === me?.socketId ? 'me' : ''}`} style={{ background: p.color }} title={`${p.name} (${ROLE_LABEL[p.role]})`}>
                {initials(p.name)}
              </span>
            ))}
            {presence.length > 6 && <span className="avatar more">+{presence.length - 6}</span>}
          </div>
          <button className="btn ghost" onClick={() => setShowActivity((v) => !v)} aria-pressed={showActivity}>
            🕓 היסטוריה
          </button>
          <button className="btn primary" onClick={() => setShowShare(true)}>
            🔗 שיתוף
          </button>
          <button className="icon-btn" onClick={onRename} title="שינוי השם שלי" aria-label="שינוי השם שלי">
            👤
          </button>
          <ThemeToggle />
        </div>
      </header>

      <div className="board-meta">
        {board.columns.length} עמודות · {cardCount} כרטיסים
        {!canEdit && <span className="readonly">מצב צפייה בלבד</span>}
      </div>

      <main className="board-scroll">
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd} onDragCancel={onDragCancel}>
          <div className="columns">
            {board.columns.map((col, i) => (
              <ColumnView
                key={col.id}
                column={col}
                index={i}
                cards={col.cardIds.map((id) => board.cards[id]).filter(Boolean)}
                canEdit={canEdit}
                canDelete={isOwner}
                remoteDrags={remoteDrags}
                onOpenCard={setOpenCard}
                send={send}
              />
            ))}
            {canEdit && (
              <form className="add-column" onSubmit={addColumn}>
                <input value={newColumn} onChange={(e) => setNewColumn(e.target.value)} placeholder="+ עמודה חדשה" maxLength={40} aria-label="שם עמודה חדשה" />
                {newColumn.trim() && <button className="btn primary small">הוספה</button>}
              </form>
            )}
          </div>
          <DragOverlay dropAnimation={{ duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' }}>{activeCard ? <CardFace card={activeCard} overlay /> : null}</DragOverlay>
        </DndContext>
      </main>

      {openCard && board.cards[openCard] && <CardModal card={board.cards[openCard]} canEdit={canEdit} onClose={() => setOpenCard(null)} send={send} />}
      {showShare && <ShareDialog boardId={board.id} tokens={tokens} onClose={() => setShowShare(false)} />}
      <ActivityPanel open={showActivity} activity={board.activity} onClose={() => setShowActivity(false)} />
    </div>
  );
}
