// Flames, auras and sword trails.
import { AdditiveBlending, Color, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NormalBlending, PlaneGeometry, RingGeometry, ShaderMaterial } from '../vendor/three.js';

/**
 * A cloud of soft puffs that rise, shrink and start again. It follows whatever it's added to.
 * from: () => [x, y, z] gives each puff a starting place. Colours go from young to old.
 */
export function makeFlame(time, { count = 40, from, size = 0.3, rise = 0.8, life = 1, colours = ['#FFF2A8', '#FF9A2E', '#E8412A'], add = false, sway = 0.1, strength = 0.9, power = 1.6, soft = 0.42, tall = 1.55 }) {
  const g = new InstancedBufferGeometry().copy(new PlaneGeometry(1, 1)), at = new Float32Array(count * 3), seed = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) { at.set(from(i / count), i * 3); seed.set([i / count + Math.sin(i * 91.7) * 0.02, (Math.sin(i * 37.3) + 1) / 2], i * 2); }
  g.setAttribute('at', new InstancedBufferAttribute(at, 3)); g.setAttribute('seed', new InstancedBufferAttribute(seed, 2)); g.instanceCount = count;
  const m = new Mesh(g, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: add ? AdditiveBlending : NormalBlending, fog: false,
    uniforms: { time, a: { value: new Color(colours[0]) }, b: { value: new Color(colours[1]) }, c: { value: new Color(colours[2]) }, shape: { value: [size, rise, life, sway] }, strength: { value: strength }, power: { value: power }, soft: { value: soft }, tall: { value: tall } },
    vertexShader: `attribute vec3 at; attribute vec2 seed; uniform float time, tall; uniform vec4 shape; varying vec2 v; varying float age; varying float odd;
      void main() { age = fract(time / shape.z * (0.75 + seed.y * 0.5) + seed.x); odd = seed.y; v = uv * 2.0 - 1.0; vec4 p = modelMatrix * vec4(at, 1.0);
        p.y += age * shape.y * (0.7 + seed.y * 0.6); p.x += sin(time * 2.1 + seed.x * 40.0 + age * 4.0) * shape.w * (0.3 + age); p.z += cos(time * 1.7 + seed.y * 50.0 + age * 3.0) * shape.w * age;
        float s = shape.x * (0.55 + seed.y * 0.7) * smoothstep(0.0, 0.14, age) * (1.0 - age * 0.8); vec4 e = viewMatrix * p; e.xy += position.xy * s * vec2(1.0, tall); gl_Position = projectionMatrix * e; }`,
    fragmentShader: `uniform vec3 a, b, c; uniform float strength, time; varying vec2 v; varying float age; varying float odd;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
      void main() { vec2 q = v; q.x *= 1.0 + max(0.0, q.y) * 0.9; vec2 u = v * vec2(1.7, 1.1) + vec2(odd * 37.0, odd * 91.0 - time * 0.9); u += (n(u * 1.6 + 9.0) - 0.5) * 1.1; float smoke = n(u * 1.5) * 0.6 + n(u * 3.4) * 0.28 + n(u * 7.0) * 0.12, d = length(q);
        float k = smoothstep(0.0, soft, smoothstep(1.0, 0.0, d) * 1.3 - (1.0 - smoke) * (0.6 + age * 0.75)); if (k < 0.01) discard; float heat = clamp(age * 1.15 + (1.0 - k) * 0.35, 0.0, 1.0); vec3 col = heat < 0.45 ? mix(a, b, heat / 0.45) : mix(b, c, (heat - 0.45) / 0.55);
        gl_FragColor = vec4(col * power, k * strength * (1.0 - age * age));
        #include <colorspace_fragment>
      }`.replace('uniform float strength, time;', 'uniform float strength, time, power, soft;'),
  })); m.frustumCulled = false; m.renderOrder = 3; return m;
}

/** The bright crescent a sword leaves */
export function makeSwipe(inner = 0.75, outer = 1.65, colour = '#FFFFFF') {
  const m = new Mesh(new RingGeometry(inner, outer, 40, 1, -1.05, 2.1).rotateX(-Math.PI / 2), new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: { tone: { value: new Color(colour) } }, vertexShader: 'varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 tone; varying vec3 p; void main() { float r = length(p.xz), a = atan(-p.z, p.x), k = smoothstep(${inner.toFixed(2)}, ${outer.toFixed(2)}, r); gl_FragColor = vec4(tone, k * k * smoothstep(-1.05, 0.9, a) * smoothstep(1.05, 0.95, a) * 0.85); }` })); m.renderOrder = 2; return m;
}
