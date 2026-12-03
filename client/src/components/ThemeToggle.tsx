import { useState } from 'react';

const KEY = 'boardly:theme';

export function initTheme() {
  let t: string | null = null;
  try {
    t = localStorage.getItem(KEY);
  } catch {
    /* ignore */
  }
  if (!t) t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme ?? 'light');
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* ignore */
    }
    setTheme(next);
  };
  return (
    <button className="icon-btn" onClick={toggle} aria-label={theme === 'dark' ? 'מעבר למצב בהיר' : 'מעבר למצב כהה'} title="מצב כהה / בהיר">
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  );
}
