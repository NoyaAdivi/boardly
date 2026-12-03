import { useEffect, useState } from 'react';

interface Item {
  id: number;
  text: string;
}

export default function Toaster() {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => {
    const onToast = (e: Event) => {
      const id = Date.now() + Math.random();
      setItems((l) => [...l, { id, text: (e as CustomEvent<string>).detail }]);
      setTimeout(() => setItems((l) => l.filter((i) => i.id !== id)), 3200);
    };
    window.addEventListener('boardly:toast', onToast);
    return () => window.removeEventListener('boardly:toast', onToast);
  }, []);
  return (
    <div className="toaster" role="status" aria-live="polite">
      {items.map((i) => (
        <div key={i.id} className="toast">
          {i.text}
        </div>
      ))}
    </div>
  );
}
