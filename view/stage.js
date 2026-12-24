// Draws a scene to the page. A scene is { scene, camera: { fov, at, to, tall, drift }, film, draw(seconds) }.
import { NoToneMapping, PCFShadowMap, PerspectiveCamera, Vector3, WebGLRenderer } from '../vendor/three.js';
import { makeFilm } from './film.js';

export function makeStage(canvas, { small = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.toneMapping = NoToneMapping;
  const film = makeFilm(renderer, small ? { taps: 22, samples: 0 } : {}), camera = new PerspectiveCamera(30, 1, 0.8, 220), look = new Vector3(); renderer.shadowMap.autoUpdate = false; let frame = 0, before, sharp = Math.min(devicePixelRatio, small ? 1.5 : 2), last, slow = 0, seen = 0;
  const ease = () => { sharp = Math.max(0.75, sharp * 0.82); };
  return {
    renderer, ease, get sharp() { return sharp; },
    draw(now, t, spin, tilt) {
      // Draws fewer pixels if this computer can't keep up
      const clock = performance.now(); if (last && clock - last < 250) { seen++; if (clock - last > 24) slow++; if (seen >= 45) { if (slow > 25 && sharp > 0.75) ease(); seen = slow = 0; } } last = clock;
      const w = Math.max(2, Math.floor(canvas.clientWidth * sharp)), h = Math.max(2, Math.floor(canvas.clientHeight * sharp)), { fov, at, to, tall = 1, drift = 0 } = now.camera; if (canvas.width !== w || canvas.height !== h) { renderer.setSize(w, h, false); film.size(w, h); } camera.aspect = w / h;
      // On tall screens, step back so that nothing's cut off at the sides
      const far = Math.max(1, (tall * 1.05) / camera.aspect); camera.fov = fov; camera.position.set(...at).sub(look.set(...to)).multiplyScalar(far).add(look); const focus = now.camera.focus ?? camera.position.distanceTo(look); camera.position.x += Math.sin(t * 0.2) * drift + (tilt?.x ?? 0) * 0.5; camera.position.y -= (tilt?.y ?? 0) * 0.25; camera.lookAt(look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      // Shadows are redrawn every other frame, which nobody notices
      if (now !== before || frame++ % 2 === 0) renderer.shadowMap.needsUpdate = true; before = now;
      now.draw(t, now.turns ? spin : undefined); film.render(now.scene, camera, { focus, ...now.film });
    },
  };
}
