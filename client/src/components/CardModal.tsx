import { useEffect, useState } from 'react';
import { CARD_COLORS, type Action, type Card } from '../types';
import { timeAgo } from '../utils';

interface Props {
  card: Card;
  canEdit: boolean;
  onClose: () => void;
  send: (a: Action) => void;
}

export default function CardModal({ card, canEdit, onClose, send }: Props) {
  const [title, setTitle] = useState(card.title);
  const [desc, setDesc] = useState(card.description);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const dirty = title.trim() !== card.title || desc !== card.description;

  function save() {
    if (!title.trim()) return;
    send({ type: 'card:update', cardId: card.id, title, description: desc });
    onClose();
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={`כרטיס ${card.title}`} onClick={(e) => e.stopPropagation()} style={{ ['--card' as string]: card.color }}>
        <button className="icon-btn close" onClick={onClose} aria-label="סגירה">
          ✕
        </button>
        {canEdit ? (
          <>
            <input className="modal-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} aria-label="כותרת" />
            <label>
              תיאור
              <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={5} maxLength={2000} placeholder="פרטים, קישורים, הערות..." />
            </label>
            <div className="colors" role="radiogroup" aria-label="צבע הכרטיס">
              {CARD_COLORS.map((c) => (
                <button
                  key={c}
                  role="radio"
                  aria-checked={card.color === c}
                  aria-label={`צבע ${c}`}
                  className={`swatch ${card.color === c ? 'on' : ''}`}
                  style={{ background: c }}
                  onClick={() => send({ type: 'card:update', cardId: card.id, color: c })}
                />
              ))}
            </div>
          </>
        ) : (
          <>
            <h2 className="modal-title">{card.title}</h2>
            <p className="modal-desc">{card.description || 'אין תיאור'}</p>
          </>
        )}
        <p className="muted small">
          נוצר ע״י {card.createdBy} · עודכן {timeAgo(card.updatedAt)}
        </p>
        {canEdit && (
          <div className="modal-actions">
            <button className="btn primary" onClick={save} disabled={!dirty || !title.trim()}>
              שמירה
            </button>
            {confirm ? (
              <>
                <button className="btn danger" onClick={() => (send({ type: 'card:delete', cardId: card.id }), onClose())}>
                  כן, למחוק
                </button>
                <button className="btn ghost" onClick={() => setConfirm(false)}>
                  ביטול
                </button>
              </>
            ) : (
              <button className="btn ghost danger-text" onClick={() => setConfirm(true)}>
                מחיקת כרטיס
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
