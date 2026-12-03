import { useMemo, useState } from 'react';
import type { Activity } from '../types';
import { initials, timeAgo } from '../utils';

interface Props {
  open: boolean;
  activity: Activity[];
  onClose: () => void;
}

export default function ActivityPanel({ open, activity, onClose }: Props) {
  const [user, setUser] = useState('');
  const users = useMemo(() => [...new Set(activity.map((a) => a.user))], [activity]);
  const list = user ? activity.filter((a) => a.user === user) : activity;

  return (
    <aside className={`activity ${open ? 'open' : ''}`} aria-hidden={!open} aria-label="היסטוריית פעילות">
      <header>
        <h2>🕓 היסטוריה</h2>
        <button className="icon-btn small" onClick={onClose} aria-label="סגירת ההיסטוריה" tabIndex={open ? 0 : -1}>
          ✕
        </button>
      </header>
      <select value={user} onChange={(e) => setUser(e.target.value)} aria-label="סינון לפי משתמש" tabIndex={open ? 0 : -1}>
        <option value="">כל המשתתפים</option>
        {users.map((u) => (
          <option key={u} value={u}>
            {u}
          </option>
        ))}
      </select>
      <ol>
        {list.map((a) => (
          <li key={a.id}>
            <span className="avatar tiny" style={{ background: a.color }}>
              {initials(a.user)}
            </span>
            <div>
              <p>
                <strong>{a.user}</strong> {a.text}
              </p>
              <time dateTime={new Date(a.at).toISOString()} title={new Date(a.at).toLocaleString('he-IL')}>
                {timeAgo(a.at)}
              </time>
            </div>
          </li>
        ))}
        {list.length === 0 && <p className="empty">אין עדיין פעילות</p>}
      </ol>
    </aside>
  );
}
