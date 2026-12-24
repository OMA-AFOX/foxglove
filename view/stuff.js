// What things are made of. One material draws fur, cloth, leather, steel, stone and the rest, and looks up which is which.
import { BufferAttribute, BufferGeometry, Color, DataArrayTexture, DoubleSide, FrontSide, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshStandardMaterial, RepeatWrapping, ShaderChunk, Skeleton, SkinnedMesh, Bone, Vector4 } from '../vendor/three.js';

// Smoother shadows than three.js gives by default: 14 looks at the shadow map instead of 5
ShaderChunk.shadowmap_pars_fragment = ShaderChunk.shadowmap_pars_fragment.replace(/shadow = \(\s*texture\([\s\S]*?\) \* 0\.2;/, 'shadow = 0.0; for (int i = 0; i < 14; i++) shadow += texture(shadowMap, vec3(shadowCoord.xy + vogelDiskSample(i, 14, phi) * radius, shadowCoord.z)); shadow /= 14.0;');

/** Same order as models/clay.mjs. rough, metal, size of the pattern, depth of the pattern, how much it varies in tone, soft glow round the edges */
const TABLE = [
  ['plain', 0.42, 0, 1.2, 0.5, 0.2, 0.05], ['fur', 0.85, 0, 1.5, 0.3, 0.2, 0.35], ['cloth', 0.86, 0, 3.4, 0.5, 0.4, 0.3], ['leather', 0.52, 0, 2.6, 0.5, 0.5, 0.06], ['steel', 0.27, 0.42, 1.4, 0.35, 0.4, 0], ['gold', 0.27, 1, 2.2, 0.4, 0.4, 0],
  ['wood', 0.6, 0, 0.7, 0.55, 0.75, 0.04], ['stone', 0.86, 0, 0.62, 0.5, 0.75, 0.04], ['feather', 0.56, 0, 1.2, 0.45, 0.5, 0.35], ['bone', 0.5, 0, 1.6, 0.5, 0.6, 0.1], ['leaf', 0.58, 0, 1.5, 0.4, 0.4, 0.22], ['glow', 1, 0, 1, 0, 0, 0],
  ['eye', 0.07, 0, 1, 0, 0, 0], ['tile', 0.55, 0, 0.9, 0.5, 0.7, 0.04], ['armour', 0.4, 0.5, 0.75, 0.3, 0.5, 0.1], ['plaster', 0.85, 0, 0.6, 0.5, 0.5, 0.05],
];
export const KIND = Object.fromEntries(TABLE.map(([n], i) => [n, i]));
const glsl = (k) => `float[16](${TABLE.map((r) => r[k].toFixed(3)).join()})`, sheet = { value: null };

async function pixels(url) { const b = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return x.getImageData(0, 0, c.width, c.height); }
export async function layers(url) {
  const p = await pixels(new URL(url, import.meta.url)), t = new DataArrayTexture(new Uint8Array(p.data.buffer), p.width, p.width, p.height / p.width);
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}

const VARY = 'varying vec3 vAt; varying vec3 vFace; varying mat3 vTurn; flat varying float vKind; varying float vOpen;';
/** Adds the surface patterns to a material. wind: { time, reach } makes it sway */
/** Moves each plant to the copy of its place nearest the camera, sits it on the ground, and hides it where nothing grows */
const WRAP = ({ span: [a, b], tinted, flowers, sparse = 0 }) => `{ vec2 span = vec2(${a.toFixed(1)}, ${b.toFixed(1)}), w = place[3].xz; float odd = place[3].y; w += span * floor((middle0 - w) / span + 0.5); vec2 uv0 = w / extent; float here = texture2D(surf0, uv0).a; vec4 tone = texture2D(tint0, uv0);
            float much = ${flowers ? 'here * step(odd, 0.08 + tone.a * 0.95)' : `here * step(odd, ${(1 - sparse).toFixed(2)} * tone.a + ${sparse.toFixed(2)} + 0.25)`}; much = max(0.02, ${flowers ? 'step(0.55, much)' : 'smoothstep(0.35, 0.8, much)'}); place[0].xyz *= much; place[1].xyz *= much; place[2].xyz *= much; if (much < 0.03) w.y -= 1e4; place[3].xyz = vec3(w.x, ground(w) - 0.02, w.y); ${tinted ? 'vColor.rgb *= tone.rgb * tone.rgb;' : ''} }`;
/** Where feet have just been: x, y, z and how fresh. Grass leans away from them */
export const FEET = { value: Array.from({ length: 4 }, () => new Vector4(0, 999, 0, 0)) };
/** How dark it is, from 0 to 1. Windows and lamps light up */
export const DUSK = { value: 0 };
/** Where to see through things: middle of the hole on the screen in pixels, its size, and how far away the fox is */
export const HOLE = { value: new Vector4(0, 0, 0, 0) };
export function dress(m, { wind, extra = '', fade = '', see = false, lit = false, carpet, flash, dye } = {}) {
  m.onBeforeCompile = (s) => {
    if (lit) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); // both sides of a blade catch the light
    s.uniforms.sheet = sheet; s.uniforms.dusk = DUSK; if (wind) { s.uniforms.time = wind.time; s.uniforms.feet = FEET; } if (see) s.uniforms.hole = HOLE; if (flash) s.uniforms.flash = flash; if (dye) s.uniforms.dye = dye;
    s.vertexShader = `attribute float kind; attribute float open; ${wind ? 'uniform float time; uniform vec4 feet[4];' : ''} ${VARY}\n${s.vertexShader}`
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vAt = position; vFace = normal; vKind = kind; vOpen = open; vTurn = normalMatrix;
        #ifdef USE_INSTANCING
          mat4 place = instanceMatrix; ${carpet ? WRAP(carpet) : ''}
          mat3 own = mat3(place); own[0] = normalize(own[0]); own[1] = normalize(own[1]); own[2] = normalize(own[2]); vTurn = normalMatrix * own; vAt += place[3].xyz * 1.7;
          ${wind ? `vec3 foot = place[3].xyz; float gust = sin(foot.x * 0.35 + foot.z * 0.22 - time * 1.9) * 0.6 + sin(foot.x * 1.3 + foot.z * 0.9 - time * 3.4) * 0.3, bend = (gust + 0.3) * ${wind.reach.toFixed(3)} * position.y * position.y; vec2 part = vec2(0.0); for (int i = 0; i < 4; i++) { vec2 gone = foot.xz - feet[i].xz; float r = length(gone) + 0.001, k = (1.0 - smoothstep(0.12, 0.62, r)) * (1.0 - smoothstep(0.2, 0.7, abs(foot.y - feet[i].y))) * feet[i].w; part += gone / r * k; } float flat0 = min(1.0, length(part)); transformed += transpose(own) * vec3(bend + part.x * position.y * 0.9, -position.y * flat0 * 0.45, bend * 0.4 + part.y * position.y * 0.9);` : ''}
        #endif`);
    if (carpet) { Object.assign(s.uniforms, carpet.share); s.vertexShader = `${carpet.lookup} uniform sampler2D surf0, tint0; uniform vec2 middle0, extent;\n${s.vertexShader}`.replace('#include <project_vertex>', 'vec4 mvPosition = viewMatrix * place * vec4(transformed, 1.0); gl_Position = projectionMatrix * mvPosition;').replace('#include <worldpos_vertex>', 'vec4 worldPosition = place * vec4(transformed, 1.0);'); }
    s.fragmentShader = `precision highp sampler2DArray; uniform sampler2DArray sheet; uniform float dusk; ${flash ? 'uniform vec4 flash;' : ''} ${dye ? 'uniform vec4 dye;' : ''} ${see ? 'uniform vec4 hole;' : ''} ${VARY}\n const float ROUGH[16] = ${glsl(1)}; const float METAL[16] = ${glsl(2)}; const float SIZE[16] = ${glsl(3)}; const float DEEP[16] = ${glsl(4)}; const float TONE[16] = ${glsl(5)}; const float FUZZ[16] = ${glsl(6)};\n vec3 slope; int K;\n${s.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>
        K = int(vKind + 0.5); { vec3 w = pow(abs(normalize(vFace)), vec3(5.0)); w /= w.x + w.y + w.z; vec3 p = vAt * SIZE[K]; float l = float(K);
          vec3 a = texture(sheet, vec3(p.zy, l)).rgb, b = texture(sheet, vec3(p.zx, l)).rgb, c = texture(sheet, vec3(p.xy, l)).rgb; float tone = a.b * w.x + b.b * w.y + c.b * w.z;
          diffuseColor.rgb *= 1.0 + (tone - 0.5) * 2.0 * TONE[K]; vec2 u = (a.rg - 0.502) * w.x, v = (b.rg - 0.502) * w.y, t = (c.rg - 0.502) * w.z; slope = (vec3(0.0, u.y, u.x) + vec3(v.y, 0.0, v.x) + vec3(t.x, t.y, 0.0)) * 2.0 * DEEP[K]; }
        ${see ? 'if (vViewPosition.z < hole.w) { float k = 1.0 - smoothstep(0.7, 1.0, length((gl_FragCoord.xy - hole.xy) * vec2(1.0, 0.8)) / hole.z); if (k * 1.01 > fract(52.9829 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711, 0.00584))))) discard; }' : ''}${dye ? 'diffuseColor.rgb = mix(diffuseColor.rgb, dye.rgb * (0.35 + 0.65 * dot(diffuseColor.rgb, vec3(0.34))), dye.a);' : ''}${fade}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = ROUGH[K];').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = METAL[K];')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal - vTurn * (slope - vFace * dot(slope, vFace)) * faceDirection);')
      .replace('#include <aomap_fragment>', 'float shut = vOpen; reflectedLight.indirectDiffuse *= shut * mix(diffuseColor.rgb * 0.35 + 0.65, vec3(1.0), shut); reflectedLight.indirectSpecular *= shut * shut; reflectedLight.directDiffuse *= mix(0.55, 1.0, shut); reflectedLight.directSpecular *= mix(0.3, 1.0, shut);')
      .replace('#include <opaque_fragment>', `{ float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.6); outgoingLight += (diffuseColor.rgb * 0.75 + 0.25) * rim * FUZZ[K] * shut * (irradiance * 0.32 + 0.05); if (K == 11) outgoingLight = diffuseColor.rgb * 2.4; if (K == 12 && diffuseColor.r > 0.35 && diffuseColor.b < 0.22) outgoingLight += diffuseColor.rgb * dusk * 2.2; if (!(dot(outgoingLight, vec3(1.0)) < 1e4)) outgoingLight = diffuseColor.rgb * 0.3; if (!(dot(outgoingLight, vec3(1.0)) < 1e4)) outgoingLight = vec3(0.1); outgoingLight = min(max(outgoingLight, 0.0), vec3(K == 4 || K == 5 || K == 11 || K == 12 || K == 14 ? 4.0 : 1.7)); }
        ${flash ? 'outgoingLight = mix(outgoingLight, flash.rgb, flash.a);' : ''}${extra}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `stuff ${wind?.reach} ${extra} ${fade} ${see} ${lit} ${carpet ? `${carpet.span} ${carpet.flowers}` : ''} ${!!flash} ${!!dye}`; return m;
}
export const STUFF = dress(new MeshStandardMaterial({ vertexColors: true }));
export const GLASS = dress(new MeshStandardMaterial({ vertexColors: true }), { see: true });
export const THIN = dress(new MeshStandardMaterial({ vertexColors: true, side: DoubleSide }));

/** Loads the material patterns and any models. Gives { fox: { head: geometry, ... }, ... } */
export async function load(...names) {
  const [tex, ...files] = await Promise.all([sheet.value ?? layers('./stuff.webp'), ...names.map(async (n) => { const r = await fetch(new URL(`../models/baked/${n}.gz`, import.meta.url)); if (!r.ok) throw Error(`${n} is missing`); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); })]);
  sheet.value = tex; return Object.fromEntries(names.map((n, i) => [n, unpack(files[i])]));
}
function unpack(buffer) {
  const size = new DataView(buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size))), from = 4 + size;
  const weave = (at, n, w) => { const a = new Uint8Array(buffer, from + at, n * w), o = new Uint8Array(n * w); for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) o[i * w + j] = a[j * n + i]; return o.buffer; };
  return Object.fromEntries(Object.entries(head).map(([name, { n, m, lo, span, at }]) => {
    const p = new Uint16Array(weave(at[0], n * 3, 2)), pos = new Float32Array(n * 3); for (let i = 3; i < p.length; i++) p[i] += p[i - 3]; for (let i = 0; i < p.length; i++) pos[i] = lo[i % 3] + (p[i] / 65535) * span;
    const d = new Int32Array(weave(at[4], m, 4)), idx = new Uint32Array(m); let v = 0; for (let i = 0; i < m; i++) { v += d[i]; idx[i] = v; }
    const c = new Uint8Array(buffer, from + at[2], n * 4), col = new Float32Array(n * 3), open = new Uint8Array(n); for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) col[i * 3 + j] = (c[i * 4 + j] / 255) ** 2; open[i] = c[i * 4 + 3]; }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('normal', new BufferAttribute(new Int8Array(buffer, from + at[1], n * 3), 3, true)); g.setAttribute('color', new BufferAttribute(col, 3));
    g.setAttribute('kind', new BufferAttribute(new Uint8Array(buffer, from + at[3], n), 1)); g.setAttribute('open', new BufferAttribute(open, 1, true)); g.setIndex(new BufferAttribute(idx, 1)); return [name, g];
  }));
}
export function solid(g, material = STUFF, shadow = true) { const m = new Mesh(g, material); m.castShadow = shadow; m.receiveShadow = true; return m; }
/** The same shape, flipped left to right */
export function mirror(g) { const o = g.clone(), p = o.attributes.position, n = o.attributes.normal, i = o.index.array; for (let k = 0; k < p.count; k++) { p.array[k * 3 + 2] *= -1; n.array[k * 3 + 2] *= -1; } for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } return o; }
/** Gives an ordinary shape what this material needs */
export function made(g, kind, colour, open = 1) { const n = g.attributes.position.count, c = new Color(colour), col = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new BufferAttribute(col, 3)); g.setAttribute('kind', new BufferAttribute(new Uint8Array(n).fill(KIND[kind]), 1)); g.setAttribute('open', new BufferAttribute(typeof open === 'number' ? new Uint8Array(n).fill(open * 255) : open, 1, true)); g.deleteAttribute('uv'); return g; }
/** One long piece that bends along a chain of joints. axis is 0 for x or 1 for y, ends are where each joint sits */
export function bendy(g, axis, ends, material = STUFF) {
  g = g.clone(); const p = g.attributes.position, idx = new Uint16Array(p.count * 4), w = new Float32Array(p.count * 4), sign = Math.sign(ends.at(-1) - ends[0]);
  for (let i = 0; i < p.count; i++) { const v = p.array[i * 3 + axis]; let k = 0; while (k < ends.length - 1 && (v - ends[k + 1]) * sign > 0) k++; const a = ends[k], b = ends[k + 1] ?? a + (a - ends[k - 1]), t = Math.min(1, Math.max(0, (v - a) / (b - a))); let j = k, share = 0; if (t < 0.5 && k) { j = k - 1; share = 0.5 - t; } else if (t >= 0.5 && k < ends.length - 1) { j = k + 1; share = t - 0.5; } share = share * share * (3 - 2 * share) * 1; idx.set([k, j, 0, 0], i * 4); w.set([1 - share, share, 0, 0], i * 4); }
  g.setAttribute('skinIndex', new BufferAttribute(idx, 4)); g.setAttribute('skinWeight', new BufferAttribute(w, 4));
  const m = new SkinnedMesh(g, material), bones = ends.map((e, i) => { const b = new Bone(); b.position.setComponent(axis, i ? e - ends[i - 1] : e); return b; }); bones.forEach((b, i) => { if (i) bones[i - 1].add(b); }); m.add(bones[0]);
  m.bind(new Skeleton(bones, ends.map((e) => new Matrix4().makeTranslation(axis ? 0 : -e, axis ? -e : 0, 0))), new Matrix4()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return { mesh: m, bones };
}
export { FrontSide };
