/* theme.js: Boardly's own look and motion ("pin board").
   - draws the animated scene next to the greeting on the home screen
   - plays the entrance motion only when you move to another screen, never on a tap
   - keeps the scene moving smoothly when the screen redraws, and counts numbers up
   Nothing here changes data or behavior. Everything stops for reduced motion
   or when "stop animations" is on in the accessibility menu. */
(() => {
  'use strict';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = () => RM || document.documentElement.classList.contains('nk-still');
  const T0 = performance.now();
  const SCENE = `<svg viewBox="0 0 360 210" xmlns="http://www.w3.org/2000/svg">
  <rect x="10" y="14" width="340" height="186" rx="18" fill="var(--o-board)" stroke="var(--o-frame)" stroke-width="6"/>
  <g font-size="13" font-weight="700" fill="var(--o-ink)" text-anchor="middle" class="o-hand" opacity=".7"><text x="300" y="40" data-en="To do">לעשות</text><text x="186" y="40" data-en="Doing">בעבודה</text><text x="72" y="40" data-en="Done ✓">בוצע ✓</text></g>
  <path d="M243 30v158M129 30v158" stroke="var(--o-frame)" stroke-width="2" stroke-dasharray="5 6"/>
  <g transform="translate(300 96) rotate(-3)"><rect x="-40" y="-34" width="80" height="62" rx="4" fill="var(--o-pink)"/><circle cy="-28" r="6" fill="var(--o-pin2)"/><rect x="-28" y="-12" width="56" height="5" rx="2.5" fill="var(--o-ink)" opacity=".25"/><rect x="-28" y="0" width="40" height="5" rx="2.5" fill="var(--o-ink)" opacity=".25"/></g>
  <g transform="translate(186 138) rotate(2)"><rect x="-40" y="-30" width="80" height="58" rx="4" fill="var(--o-mint)"/><circle cy="-24" r="6" fill="var(--o-pin3)"/><rect x="-28" y="-8" width="50" height="5" rx="2.5" fill="var(--o-ink)" opacity=".25"/><rect x="-28" y="4" width="34" height="5" rx="2.5" fill="var(--o-ink)" opacity=".25"/></g>
  <g transform="translate(72 154) rotate(-2)"><rect x="-40" y="-28" width="80" height="54" rx="4" fill="var(--o-sky)"/><circle cy="-22" r="6" fill="var(--o-pin3)"/><path d="M-12 0l8 8 16-16" fill="none" stroke="var(--o-ink)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/></g>
  <g class="o-move"><g class="o-note"><rect x="-40" y="-30" width="80" height="60" rx="4" fill="var(--o-butter)"/><circle cy="-24" r="6" fill="var(--o-pin)"/><rect x="-28" y="-8" width="56" height="5" rx="2.5" fill="var(--o-ink)" opacity=".3"/><rect x="-28" y="4" width="38" height="5" rx="2.5" fill="var(--o-ink)" opacity=".3"/>
    <g class="o-check"><circle cx="26" cy="18" r="11" fill="var(--o-pin3)"/><path d="M21 18l4 4 7-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g>
    <path class="o-hand-c" d="M14 18l0 22 6-6 5 10 5-2-5-10 9 0z" fill="#fff" stroke="var(--o-ink)" stroke-width="2" stroke-linejoin="round"/></g>
  <g class="o-av a1"><circle cx="330" cy="186" r="15" fill="var(--o-butter)" stroke="#fff" stroke-width="3"/><text x="330" y="192" text-anchor="middle" font-size="15">🦊</text></g>
  <g class="o-av a2"><circle cx="306" cy="186" r="15" fill="var(--o-mint)" stroke="#fff" stroke-width="3"/><text x="306" y="192" text-anchor="middle" font-size="15">🐼</text></g>
  <g class="o-av a3"><circle cx="282" cy="186" r="15" fill="var(--o-pink)" stroke="#fff" stroke-width="3"/><text x="282" y="192" text-anchor="middle" font-size="15">🐝</text></g>
</svg>`;

  /* the scene is redrawn with the screen, so its animations continue from where they were */
  function scene() {
    const hello = document.querySelector('.hello');
    if (!hello || hello.querySelector('.t-scene')) return;
    const s = document.createElement('div');
    s.className = 't-scene';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = SCENE;
    if (document.documentElement.lang === 'en') s.querySelectorAll('[data-en]').forEach(x => { x.textContent = x.dataset.en; });
    hello.appendChild(s);
    hello.classList.add('t-hello');
    if (s.getAnimations) requestAnimationFrame(() => s.getAnimations({ subtree: true }).forEach(a => { try { a.currentTime = performance.now() - T0; } catch (e) { } }));
  }

  /* numbers count up when a screen opens */
  function countUp(root) {
    root.querySelectorAll('.stat .n, .ring b, .big-n').forEach(el => {
      const txt = el.textContent, m = txt.match(/\d[\d,]*(\.\d+)?/);
      if (!m) return;
      const target = parseFloat(m[0].replace(/,/g, '')), dec = m[1] ? m[1].length - 1 : 0;
      if (!isFinite(target) || target === 0) return;
      const t0 = performance.now(), dur = 850;
      const step = now => {
        if (!el.isConnected) return;
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = target * e;
        el.textContent = k < 1 ? txt.replace(m[0], dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) : txt;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  let lastView = null, timer = null;
  function onRender() {
    const main = document.getElementById('main');
    if (!main) return;
    scene();
    if (typeof extra === 'function') extra(main);
    const view = location.hash.slice(1) || 'home';
    if (view === lastView) return;
    lastView = view;
    if (still()) return;
    main.classList.add('t-enter');
    clearTimeout(timer);
    timer = setTimeout(() => main.classList.remove('t-enter'), 1400);
    countUp(main);
  }
  function start() {
    const main = document.getElementById('main');
    if (!main) return;
    
    let queued = false;
    new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onRender(); }); } })
      .observe(main, { childList: true, subtree: true });
    onRender();
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
