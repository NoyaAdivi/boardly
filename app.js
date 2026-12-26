/* Boardly: a shared task board. Drag cards between columns, invite people with a link,
   roles (owner, editor, viewer) and a full activity history.
   Live sync: Supabase Realtime broadcast between everyone who has the board open,
   plus BroadcastChannel between tabs on the same device. Every board is also kept locally. */
(() => {
  'use strict';
  const K = () => window.Core;
  const CFG = window.BOARDLY_CONFIG || {};
  const EMO = ['🦊', '🐼', '🐨', '🦁', '🐸', '🐙', '🦄', '🐝', '🐧', '🦉', '🐢', '🐳'];
  const LABELS = [['sky', '#9fd3f5', 'תכלת', 'Sky'], ['mint', '#9fe0c8', 'מנטה', 'Mint'], ['lilac', '#c3baf6', 'לילך', 'Lilac'], ['blush', '#f7c1ce', 'ורוד', 'Pink'], ['navy', '#8fa8dc', 'כחול', 'Blue']];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => iso(new Date());
  const inDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const ROLE = { owner: ['👑', 'בעלים', 'Owner'], editor: ['✏️', 'עריכה', 'Editor'], viewer: ['👀', 'צפייה', 'Viewer'] };
  let boards = {}, cur = null, me = null, online = {}, ch = null, bc = null, filter = 'all', drag = null, down = false, find = '', mode = 'cols', month = null, focusCard = null;

  /* ---------- state ---------- */
  const B = () => boards[cur];
  const myRole = (b = B()) => b ? (b.members[me.id]?.role || b.myRole || 'viewer') : 'viewer';
  const can = () => myRole() !== 'viewer';
  const saveAll = () => { K().store.set('boards', boards); K().store.set('cur', cur); };
  function newBoard(name, tpl) {
    const { L, uid } = K(), id = uid() + uid().slice(0, 4);
    const cols = tpl === 'study' ? [L('📚 לקרוא', '📚 To read'), L('✍️ לסכם', '✍️ To summarize'), L('🧠 לחזור', '🧠 Review'), L('✅ מוכן למבחן', '✅ Exam ready')]
      : tpl === 'trip' ? [L('💡 רעיונות', '💡 Ideas'), L('📞 להזמין', '📞 To book'), L('✅ סגור', '✅ Booked')]
        : [L('📝 לעשות', '📝 To do'), L('⚡ בתהליך', '⚡ In progress'), L('✅ הושלם', '✅ Done')];
    const b = { id, name, v: Date.now(), owner: me.id, myRole: 'owner', members: { [me.id]: { ...me, role: 'owner' } }, cols: cols.map(n => ({ id: uid(), name: n })), cards: [], log: [] };
    if (tpl === 'demo') {
      const c = b.cols;
      const T = (...x) => x.map(([t, d]) => ({ t, d: !!d }));
      [[0, L('לעצב את מסך הכניסה', 'Design the login screen'), 'lilac', inDays(3), T([L('סקיצה', 'Sketch'), 1], [L('צבעים', 'Colors')], [L('מצב כהה', 'Dark mode')])],
        [0, L('לכתוב בדיקות לשרת', 'Write server tests'), 'mint', inDays(6), []], [0, L('להכין מצגת', 'Prepare the slides'), 'blush', inDays(12), T([L('פתיחה', 'Opening')], [L('הדגמה חיה', 'Live demo')])],
        [1, L('גרירת כרטיסים בטלפון', 'Card dragging on phones'), 'sky', inDays(1), T([L('אצבע', 'Finger'), 1], [L('עכבר', 'Mouse'), 1], [L('מקלדת', 'Keyboard')])], [1, L('הרשאות לפי תפקיד', 'Role based permissions'), 'navy', '', []],
        [2, L('הקמת הריפו', 'Set up the repo'), 'blush', '', T([L('README', 'README'), 1], [L('בדיקות אוטומטיות', 'Automatic tests'), 1])]]
        .forEach(([ci, t, lab, due, todo], i) => b.cards.push({ id: uid(), col: c[ci].id, title: t, desc: '', label: lab, who: i % 2 ? me.id : '', due, todo, at: Date.now() - i * 36e5 }));
    }
    return b;
  }
  function log(b, text, emoji = '✨') { b.log.unshift({ id: K().uid(), who: me.id, name: me.name, emo: me.emoji, text, emoji, at: Date.now() }); b.log = b.log.slice(0, 150); }
  // every change goes through here: saved, logged, sent to everyone else
  function change(fn, text, emoji, undo = true) {
    const b = B(); if (!b) return;
    if (!can()) { K().toast(K().L('👀 יש לך הרשאת צפייה בלבד', '👀 You can only view this board')); return; }
    const before = JSON.stringify(b);
    fn(b); b.v = Date.now(); if (text) log(b, text, emoji);
    saveAll(); send(b); K().refresh();
    if (text && undo) K().toast(`${emoji} ${K().esc(text)}`, { undo: () => { const old = JSON.parse(before); old.v = Date.now(); boards[cur] = old; saveAll(); send(old); K().refresh(); } });
  }

  /* ---------- live sync ---------- */
  // each open tab gets its own id, so two tabs of the same person also stay in sync
  const TAB = Math.random().toString(36).slice(2) + Date.now().toString(36);
  function send(b) {
    const msg = { type: 'state', board: b, from: me.id, tab: TAB };
    try { bc && bc.postMessage(msg); } catch { }
    try { ch && ch.send({ type: 'broadcast', event: 'state', payload: msg }); } catch { }
  }
  function receive(msg) {
    if (!msg || msg.tab === TAB || (!msg.tab && msg.from === me.id)) return;
    if (msg.type === 'state') {
      const inc = msg.board, have = boards[inc.id];
      if (!have || inc.v > have.v) {
        const myR = have ? have.myRole : undefined;
        boards[inc.id] = { ...inc, myRole: inc.members[me.id]?.role || myR || 'viewer' };
        saveAll(); if (inc.id === cur) K().refresh();
      } else if (have.v > inc.v) send(have);
    }
    if (msg.type === 'hello' && boards[msg.id]) send(boards[msg.id]);
  }
  async function connect() {
    if (ch) { try { ch.unsubscribe(); } catch { } ch = null; }
    online = {}; K().setSync('local');
    if (!cur) return;
    if ('BroadcastChannel' in window) { try { bc && bc.close(); bc = new BroadcastChannel('boardly'); bc.onmessage = e => receive(e.data); bc.postMessage({ type: 'hello', id: cur, from: me.id, tab: TAB }); } catch { } }
    if (!CFG.supabaseUrl || !window.supabase) return;
    try {
      const sb = connect.sb || (connect.sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey));
      const id = cur;
      ch = sb.channel('boardly-' + id, { config: { broadcast: { self: false }, presence: { key: me.id } } });
      ch.on('broadcast', { event: 'state' }, ({ payload }) => receive(payload));
      ch.on('broadcast', { event: 'hello' }, ({ payload }) => receive(payload));
      ch.on('presence', { event: 'sync' }, () => {
        const st = ch.presenceState(); online = {};
        Object.values(st).forEach(arr => arr.forEach(p => { online[p.id] = p; }));
        const b = boards[id];
        if (b) { let add = false; Object.values(online).forEach(p => { if (!b.members[p.id]) { b.members[p.id] = { id: p.id, name: p.name, emoji: p.emoji, role: p.role === 'editor' ? 'editor' : 'viewer' }; add = true; } }); if (add && myRole(b) === 'owner') { b.v = Date.now(); saveAll(); send(b); } }
        K().setSync(Object.keys(online).length > 1 ? 'live' : 'ok'); if (cur === id) K().refresh();
      });
      ch.subscribe(async s => {
        const d = s === 'CHANNEL_ERROR' || s === 'TIMED_OUT'; if ((d || s === 'SUBSCRIBED') && d !== down) { down = d; if (K().tab === 'team') K().refresh(); }
        if (s === 'SUBSCRIBED') { K().setSync('ok'); await ch.track({ id: me.id, name: me.name, emoji: me.emoji, role: myRole(boards[id]) }); ch.send({ type: 'broadcast', event: 'hello', payload: { type: 'hello', id, from: me.id, tab: TAB } }); if (boards[id]) send(boards[id]); }
        if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') K().setSync('local');
      });
    } catch (e) { console.warn(e); K().setSync('local'); }
  }

  /* ---------- invite links ---------- */
  const b64 = { enc: u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), dec: s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)) };
  async function pack(obj) {
    const data = new TextEncoder().encode(JSON.stringify(obj));
    if (!('CompressionStream' in window)) return 'j' + b64.enc(data);
    const out = await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
    return 'z' + b64.enc(new Uint8Array(out));
  }
  async function unpack(s) {
    const raw = b64.dec(s.slice(1));
    const txt = s[0] === 'z' ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : new TextDecoder().decode(raw);
    return JSON.parse(txt);
  }
  async function inviteLink(role) {
    const b = B(), snap = { ...b, log: b.log.slice(0, 20), myRole: undefined };
    return `${location.origin}${location.pathname}#join=${role === 'viewer' ? 'v' : 'e'}.${await pack(snap)}`;
  }
  async function handleJoin() {
    const m = location.hash.match(/^#join=([ve])\.(.+)$/); if (!m) return false;
    history.replaceState(null, '', location.pathname + '#board');
    try {
      const inc = await unpack(m[2]), role = m[1] === 'v' ? 'viewer' : 'editor';
      const have = boards[inc.id];
      if (have && have.members[me.id]) { cur = inc.id; if (inc.v > have.v) boards[inc.id] = { ...inc, myRole: have.myRole }; }
      else { inc.members[me.id] = { ...me, role }; inc.myRole = role; inc.v = Math.max(inc.v, have ? have.v : 0) + 1; boards[inc.id] = inc; cur = inc.id; log(inc, K().L('הצטרף/ה ללוח', 'joined the board'), '👋'); }
      saveAll(); setTimeout(() => K().toast(`👋 ${K().L('ברוכים הבאים ל', 'Welcome to ')}"${K().esc(boards[cur].name)}"`), 400);
      return true;
    } catch (e) { console.warn(e); setTimeout(() => K().toast(K().L('😕 הקישור לא תקין או חלקי', '😕 The link is broken or incomplete')), 400); return false; }
  }

  /* ---------- views ---------- */
  const av = (m, cls = '') => m ? `<span class="av c-${m.color || 'sky'} ${cls}" title="${K().esc(m.name)}">${K().esc(m.emoji)}</span>` : `<span class="av any ${cls}">👐</span>`;
  const home = {
    body() {
      const { L, esc, empty } = K(), list = Object.values(boards).sort((a, b) => b.v - a.v), b = B();
      const all = b ? b.cards.length : 0, done = b ? b.cards.filter(c => c.col === b.cols[b.cols.length - 1]?.id).length : 0, pct = all ? Math.round(done / all * 100) : 0;
      const mine = b ? b.cards.filter(c => c.who === me.id && c.col !== b.cols[b.cols.length - 1]?.id) : [];
      return `<section class="hello"><p class="date">${new Date().toLocaleDateString(K().LOC(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1>${L('היי', 'Hi')} ${esc(me.name)} <span class="wave">${esc(me.emoji)}</span></h1><p class="sub">${L('כל הצוות על אותו לוח, בזמן אמת', 'The whole team on one board, live')}</p><img src="logo.svg" alt="" class="hello-art" width="96" height="96"></section>
      ${b ? `<div class="stats"><button class="stat ring-card" data-go="board" aria-label="${L(`${pct} אחוז מהכרטיסים הושלמו`, `${pct} percent of cards done`)}"><div class="ring" style="--p:${pct}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bgc" cx="50" cy="50" r="42"/><circle class="fg" cx="50" cy="50" r="42"/></svg><b>${pct}%</b></div><span class="l">${L(`${done} מתוך ${all} הושלמו`, `${done} of ${all} done`)}</span></button>
        <button class="stat s-shop" data-go="board"><span class="n">📌 ${mine.length}</span><span class="l">${L('כרטיסים שלי', 'My cards')}</span></button>
        <button class="stat s-pts" data-go="team"><span class="n">🟢 ${Math.max(1, Object.keys(online).length)}</span><span class="l">${L('מחוברים עכשיו', 'Online now')}</span></button></div>` : ''}
      <section class="card"><div class="card-h"><h2>🗂️ ${L('הלוחות שלי', 'My boards')}</h2><button class="link-btn" data-act="new-board">➕ ${L('לוח חדש', 'New board')}</button></div>
        ${list.length ? `<ul class="list">${list.map((x, i) => `<li class="item ${x.id === cur ? 'on-b' : ''}" style="--i:${i}"><button class="i-main" data-act="open" data-id="${x.id}"><span class="t-emoji" aria-hidden="true">${x.id === cur ? '📌' : '🗂️'}</span><span class="t-txt"><b>${esc(x.name)}</b><span class="meta"><span>${ROLE[x.myRole || 'viewer'][0]} ${L(ROLE[x.myRole || 'viewer'][1], ROLE[x.myRole || 'viewer'][2])}</span><span>🃏 ${x.cards.length}</span><span>👥 ${Object.keys(x.members).length}</span><span>${K().ago(x.v)}</span></span></span></button></li>`).join('')}</ul>`
        : `<div class="empty"><span class="big">🧩</span>${L('עוד אין לוחות. פותחים אחד, או מקבלים קישור מחבר.', 'No boards yet. Open one, or get a link from a friend.')}<div class="actions" style="justify-content:center;margin-top:14px"><button class="btn primary" data-act="new-board">➕ ${L('לוח חדש', 'New board')}</button><button class="btn soft" data-act="demo">🧪 ${L('לוח לדוגמה', 'Demo board')}</button></div></div>`}</section>
      ${b ? `<section class="card"><div class="card-h"><h2>📌 ${L('מחכה לי', 'Waiting for me')}</h2><button class="link-btn" data-go="board">${L('ללוח', 'To the board')} ←</button></div>
        ${mine.length ? `<ul class="list">${mine.slice(0, 5).map(c => cardRow(c)).join('')}</ul>` : `<div class="empty"><span class="big">🌈</span>${L('אין כרטיסים שמחכים לך. אפשר לשייך כרטיס בלחיצה עליו.', 'Nothing waiting for you. Tap a card to assign it.')}</div>`}</section>` : ''}
      <section class="card"><div class="card-h"><h2>🙋 ${L('הפרופיל שלי', 'My profile')}</h2></div><div class="settings"><button class="set-row" data-act="me"><span class="e">${esc(me.emoji)}</span><span><b>${esc(me.name)}</b><small>${L('השם והדמות שהצוות רואה', 'The name and avatar the team sees')}</small></span><span>←</span></button></div></section>`;
    }
  };
  const cardRow = c => { const { esc, L } = K(), col = B().cols.find(x => x.id === c.col); return `<li class="item"><button class="i-main" data-act="card" data-id="${c.id}"><span class="lab-dot" style="background:${(LABELS.find(l => l[0] === c.label) || LABELS[0])[1]}" aria-hidden="true"></span><span class="t-txt"><b>${esc(c.title)}</b><span class="meta"><span>${esc(col ? col.name : '')}</span>${c.due ? `<span>📅 ${K().fmtDate(c.due, { day: 'numeric', month: 'short' })}</span>` : ''}</span></span></button></li>`; };

  const board = {
    shell() {
      const { L, esc } = K(), b = B();
      if (!b) return `<div class="page-h"><h1>📋 ${L('לוח', 'Board')}</h1></div><div id="dyn"></div>`;
      return `<div class="page-h"><h1>📋 ${esc(b.name)}</h1><div class="page-btns">
        <button class="btn soft" data-act="share" style="min-height:42px;padding:0 14px">🔗<span class="bt"> ${L('הזמנה', 'Invite')}</span></button>
        <button class="btn soft" data-act="mode" aria-pressed="${mode === 'cal'}" style="min-height:42px;padding:0 14px">${mode === 'cal' ? '📋' : '📅'}<span class="bt"> ${mode === 'cal' ? L('עמודות', 'Columns') : L('לוח שנה', 'Calendar')}</span></button>
        ${myRole() === 'owner' ? `<button class="btn soft" data-act="board-set" style="min-height:42px;padding:0 14px">⚙️<span class="bt"> ${L('הגדרות', 'Settings')}</span></button>` : ''}</div></div>
        <label class="b-find"><span aria-hidden="true">🔎</span><input id="b-q" type="search" autocomplete="off" value="${esc(find)}" placeholder="${L('חיפוש כרטיס...', 'Find a card...')}" aria-label="${L('חיפוש כרטיס בלוח', 'Find a card on the board')}"></label>
        <div id="dyn"></div>`;
    },
    body() {
      const { L, esc, chips, empty } = K(), b = B();
      if (!b) return empty('📋', L('עוד לא נבחר לוח.', 'No board selected yet.'), `<button class="btn primary" data-act="new-board">➕ ${L('לוח חדש', 'New board')}</button> <button class="btn soft" data-act="demo">🧪 ${L('לוח לדוגמה', 'Demo board')}</button>`);
      const last = b.cols[b.cols.length - 1]?.id, hit = c => !find || (c.title + ' ' + (c.desc || '') + ' ' + (c.todo || []).map(x => x.t).join(' ')).toLowerCase().includes(find.toLowerCase());
      const ok = c => hit(c) && (filter === 'all' || (filter === 'mine' && c.who === me.id) || (filter === 'late' && c.due && c.due < today() && c.col !== last) || filter === c.label);
      const ro = !can(), found = find ? b.cards.filter(ok).length : 0;
      return `${chips('flt', [['all', `🃏 ${L('הכל', 'All')}`], ['mine', `🙋 ${L('שלי', 'Mine')}`], ['late', `⏰ ${L('באיחור', 'Late')}`], ...LABELS.map(([k, c, he, en]) => [k, `<span class="lab-dot" style="background:${c}"></span><span class="sr">${L('רק', 'Only')} ${L(he, en)}</span>`])], filter, 'scroll')}
        ${find ? `<p class="tag-tip" role="status">${found ? `🔎 ${L(found === 1 ? 'נמצא כרטיס אחד' : `נמצאו ${found} כרטיסים`, found === 1 ? '1 card found' : `${found} cards found`)}` : `🤷 ${L('אין כרטיס כזה בלוח', 'No such card on this board')}`}</p>` : ''}
        ${mode === 'cal' ? calendar(b, ok, last) : ''}${mode === 'cal' ? '' : ro ? `<p class="note">👀 ${L('יש לך הרשאת צפייה. בעלי הלוח יכולים לשנות אותה בלשונית הצוות.', 'You can view only. The board owner can change it in the Team tab.')}</p>` : `<p class="tag-tip">✋ ${L('גוררים כרטיס לעמודה אחרת, או לוחצים עליו לעריכה. במקלדת: Alt עם החצים.', 'Drag a card to another column, or tap it to edit. On a keyboard: Alt and the arrows.')}</p>`}
        <div class="kan" ${mode === 'cal' ? 'hidden' : ''}>${b.cols.map((col, ci) => { const cs = b.cards.filter(c => c.col === col.id); return `<section class="kcol" data-col="${col.id}" aria-label="${esc(col.name)}">
          <header><h2>${esc(col.name)}</h2><span class="pill">${cs.length}</span>${ro ? '' : `<button class="i-btn sm" data-act="col-edit" data-id="${col.id}" aria-label="${L('עריכת העמודה', 'Edit column')} ${esc(col.name)}">⋯</button>`}</header>
          <ul class="kcards" data-col="${col.id}">${cs.map(c => `<li class="kcard ${ok(c) ? '' : 'dim'} ${ci === b.cols.length - 1 ? 'is-done' : ''}" data-id="${c.id}" ${ro ? '' : 'data-drag'}><button class="kbody" data-act="card" data-id="${c.id}" aria-label="${esc(c.title)}. ${L('פתיחה', 'Open')}">
            <span class="lab" style="background:${(LABELS.find(l => l[0] === c.label) || LABELS[0])[1]}" aria-hidden="true"></span><b>${esc(c.title)}</b>
            <span class="meta">${c.due ? `<span class="${c.due < today() && ci < b.cols.length - 1 ? 'due-late' : ''}">📅 ${K().fmtDate(c.due, { day: 'numeric', month: 'short' })}</span>` : ''}${c.desc ? '<span>📝</span>' : ''}${c.todo && c.todo.length ? `<span>☑️ ${c.todo.filter(x => x.d).length}/${c.todo.length}</span>` : ''}</span>
            ${c.todo && c.todo.length ? `<span class="kbar" aria-hidden="true"><i style="width:${Math.round(c.todo.filter(x => x.d).length / c.todo.length * 100)}%"></i></span>` : ''}
            ${c.who && b.members[c.who] ? av(b.members[c.who], 'sm kwho') : ''}</button></li>`).join('')}
            ${cs.length ? '' : `<li class="kempty">${L('אפשר לגרור לכאן', 'Drop cards here')}</li>`}</ul>
          ${ro ? '' : `<button class="kadd" data-act="new-card" data-id="${col.id}">➕ ${L('כרטיס', 'Card')}</button>`}</section>`; }).join('')}
          ${ro ? '' : `<button class="kcol kcol-add" data-act="col-add">➕ ${L('עמודה חדשה', 'New column')}</button>`}</div>`;
    },
    after(root) {
      root.querySelectorAll('[data-drag]').forEach(el => { el.addEventListener('pointerdown', startDrag); el.addEventListener('keydown', keyMove); });
      const q = root.querySelector('#b-q'); if (q && !q.dataset.on) { q.dataset.on = 1; q.oninput = () => { find = q.value.trim(); K().refresh(); }; }
      if (focusCard) { const k = root.querySelector(`.kcard[data-id="${focusCard}"] .kbody`); focusCard = null; k && k.focus(); }
    }
  };
  /* the same cards on a month page, by due date */
  function calendar(b, ok, last) {
    const { L, esc } = K(), base = month || new Date(), y = base.getFullYear(), m = base.getMonth(), first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), t = today();
    const cells = [...Array(first.getDay()).fill(null), ...Array.from({ length: days }, (_, i) => iso(new Date(y, m, i + 1)))];
    while (cells.length % 7) cells.push(null);
    const names = Array.from({ length: 7 }, (_, i) => new Date(2026, 1, 1 + i).toLocaleDateString(K().LOC(), { weekday: 'short' }).replace('יום ', ''));
    const none = b.cards.filter(c => !c.due && ok(c));
    return `<section class="cal"><div class="cal-h"><button class="i-btn" data-act="cal-nav" data-d="-1" aria-label="${L('החודש הקודם', 'Previous month')}">${L('→', '←')}</button><h2 aria-live="polite">${first.toLocaleDateString(K().LOC(), { month: 'long', year: 'numeric' })}</h2><button class="i-btn" data-act="cal-nav" data-d="1" aria-label="${L('החודש הבא', 'Next month')}">${L('←', '→')}</button></div>
      <div class="cal-g">${names.map(n => `<span class="cal-n" aria-hidden="true">${n}</span>`).join('')}${cells.map(d => { if (!d) return '<span class="cal-d off" aria-hidden="true"></span>'; const cs = b.cards.filter(c => c.due === d && ok(c));
        return `<div class="cal-d ${d === t ? 'now' : ''} ${cs.length ? 'has' : ''}"><time datetime="${d}">${+d.slice(8)}</time>${cs.map(c => `<button data-act="card" data-id="${c.id}" class="cal-c ${c.col === last ? 'ok' : d < t ? 'late' : ''}" style="--c:${(LABELS.find(l => l[0] === c.label) || LABELS[0])[1]}">${esc(c.title)}</button>`).join('')}</div>`; }).join('')}</div>
      ${none.length ? `<p class="muted cal-none">${L('בלי תאריך:', 'No date:')} ${none.map(c => `<button class="link-btn" data-act="card" data-id="${c.id}">${esc(c.title)}</button>`).join(' · ')}</p>` : ''}</section>`;
  }
  /* Alt + arrows move the focused card, so the board works without a mouse */
  function keyMove(e) {
    if (!e.altKey || !/^Arrow/.test(e.key)) return;
    const b = B(), id = e.currentTarget.dataset.id, c = b.cards.find(x => x.id === id); if (!c) return;
    e.preventDefault();
    const ci = b.cols.findIndex(x => x.id === c.col), same = b.cards.filter(x => x.col === c.col), i = same.indexOf(c);
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { const j = i + (e.key === 'ArrowUp' ? -1 : 1); if (j < 0 || j >= same.length) return; focusCard = id; moveCard(id, c.col, j); return; }
    const to = b.cols[ci + ((e.key === 'ArrowLeft') !== K().EN() ? 1 : -1)]; if (!to) return;
    focusCard = id; moveCard(id, to.id, b.cards.filter(x => x.col === to.id).length);
  }
  const activity = {
    body() {
      const { L, esc, empty } = K(), b = B();
      if (!b) return `<div class="page-h"><h1>⚡ ${L('פעילות', 'Activity')}</h1></div>` + empty('⚡', L('בוחרים לוח כדי לראות את ההיסטוריה שלו.', 'Pick a board to see its history.'));
      const per = {}; b.log.forEach(l => { per[l.who] = (per[l.who] || 0) + 1; });
      const max = Math.max(1, ...Object.values(per));
      return `<div class="page-h"><h1>⚡ ${L('פעילות', 'Activity')}</h1>${b.log.length ? `<div class="page-btns"><button class="btn soft" data-act="export" style="min-height:42px;padding:0 14px">💾<span class="bt"> ${L('ייצוא', 'Export')}</span></button></div>` : ''}</div>
        ${Object.keys(per).length ? `<section class="card"><h2 style="margin-bottom:12px">🏆 ${L('הכי פעילים', 'Most active')}</h2><div class="bar-h">${Object.entries(per).sort((a, c) => c[1] - a[1]).map(([id, n]) => `<div><span>${esc(b.members[id]?.emoji || '🙂')} ${esc(b.members[id]?.name || L('מישהו', 'Someone'))}</span><span class="b"><i style="--w:${Math.round(n / max * 100)}%"></i></span><b>${n}</b></div>`).join('')}</div></section>` : ''}
        <section class="card"><h2 style="margin-bottom:12px">🕓 ${L('היסטוריה', 'History')}</h2>${b.log.length ? `<ul class="feed">${b.log.map(l => `<li>${av(b.members[l.who] || { emoji: l.emo, name: l.name }, 'sm')}<span><b>${esc(l.name)}</b> ${esc(l.emoji)} ${esc(l.text)}</span><time datetime="${new Date(l.at).toISOString()}">${K().ago(l.at)}</time></li>`).join('')}</ul>` : `<div class="empty"><span class="big">🐣</span>${L('עוד לא קרה כלום בלוח הזה.', 'Nothing has happened on this board yet.')}</div>`}</section>`;
    }
  };
  const team = {
    body() {
      const { L, esc, empty } = K(), b = B();
      if (!b) return `<div class="page-h"><h1>👥 ${L('צוות', 'Team')}</h1></div>` + empty('👥', L('בוחרים לוח כדי להזמין אליו אנשים.', 'Pick a board to invite people.'));
      const owner = myRole() === 'owner';
      return `<div class="page-h"><h1>👥 ${L('צוות', 'Team')}</h1></div>
        <section class="card"><div class="card-h"><h2>🔗 ${L('הזמנה ללוח', 'Invite to the board')}</h2></div><p class="muted" style="margin-top:0">${L('שולחים קישור, ומי שפותח אותו מצטרף מיד עם שם ודמות. בלי הרשמה.', 'Send a link, and whoever opens it joins right away with a name and avatar. No sign up.')}</p>
          ${down ? `<p class="note">☁️ ${L('העדכון החי לא זמין כרגע. הקישור עובד ומעביר עותק של הלוח, והשינויים יסתנכרנו כשהחיבור יחזור.', 'Live updates are not available right now. The link still works and shares a copy of the board, and changes will sync when the connection is back.')}</p>` : ''}
          <div class="actions"><button class="btn primary" data-act="share">✏️ ${L('קישור לעריכה', 'Edit link')}</button><button class="btn soft" data-act="share-view">👀 ${L('קישור לצפייה', 'View link')}</button></div></section>
        <section class="card"><div class="card-h"><h2>👥 ${L('חברי הלוח', 'Board members')}</h2><span class="pill mint">🟢 ${Object.keys(online).length || 1} ${L('מחוברים', 'online')}</span></div>
          <ul class="list">${Object.values(b.members).map(m => `<li class="item"><span class="i-main">${av(m)}<span class="t-txt"><b>${esc(m.name)}${m.id === me.id ? ` (${L('אני', 'me')})` : ''}</b><span class="meta"><span>${ROLE[m.role][0]} ${L(ROLE[m.role][1], ROLE[m.role][2])}</span>${online[m.id] || m.id === me.id ? `<span>🟢 ${L('מחובר/ת', 'online')}</span>` : ''}</span></span></span>
            ${owner && m.id !== me.id ? `<button class="i-btn" data-act="role" data-id="${m.id}" aria-label="${L('שינוי הרשאה של', 'Change role of')} ${esc(m.name)}" title="${L('שינוי הרשאה', 'Change role')}">🔑</button>` : ''}</li>`).join('')}</ul>
          ${owner ? '' : `<p class="tag-tip" style="margin-top:10px">🔑 ${L('רק בעלי הלוח יכולים לשנות הרשאות.', 'Only the board owner can change roles.')}</p>`}</section>
        <section class="card"><div class="card-h"><h2>🛟 ${L('גיבוי', 'Backup')}</h2></div><div class="settings">
          <button class="set-row" data-act="export-json"><span class="e">💾</span><span><b>${L('הורדת הלוח כקובץ', 'Download the board')}</b><small>JSON</small></span><span>←</span></button>
          <button class="set-row" data-act="import"><span class="e">📂</span><span><b>${L('טעינת לוח מקובץ', 'Load a board from a file')}</b><small>JSON</small></span><span>←</span></button>
          <button class="set-row" data-act="leave"><span class="e">🚪</span><span><b>${L('עזיבת הלוח', 'Leave the board')}</b><small>${L('הלוח יימחק מהמכשיר הזה', 'The board is removed from this device')}</small></span><span>←</span></button></div></section>`;
    }
  };

  /* ---------- drag and drop (mouse, touch, pen) ---------- */
  function startDrag(e) {
    if (e.button > 0) return;
    const el = e.currentTarget, sx = e.clientX, sy = e.clientY, touch = e.pointerType === 'touch'; let started = false, ghost = null, ph = null, held = !touch;
    // on a phone a short hold picks the card up, and a plain swipe still scrolls the page
    const hold = touch ? setTimeout(() => { held = true; el.classList.add('held'); navigator.vibrate?.(12); }, 230) : 0;
    const block = ev => { if (held) ev.preventDefault(); };
    if (touch) el.addEventListener('touchmove', block, { passive: false });
    const move = ev => {
      if (!held) { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) up(); return; }
      if (!started) { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return; started = true; drag = el.dataset.id;
        const r = el.getBoundingClientRect(); ghost = el.cloneNode(true); ghost.className = 'kcard ghost'; ghost.style.width = r.width + 'px'; document.body.append(ghost);
        ghost.dx = sx - r.left; ghost.dy = sy - r.top; ph = document.createElement('li'); ph.className = 'kph'; ph.style.height = r.height + 'px'; el.after(ph); el.classList.add('lifted'); navigator.vibrate?.(10); }
      ev.preventDefault();
      ghost.style.transform = `translate(${ev.clientX - ghost.dx}px, ${ev.clientY - ghost.dy}px) rotate(${K().EN() ? 2 : -2}deg)`;
      ghost.hidden = true; const under = document.elementFromPoint(ev.clientX, ev.clientY); ghost.hidden = false;
      const list = under && under.closest('.kcol')?.querySelector('.kcards');
      if (list) {
        const items = [...list.querySelectorAll('.kcard:not(.lifted)')];
        const after = items.find(it => { const r = it.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; });
        after ? list.insertBefore(ph, after) : list.append(ph);
      }
      const kan = document.querySelector('.kan'); if (kan) { const r = kan.getBoundingClientRect(); if (ev.clientX < r.left + 40) kan.scrollLeft -= 12; if (ev.clientX > r.right - 40) kan.scrollLeft += 12; }
    };
    const up = () => {
      clearTimeout(hold); el.removeEventListener('touchmove', block); el.classList.remove('held');
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      if (!started) return;
      const list = ph.parentElement, col = list?.dataset.col, idx = [...list.children].filter(x => x.classList.contains('kcard') && !x.classList.contains('lifted') || x === ph).indexOf(ph);
      ghost.remove(); ph.remove(); el.classList.remove('lifted');
      setTimeout(() => { drag = null; }, 50);
      if (col) moveCard(el.dataset.id, col, idx);
    };
    addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  function moveCard(id, col, idx) {
    const b = B(), c = b.cards.find(x => x.id === id); if (!c) return;
    const from = c.col, oldIdx = b.cards.filter(x => x.col === from).indexOf(c);
    if (from === col && idx === oldIdx) return;
    const last = b.cols[b.cols.length - 1].id, name = b.cols.find(x => x.id === col)?.name || '';
    change(bb => {
      const cc = bb.cards.find(x => x.id === id); bb.cards = bb.cards.filter(x => x.id !== id); cc.col = col;
      const same = bb.cards.filter(x => x.col === col); const anchor = same[idx];
      anchor ? bb.cards.splice(bb.cards.indexOf(anchor), 0, cc) : bb.cards.push(cc);
    }, from === col ? K().L(`סידר/ה מחדש את "${c.title}"`, `reordered "${c.title}"`) : K().L(`העביר/ה את "${c.title}" אל ${name}`, `moved "${c.title}" to ${name}`), from === col ? '↕️' : '➡️');
    if (col === last && from !== last) { const el = document.querySelector(`.kcard[data-id="${id}"]`), r = el?.getBoundingClientRect(); K().confetti(r ? r.left + r.width / 2 : innerWidth / 2, r ? r.top : 200, 40); }
  }

  /* ---------- sheets ---------- */
  function meSheet(first) {
    const { L, esc, sheet } = K();
    sheet(() => `<h2 id="sheet-title">${first ? `👋 ${L('נעים להכיר!', 'Nice to meet you!')}` : `🙋 ${L('הפרופיל שלי', 'My profile')}`}</h2>
      <form class="form" data-form="me"><label class="field"><span>${L('איך קוראים לך?', 'What is your name?')}</span><input name="name" required maxlength="24" value="${first ? '' : esc(me.name)}" placeholder="${L('למשל: נויה', 'e.g. Noya')}"></label>
      <fieldset class="field" style="border:0;padding:0;margin:0"><legend>${L('בוחרים דמות', 'Pick an avatar')}</legend><div class="emoji-grid" role="group">${EMO.map(e => `<button type="button" data-emo="${e}" aria-pressed="${e === me.emoji}" aria-label="${e}">${e}</button>`).join('')}</div></fieldset>
      <input type="hidden" name="emoji" value="${esc(me.emoji)}"><div class="actions"><button class="btn primary">✅ ${L('שמירה', 'Save')}</button></div></form>`,
      b => b.querySelectorAll('[data-emo]').forEach(x => x.onclick = () => { b.querySelectorAll('[data-emo]').forEach(y => y.setAttribute('aria-pressed', y === x)); b.querySelector('[name=emoji]').value = x.dataset.emo; }));
  }
  function boardSheet() {
    const { L, sheet, chips } = K();
    sheet(() => `<h2 id="sheet-title">➕ ${L('לוח חדש', 'New board')}</h2><form class="form" data-form="board"><label class="field"><span>${L('שם הלוח', 'Board name')}</span><input name="name" required maxlength="40" placeholder="${L('למשל: פרויקט גמר', 'e.g. Final project')}"></label>
      <div class="field"><span>${L('תבנית', 'Template')}</span>${chips('tpl', [['basic', `📝 ${L('בסיסי', 'Basic')}`], ['study', `📚 ${L('לימודים', 'Study')}`], ['trip', `✈️ ${L('טיול', 'Trip')}`]], 'basic')}</div>
      <div class="actions"><button class="btn primary">🚀 ${L('פתיחת הלוח', 'Open the board')}</button></div></form>`);
  }
  let tplPick = 'basic';
  function cardSheet(id, col) {
    const { L, esc, sheet } = K(), b = B(), c = id ? b.cards.find(x => x.id === id) : { title: '', desc: '', label: 'sky', who: '', due: '', todo: [], col };
    if (!c) return; const ro = !can();
    const row = x => `<li><label><input type="checkbox" ${x.d ? 'checked' : ''} aria-label="${L('בוצע', 'Done')}"><input type="text" maxlength="80" value="${esc(x.t)}" aria-label="${L('תת משימה', 'Subtask')}"></label><button type="button" class="i-btn sm" data-todo-del aria-label="${L('מחיקת תת משימה', 'Delete subtask')}">✕</button></li>`;
    sheet(() => `<h2 id="sheet-title">${id ? (ro ? '🃏' : '✏️') + ' ' + esc(c.title) : `➕ ${L('כרטיס חדש', 'New card')}`}</h2>
      <form class="form" data-form="card" data-id="${id || ''}"><fieldset ${ro ? 'disabled' : ''} style="border:0;padding:0;margin:0;display:grid;gap:16px">
      <label class="field"><span>${L('כותרת', 'Title')}</span><input name="title" required maxlength="80" value="${esc(c.title)}"></label>
      <label class="field"><span>${L('פירוט', 'Details')}</span><textarea name="desc" maxlength="800" style="min-height:76px">${esc(c.desc)}</textarea></label>
      <div class="field"><span>☑️ ${L('תת משימות', 'Subtasks')}</span><ul class="todo" id="todo">${(c.todo || []).map(row).join('')}</ul>${ro ? '' : `<div class="todo-add"><input type="text" id="todo-new" maxlength="80" placeholder="${L('למשל: לבדוק בטלפון', 'e.g. Check on a phone')}" aria-label="${L('תת משימה חדשה', 'New subtask')}"><button type="button" class="btn soft" data-todo-add>➕ ${L('הוספה', 'Add')}</button></div>`}</div>
      <div class="grid2"><label class="field"><span>${L('עמודה', 'Column')}</span><select name="col">${b.cols.map(x => `<option value="${x.id}" ${x.id === c.col ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
      <label class="field"><span>${L('תאריך יעד', 'Due date')}</span><input type="date" name="due" value="${esc(c.due)}"></label></div>
      <label class="field"><span>${L('מי אחראי/ת', 'Assigned to')}</span><select name="who"><option value="">👐 ${L('מי שפנוי', 'Anyone')}</option>${Object.values(b.members).map(m => `<option value="${m.id}" ${m.id === c.who ? 'selected' : ''}>${esc(m.emoji)} ${esc(m.name)}</option>`).join('')}</select></label>
      <div class="field"><span>${L('צבע', 'Color')}</span><div class="chips" role="radiogroup">${LABELS.map(([k, col2, he, en]) => `<label class="lab-pick" title="${L(he, en)}"><input type="radio" name="label" value="${k}" aria-label="${L(he, en)}" ${k === c.label ? 'checked' : ''}><span style="background:${col2}" aria-hidden="true"></span></label>`).join('')}</div></div>
      </fieldset>${ro ? `<p class="note">👀 ${L('צפייה בלבד', 'View only')}</p>` : `<div class="actions"><button class="btn primary">💾 ${L('שמירה', 'Save')}</button>${id ? `<button type="button" class="btn danger" data-act="del-card" data-id="${id}">🗑️ ${L('מחיקה', 'Delete')}</button>` : ''}</div>`}</form>`, box => {
      const ul = box.querySelector('#todo'), inp = box.querySelector('#todo-new');
      const put = () => { const v = inp.value.trim(); if (!v) { inp.focus(); return; } ul.insertAdjacentHTML('beforeend', row({ t: v })); inp.value = ''; inp.focus(); };
      box.querySelector('[data-todo-add]')?.addEventListener('click', put);
      inp?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); put(); } });
      ul.addEventListener('click', e => { const x = e.target.closest('[data-todo-del]'); if (x) x.closest('li').remove(); });
    });
  }
  function colSheet(id) {
    const { L, esc, sheet } = K(), col = B().cols.find(x => x.id === id); if (!col) return;
    const i = B().cols.indexOf(col), n = B().cols.length;
    sheet(() => `<h2 id="sheet-title">✏️ ${esc(col.name)}</h2><form class="form" data-form="col" data-id="${id}"><label class="field"><span>${L('שם העמודה', 'Column name')}</span><input name="name" required maxlength="30" value="${esc(col.name)}"></label>
      <div class="actions"><button class="btn primary">💾 ${L('שמירה', 'Save')}</button><button type="button" class="btn soft" data-act="col-move" data-id="${id}" data-d="-1" ${i === 0 ? 'disabled' : ''}>${L('→ ימינה', '← Left')}</button><button type="button" class="btn soft" data-act="col-move" data-id="${id}" data-d="1" ${i === n - 1 ? 'disabled' : ''}>${L('שמאלה ←', 'Right →')}</button>
      ${n > 1 ? `<button type="button" class="btn danger" data-act="col-del" data-id="${id}">🗑️</button>` : ''}</div></form>`);
  }
  async function shareSheet(role) {
    const { L, sheet, esc } = K(); if (!B()) return;
    const link = await inviteLink(role);
    sheet(() => `<h2 id="sheet-title">🔗 ${role === 'viewer' ? L('קישור לצפייה', 'View link') : L('קישור לעריכה', 'Edit link')}</h2>
      <p class="muted" style="margin-top:-6px">${role === 'viewer' ? L('מי שנכנס יראה את הלוח מתעדכן בזמן אמת, בלי אפשרות לשנות.', 'Whoever opens it sees the board update live, without changing it.') : L('מי שנכנס יוכל להוסיף, להזיז ולערוך כרטיסים.', 'Whoever opens it can add, move and edit cards.')}</p>
      <div id="qr" class="qr" aria-label="${L('קוד QR להצטרפות', 'QR code to join')}"></div>
      <div class="actions" style="margin-top:14px"><button class="btn primary" data-act="copy-link" data-l="${esc(link)}">📋 ${L('העתקת הקישור', 'Copy the link')}</button>
      <a class="btn soft" href="https://wa.me/?text=${encodeURIComponent(L('בואו ללוח שלי ב־Boardly: ', 'Join my Boardly board: ') + link)}" target="_blank" rel="noopener">💬 WhatsApp</a></div>
      <p class="tag-tip" style="margin-top:12px">🔒 ${L('הלוח עצמו נמצא בתוך הקישור, אז כדאי לשלוח אותו רק למי שצריך.', 'The board itself is inside the link, so only send it to the right people.')}</p>`,
      b => { const box = b.querySelector('#qr'); try { const q = qrcode(0, 'L'); q.addData(link.length > 2200 ? location.origin + location.pathname : link); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 3, margin: 2, scalable: true }); } catch { box.hidden = true; } });
  }

  window.APP = {
    id: 'boardly', name: 'Boardly', repo: 'boardly',
    sub: ['לוח משימות משותף', 'Shared task board'],
    title: ['Boardly · לוח משימות משותף', 'Boardly · Shared task board'],
    desc: ['Boardly: לוח משימות שיתופי בזמן אמת, גוררים כרטיסים, מזמינים חברים בקישור, עם הרשאות והיסטוריה.', 'Boardly: a live shared task board. Drag cards, invite friends with a link, with roles and history.'],
    tagline: ['לוח משימות משותף לכל הצוות, בזמן אמת', 'A shared task board for the whole team, live'],
    privacy: { he: 'הלוחות נשמרים בדפדפן שלך. כשהלוח פתוח, השינויים נשלחים בזמן אמת דרך ערוץ Supabase Realtime רק למי שפתח את אותו לוח, ולא נשמרים בשרת. קישור הזמנה מכיל עותק של הלוח.', en: 'Boards are kept in your browser. While a board is open, changes are sent live through a Supabase Realtime channel only to people who have the same board open, and are not stored on a server. An invite link holds a copy of the board.' },
    terms: { he: 'ההרשאות נאכפות באפליקציה, לכן כדאי לשתף קישורים רק עם אנשים שסומכים עליהם.', en: 'Roles are enforced by the app, so only share links with people you trust.' },
    a11yLimits: { he: ['גרירה היא בעכבר או במגע. במקלדת מזיזים כרטיס עם Alt והחצים, או פותחים אותו ובוחרים עמודה מהרשימה'], en: ['Dragging is for mouse and touch. On a keyboard, move a card with Alt and the arrows, or open it and pick a column from the list'] },
    help: [['📋', 'לוח עם עמודות', 'כל כרטיס עובר בין "לעשות", "בתהליך" ו"הושלם". אפשר להוסיף ולשנות עמודות.', 'A board with columns', 'Every card moves from "To do" to "In progress" to "Done". You can add and rename columns.'],
      ['✋', 'גוררים כרטיסים', 'בעכבר או באצבע. מגיעים ל"הושלם"? קונפטי 🎉', 'Drag cards', 'With a mouse or a finger. Reach "Done"? Confetti 🎉'],
      ['☑️', 'תת משימות ולוח שנה', 'בכל כרטיס אפשר לפרק את העבודה לצעדים, ובכפתור 📅 רואים את הכל לפי תאריך.', 'Subtasks and calendar', 'Split a card into small steps, and use 📅 to see everything by date.'],
      ['🔗', 'מזמינים בקישור', 'קישור לעריכה או לצפייה בלבד, גם בוואטסאפ ובקוד QR.', 'Invite with a link', 'An edit link or a view only link, also on WhatsApp and as a QR code.'],
      ['⚡', 'הכל בזמן אמת', 'כל מי שפתח את הלוח רואה כל שינוי מיד, והיסטוריה מלאה נשמרת.', 'Everything is live', 'Everyone with the board open sees every change at once, with a full history.']],
    views: [{ id: 'home', icon: '🏠', he: 'בית', en: 'Home', ...home }, { id: 'board', icon: '📋', he: 'לוח', en: 'Board', ...board }, { id: 'activity', icon: '⚡', he: 'פעילות', en: 'Activity', ...activity }, { id: 'team', icon: '👥', he: 'צוות', en: 'Team', ...team }],
    badges: () => { const b = B(); return b ? { board: b.cards.filter(c => c.who === me.id && c.col !== b.cols[b.cols.length - 1]?.id).length } : {}; },
    fab: t => t === 'board' && B() && can() ? K().L('כרטיס חדש', 'New card') : t === 'home' ? K().L('לוח חדש', 'New board') : null,
    onFab(t) { if (t === 'board') cardSheet(null, B().cols[0].id); else boardSheet(); },
    onChip(g, v) { if (g === 'flt') { filter = v; K().refresh(); } if (g === 'tpl') tplPick = v; },
    async init() {
      const { store, uid } = K();
      me = store.get('me', null); boards = store.get('boards', {}); cur = store.get('cur', null);
      const first = !me; if (!me) { me = { id: uid(), name: '', emoji: EMO[Math.floor(Math.random() * EMO.length)] }; }
      const joined = await handleJoin();
      if (!boards[cur]) cur = Object.keys(boards)[0] || null;
      if (first) setTimeout(() => meSheet(true), 350);
      connect();
      if (joined) K().go('board', false); else K().refresh();
      addEventListener('hashchange', async () => { if (location.hash.startsWith('#join=')) { if (await handleJoin()) { connect(); K().go('board'); } } });
    },
    forms: {
      me(f, d) {
        me.name = String(d.get('name')).trim() || me.name; me.emoji = d.get('emoji') || me.emoji; K().store.set('me', me);
        Object.values(boards).forEach(b => { if (b.members[me.id]) { b.members[me.id].name = me.name; b.members[me.id].emoji = me.emoji; b.v = Date.now(); if (b.id === cur) send(b); } });
        saveAll(); K().closeSheet(); K().go(K().tab, false); K().toast(`👋 ${K().L('היי', 'Hi')} ${K().esc(me.name)}!`);
        try { ch && ch.track({ id: me.id, name: me.name, emoji: me.emoji, role: myRole() }); } catch { }
      },
      board(f, d) { if (!me.name) return meSheet(true); const b = newBoard(String(d.get('name')).trim(), tplPick); tplPick = 'basic'; boards[b.id] = b; cur = b.id; log(b, K().L('פתח/ה את הלוח', 'opened the board'), '🎉'); saveAll(); K().closeSheet(); connect(); K().go('board'); K().confetti(innerWidth / 2, 160, 50); },
      card(f, d) {
        const id = f.dataset.id, data = { title: String(d.get('title')).trim(), desc: String(d.get('desc') || '').trim(), col: d.get('col'), due: d.get('due') || '', who: d.get('who') || '', label: d.get('label') || 'sky',
          todo: [...f.querySelectorAll('#todo li')].map(li => ({ t: li.querySelector('[type=text]').value.trim(), d: li.querySelector('[type=checkbox]').checked })).filter(x => x.t) };
        const extra = f.querySelector('#todo-new')?.value.trim(); if (extra) data.todo.push({ t: extra, d: false });
        const old = id && B().cards.find(x => x.id === id), was = old && (old.todo || []).length && (old.todo || []).every(x => x.d), full = data.todo.length && data.todo.every(x => x.d);
        if (full && !was) setTimeout(() => { K().confetti(innerWidth / 2, 180, 40); }, 260);
        K().closeSheet();
        if (id) change(b => Object.assign(b.cards.find(x => x.id === id), data), K().L(`עדכן/ה את "${data.title}"`, `updated "${data.title}"`), '✏️');
        else change(b => b.cards.push({ id: K().uid(), at: Date.now(), ...data }), K().L(`הוסיף/ה את "${data.title}"`, `added "${data.title}"`), '➕');
      },
      col(f, d) { const id = f.dataset.id, name = String(d.get('name')).trim(); K().closeSheet(); change(b => { b.cols.find(x => x.id === id).name = name; }, K().L(`שינה/תה שם עמודה ל"${name}"`, `renamed a column to "${name}"`), '🏷️'); }
    },
    acts: {
      mode() { mode = mode === 'cal' ? 'cols' : 'cal'; month = null; K().go('board', false); },
      'cal-nav'(a) { const m0 = month || new Date(); month = new Date(m0.getFullYear(), m0.getMonth() + +a.dataset.d, 1); K().refresh(); },
      me: () => meSheet(false), 'new-board': boardSheet,
      demo() { if (!me.name) return meSheet(true); const b = newBoard(K().L('פרויקט גמר 🎓', 'Final project 🎓'), 'demo'); boards[b.id] = b; cur = b.id; log(b, K().L('פתח/ה את הלוח לדוגמה', 'opened the demo board'), '🧪'); saveAll(); connect(); K().go('board'); },
      open(a) { cur = a.dataset.id; saveAll(); filter = 'all'; find = ''; mode = 'cols'; connect(); K().go('board'); },
      card(a) { if (drag) return; cardSheet(a.dataset.id); },
      'new-card'(a) { cardSheet(null, a.dataset.id); },
      'del-card'(a) { const c = B().cards.find(x => x.id === a.dataset.id); K().closeSheet(); change(b => { b.cards = b.cards.filter(x => x.id !== a.dataset.id); }, K().L(`מחק/ה את "${c.title}"`, `deleted "${c.title}"`), '🗑️'); },
      'col-edit'(a) { colSheet(a.dataset.id); },
      'col-add'() { change(b => b.cols.push({ id: K().uid(), name: K().L('🆕 עמודה חדשה', '🆕 New column') }), K().L('הוסיף/ה עמודה', 'added a column'), '➕'); setTimeout(() => { const k = document.querySelector('.kan'); k && (k.scrollLeft = K().EN() ? k.scrollWidth : -k.scrollWidth); }, 60); },
      'col-move'(a) { const id = a.dataset.id, d = +a.dataset.d; K().closeSheet(); change(b => { const i = b.cols.findIndex(x => x.id === id), j = i + d; if (j < 0 || j >= b.cols.length) return; [b.cols[i], b.cols[j]] = [b.cols[j], b.cols[i]]; }, K().L('סידר/ה את העמודות', 'reordered the columns'), '↔️'); },
      'col-del'(a) { const b0 = B(), id = a.dataset.id, col = b0.cols.find(x => x.id === id), to = b0.cols.find(x => x.id !== id); K().closeSheet(); change(b => { b.cards.forEach(c => { if (c.col === id) c.col = to.id; }); b.cols = b.cols.filter(x => x.id !== id); }, K().L(`מחק/ה את העמודה "${col.name}"`, `deleted the column "${col.name}"`), '🗑️'); },
      share() { shareSheet('editor'); }, 'share-view'() { shareSheet('viewer'); },
      'copy-link'(a) { K().copy(a.dataset.l, K().L('🔗 הקישור הועתק', '🔗 Link copied')); },
      'board-set'() {
        const { L, sheet, esc } = K(), b = B();
        sheet(() => `<h2 id="sheet-title">⚙️ ${L('הגדרות הלוח', 'Board settings')}</h2><form class="form" data-form="rename"><label class="field"><span>${L('שם הלוח', 'Board name')}</span><input name="name" required maxlength="40" value="${esc(b.name)}"></label><div class="actions"><button class="btn primary">💾 ${L('שמירה', 'Save')}</button><button type="button" class="btn danger" data-act="leave">🗑️ ${L('מחיקת הלוח', 'Delete the board')}</button></div></form>`);
      },
      role(a) {
        const { L, sheet, esc } = K(), m = B().members[a.dataset.id]; if (!m) return;
        sheet(() => `<h2 id="sheet-title">🔑 ${esc(m.name)}</h2><div class="settings">${['editor', 'viewer'].map(r => `<button class="set-row" data-act="set-role" data-id="${m.id}" data-r="${r}" aria-pressed="${m.role === r}"><span class="e">${ROLE[r][0]}</span><span><b>${L(ROLE[r][1], ROLE[r][2])}</b><small>${r === 'editor' ? L('מוסיף, מזיז ועורך כרטיסים', 'Adds, moves and edits cards') : L('רואה הכל, לא משנה', 'Sees everything, changes nothing')}</small></span><span>${m.role === r ? '✓' : '←'}</span></button>`).join('')}
          <button class="set-row" data-act="kick" data-id="${m.id}"><span class="e">🚪</span><span><b>${L('הסרה מהלוח', 'Remove from the board')}</b></span><span>←</span></button></div>`);
      },
      'set-role'(a) { const id = a.dataset.id, r = a.dataset.r, n = B().members[id].name; K().closeSheet(); change(b => { b.members[id].role = r; }, K().L(`שינה/תה את ההרשאה של ${n} ל${ROLE[r][1]}`, `changed ${n}'s role to ${ROLE[r][2]}`), '🔑'); },
      kick(a) { const id = a.dataset.id, n = B().members[id].name; K().closeSheet(); change(b => { delete b.members[id]; b.cards.forEach(c => { if (c.who === id) c.who = ''; }); }, K().L(`הסיר/ה את ${n} מהלוח`, `removed ${n} from the board`), '🚪'); },
      leave() {
        const { L, sheet, esc } = K(), b = B(); if (!b) return;
        sheet(() => `<h2 id="sheet-title">🚪 ${L('להסיר את', 'Remove')} "${esc(b.name)}"?</h2><p>${L('הלוח יימחק מהמכשיר הזה. אחרים שפתחו אותו ימשיכו לראות את העותק שלהם.', 'The board is removed from this device. Others who opened it keep their copy.')}</p><div class="actions"><button class="btn danger" data-act="leave-yes">🗑️ ${L('כן, להסיר', 'Yes, remove')}</button><button class="btn soft" data-act="close">${L('ביטול', 'Cancel')}</button></div>`);
      },
      'leave-yes'() { const b = B(); delete boards[cur]; cur = Object.keys(boards)[0] || null; saveAll(); K().closeSheet(); connect(); K().go('home'); K().toast(`🗑️ "${K().esc(b.name)}" ${K().L('הוסר', 'removed')}`, { undo: () => { boards[b.id] = b; cur = b.id; saveAll(); connect(); K().go('board'); } }); },
      export() { const b = B(); K().download(`boardly-${b.name}-history.txt`, b.log.map(l => `${new Date(l.at).toLocaleString(K().LOC())}  ${l.name}  ${l.text}`).join('\n')); K().toast(K().L('💾 ההיסטוריה ירדה', '💾 History downloaded')); },
      'export-json'() { const b = B(); K().download(`boardly-${b.name}.json`, JSON.stringify({ ...b, myRole: undefined }, null, 2), 'application/json'); K().toast(K().L('💾 הלוח ירד כקובץ', '💾 Board downloaded')); },
      import() {
        const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
        i.onchange = async () => { try { const b = JSON.parse(await i.files[0].text()); if (!b.id || !b.cols || !b.cards) throw 0; b.members = b.members || {}; b.members[me.id] = b.members[me.id] || { ...me, role: 'owner' }; b.myRole = b.members[me.id].role; b.log = b.log || []; boards[b.id] = b; cur = b.id; saveAll(); connect(); K().go('board'); K().toast(K().L('📂 הלוח נטען', '📂 Board loaded')); } catch { K().toast(K().L('😕 זה לא קובץ של Boardly', '😕 This is not a Boardly file')); } };
        i.click();
      }
    }
  };
  // rename form shares the board-set sheet
  window.APP.forms.rename = (f, d) => { const n = String(d.get('name')).trim(); K().closeSheet(); change(b => { b.name = n; }, K().L(`שינה/תה את שם הלוח ל"${n}"`, `renamed the board to "${n}"`), '🏷️'); K().go('board', false); };
})();
