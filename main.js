import { makeTitle } from './view/title.js';

// The bells on the foxglove that stands in for the letter l
document.getElementById('bells').innerHTML = [[30, 14, 0.3, 0], [36, 28, 0.42, 1], [23, 42, 0.52, 0], [39, 58, 0.64, 1], [20, 76, 0.76, 0], [42, 96, 0.88, 1], [17, 118, 1, 0]].map(([x, y, s, right], i) => `<g transform="translate(${x} ${y}) rotate(${(right ? -1 : 1) * 32}) scale(${s})"><path d="M-6-8C-17 4-15 20-21 32c7 6 11-1 14 4 5 5 9 5 14 0 3-5 7 2 14-4C15 20 17 4 6-8Z" fill="${['#f6b4ea', '#f09be4', '#e67fdb', '#d968d2', '#cf56ca', '#c247c2', '#b63cb8'][i]}"/>${i > 2 ? '<g fill="#5b1a6b" stroke="none"><circle cx="-6" cy="24" r="2.600"/><circle cx="3" cy="19" r="2.200"/><circle cx="7" cy="27" r="2.400"/></g>' : ''}</g>`).join('');

const ask = new URLSearchParams(location.search), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(innerWidth, innerHeight) < 600 || (navigator.hardwareConcurrency ?? 8) < 4;
const tilt = { x: 0, y: 0 }, to = { x: 0, y: 0 };
try {
  const title = await makeTitle(document.getElementById('stage'), { small });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { to.x = e.clientX / innerWidth - 0.5; to.y = e.clientY / innerHeight - 0.5; } });
  if (ask.has('still')) { window.__draw = title.draw; window.__title = title; }
  else if (still) { title.draw(2); addEventListener('resize', () => title.draw(2)); }
  else { const start = performance.now(), frame = (now) => { tilt.x += (to.x - tilt.x) * 0.05; tilt.y += (to.y - tilt.y) * 0.05; title.draw(Math.max(0, now - start) / 1000, tilt); requestAnimationFrame(frame); }; requestAnimationFrame(frame); }
  document.body.classList.add('ready');
} catch (e) { console.error(e); /* without 3D, the words still show over still.jpg */ }
