import { useEffect, useState, type FormEvent } from 'react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { ROLE_LABEL, type Role } from '../types';
import { SERVER_URL, getName, rememberBoard, setName, toast } from '../utils';

interface Props {
  boardId: string;
  token: string;
  onJoin: (name: string) => void;
}

export default function JoinScreen({ boardId, token, onJoin }: Props) {
  const [info, setInfo] = useState<{ title: string; role: Role } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setNameState] = useState(getName());

  useEffect(() => {
    fetch(`${SERVER_URL}/api/boards/${encodeURIComponent(boardId)}?t=${encodeURIComponent(token)}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        setInfo(data);
      })
      .catch((e: Error) => setError(e.message || 'לא הצלחתי להתחבר לשרת'));
  }, [boardId, token]);

  function join(e: FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return toast('נא להזין שם');
    setName(n);
    if (info) rememberBoard({ id: boardId, title: info.title, token, role: info.role });
    onJoin(n);
  }

  return (
    <main className="center-page">
      <header className="topbar">
        <Logo />
        <ThemeToggle />
      </header>
      <div className="card-panel join">
        {error ? (
          <>
            <h2>אופס 😕</h2>
            <p>{error}</p>
            <a className="btn primary" href="/">
              לדף הבית
            </a>
          </>
        ) : !info ? (
          <div className="loader" aria-label="טוען" />
        ) : (
          <form onSubmit={join}>
            <p className="muted">הוזמנת ללוח</p>
            <h2>{info.title}</h2>
            <span className={`role-tag ${info.role}`}>{ROLE_LABEL[info.role]}</span>
            <label>
              השם שלך
              <input value={name} onChange={(e) => setNameState(e.target.value)} maxLength={30} autoFocus required />
            </label>
            <button className="btn primary">הצטרפות ללוח</button>
          </form>
        )}
      </div>
    </main>
  );
}
