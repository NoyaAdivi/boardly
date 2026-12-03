import { useEffect } from 'react';
import type { Role } from '../types';
import { boardUrl, toast } from '../utils';

const INFO: Record<Role, { label: string; text: string }> = {
  editor: { label: 'עורכים', text: 'יכולים להוסיף, לערוך ולגרור כרטיסים ועמודות' },
  viewer: { label: 'צופים', text: 'רואים הכול בזמן אמת, בלי אפשרות לשנות' },
  owner: { label: 'בעלים', text: 'שליטה מלאה. לשמור לעצמך ולא לשתף' },
};

interface Props {
  boardId: string;
  tokens: Partial<Record<Role, string>>;
  onClose: () => void;
}

export default function ShareDialog({ boardId, tokens, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast('הקישור הועתק 📋');
    } catch {
      toast('לא הצלחתי להעתיק, אפשר לסמן ולהעתיק ידנית');
    }
  }

  const roles = (['editor', 'viewer', 'owner'] as Role[]).filter((r) => tokens[r]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="שיתוף הלוח" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn close" onClick={onClose} aria-label="סגירה">
          ✕
        </button>
        <h2>שיתוף הלוח</h2>
        <p className="muted">כל קישור נותן הרשאה אחרת. מי שנכנס דרכו מצטרף מיד.</p>
        {roles.map((r) => {
          const url = boardUrl(boardId, tokens[r]!);
          return (
            <div key={r} className={`share-row ${r}`}>
              <div>
                <strong>{INFO[r].label}</strong>
                <p className="muted small">{INFO[r].text}</p>
                <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label={`קישור ${INFO[r].label}`} />
              </div>
              <button className="btn primary small" onClick={() => copy(url)}>
                העתקה
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
