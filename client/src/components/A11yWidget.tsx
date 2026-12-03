import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';

interface Settings {
  font: number;
  contrast: boolean;
  motion: boolean;
  links: boolean;
  readable: boolean;
}
const DEFAULTS: Settings = { font: 100, contrast: false, motion: false, links: false, readable: false };
const KEY = 'boardly:a11y';
const POS_KEY = 'boardly:a11y-pos';

function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? { ...fallback, ...JSON.parse(v) } : fallback;
  } catch {
    return fallback;
  }
}

export default function A11yWidget() {
  const [open, setOpen] = useState(false);
  const [s, setS] = useState<Settings>(() => load(KEY, DEFAULTS));
  const [pos, setPos] = useState(() => load(POS_KEY, { x: 20, y: window.innerHeight - 84 }));
  const drag = useRef<{ dx: number; dy: number; moved: boolean } | null>(null);

  useEffect(() => {
    const el = document.documentElement;
    el.style.fontSize = `${s.font}%`;
    el.classList.toggle('a11y-contrast', s.contrast);
    el.classList.toggle('a11y-motion', s.motion);
    el.classList.toggle('a11y-links', s.links);
    el.classList.toggle('a11y-readable', s.readable);
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* ignore */
    }
  }, [s]);

  const clamp = (x: number, y: number) => ({
    x: Math.max(8, Math.min(window.innerWidth - 64, x)),
    y: Math.max(8, Math.min(window.innerHeight - 64, y)),
  });

  useEffect(() => {
    const onResize = () => setPos((p: { x: number; y: number }) => clamp(p.x, p.y));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  function onPointerDown(e: RPointerEvent<HTMLButtonElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y, moved: false };
  }
  function onPointerMove(e: RPointerEvent) {
    const d = drag.current;
    if (!d) return;
    const next = clamp(e.clientX - d.dx, e.clientY - d.dy);
    if (Math.abs(next.x - pos.x) + Math.abs(next.y - pos.y) > 3) d.moved = true;
    if (d.moved) setPos(next);
  }
  function onPointerUp() {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.moved) {
      try {
        localStorage.setItem(POS_KEY, JSON.stringify(pos));
      } catch {
        /* ignore */
      }
    } else setOpen((o) => !o);
  }

  const toggle = (k: keyof Omit<Settings, 'font'>) => setS((v) => ({ ...v, [k]: !v[k] }));
  const panelLeft = pos.x > window.innerWidth / 2;

  return (
    <div className="a11y" style={{ left: pos.x, top: pos.y }}>
      <button
        className="a11y-btn"
        aria-label="תפריט נגישות (אפשר לגרור)"
        aria-expanded={open}
        title="נגישות (אפשר לגרור)"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen((o) => !o))}
      >
        ♿
      </button>
      {open && (
        <div className={`a11y-panel ${panelLeft ? 'to-left' : 'to-right'} ${pos.y < 360 ? 'below' : 'above'}`} role="dialog" aria-label="הגדרות נגישות">
          <h3>נגישות</h3>
          <div className="a11y-font">
            <button className="btn ghost small" onClick={() => setS((v) => ({ ...v, font: Math.max(80, v.font - 10) }))} aria-label="הקטנת טקסט">
              א-
            </button>
            <span>{s.font}%</span>
            <button className="btn ghost small" onClick={() => setS((v) => ({ ...v, font: Math.min(150, v.font + 10) }))} aria-label="הגדלת טקסט">
              א+
            </button>
          </div>
          {(
            [
              ['contrast', 'ניגודיות גבוהה'],
              ['motion', 'עצירת אנימציות'],
              ['links', 'הדגשת קישורים וכפתורים'],
              ['readable', 'גופן קריא'],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="switch">
              <input type="checkbox" checked={s[k]} onChange={() => toggle(k)} />
              <span>{label}</span>
            </label>
          ))}
          <button className="btn ghost small full" onClick={() => setS(DEFAULTS)}>
            איפוס הגדרות
          </button>
        </div>
      )}
    </div>
  );
}
