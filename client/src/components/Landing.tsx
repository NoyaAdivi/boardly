import { useState, type FormEvent } from 'react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { ROLE_LABEL } from '../types';
import { SERVER_URL, forgetBoard, getMyBoards, getName, rememberBoard, setName, toast } from '../utils';

const FEATURES = [
  { icon: '⚡', title: 'זמן אמת', text: 'כל גרירה, עריכה ומחיקה מופיעה אצל כולם תוך רגע, דרך WebSockets.' },
  { icon: '🔐', title: 'הרשאות', text: 'שלושה קישורים: בעלים, עורכים וצופים. השרת אוכף כל פעולה.' },
  { icon: '🕓', title: 'היסטוריה', text: 'יומן פעילות מלא: מי הזיז, מי ערך ומתי.' },
  { icon: '👀', title: 'נוכחות', text: 'רואים מי מחובר ואיזה כרטיס כל אחד גורר עכשיו.' },
];

export default function Landing() {
  const [title, setTitle] = useState('');
  const [name, setNameState] = useState(getName());
  const [busy, setBusy] = useState(false);
  const [boards, setBoards] = useState(getMyBoards());

  async function create(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return toast('נא להזין שם');
    setBusy(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/boards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, name }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { boardId: string; token: string; title: string };
      setName(name.trim());
      rememberBoard({ id: data.boardId, title: data.title, token: data.token, role: 'owner' });
      location.assign(`/?b=${data.boardId}&t=${data.token}`);
    } catch {
      toast('לא הצלחתי להתחבר לשרת. נסי שוב בעוד רגע.');
      setBusy(false);
    }
  }

  function remove(id: string) {
    forgetBoard(id);
    setBoards(getMyBoards());
  }

  return (
    <main className="landing">
      <header className="topbar">
        <Logo />
        <ThemeToggle />
      </header>

      <section className="hero">
        <div className="hero-text">
          <h1>
            עובדים ביחד,
            <br />
            <span className="grad">באותו לוח, באותו רגע.</span>
          </h1>
          <p>Boardly הוא לוח משימות שיתופי בזמן אמת. יוצרים לוח, שולחים קישור, וכולם גוררים כרטיסים ורואים את השינויים מיד.</p>
        </div>

        <form className="card-panel create" onSubmit={create}>
          <h2>לוח חדש</h2>
          <label>
            שם הלוח
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="למשל: פרויקט גמר" maxLength={60} />
          </label>
          <label>
            השם שלך
            <input value={name} onChange={(e) => setNameState(e.target.value)} placeholder="איך יראו אותך בלוח" maxLength={30} required />
          </label>
          <button className="btn primary" disabled={busy}>
            {busy ? 'יוצר...' : 'יצירת לוח ✨'}
          </button>
        </form>
      </section>

      <section className="features">
        {FEATURES.map((f, i) => (
          <div className="feature" key={f.title} style={{ animationDelay: `${i * 90}ms` }}>
            <span className="feature-icon">{f.icon}</span>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </div>
        ))}
      </section>

      {boards.length > 0 && (
        <section className="my-boards">
          <h2>הלוחות שלי</h2>
          <ul>
            {boards.map((b) => (
              <li key={b.id} className="my-board">
                <a href={`/?b=${b.id}&t=${b.token}`}>
                  <strong>{b.title}</strong>
                  <span className={`role-tag ${b.role}`}>{ROLE_LABEL[b.role]}</span>
                </a>
                <button className="icon-btn small" onClick={() => remove(b.id)} aria-label={`הסרת ${b.title} מהרשימה`} title="הסרה מהרשימה">
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="footer">נבנה עם React, TypeScript ו-Socket.IO</footer>
    </main>
  );
}
