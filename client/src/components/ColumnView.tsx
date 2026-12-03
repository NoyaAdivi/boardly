import { useState, type FormEvent } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import CardItem from './CardItem';
import type { Action, Card, Column, DragInfo } from '../types';

const ACCENTS = ['#C9B6F2', '#F7B8C8', '#9FD8C0', '#A9C1F5', '#F6D58B', '#F5B48F'];

interface Props {
  column: Column;
  index: number;
  cards: Card[];
  canEdit: boolean;
  canDelete: boolean;
  remoteDrags: Record<string, DragInfo>;
  onOpenCard: (id: string) => void;
  send: (a: Action) => void;
}

export default function ColumnView({ column, index, cards, canEdit, canDelete, remoteDrags, onOpenCard, send }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id, disabled: !canEdit });
  const [adding, setAdding] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  function addCard(e: FormEvent) {
    e.preventDefault();
    if (!adding.trim()) return;
    send({ type: 'card:create', columnId: column.id, title: adding });
    setAdding('');
  }

  function rename(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const t = new FormData(e.currentTarget).get('title')?.toString().trim();
    if (t && t !== column.title) send({ type: 'column:rename', columnId: column.id, title: t });
    setRenaming(false);
  }

  return (
    <section className={`column ${isOver ? 'over' : ''}`} style={{ ['--accent' as string]: ACCENTS[index % ACCENTS.length], animationDelay: `${index * 70}ms` }} aria-label={`עמודה ${column.title}`}>
      <header className="column-header">
        {renaming ? (
          <form onSubmit={rename} className="title-form">
            <input name="title" defaultValue={column.title} maxLength={40} autoFocus onBlur={(e) => e.currentTarget.form?.requestSubmit()} aria-label="שם העמודה" />
          </form>
        ) : (
          <h2 onDoubleClick={() => canEdit && setRenaming(true)}>
            {column.title} <span className="count">{cards.length}</span>
          </h2>
        )}
        <div className="column-actions">
          {canEdit && !renaming && (
            <button className="icon-btn small" onClick={() => setRenaming(true)} aria-label={`שינוי שם העמודה ${column.title}`} title="שינוי שם">
              ✏️
            </button>
          )}
          {canDelete &&
            (confirmDelete ? (
              <span className="confirm">
                <button className="btn danger small" onClick={() => send({ type: 'column:delete', columnId: column.id })}>
                  למחוק?
                </button>
                <button className="btn ghost small" onClick={() => setConfirmDelete(false)}>
                  ביטול
                </button>
              </span>
            ) : (
              <button className="icon-btn small" onClick={() => setConfirmDelete(true)} aria-label={`מחיקת העמודה ${column.title}`} title="מחיקת עמודה">
                🗑️
              </button>
            ))}
        </div>
      </header>

      <SortableContext items={column.cardIds} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="card-list">
          {cards.map((c) => (
            <CardItem key={c.id} card={c} disabled={!canEdit} remoteDrag={remoteDrags[c.id]} onOpen={() => onOpenCard(c.id)} />
          ))}
          {cards.length === 0 && <p className="empty">{canEdit ? 'גררו לכאן כרטיס' : 'אין כרטיסים'}</p>}
        </div>
      </SortableContext>

      {canEdit && (
        <form className="add-card" onSubmit={addCard}>
          <input value={adding} onChange={(e) => setAdding(e.target.value)} placeholder="+ כרטיס חדש" maxLength={120} aria-label={`כרטיס חדש בעמודה ${column.title}`} />
          {adding.trim() && <button className="btn primary small">הוספה</button>}
        </form>
      )}
    </section>
  );
}
