import { useState } from 'react';
import Landing from './components/Landing';
import JoinScreen from './components/JoinScreen';
import BoardView from './components/BoardView';
import A11yWidget from './components/A11yWidget';
import Toaster from './components/Toaster';
import { getMyBoards, getName } from './utils';

export default function App() {
  const params = new URLSearchParams(location.search);
  const boardId = params.get('b');
  const token = params.get('t');

  const known = !!boardId && getMyBoards().some((b) => b.id === boardId && b.token === token);
  const [name, setName] = useState<string | null>(known && getName() ? getName() : null);

  let page;
  if (!boardId || !token) page = <Landing />;
  else if (!name) page = <JoinScreen boardId={boardId} token={token} onJoin={setName} />;
  else page = <BoardView boardId={boardId} token={token} name={name} onRename={() => setName(null)} />;

  return (
    <>
      <div className="blobs" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      {page}
      <A11yWidget />
      <Toaster />
    </>
  );
}
