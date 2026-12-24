// The camera's finish: soft shade where things meet, a shallow focus that makes it all look miniature, a little glow, and colour.
import { DepthTexture, HalfFloatType, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, RGBAFormat, Scene, ShaderMaterial, UnsignedIntType, Vector2, WebGLRenderTarget } from '../vendor/three.js';

const flat = 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', DEPTH = 'uniform sampler2D depth; uniform vec2 lens; float away(vec2 p) { float z = texture2D(depth, p).r * 2.0 - 1.0; return 2.0 * lens.x * lens.y / (lens.y + lens.x - z * (lens.y - lens.x)); }';
const pass = (uniforms, fragmentShader) => new ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])), vertexShader: flat, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false });

export function makeFilm(renderer, { samples = 4, glow = true, shade = true, taps = 56 } = {}) {
  const target = (o = {}) => new WebGLRenderTarget(4, 4, { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false, ...o });
  const shot = target({ samples, depthBuffer: true }); shot.depthTexture = new DepthTexture(4, 4, UnsignedIntType);
  const near = target(), mixed = target(), blooms = Array.from({ length: 5 }, () => target()), up = Array.from({ length: 4 }, () => target());
  const quad = new Mesh(new PlaneGeometry(2, 2)), room = new Scene(), eye = new OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; room.add(quad);
  const run = (material, to) => { quad.material = material; renderer.setRenderTarget(to); renderer.render(room, eye); };
  const contact = pass({ depth: shot.depthTexture, lens: new Vector2(), px: new Vector2(), view: new Vector2(), reach: 0.5 }, `${DEPTH} uniform vec2 px, view; uniform float reach; varying vec2 at;
    vec3 spot(vec2 p) { float d = away(p); return vec3((p * 2.0 - 1.0) * view * d, -d); }
    void main() { vec3 p = spot(at); if (-p.z > lens.y * 0.9) { gl_FragColor = vec4(1.0); return; } vec3 r = spot(at + vec2(px.x, 0.0)) - p, l = p - spot(at - vec2(px.x, 0.0)), u = spot(at + vec2(0.0, px.y)) - p, b = p - spot(at - vec2(0.0, px.y)); vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(b.z) ? u : b));
      vec2 c = mod(floor(gl_FragCoord.xy), 4.0); float spin = (c.x * 4.0 + c.y) * 0.3927 + mod(c.x + c.y, 2.0) * 1.7, sum = 0.0;
      for (int i = 0; i < 16; i++) { float f = (float(i) + 0.5) / 16.0, a = float(i) * 2.39996 + spin; vec2 o = vec2(cos(a), sin(a)) * f * reach / (-p.z) / view * 0.5; vec3 v = spot(at + o) - p; float d2 = dot(v, v); sum += max(0.0, dot(v, n) / sqrt(d2 + 1e-5) - 0.12) * smoothstep(1.0, 0.0, d2 / (reach * reach)); }
      gl_FragColor = vec4(clamp(1.0 - sum / 16.0 * 2.3, 0.0, 1.0)); }`);
  const blend = pass({ shot: shot.texture, near: near.texture, depth: shot.depthTexture, lens: new Vector2(), px: new Vector2(), focus: 10, depthOfField: 1, on: 1, tall: 1 }, `${DEPTH} uniform sampler2D shot, near; uniform vec2 px; uniform float focus, depthOfField, on, tall; varying vec2 at;
    void main() { vec4 c = texture2D(shot, at); if (!(c.r + c.g + c.b < 1e5)) c.rgb = vec3(0.1); float d = away(at), s = 0.0, w = 0.0; if (on > 0.5) { for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec2 q = at + (vec2(float(i), float(j)) - 1.5) * px * 2.0; float k = 1.0 / (0.02 + abs(away(q) - d)); s += texture2D(near, q).r * k; w += k; } s /= w; c.rgb *= mix(mix(vec3(0.32, 0.3, 0.42), c.rgb / (max(c.r, max(c.g, c.b)) + 1e-3) * 0.4 + 0.1, 0.5), vec3(1.0), s); }
      float coc = clamp((d - focus) / d * depthOfField, -1.0, 1.0); gl_FragColor = vec4(min(c.rgb, vec3(24.0)), coc); }`);
  const down = pass({ from: null, px: new Vector2(), first: 0 }, `uniform sampler2D from; uniform vec2 px; uniform float first; varying vec2 at; void main() { vec3 c = vec3(0.0); for (int i = 0; i < 4; i++) c += texture2D(from, at + (vec2(float(i / 2), float(i - i / 2 * 2)) - 0.5) * px * 2.0).rgb; c *= 0.25; if (first > 0.5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(0.85, 2.2, l); } gl_FragColor = vec4(c, 1.0); }`);
  const rise = pass({ from: null, add: null, px: new Vector2() }, 'uniform sampler2D from, add; uniform vec2 px; varying vec2 at; void main() { vec3 c = vec3(0.0); for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) c += texture2D(from, at + vec2(float(i), float(j)) * px).rgb * (i == 0 ? 2.0 : 1.0) * (j == 0 ? 2.0 : 1.0) / 16.0; gl_FragColor = vec4(c + texture2D(add, at).rgb, 1.0); }');
  const finish = pass({ from: mixed.texture, bloom: up[0].texture, px: new Vector2(), blur: 14, glow: 0.12, exposure: 1, contrast: 1, rich: 1, edge: 0.25 }, `uniform sampler2D from, bloom; uniform vec2 px; uniform float blur, glow, exposure, contrast, rich, edge; varying vec2 at;
    vec3 neutral(vec3 c) { float x = min(c.r, min(c.g, c.b)), o = x < 0.08 ? x - 6.25 * x * x : 0.04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < 0.76) return c; float n = 1.0 - 0.0576 / (p + 0.24 - 0.76); c *= n / p; return mix(c, vec3(n), 1.0 - 1.0 / (0.15 * (p - n) + 1.0)); }
    void main() { vec4 mid = texture2D(from, at); vec3 c = mid.rgb; float w = 1.0, size = abs(mid.a) * blur; 
      for (int i = 0; i < ${taps}; i++) { float r = sqrt((float(i) + 0.5) / ${taps}.0), a = float(i) * 2.39996 ; float R = r * blur; vec4 s = texture2D(from, at + vec2(cos(a), sin(a)) * R * px); s.rgb = min(s.rgb, vec3(3.0)); float cs = abs(s.a) * blur; if (s.a > mid.a) cs = min(cs, size * 1.6); float k = smoothstep(R - 2.0, R + 1.5, cs + 0.4); c += s.rgb * k; w += k; } c /= w;
      c += texture2D(bloom, at).rgb * glow; c *= exposure; c = neutral(c); float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, rich); c = clamp(c, 0.0, 1.0); c = mix(c, c * c * (3.0 - 2.0 * c), contrast); vec2 q = at - 0.5; c *= 1.0 - edge * smoothstep(0.25, 0.95, dot(q, q) * 2.0);
      c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0, 1.0); }`);
  let W = 0, H = 0;
  return {
    size(w, h) { if (w === W && h === H) return; W = w; H = h; shot.setSize(w, h); mixed.setSize(w, h); near.setSize(w >> 1, h >> 1); blooms.forEach((b, i) => b.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); up.forEach((b, i) => b.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); },
    /** focus: how far away is sharp. soft: how quickly the rest goes soft. blur: the most it can blur, as a part of the screen's height */
    render(scene, camera, { focus = 10, soft = 1, blur = 0.012, reach = 0.5, bloom = 0.14, exposure = 1, contrast = 0.3, rich = 1.06, edge = 0.22 } = {}) {
      renderer.setRenderTarget(shot); renderer.render(scene, camera); const lens = [camera.near, camera.far], t = Math.tan((camera.fov * Math.PI) / 360);
      if (shade) { const u = contact.uniforms; u.lens.value.set(...lens); u.px.value.set(1 / W, 1 / H); u.view.value.set(t * camera.aspect, t); u.reach.value = reach; run(contact, near); }
      let u = blend.uniforms; u.lens.value.set(...lens); u.px.value.set(1 / W, 1 / H); u.focus.value = focus; u.depthOfField.value = soft; u.on.value = shade ? 1 : 0; run(blend, mixed);
      if (glow) { let from = mixed, first = 1; for (const b of blooms) { down.uniforms.from.value = from.texture; down.uniforms.px.value.set(1 / from.width, 1 / from.height); down.uniforms.first.value = first; run(down, b); from = b; first = 0; } for (let i = 3; i >= 0; i--) { rise.uniforms.from.value = from.texture; rise.uniforms.add.value = blooms[i].texture; rise.uniforms.px.value.set(1 / from.width, 1 / from.height); run(rise, up[i]); from = up[i]; } }
      u = finish.uniforms; u.px.value.set(1 / W, 1 / H); u.blur.value = blur * H; u.glow.value = glow ? bloom : 0; u.exposure.value = exposure; u.contrast.value = contrast; u.rich.value = rich; u.edge.value = edge; run(finish, null);
    },
  };
}
