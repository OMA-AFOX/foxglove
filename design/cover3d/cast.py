"""python cast.py: sculpts the fox and the king in their places and keeps them in cast.blend, so the rest can be tried out quickly"""
import time, pickle; from crow import *
t0 = time.time(); start(); rng = np.random.default_rng(3); q = float(sys.argv[1]) if (sys := __import__('sys')) and len(sys.argv) > 1 else 1.; S, A, T = leap(rng, q); print('fox', time.time() - t0, flush=True); crow_king(rng, q); grab(q); C = stolen_sun(q); pickle.dump((A @ F(100, 372, .55) + T, C), open('cast.pkl', 'wb')); bpy.ops.wm.save_as_mainfile(filepath='cast.blend', compress=False); print('done', time.time() - t0)
