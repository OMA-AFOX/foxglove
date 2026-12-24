// Light for a scene: a sun with soft shadows, and a sky that lights everything gently from all round.
import { BackSide, Color, DirectionalLight, Mesh, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, Vector3 } from '../vendor/three.js';

export function skyLight(renderer, { top = '#5FB2F2', side = '#E9F5FC', floor = '#8FA078', window: w = 5, from = [-0.5, 0.8, 0.5] }) {
  const s = new Scene(); s.add(new Mesh(new SphereGeometry(50, 48, 32), new ShaderMaterial({ side: BackSide, uniforms: { a: { value: new Color(top) }, b: { value: new Color(side) }, c: { value: new Color(floor) }, w: { value: w }, f: { value: new Vector3(...from).normalize() } }, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 a, b, c, f; uniform float w; varying vec3 d; void main() { vec3 n = normalize(d); vec3 k = n.y > 0.0 ? mix(b, a, smoothstep(0.0, 0.75, n.y)) : mix(b * 0.7, c * 0.62, smoothstep(0.0, 0.3, -n.y)); k += vec3(1.0, 0.95, 0.86) * w * smoothstep(0.86, 0.97, dot(n, f)); k += vec3(0.9, 0.96, 1.0) * w * 0.3 * smoothstep(0.88, 0.96, dot(n, normalize(vec3(-f.x, 0.55, -f.z * 0.6)))); gl_FragColor = vec4(k, 1.0); }' })));
  const p = new PMREMGenerator(renderer), t = p.fromScene(s, 0.02).texture; p.dispose(); return t;
}
export function sunLight(scene, { colour = '#FFF1D2', power = 3, from = [-0.55, 1.05, 0.62], reach = 12, middle = [0, 0, 0], map = 2048, soft = 4 }) {
  const s = new DirectionalLight(colour, power); s.position.set(...from).normalize().multiplyScalar(40).add(new Vector3(...middle)); s.target.position.set(...middle); s.castShadow = true; s.shadow.mapSize.setScalar(map); Object.assign(s.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 5, far: 90 });
  s.shadow.bias = -0.0006; s.shadow.normalBias = (reach / map) * 5; s.shadow.radius = soft; scene.add(s, s.target); return s;
}
