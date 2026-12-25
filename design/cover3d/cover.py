"""python cover.py out.png width samples: renders the whole picture. Needs `pip install bpy scipy scikit-image`"""
import sys, time; from world import *
out, w, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); q = float(sys.argv[4]) if len(sys.argv) > 4 else 1.; t0 = time.time(); s = start(); rng = np.random.default_rng(5); sky(.62); backdrop(); clouds(rng); land(rng, q); village(rng, q); foxgloves(rng); print('world', time.time() - t0, flush=True)
king(rng, q); C = sun_and_claws(rng, q); S = body(rng, q); head(rot(-3, 6, 17) * .93, F(322, 392, -.62), rng, q); flame(S, rng)
lamp('SUN', (-6, -7, 9), (0, 2, 0), 2.7, (1, .93, .82), .12); lamp('POINT', C + [-.4, -1.7, .4], C, 210, (1, .5, .12), .7); lamp('POINT', C + [-1.9, .2, .3], C, 260, (1, .5, .14), .5); lamp('AREA', (-4, -12, 1), (-3, 0, 0), 150, (1, .97, .95), 5); lamp('AREA', (9, 9, 7), (3, 2, 1), 2600, (.55, .45, 1), 4); lamp('AREA', (-9, 7, 5), (-3, 0, 0), 1500, (.6, .8, 1), 4); print('built', time.time() - t0, flush=True)
cam = s.camera.data; cam.dof.use_dof = True; cam.dof.focus_distance = D - .2; cam.dof.aperture_fstop = 1.6; shoot(out, w, w * 2 // 3, n); print('done', time.time() - t0, flush=True)
