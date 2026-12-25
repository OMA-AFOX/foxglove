// Draws a scene to the page. A scene is { scene, sky, camera: { fov, at, to, tall, drift }, film, draw(seconds) }.
import { HalfFloatType, NoToneMapping, PCFShadowMap, PerspectiveCamera, Vector3, WebGLRenderTarget, WebGLRenderer } from '../vendor/three.js';
import { makeFilm } from './film.js';

const MOST = 1.3e6, LEAST = 0.5e6; // pixels to draw each frame, however big or sharp the screen is

export function makeStage(canvas, { small = false, taps = 36 } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.toneMapping = NoToneMapping;
  const film = makeFilm(renderer, small ? { taps: Math.min(taps, 22), samples: 0 } : { taps }), camera = new PerspectiveCamera(30, 1, 0.8, 220), look = new Vector3(), above = new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false }); let pixels = small ? 0.9e6 : MOST, last, gaps = [];
  /**
   * Draws fewer pixels if this computer can't keep up, a step at a time and never very few, and goes back up when it can.
   * It takes no notice of the first few seconds, when everything's still being unpacked, or of a pause while the page was hidden.
   */
  const MIN = small ? LEAST : 0.8e6, FULL = pixels, STEP = 0.78; let from = 0, wait = 20000, tryAt = 0, fixed = false;
  const pace = () => {
    const clock = performance.now(), gap = clock - last; last = clock; if (!(gap < 250)) { from = clock + 4000; gaps = []; return; } if (fixed || clock < from) return; gaps.push(gap); if (gaps.length < 90) return; const usual = gaps.sort((a, b) => a - b)[54]; gaps = [];
    if (usual > 18.5 && pixels > MIN) { if (clock - tryAt < 9000) wait = Math.min(120000, wait * 3); pixels = Math.max(MIN, pixels * STEP); tryAt = clock + wait; from = clock + 600; } else if (usual < 17.6 && pixels < FULL && clock > tryAt) { pixels = Math.min(FULL, pixels / STEP); tryAt = clock; from = clock + 600; }
  };
  return {
    renderer, film, camera,
    /** 'print' is for photographs. 'sharp' draws everything, 'fast' draws as little as looks all right, and anything else sorts itself out */
    quality(q) { fixed = q === 'sharp' || q === 'fast' || q === 'print'; pixels = q === 'fast' ? Math.min(FULL, 0.7e6) : q === 'print' ? 4e6 : FULL; gaps = []; from = performance.now() + 1500; }, get pixels() { return pixels; },
    draw(now, t, spin, tilt) {
      pace(); const W = canvas.clientWidth || 2, H = canvas.clientHeight || 2, sharp = Math.min(devicePixelRatio, 2, Math.sqrt(pixels / (W * H))), w = Math.max(2, Math.floor(W * sharp)), h = Math.max(2, Math.floor(H * sharp)), { fov, at, to, tall = 1, drift = 0, rise = 0 } = now.camera; if (canvas.width !== w || canvas.height !== h) { renderer.setSize(w, h, false); film.size(w, h); above.setSize(Math.ceil(w / 3), Math.ceil(h / 3)); } camera.aspect = w / h;
      // On tall screens, step back so that nothing's cut off at the sides
      const far = Math.max(1, (tall * 1.05) / camera.aspect); camera.fov = fov; camera.position.set(...at).sub(look.set(...to)).multiplyScalar(far).add(look); let focus = now.camera.focus ?? camera.position.distanceTo(look); look.y += (far - 1) * rise; camera.position.y += (far - 1) * rise; camera.position.x += Math.sin(t * 0.2) * drift + (tilt?.x ?? 0) * 0.5; camera.position.y -= (tilt?.y ?? 0) * 0.25; camera.lookAt(look); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); if (now.camera.sharp) focus = camera.position.distanceTo(look.set(...now.camera.sharp));
      now.draw(t, now.turns ? spin : undefined);
      // The sky is soft, so it's painted small and stretched. It has no edges to lose
      if (now.sky) { renderer.setRenderTarget(above); renderer.render(now.sky, camera); now.scene.background = above.texture; }
      film.render(now.scene, camera, { focus, ...now.film });
    },
  };
}
