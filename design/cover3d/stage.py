"""Puts sculptures into Blender, with materials that look like the real thing."""
import bpy, numpy as np, warnings; from clay import *
warnings.filterwarnings('ignore', category=DeprecationWarning); MATS = {}; XF = []  # put (turn, shift) in here and everything made after it moves together
def start():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.use_denoising = True; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 3; c.transparent_max_bounces = 6; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; s.cycles_curves.shape = 'RIBBONS'
    s.view_settings.view_transform = 'Standard'; s.render.film_transparent = False; cam = bpy.data.cameras.new('cam'); cam.sensor_width = 36; cam.lens = 36 * D / 12; o = bpy.data.objects.new('cam', cam); o.location = (0, -D, ZC); cam.shift_y = -ZC / 12; cam.clip_end = 500; o.rotation_euler = (np.pi / 2, 0, 0); s.collection.objects.link(o); s.camera = o; return s
def mat(name, rough=.6, metal=0, coat=0, sss=0, sheen=0, emit=0, bump=None, spec=.5, sssc=(1, .4, .25), colour=None):
    """Colour comes from the sculpture's own 'col'. bump = (size, depth, kind) adds a fine surface"""
    if name in MATS: return MATS[name]
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; T = m.node_tree; b = T.nodes['Principled BSDF']; I = b.inputs; a = T.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'col'; T.links.new(a.outputs['Color'], I['Base Color']); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .06; I['Specular IOR Level'].default_value = spec; I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = sssc; I['Subsurface Scale'].default_value = .12; I['Sheen Weight'].default_value = sheen; I['Sheen Roughness'].default_value = .4
    if emit: T.links.new(a.outputs['Color'], I['Emission Color']); I['Emission Strength'].default_value = emit
    if bump:
        size, depth, kind = bump; tc = T.nodes.new('ShaderNodeTexCoord'); n = T.nodes.new({'noise': 'ShaderNodeTexNoise', 'weave': 'ShaderNodeTexWave', 'cells': 'ShaderNodeTexVoronoi'}[kind]); n.inputs['Scale'].default_value = size; T.links.new(tc.outputs['Object'], n.inputs['Vector']); out = n.outputs[0]
        if kind == 'weave': n.inputs['Distortion'].default_value = 1.5; n2 = T.nodes.new('ShaderNodeTexWave'); n2.bands_direction = 'Z'; n2.inputs['Scale'].default_value = size; n2.inputs['Distortion'].default_value = 1.5; T.links.new(tc.outputs['Object'], n2.inputs['Vector']); mm = T.nodes.new('ShaderNodeMath'); T.links.new(n.outputs[1], mm.inputs[0]); T.links.new(n2.outputs[1], mm.inputs[1]); out = mm.outputs[0]
        if kind == 'noise': n.inputs['Detail'].default_value = 5
        q = T.nodes.new('ShaderNodeBump'); q.inputs['Strength'].default_value = 1; q.inputs['Distance'].default_value = depth; T.links.new(out, q.inputs['Height']); T.links.new(q.outputs[0], I['Normal'])
    MATS[name] = m; return m
def paint(o, col, n): a = o.attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[np.broadcast_to(col, (n, 3)), np.ones(n)].astype('f').ravel())
def mesh(v, t, n, col, m, M=None, T=None):
    v = np.asarray(v, float); 
    if M is not None: v = v @ M.T
    if T is not None: v = v + T
    for A, B in XF: v = v @ A.T + B
    d = bpy.data.meshes.new('m'); d.vertices.add(len(v)); d.vertices.foreach_set('co', v.astype('f').ravel()); d.loops.add(len(t) * 3); d.loops.foreach_set('vertex_index', np.asarray(t).astype('i').ravel()); d.polygons.add(len(t)); d.polygons.foreach_set('loop_start', np.arange(len(t)) * 3); d.polygons.foreach_set('use_smooth', np.ones(len(t), bool)); d.update(calc_edges=True); paint(d, col, len(v)); d.materials.append(m); o = bpy.data.objects.new('m', d); bpy.context.scene.collection.objects.link(o); return o
def hair(pts, col, m, root, tip=.12, M=None, T=None, belly=0.0):
    if M is not None: pts = pts @ M.T
    if T is not None: pts = pts + T
    N, K = pts.shape[:2]; h = bpy.data.hair_curves.new('h'); h.add_curves([K] * N); h.attributes['position'].data.foreach_set('vector', pts.astype('f').ravel()); s = np.linspace(0, 1, K); R = root * (1 - (1 - tip) * s ** 1.5 + belly * np.sin(np.pi * s)); a = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.tile(R, N).astype('f')); col = np.broadcast_to(col, (N, 3)) if np.ndim(col) < 3 else col; c = np.repeat(col[:, None], K, 1) if col.ndim == 2 else col; paint(h, c.reshape(-1, 3), N * K); h.materials.append(m); o = bpy.data.objects.new('h', h); bpy.context.scene.collection.objects.link(o); return o
def ball(c, r, colour, m, seg=96, M=None, T=None, R=None):
    """An egg you can paint: colour gets directions from its middle"""
    a = np.linspace(0, np.pi, seg // 2 + 1); b = np.linspace(0, 2 * np.pi, seg, endpoint=False); A, B = np.meshgrid(a, b, indexing='ij'); d = np.stack([np.sin(A) * np.cos(B), np.sin(A) * np.sin(B), np.cos(A)], -1).reshape(-1, 3); i = np.arange(seg // 2)[:, None] * seg + np.arange(seg); j = np.arange(seg // 2)[:, None] * seg + (np.arange(seg) + 1) % seg; q = np.stack([i, i + seg, j + seg, j], -1).reshape(-1, 4); t = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; v = d * np.array(r if np.ndim(r) else [r] * 3); v = v @ R.T if R is not None else v; col = colour(d) if callable(colour) else colour; return mesh(v + np.array(c), t, d, col, m, M, T)
def lamp(kind, at, to, power, colour=(1, 1, 1), size=2):
    from mathutils import Vector; l = bpy.data.lights.new('l', kind); l.energy = power; l.color = colour
    if kind == 'AREA': l.size = size
    elif kind == 'SUN': l.angle = size
    else: l.shadow_soft_size = size
    o = bpy.data.objects.new('l', l); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def shoot(path, w, h, samples, crop=None):
    s = bpy.context.scene; r = s.render; r.resolution_x = w; r.resolution_y = h; r.resolution_percentage = 100; s.cycles.samples = samples; r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '16'; r.filepath = path
    if crop: r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = crop[0] / 1200, crop[2] / 1200, 1 - crop[3] / 800, 1 - crop[1] / 800
    bpy.ops.render.render(write_still=True)
def sky(strength=.8):
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; T = w.node_tree; bg = T.nodes['Background']; tc = T.nodes.new('ShaderNodeTexCoord'); sp = T.nodes.new('ShaderNodeSeparateXYZ'); r = T.nodes.new('ShaderNodeValToRGB'); T.links.new(tc.outputs['Generated'], sp.inputs[0]); mr = T.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; T.links.new(sp.outputs[2], mr.inputs[0]); T.links.new(mr.outputs[0], r.inputs[0]); T.links.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength; e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.02, .07, .02, 1); e[1].position = 1; e[1].color = (.05, .22, .9, 1)
    for p, c in [(.46, (.05, .16, .04, 1)), (.51, (1.3, .85, .5, 1)), (.60, (.55, .7, 1.1, 1))]: q = e.new(p); q.color = c
