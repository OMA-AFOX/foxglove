import { makeTitle } from './view/title.js';

const ask = new URLSearchParams(location.search), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(innerWidth, innerHeight) < 600 || (navigator.hardwareConcurrency ?? 8) < 4;
const tilt = { x: 0, y: 0 }, to = { x: 0, y: 0 };
try {
  // ?when=morning, day, evening or night shows that time of day instead of the real one
  const title = makeTitle(document.getElementById('stage'), { small, ...(ask.get('when') && { when: ask.get('when') }) });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { to.x = e.clientX / innerWidth - 0.5; to.y = e.clientY / innerHeight - 0.5; } });
  if (ask.has('still')) window.__draw = title.draw;
  else if (still) { title.draw(2); addEventListener('resize', () => title.draw(2)); }
  else { const start = performance.now(), frame = (now) => { tilt.x += (to.x - tilt.x) * 0.05; tilt.y += (to.y - tilt.y) * 0.05; title.draw(Math.max(0, now - start) / 1000, tilt); requestAnimationFrame(frame); }; requestAnimationFrame(frame); }
  document.body.classList.add('ready');
} catch (e) { console.error(e); /* without 3D, the words still show over still.jpg */ }
