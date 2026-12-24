const WORDS = {
  hero: ['The hero', 'An arctic fox, a long way from home. Drag to turn the fox round.'],
  game: ['In the game', ''],
  cast: ['Enemies', 'A Jackdaw, a Rook Guard behind his bin lid, and a Rattler who’d rather be in bed.'],
  souldier: ['The Souldier', 'Waiting for someone good enough to beat him.'],
};
const ALT = { hero: 'A white arctic fox on two legs in a blue tunic, teal scarf and boots, holding up a sword among foxgloves.', game: 'The game seen from above: the fox, tail on fire, swings a sword at a jackdaw in a sunny meadow by a stream.', cast: 'A jackdaw, a rook with a colander helmet and a bin lid, a skeleton badger in a nightcap, and the fox.', souldier: 'The fox facing a tall floating soldier in black horned armour, with only darkness under his helmet and magenta fire streaming off him.' };
const canvas = document.getElementById('stage'), buttons = [...document.querySelectorAll('nav button')], [title, words] = document.querySelector('.words').children;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let look, turn, ready = false, start = performance.now();
const draw = (now) => ready && look.draw(still ? 2.2 : Math.max(0, now - start) / 1000 + 2.2, turn);
const give = (e) => { console.error(e); look = undefined; canvas.hidden = true; };
function go(name, first) {
  document.body.dataset.scene = name; [title.textContent, words.textContent] = WORDS[name]; canvas.setAttribute('aria-label', ALT[name]); buttons.forEach((b) => b.setAttribute('aria-current', b.dataset.go === name)); turn = undefined;
  if (!first) history.replaceState(null, '', `#${name}`);
  // The picture shows until the real thing is ready
  document.body.style.backgroundImage = `url(./${name}.jpg)`; if (look) { ready = false; canvas.style.opacity = 0; look.show(name).then(() => { if (document.body.dataset.scene !== name) return; ready = true; canvas.style.opacity = 1; look.ahead().catch(() => {}); if (still) draw(0); }).catch(give); }
}
buttons.forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
let held; canvas.addEventListener('pointerdown', (e) => { if (document.body.dataset.scene !== 'hero') return; held = [e.clientX, turn ?? 0]; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (held) { turn = held[1] + (e.clientX - held[0]) * 0.01; if (still && look) draw(0); } });
for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => { held = undefined; });
const wanted = location.hash.slice(1), begin = Object.hasOwn(WORDS, wanted) ? wanted : 'hero';
try { look = (await import('./look.js')).makeLook(canvas); if (still) addEventListener('resize', () => draw(0)); else { const frame = (now) => { draw(now); requestAnimationFrame(frame); }; requestAnimationFrame(frame); } } catch (e) { give(e); }
go(begin, true);
