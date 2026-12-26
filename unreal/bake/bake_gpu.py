"""The light bake of bake.cpp, traced on the graphics card with NVIDIA Warp. Same maths, same output."""
import math, sys, time
import numpy as np, warp as wp
t0 = time.time(); say = lambda s: print(f'{s} {time.time()-t0:.2f}s', flush=True)
src, dst = (sys.argv + ['raw.bin', 'house_gpu.bin'])[1:3] if len(sys.argv) > 2 else ('raw.bin', 'house_gpu.bin')
raw = np.fromfile(src, np.uint8); n, m = np.frombuffer(raw[:8].tobytes(), np.uint32)
rec = np.dtype([('p', '<i2', 3), ('n', 'i1', 3), ('c', 'u1', 3), ('s', 'u1')])
v = np.frombuffer(raw[8:8 + 13 * n].tobytes(), rec); tri = np.frombuffer(raw[8 + 13 * n:].tobytes(), np.uint32).astype(np.int32).reshape(-1, 3)
pos = ((v['p'].astype(np.float32) + np.array([27000, 20000, 0], np.float32)) * .001).astype(np.float32)
solid = tri[~np.isin(v['s'][tri[:, 0]], [22, 35, 36])]
todo = np.flatnonzero(~np.isin(v['s'], [4, 5, 7, 22, 34, 36])).astype(np.int32)
lamps = np.loadtxt('lights.txt', dtype=np.float32); zones = np.loadtxt('zones.txt', dtype=np.float32, ndmin=2)
W = 64; cells = [[] for _ in range(W * W)]
for i, l in enumerate(lamps):
    lo = np.clip(np.floor(l[:2] - l[4]).astype(int) + 4, 0, W - 1); hi = np.clip(np.floor(l[:2] + l[4]).astype(int) + 4, 0, W - 1)
    for x in range(lo[0], hi[0] + 1):
        for y in range(lo[1], hi[1] + 1): cells[x * W + y].append(i)
start = np.concatenate([[0], np.cumsum([len(c) for c in cells])]).astype(np.int32); lists = np.concatenate([np.array(c, np.int32) for c in cells])
k = np.arange(48); z = (k + .5) / 48; r = np.sqrt(1 - z * z); a = 2.39996 * k
fan = np.stack([np.cos(a) * r, np.sin(a) * r, z], 1).astype(np.float32); say('read')
wp.config.quiet = True; wp.init(); G = 'cuda:0'

@wp.func
def hidden(mesh: wp.uint64, o: wp.vec3, d: wp.vec3, far: float):
    return wp.mesh_query_ray_anyhit(mesh, o + d * .003, d, far - .003)

@wp.func
def tone(col: float, light: float):
    q = col * wp.sqrt(wp.max(.025, light))
    if q > 215.: q = 215. + 40. * (1. - wp.exp((215. - q) / 40.))
    return wp.min(255., q)

@wp.kernel
def bake(mesh: wp.uint64, todo: wp.array(dtype=int), pos: wp.array(dtype=wp.vec3), nor: wp.array(dtype=wp.vec3), col: wp.array(dtype=wp.vec3),
         fan: wp.array(dtype=wp.vec3), zones: wp.array2d(dtype=float), lamps: wp.array2d(dtype=float), start: wp.array(dtype=int), lists: wp.array(dtype=int), out: wp.array(dtype=wp.vec3ub)):
    j = wp.tid(); i = todo[j]; n = nor[i]; p = pos[i] + n * .009; occ = float(0.)
    for q in range(48):
        f = wp.dot(n, fan[q]); d = fan[q]
        if f <= 0.: d = -d
        if hidden(mesh, p, d, .72): occ += wp.abs(f) / 24.
    keep = float(1.)
    for q in range(zones.shape[0]):
        if p[0] > zones[q, 0] and p[0] < zones[q, 2] and p[1] > zones[q, 1] and p[1] < zones[q, 3]: keep = zones[q, 4]
    am = (.71 + .08 * n[2] + .03 * n[1] - .025 * n[0]) * (1. - .62 * wp.min(1., occ)) * keep
    c = wp.vec3(am, am * (.985 - .30 * (1. - keep)), am * (.955 - .68 * (1. - keep)))
    cell = wp.clamp(int(wp.floor(p[0])) + 4, 0, 63) * 64 + wp.clamp(int(wp.floor(p[1])) + 4, 0, 63)
    for q in range(start[cell], start[cell + 1]):
        l = lists[q]; rad = lamps[l, 4]
        e = wp.vec3(lamps[l, 0], lamps[l, 1], lamps[l, 2]) - p; d2 = wp.dot(e, e); nd = wp.dot(n, e)
        if d2 > rad * rad or nd <= 0.: continue
        dist = wp.sqrt(d2); fall = 1. - dist / rad
        gain = lamps[l, 3] * nd / dist * fall * fall / (.36 + d2)
        if gain < .003: continue
        if hidden(mesh, p, e / dist, dist - .04): continue
        cool = lamps[l, 5]; t = wp.vec3(1., .87, .69)
        if cool > .5: t = wp.vec3(1., 1., 1.01)
        if cool < -.5: t = wp.vec3(1., .20, .17)
        c = c + t * gain
    k = col[i]
    out[j] = wp.vec3ub(wp.uint8(tone(k[0], c[0])), wp.uint8(tone(k[1], c[1])), wp.uint8(tone(k[2], c[2])))

P = wp.array(pos, dtype=wp.vec3, device=G)
mesh = wp.Mesh(P, wp.array(solid.ravel(), dtype=int, device=G), bvh_constructor=sys.argv[3] if len(sys.argv) > 3 else None); wp.synchronize(); say(f'tree of {len(solid)} triangles')
out = wp.zeros(len(todo), dtype=wp.vec3ub, device=G)
rest = [mesh.id, wp.array(todo, dtype=int, device=G), P, wp.array(v['n'].astype(np.float32) / 127, dtype=wp.vec3, device=G), wp.array(v['c'].astype(np.float32), dtype=wp.vec3, device=G),
        wp.array(fan, dtype=wp.vec3, device=G), wp.array(zones, dtype=float, device=G), wp.array(lamps, dtype=float, device=G), wp.array(start, dtype=int, device=G), wp.array(lists, dtype=int, device=G), out]
wp.load_module(device=G); say('compiled')
wp.launch(bake, dim=len(todo), inputs=rest, device=G); wp.synchronize(); say(f'lit {len(todo)} points')
w = np.frombuffer(bytearray(v.tobytes()), rec); w['c'][todo] = out.numpy()
with open(dst, 'wb') as f: f.write(raw[:8].tobytes()); f.write(w.tobytes()); f.write(raw[8 + 13 * n:].tobytes())
say('saved')
