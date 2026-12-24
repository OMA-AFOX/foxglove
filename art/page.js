const WORDS = {
  hero: ['The hero', 'Boots, belt, sword and a scarf that streams out like a cape. Drag to turn the fox round.'],
  game: ['In the game', ''],
  cast: ['Enemies', 'A Jackdaw, a Rook Guard behind his bin lid, and a Rattler who’d rather be in bed.'],
  souldier: ['The Souldier', 'Waiting for someone good enough to beat him.'],
};
const ALT = { hero: 'A fox standing on two legs in a tunic, teal scarf and boots, holding up a sword on a patch of grass.', game: 'The game seen from above: the fox, tail on fire, swings a sword at a jackdaw in a sunny meadow by a stream.', cast: 'A jackdaw, a rook with a colander helmet and a bin lid, a skeleton badger in a nightcap, and the fox.', souldier: 'The fox facing a tall floating soldier in black horned armour, with magenta fire streaming off him.' };
const canvas = document.getElementById('stage'), buttons = [...document.querySelectorAll('nav button')], [title, words] = document.querySelector('.words').children;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let look, turn, start = performance.now();
const draw = (now) => look.draw(still ? 2.2 : Math.max(0, now - start) / 1000 + 2.2, turn);
function go(name, first) {
  document.body.dataset.scene = name; [title.textContent, words.textContent] = WORDS[name]; canvas.setAttribute('aria-label', ALT[name]); buttons.forEach((b) => b.setAttribute('aria-current', b.dataset.go === name)); turn = undefined;
  if (!first) history.replaceState(null, '', `#${name}`);
  if (look) { look.show(name); if (still) draw(0); } else document.body.style.backgroundImage = `url(./${name}.jpg)`;
}
buttons.forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
let held; canvas.addEventListener('pointerdown', (e) => { if (document.body.dataset.scene !== 'hero') return; held = [e.clientX, turn ?? 0]; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (held) { turn = held[1] + (e.clientX - held[0]) * 0.01; if (still && look) draw(0); } });
for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => { held = undefined; });
const wanted = location.hash.slice(1), begin = Object.hasOwn(WORDS, wanted) ? wanted : 'hero';
try { look = (await import('./look.js')).makeLook(canvas); go(begin, true); if (still) { draw(0); addEventListener('resize', () => draw(0)); } else { const frame = (now) => { draw(now); requestAnimationFrame(frame); }; requestAnimationFrame(frame); } }
catch (e) { console.error(e); look = undefined; canvas.hidden = true; go(begin, true); /* without 3D, show the pictures */ }
