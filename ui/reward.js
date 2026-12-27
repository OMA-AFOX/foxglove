// A new heart: it flies from over his head to the end of the row, pops into place, and then the whole row fills up.
const HEART = 'M17 29C7 21 2 16 2 10a7.5 7.5 0 0 1 15-2.5A7.5 7.5 0 0 1 32 10c0 6-5 11-15 19Z', wait = (s) => new Promise((r) => { setTimeout(r, s * 1000); });
/** Call it once the game's given him the heart. was: the health he had before. from: where it starts, on the screen. tick: called for each half heart filled, from 0 to 1 */
export async function newHeart(g, hearts, { was, from, tick, landed }) {
  const full = g.full; g.full = full - 2; g.hp = Math.min(was, g.full); await wait(0.05); const row = hearts.getBoundingClientRect(), one = hearts.lastElementChild?.getBoundingClientRect() ?? row, to = [one.right + 4 + one.width / 2, one.top + one.height / 2];
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); el.setAttribute('viewBox', '0 0 34 31'); el.setAttribute('class', 'flying'); el.innerHTML = `<path d="${HEART}" fill="#ff4a5e" stroke="#fff6e3" stroke-width="2.5"/>`; document.body.append(el);
  const at = ([x, y], s) => ({ transform: `translate(${x - 34}px, ${y - 31}px) scale(${s})` }), mid = [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) + Math.abs(from[1] - to[1]) * 0.25]; await Promise.race([el.animate([at(from, 1.3), at(mid, 1.5), at(to, 0.55)], { duration: 850, easing: 'cubic-bezier(.45,0,.7,1)', fill: 'forwards' }).finished, wait(1.2)]); el.remove(); g.full = full; landed?.(); await wait(0.35);
  const first = g.hp; while (g.hp < full) { g.hp++; tick?.((g.hp - first) / (full - first)); await wait(0.09); } }
