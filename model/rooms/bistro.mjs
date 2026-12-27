import { material, shade, letterQuads, pi } from '../building/mesh.mjs'
import { at, times, sides, vary, smooth, scaled, plate, bowl, hydrangeas, gardenRoses, branches, weave, sprig, topiary, candle } from './boutique.mjs'
import { softDamask, joinery } from '../building/millwork.mjs'
import { feature, hiddenDoor, ring, FRAME, FRAMEWIDE, whiteTrim } from '../building/millwork.mjs'
import { tubChair, tubStool, bench, greenVelvet, creamVelvet, leafPrint } from './tearoom.mjs'
import { clad, gameChair, chandelier } from './parlors.mjs'
import { haloArch, pictureLight } from '../building/layers.mjs'

// The Bistro, dressed from its design images: a marble pastry counter with
// arched glass cases at the end of the room, green velvet banquettes along both sides,
// cream upholstered chairs, marble tables on brass bases and a full afternoon tea.
const marble = material('ffffff', 23),
  glass = material('ffffff', 22),
  porcelain = material('f8f5ee'),
  brass = material('cbb584', 3),
  agedBrass = material('a58c60', 3),
  velvet = material('515c3d', 6),
  walnut = material('80644a', 2),
  rattan = material('b38d60', 6),
  cane = material('f0e6d2', 6),
  oak = material('c9a577', 2),
  // The open shelves behind the counter are natural oak, posts and all.
  shelfWood = material('a98b6b', 2),
  linen = material('f5f2eb', 6),
  sage = material('bdc3ab', 6),
  forest = material('4f5a3c', 6),
  glow = material('fff0d4', 4),
  paper = material('fbf8f1'),
  foliage = material('5d7a4a')
// Bakery colours
const crust = material('d49a55', 49),
  golden = material('bd7d3e', 49),
  crumb = material('efdcb4', 49),
  biscuit = material('dcb277', 49),
  cream = material('fffaf0'),
  chocolate = material('5a3a2a'),
  raspberry = material('bb2f40'),
  jam = material('8f1f2c'),
  pistachio = material('bccb84'),
  apricot = material('eda75a')
const creamTones = ['f8f5e8', 'efeedd', 'fcfaf2', 'e9ecd6']
const TAU = 2 * pi

// Steam-bent rattan frame with an open cane weave, as in the images.
export function cafeChair(x, y, turn) {
  const F = at(x, y, turn)
  F.solid(0, -0.03, 0.46, 0.5)
  const seat = 0.455
  const lean = (u, z) => -0.2 - 0.27 * (z - seat) + 0.85 * u * u
  const legTop = (s) => [s * 0.2, lean(0.2, seat), seat]
  // One bend runs from the back foot, over the head and down again.
  const hoop = (half, crown, from) => {
    const pts = []
    times(from ? 4 : 1, (i) => from && pts.push([-0.205 - 0.012 * (1 - i / 4), lean(0.2, seat) - 0.075 * Math.pow(1 - i / 4, 1.5), (seat * i) / 4]))
    times(3, (i) => {
      const z = seat + 0.03 + i * 0.085
      pts.push([-half - 0.012 * Math.sin((i / 3) * pi), lean(half, z), z])
    })
    times(15, (i) => {
      const a = pi - (i / 14) * pi,
        u = Math.cos(a) * half,
        z = 0.715 + Math.sin(a) * (crown - 0.715)
      pts.push([u, lean(u, z), z])
    })
    const n = pts.length - 15
    for (let i = n - 1; i >= 0; i--) pts.push([-pts[i][0], pts[i][1], pts[i][2]])
    return pts
  }
  F.cord(hoop(0.208, 0.925, true), 0.0165, rattan, 8)
  F.cord(hoop(0.171, 0.886, false), 0.009, shade(rattan, 0.93), 6)
  // Cane panel: crossing strands with real gaps between them.
  const half = 0.166,
    bottom = seat + 0.05,
    spring = 0.715,
    crown = 0.88
  const strand = (point, n, wide) =>
    F.sheet(1, n, (i, j) => point(Math.min(1, Math.max(0, j)), (i - 0.5) * wide), cane, () => [0, 1, 0.1])
  times(12, (i) => {
    const u = -half + 0.014 + (i * (half - 0.014) * 2) / 11,
      top = spring + (crown - spring) * Math.sqrt(Math.max(0, 1 - (u / half) ** 2))
    strand((t, w) => [u + w, lean(u, bottom + (top - bottom) * t) + 0.0025, bottom + (top - bottom) * t], 6, 0.0135)
  })
  times(15, (i) => {
    const z = bottom + 0.004 + i * 0.0262,
      r = z < spring ? half : half * Math.sqrt(Math.max(0, 1 - ((z - spring) / (crown - spring)) ** 2))
    strand((t, w) => {
      const u = (t - 0.5) * 2 * r
      return [u, lean(u, z) - 0.0015, z + w]
    }, 6, 0.0135)
  })
  F.cord([[-0.171, lean(0.171, bottom - 0.012), bottom - 0.012], [0, lean(0, bottom - 0.012), bottom - 0.012], [0.171, lean(0.171, bottom - 0.012), bottom - 0.012]], 0.009, rattan)
  // Seat: rounded rim, dished pad and basket weave.
  const rim = (a, k = 1) => [
    Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.72) * 0.215 * k,
    0.005 + Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.72) * 0.205 * k,
  ]
  for (const [k, z, r, col] of [[1, seat - 0.012, 0.016, rattan], [0.985, seat + 0.01, 0.0125, cane]]) {
    const loop = []
    times(33, (i) => loop.push([...rim((i / 32) * TAU, k), z]))
    F.cord(loop, r, col, 8)
  }
  const dish = (u, v) => seat + 0.004 - 0.011 * (1 - Math.min(1, (u / 0.2) ** 2)) * (1 - Math.min(1, (v / 0.2) ** 2))
  F.sheet(24, 3, (i, j) => {
    const [u, v] = rim(i * TAU, 0.97 * Math.min(1, Math.max(0, j)))
    return [u, v, dish(u, v) - 0.002]
  }, shade(rattan, 0.82), () => [0, 0, 1])
  const reach = (t) => 0.2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t) / 0.2, 2.78)), 0.36)
  times(15, (i) => {
    const t = -0.184 + i * 0.0263,
      r = reach(t)
    F.sheet(1, 4, (a, b) => {
      const u = t + (a - 0.5) * 0.0175,
        v = 0.005 + (b - 0.5) * 2 * r * 0.98
      return [u, v, dish(u, v) + 0.002]
    }, cane, () => [0, 0, 1])
    F.sheet(4, 1, (a, b) => {
      const v = t + (b - 0.5) * 0.0175,
        u = (a - 0.5) * 2 * r
      return [u, v + 0.005, dish(u, v) + 0.004]
    }, shade(cane, 0.95), () => [0, 0, 1])
  })
  // Front legs, bowed braces and bound joints.
  const bind = (p, q, r = 0.0215) => {
    const d = q.map((m, i) => m - p[i])
    times(4, (i) => {
      const f = (t) => p.map((m, k) => m + d[k] * t)
      F.cord([f(i / 4 + 0.02), f(i / 4 + 0.125), f(i / 4 + 0.23)], r, shade(cane, i % 2 ? 0.94 : 1), 8)
    })
  }
  const back = (s, t) => [s * (0.205 + 0.012 * (1 - t)), lean(0.2, seat) - 0.075 * Math.pow(1 - t, 1.5), seat * t]
  const front = (s, t) => [s * (0.2 - 0.022 * t), 0.2 - 0.025 * t, seat * t]
  for (const s of sides) {
    F.cord([front(s, 0), front(s, 0.5), front(s, 0.98)], 0.0155, rattan, 8)
    bind(front(s, 0.36), front(s, 0.46))
    bind(front(s, 0.86), front(s, 0.95))
    bind(back(s, 0.36), back(s, 0.46))
    bind(back(s, 0.88), [legTop(s)[0], lean(0.2, seat + 0.03), seat + 0.03])
    const top = (u) => [s * u, lean(u, 0.72), 0.72]
    bind(top(0.209), [s * 0.208, lean(0.208, 0.76), 0.76], 0.0205)
    // Side stretchers and curved braces under the seat.
    F.cord([back(s, 0.41), [s * 0.196, 0, seat * 0.41], front(s, 0.41)], 0.0105, rattan)
    const arch = []
    times(9, (i) => {
      const t = i / 8,
        a = back(s, 0.5),
        b = front(s, 0.5)
      arch.push([s * 0.19, a[1] + (b[1] - a[1]) * t, seat * 0.5 + Math.sin(t * pi) * seat * 0.43])
    })
    F.cord(arch, 0.0085, rattan)
  }
  for (const [leg] of [[front], [back]]) {
    F.cord([leg(-1, 0.41), [0, leg(1, 0.41)[1], seat * 0.41], leg(1, 0.41)], 0.0105, rattan)
    const arch = []
    times(9, (i) => {
      const t = i / 8
      arch.push([-0.2 + 0.4 * t, leg(1, 0.6)[1], seat * 0.5 + Math.sin(t * pi) * seat * 0.43])
    })
    F.cord(arch, 0.0085, rattan)
  }
}

const TABLE = 0.745
const round = (q, k) => Math.sign(q) * Math.abs(q) ** k,
  unit = (t) => Math.min(1, Math.max(0, t)),
  // The chairs and table bases match the oak of the shelves, a little deeper than the floor.
  honey = shelfWood,
  honeyUp = material('a98b6b', 24),
  honeyDeep = material('8a7056', 2),
  sprigCloth = material('f0e4cd', 37),
  greenCloth = material('66724a', 6)
// A shaped length of timber in one upright plane. Points are [out, height, half depth],
// measured from (u, v) along the direction dir.
function limb(F, u, v, dir, list, thick, col, along = 10) {
  const pts = [0, 1, 2].map((m) => list.map((p) => p[m])),
    n = list.length - 1
  const at_ = (m, t) => {
    const g = Math.min(0.9999, unit(t)) * n,
      k = Math.floor(g),
      f = g - k,
      q = (i) => pts[m][Math.max(0, Math.min(n, i))]
    return 0.5 * (2 * q(k) + (q(k + 1) - q(k - 1)) * f + (2 * q(k - 1) - 5 * q(k) + 4 * q(k + 1) - q(k + 2)) * f * f + (3 * q(k) - q(k - 1) - 3 * q(k + 1) + q(k + 2)) * f * f * f)
  }
  const frame = (t) => {
    const [lo, hi] = [unit(t - 0.01), unit(t + 0.01)],
      [a, b] = [at_(0, hi) - at_(0, lo), at_(1, hi) - at_(1, lo)],
      l = Math.hypot(a, b) || 1
    return [b / l, -a / l]
  }
  const point = (i, j, k = 1) => {
    const a = i * TAU,
      [nr, nz] = frame(j),
      half = at_(2, j) * round(Math.sin(a), 0.3) * k,
      side = (thick / 2) * round(Math.cos(a), 0.3) * k,
      out = at_(0, j) + nr * half
    return [u + dir[0] * out - dir[1] * side, v + dir[1] * out + dir[0] * side, at_(1, j) + nz * half]
  }
  F.sheet(8, along, (i, j) => point(i, j), col, (i, j) => {
    const a = i * TAU,
      [nr, nz] = frame(j),
      [c, s] = [round(Math.cos(a), 1.6), round(Math.sin(a), 1.6)]
    return [dir[0] * nr * s - dir[1] * c, dir[1] * nr * s + dir[0] * c, nz * s]
  })
  for (const e of [0, 1]) {
    const [nr, nz] = frame(e),
      m = e ? 1 : -1
    F.sheet(8, 1, (i, j) => point(i, e, unit(j)), col, () => [-dir[0] * nz * m, -dir[1] * nz * m, nr * m])
  }
}
// A carved scroll: a short drum on its side, with the spiral cut into both faces.
function scroll(F, u, v, dir, out, z, R, thick, col, turns = 1.5) {
  const spot = (a, k, s) => [u + dir[0] * (out + Math.cos(a) * k) - dir[1] * s, v + dir[1] * (out + Math.cos(a) * k) + dir[0] * s, z + Math.sin(a) * k]
  F.sheet(16, 1, (i, j) => spot(i * TAU, R, (j - 0.5) * thick), col, (i) => [dir[0] * Math.cos(i * TAU), dir[1] * Math.cos(i * TAU), Math.sin(i * TAU)])
  for (const s of sides) {
    F.sheet(16, 1, (i, j) => spot(i * TAU, R * unit(j), (s * thick) / 2), col, () => [-dir[1] * s, dir[0] * s, 0])
    F.cord(Array.from({ length: 13 }, (_, k) => spot((k / 12) * turns * TAU, R * (0.86 - (0.62 * k) / 12), (s * thick) / 2)), R * 0.055, honeyDeep, 3)
  }
}
// White marble with a softly moulded edge on a fluted oak column. Four curved legs
// spring from carved scrolls and end in smaller ones.
function rectTable(F, u, v, w, d, round = false) {
  F.solid(u, v, w, d)
  const z = TABLE,
    wood = honey
  if (round) {
    const R = w / 2
    F.lathe(u, v, z - 0.03, [[0, 0], [R - 0.012, 0], [R, 0.007], [R, 0.022], [R - 0.008, 0.03], [0, 0.03]], marble, 56)
    F.lathe(u, v, z - 0.044, [[0, 0], [R - 0.045, 0], [R - 0.04, 0.014]], wood, 40)
  } else {
    F.box(u, v, z - 0.003, w - 0.012, d - 0.012, 0.006, marble)
    F.box(u, v, z - 0.017, w, d, 0.022, marble)
    F.box(u, v, z - 0.0362, w - 0.07, d - 0.07, 0.013, wood)
  }
  F.box(u, v, z - 0.052, w * 0.62, 0.09, 0.022, wood)
  F.box(u, v, z - 0.052, 0.09, d * 0.7, 0.022, wood)
  // The column, with sixteen flutes that stop short of each end.
  const [lo, hi] = [0.405, z - 0.06]
  F.sheet(96, 5, (i, j) => {
    const a = i * TAU,
      t = unit(j),
      deep = 0.0062 * Math.max(0, Math.cos(16 * a)) ** 0.7 * Math.min(1, unit((t - 0.03) / 0.09), unit((0.97 - t) / 0.09))
    return [u + Math.cos(a) * (0.064 - deep), v + Math.sin(a) * (0.064 - deep), lo + (hi - lo) * j]
  }, honeyUp, (i) => [Math.cos(i * TAU), Math.sin(i * TAU), 0])
  F.lathe(u, v, 0.31, [[0.054, 0], [0.058, 0.004], ...smooth([[0.066, 0.012], [0.068, 0.02], [0.062, 0.03]], 3), ...smooth([[0.071, 0.036], [0.074, 0.046], [0.068, 0.057]], 3), ...smooth([[0.074, 0.063], [0.078, 0.076], [0.07, 0.089]], 3), [0.064, 0.097]], wood, 36)
  F.box(u, v, 0.262, 0.1, 0.1, 0.1, wood, pi / 4)
  F.lathe(u, v, 0.196, [[0, 0], [0.03, 0.002], [0.046, 0.016]], wood, 24)
  const reach = Math.hypot(0.3, 0.225)
  for (const s of sides)
    for (const t of sides) {
      const dir = [(s * 0.3) / reach, (t * 0.225) / reach]
      limb(F, u, v, dir, [[0.082, 0.345, 0.03], [0.108, 0.27, 0.034], [0.14, 0.195, 0.031], [0.19, 0.12, 0.026], [0.255, 0.06, 0.021], [0.33, 0.028, 0.017], [0.374, 0.026, 0.014]], 0.05, wood, 12)
      scroll(F, u, v, dir, 0.094, 0.336, 0.042, 0.054, wood)
      scroll(F, u, v, dir, 0.378, 0.031, 0.025, 0.053, wood, 1.2)
    }
}
// A tall upholstered chair in a carved frame: a reeded top rail that rolls backward, a bowed
// seat, tapered fluted legs in front and swept legs behind. The armchair adds scrolled arms.
export function bistroChair(x, y, turn, { inside = softDamask, seat = greenCloth, outside = inside, arms = false } = {}) {
  const F = at(x, y, turn),
    wood = honey,
    k = arms ? 1.1 : 1,
    X = 0.232 * k
  F.solid(0, -0.01, 0.52 * k, 0.58)
  // Each back leg runs up into the frame of the back in one sweep.
  const line = [[-0.315, 0], [-0.262, 0.15], [-0.226, 0.3], [-0.222, 0.44], [-0.238, 0.6], [-0.264, 0.76], [-0.2915, 0.872]],
    on = (z) => {
      let n = 1
      while (n < line.length - 1 && line[n][1] < z) n++
      const [a, b] = [line[n - 1], line[n]]
      return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1])
    }
  for (const s of sides) {
    limb(F, s * X, 0, [0, 1], line.map(([v, z], i) => [v, z, [0.014, 0.018, 0.022, 0.021, 0.017, 0.016, 0.016][i]]), 0.034, honeyUp, 12)
    // Front leg: a square block at the rail above a tapered, fluted shaft.
    const [u, v] = [s * 0.236 * k, 0.222]
    F.box(u, v, 0.378, 0.048, 0.048, 0.094, wood)
    F.lathe(u, v, 0, [[0.012, 0], [0.0145, 0.012], [0.0125, 0.026]], wood, 14)
    F.sheet(30, 1, (i, j) => {
      const a = i * TAU,
        R = 0.0125 + 0.0105 * j - 0.0022 * Math.max(0, Math.cos(10 * a))
      return [u + Math.cos(a) * R, v + Math.sin(a) * R, 0.026 + 0.264 * j]
    }, honeyUp, (i) => [Math.cos(i * TAU), Math.sin(i * TAU), 0])
    F.lathe(u, v, 0.29, [[0.023, 0], [0.0275, 0.006], [0.0275, 0.012], [0.019, 0.018], [0.019, 0.026], [0.026, 0.034], [0.026, 0.042]], wood, 16)
  }
  // The seat: a bowed oak rail, and a sprung cushion edged with a fine cord.
  const plan = (a, m = 1) => {
    const [c, s] = [round(Math.cos(a), 0.28), round(Math.sin(a), 0.28)],
      v = 0.004 + 0.236 * s * m
    return [(0.236 + 0.05 * v) * k * c * m, v + 0.026 * Math.max(0, s) * (1 - c * c) * m]
  }
  const around = (i) => [Math.cos(i * TAU), Math.sin(i * TAU), 0]
  F.sheet(32, 1, (i, j) => [...plan(i * TAU, 1), 0.345 + 0.068 * j], wood, around)
  F.sheet(32, 1, (i, j) => [...plan(i * TAU, unit(j)), 0.346], wood, () => [0, 0, -1])
  F.sheet(32, 7, (i, j) => {
    const t = unit(j),
      side = t < 0.4 ? t / 0.4 : 1,
      m = t < 0.4 ? 1 : 1 - (t - 0.4) / 0.6
    return [...plan(i * TAU, (0.985 + 0.02 * Math.sin(side * pi)) * m), 0.412 + 0.044 * side + 0.034 * (1 - m ** 2.6)]
  }, seat, (i, j) => (j < 0.36 ? around(i) : [0, 0, 1]))
  F.cord(Array.from({ length: 33 }, (_, i) => [...plan((i / 32) * TAU, 0.99), 0.415]), 0.0045, agedBrass, 5)
  // The back: open woven cane in the same wood tone, held in a slim moulded frame.
  const [low, high] = [0.565, 0.875],
    half = X - 0.016,
    strand = shade(wood, 1.1)
  F.box(0, on(0.55), 0.545, 2 * half, 0.026, 0.045, wood)
  const weft = (n, across, tilt) =>
    times(n, (i) => {
      const c = (i + 0.5) / n
      F.sheet(1, across ? 2 : 3, (a, t) => {
        const k = unit(t),
          p = across ? (k * 2 - 1) * half : (c * 2 - 1) * half + (a - 0.5) * 0.0105,
          z = across ? low + (high - low) * c + (a - 0.5) * 0.0105 : low + (high - low) * k
        return [p, on(z) + tilt, z]
      }, strand, () => [0, 1, 0.1])
    })
  weft(Math.round((2 * half) / 0.0205), false, 0.003)
  weft(15, true, 0.0005)
  // Fine diagonal strands turn the open squares into the traditional cane pattern.
  const [w2, h2] = [2 * half, high - low]
  for (const s of sides)
    for (let d = -h2 + 0.02; d < w2; d += 0.041) {
      const [t0, t1] = [Math.max(0, -d / h2), Math.min(1, (w2 - d) / h2)]
      if (t1 - t0 < 0.05) continue
      F.sheet(1, 2, (a, t) => {
        const k = t0 + (t1 - t0) * unit(t),
          z = low + h2 * k
        return [s * (d + h2 * k - half + (a - 0.5) * 0.0062), on(z) + 0.0045, z]
      }, strand, () => [0, 1, 0.1])
    }
  for (const v of [0.012, -0.01]) {
    for (const s of sides) F.cord(Array.from({ length: 5 }, (_, i) => { const z = low + ((high - low) * i) / 4; return [s * (half - 0.004), on(z) + v, z] }), 0.0065, wood, 6)
    for (const z of [low + 0.003, high - 0.002]) F.cord([[-half, on(z) + v, z], [half, on(z) + v, z]], 0.0065, wood, 6)
  }
  // The top rail is reeded across its face and rolls over behind.
  const wide = X + 0.019
  F.sheet(104, 2, (i, j) => {
    const t = unit(j),
      z = 0.87 + 0.076 * t,
      reed = 0.0045 * Math.abs(Math.sin(i * 26 * pi))
    return [(i * 2 - 1) * wide, on(z) + 0.015 + reed - 0.012 * t * t, z]
  }, wood, () => [0, 1, 0.2])
  F.sheet(1, 3, (i, j) => [(i * 2 - 1) * wide, on(0.87 + 0.076 * j) - 0.014, 0.87 + 0.076 * j], wood, () => [0, -1, 0])
  for (const s of sides) F.sheet(1, 3, (i, j) => [s * wide, on(0.87 + 0.076 * j) - 0.014 + 0.029 * i, 0.87 + 0.076 * j], wood, () => [s, 0, 0])
  F.box(0, on(0.87), 0.868, 2 * wide, 0.034, 0.01, wood)
  const [cv, cz, R] = [on(0.95) - 0.012, 0.958, 0.0235]
  F.sheet(1, 18, (i, j) => [(i - 0.5) * 2 * (wide + 0.005), cv + Math.cos(j * TAU) * R, cz + Math.sin(j * TAU) * R], wood, (_, j) => [0, Math.cos(j * TAU), Math.sin(j * TAU)])
  for (const s of sides) F.sheet(18, 1, (i, j) => [s * (wide + 0.005), cv + Math.cos(i * TAU) * R * unit(j), cz + Math.sin(i * TAU) * R * unit(j)], wood, () => [s, 0, 0])
  if (!arms) return
  // Arms fall forward in one curve to a scroll, and a second curve carries them to the rail.
  for (const s of sides) {
    const u = s * (X + 0.026)
    limb(F, u, 0, [0, 1], [[-0.262, 0.742, 0.015], [-0.18, 0.738, 0.014], [-0.09, 0.71, 0.014], [0.0, 0.655, 0.0145], [0.075, 0.618, 0.015], [0.125, 0.612, 0.015]], 0.036, wood, 11)
    scroll(F, u, 0, [0, 1], 0.128, 0.598, 0.029, 0.04, wood)
    limb(F, u, 0, [0, 1], [[0.108, 0.58, 0.012], [0.062, 0.54, 0.013], [0.042, 0.49, 0.014], [0.064, 0.43, 0.016], [0.1, 0.37, 0.019]], 0.034, wood, 9)
  }
}
// Flowers in clear glass, with their stems showing.
export function glassVase(F, u, v, z, k, heads, options = {}) {
  const body = smooth([[0.052, 0.004], [0.078, 0.03], [0.09, 0.1], [0.078, 0.17], [0.058, 0.225], [0.064, 0.26], [0.078, 0.285]], 4)
  F.lathe(u, v, z, scaled(body, k), glass, 28)
  F.lathe(u, v, z, scaled([[0, 0.002], [0.05, 0.002], [0.052, 0.012], [0, 0.012]], k), material('dfe7df'), 20)
  const rim = []
  times(25, (i) => rim.push([u + Math.cos((i / 24) * TAU) * 0.078 * k, v + Math.sin((i / 24) * TAU) * 0.078 * k, z + 0.285 * k]))
  F.cord(rim, 0.0022 * k, material('eef3ee'), 5)
  times(Math.min(16, heads + 3), (i) => {
    const a = i * 2.4
    F.cord([[u + Math.cos(a) * 0.05 * k, v + Math.sin(a) * 0.05 * k, z + 0.02 * k], [u - Math.cos(a) * 0.012 * k, v - Math.sin(a) * 0.012 * k, z + 0.17 * k], [u - Math.cos(a) * 0.045 * k, v - Math.sin(a) * 0.045 * k, z + 0.3 * k]], 0.0052 * k, shade(foliage, vary(0.8, 1.2)), 5)
  })
  if (!options.bare) hydrangeas(F, u, v, z, k, heads, { vase: false, tones: creamTones, core: 0.96, full: 1.14, ...options })
}
// ---- The bakery ----
function berry(F, u, v, z, r = 0.011) {
  F.ball(u, v, z + r, r, r, r * 1.1, raspberry, 8)
  times(7, (i) => F.ball(u + Math.cos(i * 0.9) * r * 0.72, v + Math.sin(i * 0.9) * r * 0.72, z + r * (0.8 + (i % 3) * 0.42), r * 0.42, r * 0.42, r * 0.42, shade(raspberry, 1.12), 5))
}
function shell(F, u, v, z, r, h) {
  F.sheet(40, 1, (i, j) => {
    const a = i * TAU,
      rad = r * (0.8 + 0.2 * j) * (1 + 0.045 * Math.sin(a * 16))
    return [u + Math.cos(a) * rad, v + Math.sin(a) * rad, z + h * j]
  }, biscuit, (i) => [Math.cos(i * TAU), Math.sin(i * TAU), 0])
  F.lathe(u, v, z, [[r * 1.03, h], [r * 0.9, h * 1.02], [r * 0.88, h * 0.82]], golden, 24)
}
function berryTart(F, u, v, z, r = 0.034) {
  shell(F, u, v, z, r, r * 0.62)
  F.lathe(u, v, z + r * 0.5, [[r * 0.9, 0], [r * 0.5, 0.004], [0, 0.006]], cream, 18)
  times(6, (i) => berry(F, u + (i ? Math.cos(i * 1.257) * r * 0.55 : 0), v + (i ? Math.sin(i * 1.257) * r * 0.55 : 0), z + r * (i ? 0.55 : 0.78), r * 0.27))
}
function creamTart(F, u, v, z, r = 0.034, col = cream) {
  shell(F, u, v, z, r, r * 0.5)
  times(3, (i) => F.lathe(u, v, z + r * (0.45 + i * 0.34), [[r * (0.86 - i * 0.26), 0], [r * (0.9 - i * 0.26), r * 0.14], [r * (0.62 - i * 0.24), r * 0.36], [0, r * 0.4]], col, 16))
  berry(F, u, v, z + r * 1.42, r * 0.17)
}
function glazedDome(F, u, v, z, r = 0.03, col = chocolate) {
  F.lathe(u, v, z, [[r * 1.08, 0], [r * 1.08, r * 0.22], [0, r * 0.23]], biscuit, 20)
  F.lathe(u, v, z + r * 0.22, smooth([[r * 0.96, 0], [r, r * 0.35], [r * 0.78, r * 0.86], [r * 0.4, r * 1.05], [0, r * 1.08]]), col, 20)
  F.ball(u, v, z + r * 1.33, r * 0.16, r * 0.16, r * 0.1, brass, 6)
}
function operaCake(F, u, v, z, w = 0.044) {
  ;[chocolate, crumb, chocolate, crumb, chocolate].forEach((col, i) => F.box(u, v, z + 0.0045 + i * 0.009, w, w * 0.7, 0.009, col))
  F.ball(u, v, z + 0.048, 0.005, 0.005, 0.003, brass, 6)
}
function macaron(F, u, v, z, col = pistachio, r = 0.021) {
  for (const [h, s] of [[0, 0], [r * 0.95, 1]])
    F.lathe(u, v, z + h, s ? smooth([[r, 0], [r * 1.02, r * 0.2], [r * 0.82, r * 0.56], [0, r * 0.7]]) : [[r * 0.8, 0], [r, r * 0.3], [r * 1.02, r * 0.62]], col, 16)
  F.lathe(u, v, z + r * 0.6, [[r * 0.93, 0], [r * 0.93, r * 0.36]], cream, 16)
}
export function scone(F, u, v, z, r = 0.036, fruit = true) {
  // Hand-cut and well risen: a craggy split round the waist, a browned domed top.
  const h = r * 1.02,
    wob = vary(0, 6),
    tilt = vary(-0.1, 0.1)
  const edge = (a, t) => r * (0.95 + 0.045 * Math.sin(a * 3 + wob) + 0.02 * Math.sin(a * 7 - wob)
    - 0.085 * Math.exp(-(((t - 0.5 - 0.09 * Math.sin(a * 2 + wob)) / 0.085) ** 2)) + 0.05 * Math.sin(t * pi) + 0.014 * Math.sin(t * 19 + a * 5))
  const lift = (a, t) => z + h * t * (1 + tilt * Math.cos(a) + 0.045 * Math.sin(a * 2 + wob))
  const band = (from, to, col, n) => F.sheet(34, n, (p, q) => {
    const a = p * TAU,
      t = from + (to - from) * q
    return [u + Math.cos(a) * edge(a, t), v + Math.sin(a) * edge(a, t), lift(a, t)]
  }, col, (p) => [Math.cos(p * TAU), Math.sin(p * TAU), 0])
  band(0, 0.36, biscuit, 5)
  band(0.36, 0.64, crumb, 6)
  band(0.64, 0.9, biscuit, 4)
  F.sheet(34, 7, (p, q) => {
    const a = p * TAU,
      s = Math.min(1, Math.max(0, q)),
      k = Math.cos((s * pi) / 2)
    return [u + Math.cos(a) * edge(a, 0.9) * k, v + Math.sin(a) * edge(a, 0.9) * k, lift(a, 0.9) * k + (z + h * 0.9) * (1 - k) + r * 0.3 * Math.sin((s * pi) / 2) + 0.0006 * Math.sin(a * 6 + s * 9)]
  }, golden, () => [0, 0, 1])
  if (fruit) times(6, (n) => {
    const a = n * 2.4 + wob,
      t = 0.2 + 0.11 * n
    F.ball(u + Math.cos(a) * edge(a, t) * 0.97, v + Math.sin(a) * edge(a, t) * 0.97, lift(a, t), 0.0036, 0.0036, 0.0028, chocolate, 6)
  })
}
function sandwich(F, u, v, z, filling, turn) {
  // A crustless finger sandwich standing on its long edge.
  const [w, d, h] = [0.0085, 0.066, 0.036]
  const c = Math.cos(turn),
    s = Math.sin(turn)
  ;[[-1, crumb], [0, filling], [1, crumb]].forEach(([k, col]) => F.box(u + k * w * c, v + k * w * s, z + (k ? h : h * 1.03) / 2, k ? w : w * 0.96, k ? d : d * 1.02, k ? h : h * 1.03, col, turn))
}
function croissant(F, u, v, z, turn = 0, k = 1) {
  const c = Math.cos(turn),
    s = Math.sin(turn)
  F.sheet(44, 10, (i, j) => {
    const t = Math.min(1, Math.max(0, i)),
      b = (t - 0.5) * 2.5,
      a = j * TAU
    const ridge = 1 + 0.13 * Math.abs(Math.sin(t * pi * 7))
    const r = (0.006 + 0.025 * Math.pow(Math.sin(pi * t), 0.8)) * ridge * k
    const R = 0.052 * k + Math.cos(a) * r,
      x = Math.sin(b) * R,
      y = Math.cos(b) * R - 0.036 * k
    return [u + x * c - y * s, v + x * s + y * c, z + 0.022 * k + Math.sin(a) * r * 0.86]
  }, crust, (i, j) => {
    const b = (i - 0.5) * 2.5,
      a = j * TAU,
      x = Math.sin(b) * Math.cos(a),
      y = Math.cos(b) * Math.cos(a)
    return [x * c - y * s, x * s + y * c, Math.sin(a)]
  })
}
function danish(F, u, v, z, col = apricot, r = 0.042) {
  times(3, (i) => {
    const loop = []
    times(21, (j) => loop.push([u + Math.cos((j / 20) * TAU) * r * (0.86 - i * 0.24), v + Math.sin((j / 20) * TAU) * r * (0.86 - i * 0.24), z + 0.011 + i * 0.002]))
    F.cord(loop, r * 0.17, i % 2 ? golden : crust, 7)
  })
  F.ball(u, v, z + 0.018, r * 0.36, r * 0.36, 0.009, col, 10)
}
function eclair(F, u, v, z, col = chocolate) {
  F.padded(u, v, z + 0.017, 0.038, 0.115, 0.034, crust, 0, 0.75)
  F.padded(u, v, z + 0.03, 0.032, 0.104, 0.014, col, 0, 0.7)
  times(4, (i) => F.box(u, v - 0.036 + i * 0.024, z + 0.0375, 0.024, 0.0035, 0.002, col === cream ? raspberry : cream, 0.5))
}
function muffin(F, u, v, z, r = 0.032) {
  F.sheet(36, 1, (i, j) => {
    const a = i * TAU,
      rad = r * (0.76 + 0.2 * j) * (1 + 0.03 * Math.sin(a * 18))
    return [u + Math.cos(a) * rad, v + Math.sin(a) * rad, z + 0.034 * j]
  }, paper, (i) => [Math.cos(i * TAU), Math.sin(i * TAU), 0])
  F.lathe(u, v, z + 0.032, smooth([[r * 0.96, 0], [r * 1.13, r * 0.25], [r * 0.85, r * 0.72], [0, r * 0.95]]), golden, 18)
  times(6, (i) => F.ball(u + Math.cos(i * 2.4) * r * 0.62, v + Math.sin(i * 2.4) * r * 0.62, z + 0.034 + r * 0.72, 0.006, 0.006, 0.005, material('54507a'), 6))
}
const bakes = [
  (F, u, v, z, i) => croissant(F, u, v, z, 0.35 + (i % 2) * 0.12),
  (F, u, v, z, i) => danish(F, u, v, z, i % 2 ? apricot : jam),
  (F, u, v, z, i) => eclair(F, u, v, z, i % 2 ? pistachio : chocolate),
  (F, u, v, z) => berryTart(F, u, v, z, 0.038),
  (F, u, v, z) => muffin(F, u, v, z),
  (F, u, v, z, i) => times(3, (k) => macaron(F, u, v, z + k * 0.034, [pistachio, material('f3e6c8'), material('ecd596')][(i + k) % 3], 0.024)),
  (F, u, v, z) => creamTart(F, u, v, z, 0.036),
  (F, u, v, z) => scone(F, u, v, z, 0.037),
]
// Lunch for the main case: salads in white bowls, sandwiches, rolls, crab cakes and fruit.
const leafTones = ['7f9a4d', '9db365', '5f7d3c', 'b9c77e'].map((c) => material(c, 6)),
  tomato = material('c9442f'),
  salmon = material('e8895f'),
  cheese = material('f3e3b0'),
  ham = material('e5a99a'),
  cucumber = material('d5e0a8')
function salad(F, u, v, z, kind) {
  const r = 0.07
  F.lathe(u, v, z, [[r * 0.5, 0], [r * 0.62, 0.006], [r * 0.95, 0.034], [r, 0.046], [r * 0.95, 0.045], [r * 0.7, 0.026]], porcelain, 24)
  F.lathe(u, v, z + 0.034, [[r * 0.93, 0], [r * 0.6, 0.012], [0, 0.017]], leafTones[2], 16)
  // Torn leaves, heaped and overlapping.
  times(20, (i) => {
    const a = i * 2.4,
      d = r * 0.86 * Math.sqrt((i + 0.4) / 20),
      t = a + 0.7
    const [x, y, q] = [u + Math.cos(a) * d, v + Math.sin(a) * d, z + 0.054 - (d / r) * 0.012]
    F.sheet(4, 3, (p, s) => {
      const [m, n] = [(p - 0.5) * 0.044, (s - 0.5) * 0.03 * (1 - 1.6 * (p - 0.5) ** 2)]
      return [x + m * Math.cos(t) - n * Math.sin(t), y + m * Math.sin(t) + n * Math.cos(t), q + 0.011 * Math.sin(p * 5 + i) + 0.007 * Math.cos(s * 6 + i)]
    }, leafTones[(i * 3 + kind) % 4], () => [0, 0, 1])
  })
  const top = [[tomato, cheese], [salmon, cucumber], [cheese, tomato], [crumb, cucumber]][kind % 4]
  times(9, (i) => {
    const a = i * 2.4 + 1,
      d = r * 0.62 * Math.sqrt((i + 0.3) / 9),
      col = top[i % 2]
    if (col === cucumber) F.lathe(u + Math.cos(a) * d, v + Math.sin(a) * d, z + 0.064, [[0.012, 0], [0.012, 0.003], [0, 0.003]], col, 12)
    else if (col === cheese || col === crumb) F.box(u + Math.cos(a) * d, v + Math.sin(a) * d, z + 0.067, 0.012, 0.012, 0.011, col, a)
    else F.ball(u + Math.cos(a) * d, v + Math.sin(a) * d, z + 0.067, 0.0105, 0.0105, 0.009, col, 8)
  })
}
// A filled baguette, laid front to back.
function baguette(F, u, v, z, i) {
  F.padded(u, v, z + 0.014, 0.05, 0.165, 0.028, crust, 0, 0.5)
  // One ruffled leaf of lettuce, showing along both sides.
  F.sheet(4, 14, (p, q) => [u + (p - 0.5) * 0.066, v + (q - 0.5) * 0.152, z + 0.031 + 0.0035 * Math.sin(q * 26 + i) * Math.abs(p * 2 - 1)], leafTones[(i * 3 + 1) % 4], () => [0, 0, 1])
  F.box(u, v, z + 0.036, 0.052, 0.146, 0.005, [ham, cheese][i % 2])
  F.box(u, v, z + 0.041, 0.05, 0.142, 0.005, [tomato, cream][i % 2])
  F.padded(u, v, z + 0.057, 0.052, 0.165, 0.034, golden, 0, 0.55)
}
// A split roll heaped with lobster.
function lobsterRoll(F, u, v, z) {
  for (const s of sides) F.padded(u + s * 0.019, v, z + 0.024, 0.02, 0.125, 0.046, golden, 0, 0.4)
  F.box(u, v, z + 0.012, 0.03, 0.118, 0.022, crumb)
  times(9, (k) => F.ball(u + 0.007 * Math.sin(k * 2.3), v - 0.05 + k * 0.0125, z + 0.045 + 0.004 * (k % 2), 0.0125, 0.011, 0.011, k % 3 ? salmon : cream, 8))
  times(4, (k) => F.box(u + 0.004 * Math.cos(k * 3), v - 0.036 + k * 0.024, z + 0.0585, 0.002, 0.009, 0.0015, leafTones[2], k))
}
function crabCake(F, u, v, z) {
  F.lathe(u, v, z, smooth([[0.034, 0], [0.04, 0.007], [0.039, 0.018], [0.03, 0.025], [0, 0.026]], 3), golden, 20)
  F.lathe(u, v, z + 0.025, [[0.014, 0], [0.01, 0.006], [0, 0.008]], cream, 12)
  F.box(u, v, z + 0.034, 0.003, 0.016, 0.002, leafTones[2], 0.6)
}
// A toasted club sandwich cut into triangles, standing on its crust.
function club(F, u, v, z, i) {
  const layers = [[crumb, 0.011], [leafTones[1], 0.004], [ham, 0.005], [crumb, 0.009], [tomato, 0.005], [cheese, 0.004], [crumb, 0.011]]
  let d = -0.0245
  for (const [col, t] of layers) {
    const grow = col === crumb ? 0 : 0.002
    for (const [k, s] of [[d, -1], [d + t, 1]]) F.sheet(1, 1, (p, q) => [u + (p - 0.5) * (0.1 + grow) * (1 - q), v + k, z + q * (0.058 + grow)], col, () => [0, s, 0])
    for (const s of sides) F.sheet(1, 1, (p, q) => [u + s * (0.05 + grow / 2) * (1 - q), v + d + t * p, z + q * (0.058 + grow)], col === crumb ? crust : col, () => [s, 0, 0.8])
    d += t
  }
}
function quiche(F, u, v, z) {
  shell(F, u, v, z, 0.044, 0.024)
  F.lathe(u, v, z + 0.019, [[0.041, 0], [0.02, 0.003], [0, 0.004]], cheese, 20)
  times(5, (k) => F.ball(u + Math.cos(k * 2.4) * 0.022, v + Math.sin(k * 2.4) * 0.022, z + 0.0225, 0.006, 0.005, 0.002, k % 2 ? tomato : leafTones[2], 6))
}
function fruitCup(F, u, v, z) {
  F.lathe(u, v, z, [[0.026, 0], [0.034, 0.062]], glass, 20)
  times(3, (k) => F.lathe(u, v, z + 0.003 + k * 0.016, [[0.025 + k * 0.002, 0], [0.027 + k * 0.002, 0.015], [0, 0.0155]], [raspberry, cheese, pistachio][k], 16))
  times(6, (k) => F.ball(u + Math.cos(k * 1.05) * 0.018, v + Math.sin(k * 1.05) * 0.018, z + 0.055, 0.01, 0.01, 0.009, [raspberry, pistachio, cheese][k % 3], 8))
}
// What goes on each tray: how it is drawn, how many across and deep, and how far apart.
const lunch = [
  [[salad, 3, 2, 0.162, 0.17], [salad, 3, 2, 0.162, 0.17], [salad, 3, 2, 0.162, 0.17], [salad, 3, 2, 0.162, 0.17]],
  [[baguette, 6, 2, 0.08, 0.19], [club, 4, 4, 0.12, 0.085], [lobsterRoll, 6, 2, 0.078, 0.15], [baguette, 6, 2, 0.08, 0.19]],
  [[quiche, 4, 3, 0.115, 0.108], [fruitCup, 5, 3, 0.092, 0.1], [crabCake, 5, 3, 0.096, 0.1], [club, 4, 3, 0.12, 0.09]],
]
// Whole cakes for the domes.
const cakes = [
  (F, u, v, z) => {
    // Victoria sponge with berries
    for (const h of [0, 0.045]) F.lathe(u, v, z + h, [[0.092, 0], [0.095, 0.006], [0.095, 0.032], [0.09, 0.036], [0, 0.037]], h ? golden : crust, 30)
    F.lathe(u, v, z + 0.034, [[0.096, 0], [0.098, 0.007], [0.095, 0.013]], cream, 30)
    F.lathe(u, v, z + 0.081, [[0.082, 0], [0.076, 0.006], [0, 0.008]], cream, 24)
    times(13, (i) => berry(F, u + Math.cos(i * 2.4) * 0.0185 * Math.sqrt(i * 1.3), v + Math.sin(i * 2.4) * 0.0185 * Math.sqrt(i * 1.3), z + 0.086, 0.012))
  },
  (F, u, v, z) => times(8, (i) => croissant(F, u + (i < 5 ? Math.cos(i * 1.257) * 0.066 : Math.cos(i * 2.1) * 0.03), v + (i < 5 ? Math.sin(i * 1.257) * 0.066 : Math.sin(i * 2.1) * 0.03), z + (i < 5 ? 0 : 0.043), i * 1.257 + 1.57, 0.92)),
  (F, u, v, z) => {
    // Bundt with a white glaze
    const ring = (lo, hi, col, grow) => F.sheet(54, 9, (i, j) => {
      const a = i * TAU,
        b = lo + (hi - lo) * j,
        r = 0.04 * (1 + 0.11 * Math.abs(Math.sin(a * 6))) + grow
      return [u + Math.cos(a) * (0.055 + Math.cos(b) * r), v + Math.sin(a) * (0.055 + Math.cos(b) * r), z + 0.036 + Math.sin(b) * (0.048 + grow)]
    }, col, (i, j) => {
      const a = i * TAU,
        b = lo + (hi - lo) * j
      return [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)]
    })
    ring(-0.7, pi + 0.7, golden, 0)
    ring(0.75, pi - 0.55, cream, 0.0025)
  },
  (F, u, v, z) => times(9, (i) => scone(F, u + (i < 6 ? Math.cos(i * 1.047) * 0.07 : Math.cos(i * 2.1) * 0.034), v + (i < 6 ? Math.sin(i * 1.047) * 0.07 : Math.sin(i * 2.1) * 0.034), z + (i < 6 ? 0 : 0.053), 0.034)),
  (F, u, v, z) => {
    // Lemon tart
    shell(F, u, v, z, 0.1, 0.034)
    F.lathe(u, v, z + 0.026, [[0.092, 0], [0.05, 0.003], [0, 0.004]], material('f3d568'), 28)
    times(10, (i) => F.lathe(u + Math.cos(i * 0.628) * 0.074, v + Math.sin(i * 0.628) * 0.074, z + 0.028, [[0.013, 0], [0.014, 0.006], [0.006, 0.018], [0, 0.024]], cream, 10))
  },
  (F, u, v, z) => times(8, (i) => muffin(F, u + (i < 5 ? Math.cos(i * 1.257) * 0.072 : Math.cos(i * 2.1) * 0.036), v + (i < 5 ? Math.sin(i * 1.257) * 0.072 : Math.sin(i * 2.1) * 0.036), z + (i < 5 ? 0 : 0.058), 0.03)),
  (F, u, v, z) => {
    // Chocolate layer cake
    times(3, (i) => {
      F.lathe(u, v, z + i * 0.034, [[0.088, 0], [0.09, 0.004], [0.09, 0.024], [0.087, 0.027], [0, 0.027]], chocolate, 28)
      F.lathe(u, v, z + 0.026 + i * 0.034, [[0.089, 0], [0.091, 0.005], [0.088, 0.009], [0, 0.0095]], cream, 28)
    })
    times(8, (i) => berry(F, u + Math.cos(i * 0.785) * 0.066, v + Math.sin(i * 0.785) * 0.066, z + 0.104, 0.011))
  },
]
function cakeDome(F, u, v, z, kind) {
  F.lathe(u, v, z, [[0.075, 0], [0.076, 0.006], ...smooth([[0.055, 0.016], [0.022, 0.04], [0.02, 0.07], [0.045, 0.092]]), [0.148, 0.1], [0.156, 0.104], [0.156, 0.112], [0.148, 0.114], [0, 0.112]], porcelain, 36)
  const top = z + 0.114
  cakes[kind % cakes.length](F, u, v, top)
  const h = 0.158
  F.lathe(u, v, top, [[0.131, 0], [0.131, h], ...smooth([[0.13, h + 0.012], [0.118, h + 0.045], [0.088, h + 0.072], [0.045, h + 0.087], [0.012, h + 0.091]], 3)], glass, 40)
  const lip = []
  times(33, (i) => lip.push([u + Math.cos((i / 32) * TAU) * 0.131, v + Math.sin((i / 32) * TAU) * 0.131, top + 0.004]))
  F.cord(lip, 0.0032, material('edf2ec'), 6)
  F.lathe(u, v, top + h + 0.089, smooth([[0.009, 0], [0.008, 0.012], [0.019, 0.026], [0.017, 0.042], [0, 0.049]]), material('e6eee8', 3), 16)
}

// ---- Afternoon tea ----
export function teaStand(F, u, v, z, k = 1) {
  const R = 0.15 * k,
    H = 0.31 * k
  // A brass arch with scrolled feet and a carrying ring.
  const arch = [[u - R - 0.022 * k, v, z + 0.006], [u - R - 0.012 * k, v, z + 0.004], [u - R, v, z + 0.02 * k], [u - R, v, z + H * 0.5]]
  times(17, (i) => {
    const a = pi - (i / 16) * pi
    arch.push([u + Math.cos(a) * R, v, z + H + Math.sin(a) * R * 0.84])
  })
  arch.push([u + R, v, z + H * 0.5], [u + R, v, z + 0.02 * k], [u + R + 0.012 * k, v, z + 0.004], [u + R + 0.022 * k, v, z + 0.006])
  F.cord(arch, 0.0048 * k, brass, 8)
  const top = z + H + R * 0.84
  F.lathe(u, v, top - 0.01 * k, scaled([[0.006, 0], [0.012, 0.008], [0.009, 0.016], [0.006, 0.026], [0, 0.028]], k), brass, 12)
  const ring = []
  times(21, (i) => ring.push([u + Math.cos((i / 20) * TAU) * 0.027 * k, v, top + 0.042 * k + Math.sin((i / 20) * TAU) * 0.027 * k]))
  F.cord(ring, 0.0036 * k, brass, 7)
  const tiers = [[0.03, 0.138], [0.155, 0.128], [0.272, 0.116]].map(([h, r]) => [z + h * k, r * k])
  tiers.forEach(([h, r], n) => {
    F.lathe(u, v, h, plate(r), porcelain, 36)
    const edge = []
    times(33, (i) => edge.push([u + Math.cos((i / 32) * TAU) * r, v + Math.sin((i / 32) * TAU) * r, h + 0.021]))
    F.cord(edge, 0.0022 * k, brass, 5)
    const under = []
    times(25, (i) => under.push([u + Math.cos((i / 24) * TAU) * r * 0.86, v + Math.sin((i / 24) * TAU) * r * 0.86, h + 0.005]))
    F.cord(under, 0.003 * k, brass, 5)
    for (const s of sides) {
      F.cord([[u + s * r * 0.86, v, h + 0.004], [u + s * R, v, h + 0.004]], 0.0034 * k, brass, 6)
      F.ball(u + s * R, v, h + 0.004, 0.0085 * k, 0.0085 * k, 0.0085 * k, brass, 8)
    }
    // Brace front and back, so the plate sits in a cradle.
    if (!n) for (const s of sides) F.ball(u, v + s * r * 0.8, z + 0.011, 0.008, 0.008, 0.011, brass, 8)
  })
  const [a, b, c] = tiers.map(([h]) => h + 0.0095)
  const fills = [material('efcf59'), material('8fae62'), material('e98f68'), material('8fae62'), material('efcf59'), material('e98f68')]
  fills.forEach((col, i) => sandwich(F, u + (-0.078 + i * 0.031) * k, v + 0.004 * Math.cos(i * 2), a, col, 0.1 * Math.sin(i * 2.2)))
  times(9, (i) => F.petal([u + (-0.03 + i * 0.008) * k, v + 0.012 * Math.cos(i * 2), a + 0.041 + 0.004 * (i % 3)], [0.3 * Math.cos(i * 2), 0.3 * Math.sin(i * 2), 0.9], 0.0085, i, shade(foliage, vary(0.9, 1.4))))
  times(4, (i) => scone(F, u + Math.cos(i * 1.571 + 0.6) * 0.056 * k, v + Math.sin(i * 1.571 + 0.6) * 0.056 * k, b, 0.0345 * k, i % 2 === 0))
  berryTart(F, u - 0.055 * k, v + 0.03 * k, c, 0.031 * k)
  glazedDome(F, u + 0.012 * k, v + 0.055 * k, c, 0.027 * k, chocolate)
  operaCake(F, u + 0.068 * k, v + 0.018 * k, c)
  creamTart(F, u + 0.028 * k, v - 0.042 * k, c, 0.028 * k)
  glazedDome(F, u - 0.036 * k, v - 0.045 * k, c, 0.025 * k, jam)
  macaron(F, u + 0.01 * k, v + 0.003 * k, c, pistachio, 0.018 * k)
}
function goldLine(F, u, v, z, r, t = 0.0014) {
  const loop = []
  times(25, (i) => loop.push([u + Math.cos((i / 24) * TAU) * r, v + Math.sin((i / 24) * TAU) * r, z]))
  F.cord(loop, t, brass, 3)
}
export function teacup(F, u, v, z, turn = 0, tea = true) {
  F.lathe(u, v, z, plate(0.073), porcelain, 24)
  goldLine(F, u, v, z + 0.021, 0.0725)
  const cup = z + 0.009
  F.lathe(u, v, cup, [[0.021, 0], [0.022, 0.005], ...smooth([[0.018, 0.009], [0.031, 0.024], [0.039, 0.043], [0.044, 0.058]], 2), [0.042, 0.058], [0.037, 0.045]], porcelain, 24)
  goldLine(F, u, v, cup + 0.058, 0.0432)
  if (tea) F.lathe(u, v, cup + 0.049, [[0.039, 0], [0, 0.0005]], material('8a4d22'), 22)
  else F.lathe(u, v, cup + 0.012, [[0.033, 0], [0, 0.0005]], porcelain, 22)
  const c = Math.cos(turn),
    s = Math.sin(turn),
    ear = []
  times(11, (i) => {
    const a = pi / 2 - (i / 10) * pi,
      r = 0.037 + 0.02 * Math.cos(a)
    ear.push([u + c * r, v + s * r, cup + 0.033 + 0.017 * Math.sin(a)])
  })
  F.cord(ear, 0.0027, porcelain, 6)
  F.cord([[u - s * 0.052 - c * 0.03, v + c * 0.052 - s * 0.03, z + 0.018], [u - s * 0.056 + c * 0.03, v + c * 0.056 + s * 0.03, z + 0.019]], 0.0018, brass, 5)
  F.ball(u - s * 0.057 + c * 0.038, v + c * 0.057 + s * 0.038, z + 0.019, 0.009, 0.006, 0.002, brass, 8)
}
export function teapot(F, u, v, z, turn = 0) {
  const c = Math.cos(turn),
    s = Math.sin(turn),
    p = (x, h) => [u + c * x, v + s * x, z + h]
  F.lathe(u, v, z, [[0.042, 0], [0.043, 0.007], ...smooth([[0.036, 0.012], [0.066, 0.04], [0.077, 0.075], [0.062, 0.115], [0.041, 0.133]], 4)], porcelain, 34)
  goldLine(F, u, v, z + 0.133, 0.0415, 0.002)
  goldLine(F, u, v, z + 0.004, 0.0435, 0.002)
  F.lathe(u, v, z + 0.133, smooth([[0.041, 0], [0.034, 0.014], [0.014, 0.023], [0, 0.024]]), porcelain, 24)
  F.lathe(u, v, z + 0.156, smooth([[0.006, 0], [0.005, 0.007], [0.012, 0.016], [0.009, 0.026], [0, 0.031]]), brass, 14)
  F.cord([p(0.062, 0.05), p(0.09, 0.062), p(0.108, 0.094), p(0.122, 0.128), p(0.138, 0.139)], 0.0165, porcelain, 12, 0.5)
  const ear = []
  times(13, (i) => {
    const a = pi / 2 + (i / 12) * pi
    ear.push(p(-0.052 + 0.062 * Math.cos(a), 0.077 + 0.041 * Math.sin(a)))
  })
  F.cord(ear, 0.0056, brass, 8)
}
function napkin(F, u, v, z, turn = 0, col = sage) {
  F.box(u, v, z + 0.004, 0.103, 0.188, 0.008, col, turn)
  F.padded(u, v, z + 0.011, 0.1, 0.186, 0.0085, col, turn, 0.16)
  const c = Math.cos(turn),
    s = Math.sin(turn),
    p = (x, y, h) => [u + x * c - y * s, v + x * s + y * c, z + h]
  F.cord([p(-0.017, -0.07, 0.018), p(-0.017, 0.02, 0.018)], 0.0024, brass, 5)
  for (const t of [-1.5, -0.5, 0.5, 1.5]) F.cord([p(-0.017 + t * 0.0045, 0.022, 0.018), p(-0.017 + t * 0.0045, 0.062, 0.018)], 0.0013, brass, 4)
  F.cord([p(-0.0245, 0.021, 0.018), p(-0.0095, 0.021, 0.018)], 0.002, brass, 4)
  F.cord([p(0.018, -0.07, 0.018), p(0.018, 0.026, 0.018)], 0.0022, brass, 5)
  F.ball(...p(0.018, 0.042, 0.018), 0.0095, 0.0155, 0.0025, brass, 10)
}
function preserve(F, u, v, z, col) {
  F.lathe(u, v, z, scaled(bowl(0.036), 1), porcelain, 22)
  F.lathe(u, v, z + 0.017, smooth([[0.0325, 0], [0.024, 0.005], [0, 0.009]]), col, 18)
}

// ---- Seating ----
export function cushion(F, u, v, z, size, col, turn = 0, lean = 0.3) {
  const c = Math.cos(turn),
    s = Math.sin(turn)
  for (const side of sides)
    F.sheet(12, 12, (i, j) => {
      const a = i * 2 - 1,
        b = j * 2 - 1,
        pinch = 1 - 0.09 * (1 - a * a) * b * b - 0,
        x = a * (1 - 0.09 * (1 - b * b)) * size * 0.5,
        h = b * pinch * size * 0.5
      const puff = 0.078 * Math.pow(Math.max(0, (1 - a * a) * (1 - b * b)), 0.42) * side
      const y = puff * Math.cos(lean) - h * Math.sin(lean),
        up = h * Math.cos(lean) + puff * Math.sin(lean)
      return [u + x * c - y * s, v + x * s + y * c, z + size * 0.47 + up]
    }, col, () => [-s * side, c * side, 0.2 * side])
}
// Every table in the room is the same: a square marble top on a brass column, so any two can slide together.
function squareTable(T, z, w, d) {
  T.solid(0, 0, w, d)
  squareTop(T, z, w, d)
  T.box(0, 0, z - 0.048, w - 0.2, d - 0.2, 0.016, brass)
  T.lathe(0, 0, 0, smooth([[0.235, 0], [0.235, 0.012], [0.21, 0.022], [0.06, 0.036], [0.036, 0.07]], 3), brass, 40)
  T.tube(0, 0, z / 2, 0.034, z - 0.1, brass, 0.034, 28)
}
// A marble bar under the windows, with one row of upholstered stools looking out to the garden.
const COUNTER = 0.915
// A square marble top with softly rounded corners.
function squareTop(F, z, w, d, t = 0.036, r = 0.05) {
  const edge = (i) => {
      const k = Math.round(i * 32) % 32,
        q = Math.floor(k / 8),
        a = ((q + (k % 8) / 7) * pi) / 2,
        [su, sv] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][q]
      return [su * (w / 2 - r) + r * Math.cos(a), sv * (d / 2 - r) + r * Math.sin(a), Math.cos(a), Math.sin(a)]
    },
    e = 0.004
  F.sheet(32, 1, (i, j) => { const [u, v, a, b] = edge(i); return [(u - a * e) * j, (v - b * e) * j, z] }, marble, () => [0, 0, 1])
  for (const [k0, z0, k1, z1, up] of [[e, z, 0, z - e, 1], [0, z - e, 0, z - t, 0]])
    F.sheet(32, 1, (i, j) => { const [u, v, a, b] = edge(i), k = k0 + (k1 - k0) * j; return [u - a * k, v - b * k, z0 + (z1 - z0) * j] }, marble, (i) => { const [, , a, b] = edge(i); return [a, b, up] })
  F.box(0, 0, z - t + 0.001, w - 0.03, d - 0.03, 0.002, marble)
}
function windowBar(wood) {
  const [x0, x1, y, z] = [41.2, 43.98, 40.95, COUNTER],
    F = at((x0 + x1) / 2, y),
    w = x1 - x0
  F.solid(0, 0.05, w, 0.5)
  F.box(0, 0, z - 0.02, w, 0.5, 0.04, marble)
  F.box(0, 0.0, z - 0.05, w - 0.04, 0.44, 0.022, shade(estate, 1.05))
  // Green panelling down to the floor, and a bracket between every pair of stools.
  const E = at((x0 + x1) / 2, 41.14, pi)
  E.box(0, 0, z / 2 - 0.02, w, 0.05, z - 0.05, estate)
  E.box(0, 0.032, 0.09, w, 0.02, 0.18, shade(estate, 1.05))
  const n = 2,
    step = w / n
  times(n, (i) => {
    const u = -w / 2 + (i + 0.5) * step
    for (const [k, t, d] of [[0, 0.024, 0.016], [0.04, 0.009, 0.008]])
      for (const s of sides) {
        E.box(u + s * ((step - 0.2) / 2 - k), 0.025 + d / 2, 0.51, t, d, 0.5 - 2 * k, shade(estate, 1.12))
        E.box(u, 0.025 + d / 2, 0.51 + s * (0.25 - k), step - 0.2 - 2 * k, d, t, shade(estate, 1.12))
      }
    if (i) E.box(-w / 2 + i * step, 0.13, z - 0.125, 0.05, 0.24, 0.16, estate)
  })
  const seats = 4
  times(seats, (i) => {
    const x = x0 + 0.44 + (i * (w - 0.88)) / (seats - 1)
    tubStool(x, 40.42, 0.06 * Math.sin(i * 2.1), { inside: greenVelvet, outside: i % 2 ? greenVelvet : leafPrint, seat: greenVelvet, wood, h: 0.61 })
    if (i % 3 === 1) teacup(F, x - (x0 + x1) / 2 + 0.08, -0.08, z, 0.4)
    if (i % 3 !== 1 && i % 2) napkin(F, x - (x0 + x1) / 2, -0.09, z, 0.04, i % 4 === 1 ? sage : linen)
  })
  // Glass lamps on the piers between the windows, and flowers between the lamps.
  barLamp(F, 41.45 - (x0 + x1) / 2, 0.07, z)
  garden(F, 42.6 - (x0 + x1) / 2, 0.06, z, 0.8)
}
// Under the other three windows, a counter-height bench faces six tables for two. The tables
// stand in pairs, and each pair slides together into a table for four.
function windowBench(wood) {
  // A banquette at regular height, with tub chairs across from it.
  const [x0, x1] = [30.75, 40.95],
    c = (x0 + x1) / 2,
    F = at(c, 41.13, pi),
    z = TABLE
  bench(F, x0 - c, x1 - c, [[-4.58, 4], [-3.2, 2], [-1.75, 4], [-0.2, 2], [1.4, 4], [2.9, 2], [4.55, 4]])
  for (const x of [33.75, 37.25]) twinSconce(at(x, 41.14, pi), 0, 1.98, true)
  const looks = [
    { inside: creamVelvet, outside: leafPrint, seat: greenVelvet },
    { inside: greenVelvet },
    { inside: creamVelvet },
  ]
  ;[32, 35.5, 39].forEach((window, i) => {
    // The middle pair is shown joined, and laid for afternoon tea.
    const joined = i === 1
    if (joined) teaStand(at(window, 40.17), 0, 0.02, z, 0.9)
    for (const s of sides) {
      const x = window + s * (joined ? 0.402 : 0.64),
        T = at(x, 40.17, pi)
      squareTable(T, z, 0.8, 0.7)
      if (s < 0 && !joined) garden(T, -0.2, -0.03, z, 0.62)
      if (!joined) card(T, s < 0 ? 0.16 : -0.2, -0.03, z)
      teacup(T, joined ? -s * 0.12 : 0.02, -0.21, z, 0.4)
      teacup(T, joined ? -s * 0.12 : -0.04, 0.2, z, 2.4)
      tubChair(x + s * 0.01, 39.31, -0.06 * s, { ...looks[(i + (s > 0 ? 1 : 0)) % 3], wood })
    }
  })
}
function barLamp(F, u, v, z) {
  F.lathe(u, v, z, [[0.075, 0], [0.075, 0.012], [0.03, 0.016]], brass, 28)
  F.lathe(u, v, z + 0.014, smooth([[0.05, 0], [0.078, 0.05], [0.082, 0.12], [0.055, 0.2], [0.028, 0.24]], 4), glass, 32)
  F.lathe(u, v, z + 0.25, [[0.03, 0], [0.03, 0.012], [0.008, 0.02], [0.008, 0.09]], brass, 18)
  F.lathe(u, v, z + 0.31, [[0.165, 0], [0.105, 0.2]], glow, 36)
  for (const [r, h] of [[0.166, 0], [0.106, 0.196]]) F.lathe(u, v, z + 0.31 + h, [[r, 0], [r, 0.006]], linen, 32)
  F.light(u, v - 0.02, z + 0.34, 0.9, 2.4)
}
// A counter stool with a low curved back, dark wood legs and a brass foot ring.
function barStool(x, y, turn, wood, inside, outside, seat) {
  const F = at(x, y, turn),
    h = 0.7
  F.solid(0, 0, 0.42, 0.4)
  for (const s of sides) for (const t of sides) F.cord([[s * 0.14, t * 0.13, h - 0.07], [s * 0.165, t * 0.155, 0.35], [s * 0.195, t * 0.185, 0]], 0.0165, wood, 8, 0.8)
  const foot = []
  times(21, (i) => { const a = (i / 20) * TAU; foot.push([0.225 * Math.cos(a), 0.215 * Math.sin(a), 0.24]) })
  F.cord(foot, 0.009, brass, 8)
  F.lathe(0, 0, h - 0.085, [[0, 0], [0.2, 0], [0.212, 0.012], [0.212, 0.03]], wood, 32)
  F.lathe(0, 0, h - 0.055, smooth([[0.205, 0], [0.222, 0.02], [0.222, 0.055], [0.19, 0.078], [0, 0.088]], 3), seat, 36)
  const reach = 1.75,
    high = (q) => 0.985 - 0.13 * Math.abs(q) ** 2.4,
    wall = (q, t, d) => {
      const a = q * reach,
        z = h - 0.05 + (high(q) - h + 0.05) * t,
        r = 0.218 + 0.028 * t + d
      return [Math.sin(a) * r, -Math.cos(a) * r, z]
    }
  for (const [d, col] of [[0.02, outside], [-0.014, inside]])
    F.sheet(26, 6, (i, j) => wall(unit(i) * 2 - 1, j, d), col, (i) => [Math.sin((i * 2 - 1) * reach) * d, -Math.cos((i * 2 - 1) * reach) * d, 0])
  F.cord([wall(-1, 0, 0.003), wall(-1, 0.5, 0.003), ...Array.from({ length: 23 }, (_, i) => wall(i / 11 - 1, 1, 0.003)), wall(1, 0.5, 0.003), wall(1, 0, 0.003)], 0.02, wood, 8)
  times(17, (i) => F.ball(...wall((i - 8) / 8.6, 0.86, 0.021), 0.0055, 0.0055, 0.0055, brass, 5))
}
function banquette(F, from, to, pillows) {
  const w = to - from,
    mid = (from + to) / 2
  F.solid(mid, 0.33, w, 0.68)
  F.box(mid, 0.33, 0.215, w, 0.6, 0.17, shade(velvet, 0.86))
  F.box(mid, 0.06, 0.6, w, 0.1, 0.74, shade(velvet, 0.8))
  const seats = Math.round(w / 0.95)
  times(seats, (i) => {
    const u = from + ((i + 0.5) * w) / seats
    F.padded(u, 0.4, 0.383, w / seats - 0.006, 0.56, 0.185, velvet, 0, 0.2)
  })
  const flutes = Math.round(w / 0.142)
  times(flutes, (i) => F.padded(from + ((i + 0.5) * w) / flutes, 0.115, 0.715, w / flutes + 0.004, 0.15, 0.53, shade(velvet, 1.02), 0, 0.42))
  F.padded(mid, 0.082, 0.985, w + 0.012, 0.17, 0.056, velvet, 0, 0.16)
  // A moulded wood rail on turned bun feet, in the same tone as the chairs.
  F.box(mid, 0.59, 0.147, w - 0.02, 0.075, 0.034, honey)
  F.box(mid, 0.6, 0.171, w - 0.012, 0.08, 0.014, honey)
  const legs = Math.round(w / 1.3) + 1
  times(legs, (i) => {
    for (const v of [0.09, 0.56]) F.lathe(from + 0.12 + ((w - 0.24) * i) / (legs - 1), v, 0, smooth([[0.02, 0], [0.034, 0.008], [0.045, 0.034], [0.042, 0.058], [0.025, 0.078], [0.022, 0.088], [0.036, 0.096], [0.038, 0.108], [0.03, 0.116], [0.032, 0.132]], 2), honey, 18)
  })
  pillows.forEach(([u, k]) => {
    cushion(F, u, 0.27, 0.465, 0.42, k % 2 ? forest : softDamask, 0.12, 0.32)
    if (k > 1) cushion(F, u + 0.27, 0.33, 0.465, 0.36, softDamask, -0.16, 0.36)
  })
}

// ---- The marble counter ----
const black = material('23221f', 6)
// A low porcelain bowl of garden flowers in pink, coral, butter yellow, lavender and cream.
// ---- The kitchen shelves ----
// A lidded glass jar filled with one kind of fruit.
const fruits = {
  lemon: ['d4b356', 0.0235, 1.22],
  orange: ['bf7633', 0.0285, 1],
  lime: ['74843f', 0.0235, 1.1],
  apple: ['8a332a', 0.0295, 1],
  plum: ['46303a', 0.0235, 1.05],
  pear: ['a5a566', 0.027, 1],
  cherry: ['5e1d20', 0.0155, 1],
  apricot: ['cf9a62', 0.025, 1],
}
export function fruitJar(F, u, v, z, kind, k = 1) {
  const [hex, r, long] = fruits[kind],
    col = material(hex, 50),
    [R, H] = [0.082 * k, 0.225 * k]
  F.lathe(u, v, z, [[0, 0.003], [R * 0.94, 0.003], [R, 0.012], [R, H], [R * 0.9, H + 0.014], [R * 0.9, H + 0.022]], glass, 30)
  F.lathe(u, v, z + H + 0.02, [[R * 0.97, 0], [R * 0.97, 0.02], [R * 0.92, 0.024], [0, 0.024]], shelfWood, 28)
  F.ball(u, v, z + H + 0.054, 0.014, 0.014, 0.013, shelfWood, 12)
  const rise = r * 1.55,
    layers = Math.floor((H * 0.94 - r) / rise)
  times(layers, (n) => {
    const ring = R - r * Math.max(1, long * 0.94) - 0.003,
      m = Math.max(3, Math.floor((TAU * ring) / (r * 2.02)))
    times(m, (i) => {
      const a = ((i + (n % 2) * 0.5) / m) * TAU + n * 0.21,
        [x, y, h] = [u + Math.cos(a) * ring, v + Math.sin(a) * ring, z + 0.006 + r + n * rise]
      F.ball(x, y, h, r * (i % 2 ? long : 1), r * (i % 2 ? 1 : long), r * 0.97, shade(col, vary(0.93, 1.05)), 10)
      if (kind === 'pear') F.ball(x, y, h + r * 0.75, r * 0.55, r * 0.55, r * 0.7, col, 8)
    })
    if (n === layers - 1) F.ball(u, v, z + r + n * rise + 0.012, r, r, r * 0.97, col, 10)
  })
}
// A pot of living herbs: basil, rosemary, thyme, mint or chives.
export function herbPot(F, u, v, z, kind, k = 1) {
  const clay = kind % 2 ? material('f3eee2') : material('a98a72')
  F.lathe(u, v, z, scaled([[0.05, 0], [0.066, 0.085], [0.073, 0.087], [0.073, 0.108], [0.064, 0.108], [0.062, 0.096], [0, 0.096]], k), clay, 26)
  F.lathe(u, v, z + 0.094 * k, [[0.062 * k, 0], [0, 0.004]], material('4a3a2c'), 18)
  const up = z + 0.095 * k,
    [hex, stems, tall, spread, leaf, wide, pairs] = [
      ['6f9a45', 13, 0.13, 0.075, 0.056, 0.036, 4],
      ['6d8463', 17, 0.2, 0.06, 0.03, 0.005, 12],
      ['8aa464', 26, 0.09, 0.095, 0.016, 0.01, 6],
      ['5c9550', 14, 0.15, 0.085, 0.045, 0.027, 5],
      ['7ba250', 30, 0.2, 0.05, 0, 0, 0],
    ][kind].map((n, i) => (i === 1 && k < 0.75 ? Math.round(n * 0.7) : n))
  // The small pots on the tables carry fewer stems.
  times(stems, (i) => {
    const a = i * 2.4,
      q = Math.sqrt((i + 0.3) / stems),
      rise = tall * vary(0.75, 1.08) * (1 - 0.25 * q * q) * k
    const point = (t) => [u + Math.cos(a) * (0.02 * q + spread * q * t * t) * k, v + Math.sin(a) * (0.02 * q + spread * q * t * t) * k, up + rise * t]
    F.cord([0, 0.5, 1].map(point), (pairs ? 0.0016 : 0.0021) * k, shade(material(hex), vary(0.8, 1.05)), 5)
    times(pairs, (j) => {
      const p = point(0.25 + (0.75 * (j + 1)) / pairs)
      for (const t of sides) F.blade(p[0], p[1], p[2], leaf * k, wide * k, a + t * 1.4 + j * 1.3, vary(0.05, 0.75), shade(material(hex), vary(0.78, 1.16)))
    })
  })
}
// A pastry case standing on the marble counter: a front of glass leaning gently back, slim
// brass divisions, and three lit levels inside.
const tin = material('d8d9d4', 3),
  slate = material('5b5c55'),
  board = material('b08d66', 2)
function pastryCase(F, u, w, side, z = TOP) {
  const [h, front, back, crest] = [0.6, 0.335, -0.335, 0.2],
    lanes = w < 1.4 ? 2 : 3,
    lane = w / lanes
  const sweep = (t, off = 0) => [front + (crest - front) * t + off, z + h * t]
  F.box(u, 0, z + 0.004, w - 0.01, front - back, 0.01, tin)
  // The leaning front, glass at each end, and a glass top.
  F.sheet(6, 8, (i, j) => { const [y, q] = sweep(j); return [u + (i - 0.5) * (w - 0.01), y, q] }, glass, () => [0, 0.976, 0.22])
  for (const s of sides) F.sheet(4, 8, (i, j) => { const [y, q] = sweep(j); return [u + s * (w / 2 - 0.004), back + (y - back) * i, q] }, glass, () => [s, 0, 0])
  F.sheet(6, 3, (i, j) => [u + (i - 0.5) * (w - 0.01), back + (crest - back) * j, z + h], glass, () => [0, 0, 1])
  for (const n of [0, lanes]) {
    const x = u - w / 2 + 0.009 + ((w - 0.018) * n) / lanes
    F.cord([sweep(0, 0.002), sweep(0.5, 0.002), sweep(1, 0.002)].map(([y, q]) => [x, y, q]), 0.009, brass, 10)
    F.box(x, back, z + h / 2, 0.018, 0.018, h, brass)
    F.box(x, (back + crest) / 2, z + h, 0.018, crest - back, 0.016, brass)
  }
  for (const [y, q] of [[front + 0.002, z + 0.009], [crest, z + h], [back, z + h], [back, z + 0.009]]) F.box(u, y, q, w, 0.02, 0.02, brass)
  F.box(u, crest - 0.022, z + h - 0.012, w - 0.05, 0.016, 0.008, glow)
  // Sliding glass doors for the staff.
  F.sheet(4, 4, (i, j) => [u + (i - 0.5) * w, back, z + h * j], glass, () => [0, -1, 0])
  // Two glass shelves on slim brackets, each shallower than the one below.
  const levels = [[z + 0.012, 0.0, 0.6], [z + 0.235, -0.03, 0.5], [z + 0.425, -0.055, 0.44]]
  levels.forEach(([q, y, d], n) => {
    if (n) {
      F.sheet(4, 2, (i, j) => [u + (i - 0.5) * (w - 0.03), y + (j - 0.5) * d, q], glass, () => [0, 0, 1])
      F.box(u, y + d / 2, q - 0.004, w - 0.03, 0.006, 0.012, tin)
      F.box(u, y + d / 2 - 0.02, q - 0.012, w - 0.06, 0.01, 0.006, glow)
      for (let k = 0; k <= lanes; k++) F.box(u - w / 2 + 0.015 + ((w - 0.03) * k) / lanes, y - 0.02, q - 0.01, 0.008, d - 0.06, 0.014, brass)
    }
    times(3, (k) => F.light(u + ((k - 1) * w) / 3, y + d / 2 - 0.08, q + 0.16, 0.36, 0.55))
    times(lanes, (k) => {
      const mid = u - w / 2 + lane * (k + 0.5),
        tray = [porcelain, board, slate][(k + n + side) % 3],
        deep = Math.min(d - 0.08, 0.4)
      F.box(mid, y, q + 0.009, lane - 0.07, deep, 0.012, tray)
      const up = q + 0.0155
      const slot = (side * 2 + k) % 4,
        [draw, across, rows, du, dv] = lunch[n][slot]
      times(rows, (r) => times(across, (i) => draw(F, mid + (i - (across - 1) / 2) * du + vary(-0.003, 0.003), y - 0.012 + (r - (rows - 1) / 2) * dv + vary(-0.003, 0.003), up, n ? i + r : slot)))
      // A small card in a brass holder names each one.
      F.box(mid, y + d / 2 - 0.012, q + 0.03, 0.062, 0.002, 0.036, paper)
      for (const g of [0.006, -0.004]) F.box(mid, y + d / 2 - 0.0105, q + 0.03 + g, 0.036, 0.0008, 0.0022, slate)
      F.box(mid, y + d / 2 - 0.012, q + 0.01, 0.066, 0.008, 0.005, agedBrass)
    })
  })
}
// A flat screen leaning back on its stand. `s` is the way it faces along v.
function tablet(F, u, v, z, w, h, s, lean, col, screen) {
  const [c, d] = [Math.cos(lean), Math.sin(lean)],
    on = (x, y, off) => [u + x, v + s * (off * c - y * d), z + y * c + off * d],
    pane = (x0, x1, y0, y1, off, m, dir = 1) => F.sheet(1, 1, (i, j) => on(x0 + (x1 - x0) * i, y0 + (y1 - y0) * j, off), m, () => [0, dir * s * c, dir * d])
  pane(-w / 2, w / 2, 0, h, 0.007, col)
  pane(-w / 2, w / 2, 0, h, -0.007, col, -1)
  F.cord([on(-w / 2, 0, 0), on(w / 2, 0, 0), on(w / 2, h, 0), on(-w / 2, h, 0), on(-w / 2, 0, 0)].flatMap((p, i, l) => (i ? [l[i - 1].map((q, k) => q + (p[k] - q) * 0.98), p] : [p])), 0.0072, col, 8)
  pane(-w / 2 + 0.01, w / 2 - 0.01, 0.01, h - 0.01, 0.0078, screen)
  return pane
}
// Square Register: the team's screen on its stand, and the guest's card display beside it.
function squareRegister(F, u, v, z) {
  const body = material('4b4d4a'),
    white = material('f7f8f6', 4),
    ink = material('3a3b39'),
    grey = material('d5d8d3', 4)
  F.padded(u, v - 0.02, z + 0.012, 0.2, 0.15, 0.024, body, 0, 0.3)
  F.box(u, v - 0.005, z + 0.06, 0.09, 0.03, 0.1, body)
  const team = tablet(F, u, v - 0.035, z + 0.05, 0.315, 0.205, -1, 0.5, body, white)
  times(9, (i) => team(-0.145 + (i % 3) * 0.058, -0.095 + (i % 3) * 0.058, 0.13 - Math.floor(i / 3) * 0.052, 0.174 - Math.floor(i / 3) * 0.052, 0.0082, grey))
  F.padded(u + 0.02, v + 0.16, z + 0.008, 0.12, 0.1, 0.016, body, 0, 0.3)
  const guest = tablet(F, u + 0.02, v + 0.2, z + 0.012, 0.176, 0.125, 1, 0.62, body, white)
  // The maker's mark: a square within a square.
  for (const [r, m, o] of [[0.021, ink, 0.0082], [0.0145, white, 0.0085], [0.0068, ink, 0.0088]]) guest(-r, r, 0.066 - r, 0.066 + r, o, m)
  F.box(u - 0.07, v + 0.19, z + 0.004, 0.012, 0.09, 0.006, body)
}
// The estate counter: a panelled base painted like the Concierge desk under a thick marble
// top, the glass case let into the marble, and the register at the end by the window.
const TOP = 0.95,
  estate = material('7c806a', 6)
function counter() {
  // u runs across the room and v faces the guests as they walk in.
  // It meets the window wall at one end. The other is open, for staff to walk behind and
  // for guests to pass to the restrooms.
  // The glass display is let into the marble, right under the menu.
  const F = at(44.62, 38.87, pi / 2),
    [left, right] = [-2.4, 2.025],
    w = right - left,
    mid = (left + right) / 2,
    [caseFrom, caseTo, sunk] = [-1.55, 0.75, TOP - 0.17],
    caseMid = (caseFrom + caseTo) / 2,
    // At the open end the counter steps up, for cakes and pastries under glass.
    high = TOP + 0.17,
    raised = (left + caseFrom) / 2,
    ends = [[left, caseFrom], [caseTo, right]],
    [bead, edge] = [shade(estate, 1.14), shade(estate, 1.05)]
  F.solid(mid, 0.03, w + 0.1, 0.92)
  for (const [a, b] of ends) F.box((a + b) / 2, 0, 0.5, b - a - 0.004, 0.74, 0.8, shade(estate, 0.8))
  F.box(caseMid, 0.02, (0.1 + sunk) / 2, caseTo - caseFrom, 0.78, sunk - 0.1, shade(estate, 0.8))
  // A brass plinth, and a line of light hidden under the marble.
  F.box(mid, 0, 0.055, w - 0.05, 0.72, 0.11, brass)
  F.box(caseMid, 0.03, 0.055, caseTo - caseFrom + 0.01, 0.76, 0.11, brass)
  for (const [a, b] of ends) for (const s of sides) F.box((a + b) / 2, s * 0.385, a === left ? high - 0.052 : 0.898, b - a, 0.012, 0.012, glow)
  F.box(caseMid, 0.434, sunk - 0.034, caseTo - caseFrom, 0.012, 0.012, glow)
  for (const s of sides) F.box(mid + s * (w / 2 + 0.006), 0, s < 0 ? high - 0.052 : 0.898, 0.012, 0.74, 0.012, glow)
  F.box(raised, 0, (0.9 + high - 0.05) / 2, caseFrom - left - 0.004, 0.74, high - 0.95, estate)
  times(7, (i) => F.light(-2.1 + i * 0.64, 0.47, 0.84, 0.26, 0.95))
  for (const [i, [a, b]] of ends.entries()) {
    const [p, q] = i ? [a, b + 0.06] : [a - 0.06, b + 0.004],
      up = i ? 0 : high - TOP
    F.box((p + q) / 2, 0, 0.914 + up, q - p - 0.012, 0.85, 0.014, marble)
    F.box((p + q) / 2, 0, 0.934 + up, q - p, 0.88, 0.032, marble)
  }
  F.box(caseMid, 0.02, sunk - 0.012, caseTo - caseFrom, 0.88, 0.024, marble)
  // Framed panels with a raised field, along the front, the staff side and both ends.
  const panel = (put, c, W) => {
    const [lo, hi] = [0.225, 0.82],
      m = (lo + hi) / 2
    for (const [k, t, d] of [[0, 0.024, 0.017], [0.024, 0.012, 0.01], [0.062, 0.008, 0.008]])
      for (const s of sides) {
        put(c + s * (W / 2 - k - t / 2), m, t, hi - lo - 2 * k, d, bead)
        put(c, m + s * ((hi - lo) / 2 - k - t / 2), W - 2 * k, t, d, bead)
      }
    put(c, m, W - 0.156, hi - lo - 0.156, 0.007, edge)
  }
  // Upright boards with a groove between each, across the front and both ends.
  const boards = 49,
    each = w / boards
  times(boards, (i) => {
    const u = left + (i + 0.5) * each,
      low = u > caseFrom && u < caseTo,
      tall = low ? sunk - 0.15 : u < caseFrom ? 0.772 + high - TOP : 0.772
    F.box(u, low ? 0.415 : 0.372, 0.11 + tall / 2, each - 0.009, 0.03, tall, estate)
  })
  for (const u of [caseFrom, caseTo]) F.box(u, 0.4, 0.11 + (sunk - 0.15) / 2, 0.02, 0.06, sunk - 0.15, estate)
  times(9, (i) => { for (const s of sides) { const more = s < 0 ? high - TOP : 0; F.box(mid + s * (w / 2 - 0.002), -0.38 + ((i + 0.5) * 0.76) / 9, 0.496 + more / 2, 0.03, 0.76 / 9 - 0.009, 0.772 + more, estate) } })
  // Panelled cupboards on the staff side.
  times(5, (i) => panel((u, z, W, H, d, col) => F.box(u, -0.37 - d / 2, z, W, d, H, col), mid + (i - 2) * 0.86, 0.78))
  const D = at(44.57, 38.87, pi / 2)
  pastryCase(D, caseMid - 0.575, 1.145, 0, sunk)
  pastryCase(D, caseMid + 0.575, 1.145, 1, sunk)
  // On the glass: plates ready for service.
  for (const [u, k, r] of [[-1.2, 9, 0.098], [-0.97, 11, 0.076]]) times(k, (i) => F.lathe(u, -0.05, sunk + 0.608 + i * 0.0085, plate(r), porcelain, 26))
  // The register and flowers by the window. At the open end, cakes and pastries under glass.
  garden(F, 1.76, 0.02, TOP, 0.95)
  squareRegister(F, 1.22, -0.02, TOP)
  F.box(raised - 0.02, -0.2, high + 0.045, 0.8, 0.36, 0.09, marble)
  for (const [u, v, z, kind] of [[-0.2, 0.2, 0, 1], [0.2, 0.2, 0, 5], [-0.2, -0.2, 0.09, 6], [0.2, -0.2, 0.09, 0]]) cakeDome(F, raised - 0.02 + u, v, high + z, kind)
}
// White and cream garden flowers in clear glass.
// A loose bunch of white roses and leaves in a round glass vase.
const posy = (F, u, v, z, k = 1) => {
  glassVase(F, u, v, z, 0.55 * k, 5, { bare: true })
  gardenRoses(F, u, v, z + 0.15 * k, 0.135 * k, { tones: ['fffdf6', 'faf6ea', 'f5f1dd'], blooms: 6, buds: 4, tall: 0.95 })
}
// The menu card on each table: warm ivory like the menu board, with a soft sage edge, a brass sprig
// and fine green lines of print, in a small brass stand. Real lettering this small would break up.
const card = (F, u, v, z) => {
  F.box(u, v, z + 0.006, 0.055, 0.04, 0.012, brass)
  F.ball(u, v + 0.008, z + 0.018, 0.011, 0.011, 0.011, brass, 8)
  F.box(u, v - 0.004, z + 0.092, 0.118, 0.005, 0.158, material('94a07c', 6))
  F.box(u, v - 0.004, z + 0.092, 0.107, 0.0058, 0.147, material('fffaf0'))
  sprig(F, u, v, z + 0.126, 0.056, 1, agedBrass)
  ;[[0.054, 0.003], [0.07, 0.002], [0.058, 0.002], [0.066, 0.002]].forEach(([w, h], i) => F.box(u, v - 0.0005, z + (i ? 0.074 - i * 0.012 : 0.078), w, 0.003, h, material(i ? '7d8a66' : '3c4730')))
}
const garden = (F, u, v, z, k) => glassVase(F, u, v, z, k * 0.72, 8, { tones: ['fbf8ee', 'f6f0df', 'fffdf6', 'f1ecd8'] })
// A tall arched window or mirror with a slim bronze grid.
export function gardenArch(F, daylight, { half, base, spring, rise, rows = 5, frame = brass, bars = 2 }) {
  F.sheet(6, 6, (i, j) => [(i - 0.5) * 2 * half, 0.03, base + (spring - base) * j], daylight, () => [0, 1, 0])
  F.sheet(30, 1, (i, j) => [Math.cos(i * pi) * half * j, 0.03, spring + Math.sin(i * pi) * rise * j], daylight, () => [0, 1, 0])
  const arch = (k, off) => {
    const pts = [[-half * k, off, base], [-half * k, off, (base + spring) / 2]]
    times(25, (i) => pts.push([-Math.cos((i / 24) * pi) * half * k, off, spring + Math.sin((i / 24) * pi) * rise * k]))
    pts.push([half * k, off, (base + spring) / 2], [half * k, off, base])
    return pts
  }
  F.cord(arch(1, 0.045), 0.026, frame, 8)
  F.cord(arch(1.045, 0.035), 0.012, brass, 6)
  F.box(0, 0.05, base, half * 2 + 0.12, 0.06, 0.05, frame)
  for (let i = -bars; i <= bars; i++) {
    const u = i * half * (bars > 1 ? 0.36 : 0.5)
    F.box(u, 0.043, (base + spring + rise * Math.sqrt(1 - (u / half) ** 2)) / 2, 0.015, 0.02, spring - base + rise * Math.sqrt(1 - (u / half) ** 2), frame)
  }
  times(rows, (i) => {
    const z = base + 0.32 + i * 0.36,
      k = z < spring ? 1 : Math.sqrt(Math.max(0, 1 - ((z - spring) / rise) ** 2))
    F.box(0, 0.043, z, half * 2 * k, 0.02, 0.015, frame)
  })
}
// ---- China and pantry for the oak shelves ----
// Inside a stack only the rims show, so only the top and bottom plates are whole.
export const plates = (F, u, v, z, n, r) => times(n, (i) => F.lathe(u + vary(-0.002, 0.002), v + vary(-0.002, 0.002), z + i * 0.0105, [...(i ? [[r * 0.8, 0.0087]] : [[r * 0.5, 0], [r * 0.56, 0.003]]), [r, 0.014], [r * 0.985, 0.0165], ...(i === n - 1 ? [[r * 0.6, 0.006], [0, 0.006]] : [])], porcelain, 30))
export const bowls = (F, u, v, z, n, r) => times(n, (i) => F.lathe(u + vary(-0.002, 0.002), v, z + i * r * 0.27, bowl(r), porcelain, 28))
const mug = (F, u, v, z, turn) => {
  F.lathe(u, v, z, [[0.03, 0], [0.034, 0.004], [0.04, 0.03], [0.041, 0.078], [0.038, 0.079], [0.036, 0.03], [0, 0.012]], porcelain, 20)
  F.cord(Array.from({ length: 9 }, (_, i) => { const a = -1.2 + (i / 8) * 2.4, r = 0.036 + 0.026 * Math.cos(a); return [u + Math.cos(turn) * r, v + Math.sin(turn) * r, z + 0.042 + 0.026 * Math.sin(a)] }), 0.0042, porcelain, 6)
}
export const jug = (F, u, v, z, k) => {
  F.lathe(u, v, z, scaled(smooth([[0.055, 0], [0.062, 0.01], [0.085, 0.07], [0.082, 0.13], [0.055, 0.2], [0.052, 0.235], [0.064, 0.26]], 3), k), porcelain, 28)
  F.cord([[u + 0.055 * k, v, z + 0.235 * k], [u + 0.11 * k, v, z + 0.225 * k], [u + 0.125 * k, v, z + 0.16 * k], [u + 0.083 * k, v, z + 0.09 * k]], 0.008 * k, porcelain, 8)
}
// A platter standing on its edge against the wall.
const platter = (F, u, z, r, k = 1) => F.sheet(44, 7, (i, j) => { const a = i * TAU, dip = j < 0.62 ? 0 : 0.02 * ((j - 0.62) / 0.38); return [u + Math.cos(a) * r * j, 0.05 + dip + 0.06 * (0.5 - 0.5 * Math.sin(a) * j), z + r * k + Math.sin(a) * r * k * j] }, porcelain, () => [0, 1, 0])
// Maple and walnut boards leaning at the back of a shelf.
export const boards = (F, u, z) => [[0, 0.3, 0.2, 'a38766'], [0.13, 0.24, 0.26, '715a48'], [-0.12, 0.19, 0.17, 'b99b7c']].forEach(([x, h, w, hex], i) => {
  F.padded(u + x, 0.055 + i * 0.026, z + h / 2, w, 0.02, h, material(hex, 24), 0, 0.12)
  F.padded(u + x, 0.055 + i * 0.026, z + h + 0.035, 0.045, 0.018, 0.09, material(hex, 24), 0, 0.3)
})
export function breadBasket(F, u, v, z) {
  weave(F, u, v, z, 0.42, 0.24, 0.13)
  F.padded(u, v, z + 0.1, 0.39, 0.21, 0.06, linen, 0, 0.3)
  times(5, (i) => F.ball(u - 0.13 + i * 0.065, v + 0.03 * Math.sin(i * 2.2), z + 0.165 + 0.012 * (i % 2), 0.045, 0.11, 0.036, i % 2 ? golden : crust, 16, 0.3 * Math.sin(i * 1.7)))
}
// A small lidded ginger jar in green and white.
const ginger = (F, u, v, z, k) => {
  F.lathe(u, v, z, smooth([[0.045, 0], [0.052, 0.008], [0.082, 0.07], [0.088, 0.115], [0.07, 0.17], [0.045, 0.19], [0.045, 0.205]], 4).map(([r, h]) => [r * k, h * k]), greenware, 32)
  F.lathe(u, v, z + 0.2 * k, smooth([[0.056, 0], [0.058, 0.02], [0.048, 0.044], [0.014, 0.056]], 3).map(([r, h]) => [r * k, h * k]), greenware, 28)
  F.ball(u, v, z + 0.268 * k, 0.014 * k, 0.014 * k, 0.016 * k, porcelain, 12)
}
const greenware = material('f7f5ee', 29)
// The menu on its arch, with leafy vines painted up both sides and over the top.
function mural(F, c, half, v) {
  const ground = material('a0a689', 6),
    leafy = ['5a684a', 'c9cfb0', '6f7d59', '46533a', 'd9c79c', '8b9770'].map((h) => material(h, 6)),
    petals = ['faf5e6', 'eedfb4', 'f3ead4'].map((h) => material(h, 6)),
    [base, spring, rise, wide, top] = [1.43, 2.42, 0.6, 0.61, 3.6]
  F.sheet(18, 26, (i, j) => [c + (i - 0.5) * 2 * half, v, base + (top - base) * j], ground, () => [0, 1, 0])
  let layer = 0
  const flat = (u, z, a, l, w, col, bend = 0, over = 0) => {
    const d = v + (over || 0.002 + 0.0009 * (layer++ % 13)),
      [ca, sa] = [Math.cos(a), Math.sin(a)]
    F.sheet(7, 2, (i, j) => {
      const t = unit(i),
        o = (unit(j) - 0.5) * 2 * w * Math.sin(pi * t ** 0.8) + bend * Math.sin(pi * t),
        along = l * t
      return [Math.max(c - half, Math.min(c + half, u + ca * along - sa * o)), d, Math.max(base, Math.min(top, z + sa * along + ca * o))]
    }, col, () => [0, 1, 0])
  }
  const bloom = (u, z, r, i) => {
    times(6, (k) => flat(u, z, (k * TAU) / 6 + i, r, r * 0.34, petals[i % 3], 0, 0.0145 + 0.0005 * k))
    F.sheet(10, 1, (a, j) => [u + Math.cos(a * TAU) * r * 0.24 * j, v + 0.0185, z + Math.sin(a * TAU) * r * 0.24 * j], material('c9a65c', 6), () => [0, 1, 0])
  }
  for (const s of sides)
    for (const [out, phase, from, to] of [[0.78, 0, 1.43, 1], [0.69, 2.2, 1.5, 0.9]]) {
      // Each stem climbs beside the arch, then bends over it toward the middle.
      const stem = (t) => {
        const rise1 = Math.min(1, t / 0.62),
          over = Math.max(0, (t - 0.62) / 0.38),
          sway = 0.045 * Math.sin(t * 13 + phase),
          a = (over * pi) / 2
        return [c + s * (out * Math.cos(a) + sway * (1 - over)), from + (2.56 - from) * rise1 + (out + 0.12) * Math.sin(a) * 0.98 + sway * over]
      }
      F.cord(Array.from({ length: 40 }, (_, i) => { const [u, z] = stem((i / 39) * to); return [u, v + 0.002, z] }), 0.0045, leafy[0], 4)
      const n = out > 0.75 ? 58 : 42
      times(n, (i) => {
        const t = ((i + 0.6) / n) * to,
          [u, z] = stem(t),
          [u2, z2] = stem(Math.min(to, t + 0.01)),
          way = Math.atan2(z2 - z, u2 - u) + (i % 2 ? 1 : -1) * vary(0.55, 0.95)
        flat(u, z, way, vary(0.15, 0.225), vary(0.032, 0.044), leafy[(i * 5 + (s > 0 ? 1 : 0)) % 6], vary(-0.012, 0.012))
        if (i % 7 === 3) bloom(u - s * vary(0.0, 0.05), z + 0.03, vary(0.042, 0.056), i)
      })
    }
  // The menu board: warm ivory inside a double brass line.
  const board = material('f6f1e3'),
    d = v + 0.022,
    over = (q) => spring + rise * Math.sqrt(Math.max(0, 1 - q * q))
  F.sheet(40, 12, (i, j) => { const q = -Math.cos(unit(i) * pi); return [c + q * wide, d, base + (over(q) - base) * j] }, board, () => [0, 1, 0])
  for (const [g, r, col] of [[0, 0.013, brass], [-0.035, 0.0035, agedBrass]]) {
    const pts = [[c - wide - g, d, base], [c - wide - g, d, 2]]
    times(37, (i) => { const a = (i / 36) * pi; pts.push([c - Math.cos(a) * (wide + g), d, spring + Math.sin(a) * (rise + g)]) })
    pts.push([c + wide + g, d, 2], [c + wide + g, d, base])
    F.cord(pts, r, col, 10)
  }
  const ink = material('3c4730')
  sprig(F, c, d + 0.002, 2.86, 0.13, 1, agedBrass)
  F.print(c, d + 0.002, 2.67, 1, letterQuads('THE BISTRO', 0.1), ink)
  F.box(c, d + 0.001, 2.56, 0.2, 0.002, 0.004, agedBrass)
  ;['Coffee & Espresso', 'Morning Pastries', 'Garden Salads', 'Sandwiches', 'Crab Cakes', 'Lobster Rolls', 'Afternoon Tea'].forEach((t, i) => F.print(c, d + 0.002, 2.45 - i * 0.137, 1, letterQuads(t, 0.06), ink))
  for (const s of sides) F.light(c + s * 0.4, 0.55, 3.2, 0.5, 1.9)
}
// An open pass-through in the white wall beside the arches, so food goes from the kitchen straight
// to the counter. It is framed like the paneling around it and has no door.
export const PASS = { y: 40.71, half: 0.33, z: [1.048, 1.585] }
function passThrough() {
  const F = at(47.34, PASS.y, pi / 2),
    face = 0.163,
    wide = PASS.half + 0.054,
    [z0, z1] = PASS.z
  feature(F, 'gap', 0, face, 2 * wide, 1.0, 3.3, { recess: true, half: PASS.half, base: z0, spring: z1, rise: 0 })
  // The lining of the opening, with a marble sill, and a flat casing on the kitchen side.
  const back = -0.18,
    deep = face - back,
    v = (face + back) / 2
  F.box(0, v + 0.008, z0 + 0.013, 2 * PASS.half, deep + 0.04, 0.026, marble)
  F.box(0, face + 0.015, z0 + 0.013, 2 * PASS.half + 0.05, 0.03, 0.026, marble)
  F.box(0, v, z1 - 0.007, 2 * PASS.half, deep, 0.014, whiteTrim)
  for (const s of sides) {
    F.box(s * (PASS.half - 0.01), v, (z0 + z1) / 2, 0.02, deep, z1 - z0, whiteTrim)
    F.box(s * (PASS.half + 0.012), back - 0.002, (z0 + z1) / 2, 0.044, 0.014, z1 - z0, whiteTrim)
  }
  ring(F, -wide, wide, z0 - 0.04, z1 + 0.054, face, FRAME, whiteTrim)
  // The panel above it, as tall as the rest of the paneling.
  ring(F, -wide, wide, 1.72, 3.27, face, FRAMEWIDE, whiteTrim)
}
function backBar() {
  // The end wall, after the inspiration room: one piece of green joinery with three arches. The
  // large one in the center holds the menu, on a mural of climbing leaves, and a smaller arch of
  // lit shelves stands on each side. The restrooms and the kitchen are reached through one plain
  // paneled door in the white wall to the left, so nothing competes with the three.
  const [W, q] = clad('east', 47.34, 35.68, 41.22, [], joinery)
  for (const [y, w, swing] of [[36.24, 0.92, 1]]) {
    hiddenDoor(W, q(y), 0.163, { w, field: joinery })
    {
      // A tall brass handle, so guests find the door at once.
      const u = q(y) - w / 2 + 0.056
      W.tube(u, 0.252, 1.16, 0.0155, 0.78, brass, 0.0155, 20)
      for (const s of sides) {
        W.ball(u, 0.252, 1.16 + s * 0.39, 0.021, 0.021, 0.021, brass, 14)
        W.cord([[u, 0.165, 1.16 + s * 0.29], [u, 0.252, 1.16 + s * 0.29]], 0.011, brass, 12)
        W.ball(u, 0.174, 1.16 + s * 0.29, 0.027, 0.014, 0.027, brass, 18)
      }
    }
    // The other side of the door, seen from the passage.
    const B = at(47.34, y, -pi / 2)
    B.box(0, 0.05, 1.94, w, 0.05, 3.86, joinery)
    for (const [z, h] of [[0.62, 0.8], [2.1, 1.7]])
      for (const s of sides) {
        B.box(s * (w / 2 - 0.14), 0.08, z, 0.022, 0.012, h, joinery)
        B.box(0, 0.08, z + s * (h / 2), w - 0.28, 0.012, 0.022, joinery)
      }
    B.cord([[swing * (w / 2 - 0.07), 0.08, 1.08], [swing * (w / 2 - 0.07), 0.12, 1.1], [swing * (w / 2 - 0.07), 0.12, 1.26], [swing * (w / 2 - 0.07), 0.08, 1.28]], 0.007, brass, 8)
  }
  passThrough()
  // A little more light on the white wall at each end.
  for (const s of sides) W.light(q(38.45 + s * 2.2), 1.2, 3.0, s < 0 ? 1.0 : 0.6, 2.6)
  const F = at(47.18, 38.47, pi / 2),
    mid = 0,
    half = 1.74,
    [left, right] = [-half, half],
    [bottom, top] = [0.918, 3.6],
    [reach, spring, rise, face] = [0.335, 2.6, 0.335, 0.34],
    arch = (q) => spring + rise * Math.sqrt(Math.max(0, 1 - q * q)),
    lining = shade(estate, 0.92),
    bead = shade(estate, 1.12)
  feature(F, 'gap', 0, 0.02, 2 * half + 0.02, 0, 3.42)
  const rows = [1.46, 1.9, 2.34]
  for (const s of sides) {
    const c = s * 1.31,
      wide = 0.43,
      // The lining, the curved top of the bay, and the painted face around it.
      back = 0.04
    F.sheet(12, 34, (i, j) => [c + (i - 0.5) * (2 * reach + 0.02), 0.04, 1.42 + 1.53 * j], lining, () => [0, 1, 0])
    F.sheet(40, 4, (i, j) => { const q = -Math.cos(unit(i) * pi); return [c + q * reach, back + (face - back) * j, arch(q)] }, lining, (i) => [Math.cos(unit(i) * pi) * 0.7, 0, -1])
    F.sheet(40, 5, (i, j) => { const q = -Math.cos(unit(i) * pi); return [c + q * reach, face, arch(q) + (top - arch(q)) * j] }, estate, () => [0, 1, 0])
    for (const t of sides) F.box(c + (t * (reach + wide)) / 2, face / 2, (bottom + top) / 2, wide - reach, face - 0.001, top - bottom, estate)
    // The arch is outlined in brass, inside a painted bead.
    for (const [g, r, d, col] of [[0.012, 0.0095, 0.006, brass], [0.04, 0.008, 0.002, bead]]) {
      const pts = [[c - reach - g, face + d, bottom], [c - reach - g, face + d, 1.9]]
      times(29, (i) => { const a = (i / 28) * pi; pts.push([c - Math.cos(a) * (reach + g), face + d, spring + Math.sin(a) * (rise + g)]) })
      pts.push([c + reach + g, face + d, 1.9], [c + reach + g, face + d, bottom])
      F.cord(pts, r, col, 8)
    }
    // Two small recessed lights in the top of each arch.
    for (const t of sides) F.lathe(c + t * 0.11, 0.19, arch(0.36) - 0.014, [[0, 0.002], [0.017, 0.002], [0.019, 0], [0.028, 0.002], [0.03, 0.012]], glow, 16)
    F.light(c, 0.2, spring + 0.17, 0.62, 1.4)
    rows.forEach((z, i) => {
      F.box(c, 0.165, z - 0.016, 2 * reach, 0.3, 0.028, estate)
      F.box(c, 0.317, z - 0.018, 2 * reach, 0.012, 0.034, bead)
      F.box(c, 0.05, z - 0.038, 2 * reach - 0.05, 0.012, 0.01, glow)
      F.light(c, 0.13, z - 0.08, 0.42, 1.0)
      if (i === 2) times(3, (k) => ginger(F, c + (k - 1) * 0.19, 0.17, z, k === 1 ? 0.92 : 0.8))
      else if (i === 1) {
        if (s < 0) times(3, (k) => fruitJar(F, c + (k - 1) * 0.195, 0.165, z, ['lemon', 'lime', 'pear'][k], 0.86))
        else { plates(F, c - 0.14, 0.17, z, 13, 0.105); bowls(F, c + 0.14, 0.17, z, 5, 0.1) }
      } else if (s < 0) times(3, (k) => { mug(F, c - 0.2 + k * 0.17, 0.15, z, 0.5); mug(F, c - 0.2 + k * 0.17, 0.15, z + 0.08, 0.7) })
      else { herbPot(F, c - 0.17, 0.17, z, 1, 1.05); jug(F, c + 0.1, 0.17, z, 0.92) }
    })
  }
  mural(F, mid, 0.88, 0.07)
  // The same green runs across the top and down both sides of the mural, so the three arches read as one.
  F.box(0, 0.09, 3.53, 1.78, 0.16, 0.18, estate)
  for (const s of sides) F.box(s * 0.865, 0.1, 2.5, 0.03, 0.18, 2.1, estate)
  // The green runs flat to the ceiling, under the room's white crown.
  for (const [z, d] of [[3.615, 0.018], [3.645, 0.04], [3.675, 0.066], [3.71, 0.09]]) {
    for (const c of [-1.31, 1.31]) F.box(c, (face + d) / 2, z, 0.86 + 2 * d, face + d, 0.036, joinery)
    F.box(0, (0.17 + d) / 2, z, 1.8, 0.17 + d, 0.036, joinery)
  }
  // One solid slab of marble runs up the wall behind the working counter.
  for (const [u, w] of [[-1.31, 0.69], [0, 1.76], [1.31, 0.69]]) F.box(u, 0.056, (bottom + 1.43) / 2, w, 0.03, 1.43 - bottom, marble)
  // Working counter behind, with the espresso machine, grinder and cups.
  const run = right - left,
    centre = (left + right) / 2
  F.solid(centre, 0.3, run, 0.6)
  F.box(centre, 0.29, 0.49, run - 0.02, 0.52, 0.8, shade(estate, 0.82))
  F.box(centre, 0.27, 0.05, run - 0.04, 0.48, 0.1, brass)
  F.box(centre, 0.3, 0.9, run + 0.02, 0.6, 0.036, marble)
  // Four drawers over four pairs of doors, each with a raised panel and brass pulls.
  times(4, (i) => {
    const u = left + ((i + 0.5) * run) / 4,
      W = run / 4 - 0.02
    const leaf = (c, z, wide, tall) => {
      F.box(c, 0.555, z, wide, 0.018, tall, estate)
      for (const [k, t, d] of [[0.045, 0.014, 0.012], [0.059, 0.008, 0.007]])
        for (const s of sides) {
          F.box(c + s * (wide / 2 - k - t / 2), 0.564 + d / 2, z, t, d, tall - 2 * k, estate)
          F.box(c, 0.564 + d / 2, z + s * (tall / 2 - k - t / 2), wide - 2 * k, d, t, estate)
        }
    }
    F.box(u, 0.555, 0.8, W, 0.018, 0.13, estate)
    F.cord([[u - 0.06, 0.566, 0.8], [u - 0.06, 0.594, 0.8], [u + 0.06, 0.594, 0.8], [u + 0.06, 0.566, 0.8]], 0.006, brass, 8)
    for (const s of sides) {
      leaf(u + (s * W) / 4 + s * 0.001, 0.42, W / 2 - 0.004, 0.6)
      F.lathe(u + s * 0.022, 0.578, 0.6, [[0.006, 0], [0.012, 0.004], [0.012, 0.018], [0.006, 0.022]], brass, 12)
    }
  })
  const m = -0.95,
    z = 0.918
  // Two-group machine in brushed steel: body, cup rail, group heads and drip tray.
  F.padded(m, 0.27, z + 0.29, 0.8, 0.4, 0.3, brass, 0, 0.1)
  F.box(m, 0.3, z + 0.05, 0.78, 0.46, 0.07, tin)
  F.box(m, 0.42, z + 0.088, 0.7, 0.2, 0.006, slate)
  F.cord([[m - 0.38, 0.1, z + 0.49], [m - 0.38, 0.45, z + 0.49], [m + 0.38, 0.45, z + 0.49], [m + 0.38, 0.1, z + 0.49]], 0.006, brass, 8)
  for (const s of sides) {
    F.box(m + s * 0.41, 0.28, z + 0.24, 0.02, 0.44, 0.42, shelfWood)
    F.lathe(m + s * 0.19, 0.48, z + 0.17, [[0.03, 0], [0.036, 0.012], [0.036, 0.06], [0.028, 0.07]], tin, 18)
    F.cord([[m + s * 0.19, 0.5, z + 0.185], [m + s * 0.19, 0.61, z + 0.175]], 0.012, walnut, 8)
    F.cord([[m + s * 0.35, 0.47, z + 0.27], [m + s * 0.37, 0.52, z + 0.2], [m + s * 0.37, 0.53, z + 0.1]], 0.005, tin, 6)
    F.lathe(m + s * 0.19, 0.46, z + 0.092, [[0.02, 0], [0.032, 0.05], [0.03, 0.05], [0, 0.01]], porcelain, 16)
  }
  times(6, (i) => times(2, (j) => F.lathe(m - 0.31 + i * 0.124, 0.2 + j * 0.12, z + 0.442, [[0.022, 0], [0.042, 0.05], [0.04, 0.05], [0.02, 0.008]], porcelain, 16)))
  // The grinder, with beans in its glass hopper.
  const g = -0.36
  F.padded(g, 0.27, z + 0.17, 0.16, 0.22, 0.34, tin, 0, 0.14)
  F.lathe(g, 0.27, z + 0.34, [[0.05, 0], [0.085, 0.05], [0.088, 0.19], [0, 0.19]], glass, 24)
  F.lathe(g, 0.27, z + 0.342, [[0.048, 0], [0.08, 0.05], [0.08, 0.12], [0, 0.125]], material('4a3222', 49), 20)
  jug(F, 0.3, 0.34, z, 0.8)
  plates(F, 1.32, 0.3, z, 12, 0.12)
  bowls(F, 1.02, 0.3, z, 6, 0.1)
  times(5, (i) => F.box(0.66, 0.32, z + 0.012 + i * 0.022, 0.3, 0.22, 0.02, i % 2 ? linen : sage))
  // Small brass letters on the restroom door.
  for (const k of [0, 1]) at(47.34, 36.24, pi / 2).print(0, 0.174 + k * 0.004, 1.72, 1, letterQuads('Restrooms', 0.058), agedBrass)
  // A small framed motto hangs on the wall by the window, above the pass-through.
  const S = at(47.171, PASS.y, pi / 2),
    lift = 0.46,
    [w, low, side, bow] = [0.24, 1.92, 2.7, 0.06],
    head = (q) => side + bow * Math.sqrt(Math.max(0, 1 - q * q)),
    moss = material('36402a', 6)
  S.sheet(28, 24, (i, j) => { const q = -Math.cos(unit(i) * pi); return [q * w, 0.012, low + (head(q) - low) * (0.5 - 0.5 * Math.cos(unit(j) * pi))] }, material('ddd6c0', 6), () => [0, 1, 0])
  for (const [g, r] of [[0, 0.011], [-0.026, 0.0028]]) {
    const pts = [[0, 0.014, low - g], [-w - g, 0.014, low - g], [-w - g, 0.014, side]]
    times(21, (i) => { const a = (i / 20) * pi; pts.push([-Math.cos(a) * (w + g), 0.014, side + Math.sin(a) * (bow + g)]) })
    pts.push([w + g, 0.014, low - g], [0, 0.014, low - g])
    S.cord(pts, r, brass, 8)
  }
  sprig(S, 0, 0.015, 2.2 + lift, 0.12, 1, agedBrass)
  ;['LIFE IS', 'BETTER', 'WITH TEA'].forEach((t, i) => S.print(0, 0.0145, 1.995 + lift - i * 0.135, 1, letterQuads(t, 0.047), moss))
  sprig(S, 0, 0.015, 1.52 + lift, 0.12, 1, agedBrass)
}
function domePendant(x, y, z = 2.45, r = 0.29) {
  const F = at(x, y)
  F.tube(0, 0, (z + r + 3.88) / 2, 0.008, 3.88 - z - r, brass, 0.008, 8)
  F.lathe(0, 0, 3.845, [[0.07, 0], [0.07, 0.012], [0.02, 0.035]], brass, 20)
  // Listed top to bottom inside, and bottom to top outside.
  F.lathe(0, 0, z, [[r * 1.02, -0.012], [r * 1.035, -0.002], [r * 1.02, 0.01], ...smooth([[r, 0.012], [r * 0.97, r * 0.3], [r * 0.82, r * 0.63], [r * 0.52, r * 0.88], [r * 0.2, r * 0.98]], 4), [0.05, r], [0.055, r + 0.012], [0.032, r + 0.03], [0.03, r + 0.085], [0.042, r + 0.095], [0.02, r + 0.12]], brass, 40)
  F.lathe(0, 0, z, smooth([[r * 0.18, r * 0.92], [r * 0.5, r * 0.82], [r * 0.79, r * 0.58], [r * 0.93, r * 0.28], [r * 0.97, 0.002]], 3), material('fff3da', 4), 32)
  F.ball(0, 0, z + r * 0.35, 0.05, 0.05, 0.055, glow, 12)
  F.light(0, 0, z - 0.03, 5.6, 6)
}
// A pendant for the counter: a white knife-pleated shade, lit from inside, under a brass
// collar and a brass dome, on a chain. z is the bottom of the shade and top is the ceiling.
function pleatedPendant(x, y, z, top, k = 0.72) {
  const F = at(x, y),
    [R, r, h, folds, bands] = [0.31 * k, 0.188 * k, 0.46 * k, 60, 5]
  // Every fold shows a wide lit face and a narrow one in shade. The glow is strongest at the middle.
  const mix = (a, b, t) => material(a.map((p, i) => Math.round(p + (b[i] - p) * t).toString(16).padStart(2, '0')).join(''), 4)
  times(bands, (m) => {
    const t = 1 - Math.abs((m + 0.5) / bands - 0.45) * 1.7
    const faces = [[0, 0.7, 1.012, 0.994, mix([240, 233, 220], [250, 241, 224], t)], [0.7, 1, 0.994, 1.012, mix([226, 217, 201], [239, 226, 204], t)]]
    times(folds, (i0) => {
      for (const [p, q, m0, m1, col] of faces) F.sheet(1, 1, (i, j) => {
        const a = ((i0 + p + (q - p) * i) / folds) * TAU,
          w = (m + j) / bands,
          s = (R + (r - R) * w) * (m0 + (m1 - m0) * i)
        return [Math.cos(a) * s, Math.sin(a) * s, z + h * w]
      }, col, () => [Math.cos(((i0 + 0.5) / folds) * TAU), Math.sin(((i0 + 0.5) / folds) * TAU), 0.3])
    })
  })
  // A narrow hem, and a pale diffuser held by a small brass knob.
  const hem = material('f1eadc', 4)
  F.lathe(0, 0, z - 0.004, [[R * 0.98, -0.002], [R * 1.022, -0.002], [R * 1.026, 0.012], [R * 1.012, 0.027]], hem, 44)
  ;['f6e9d0', 'f3e5cc', 'eedfc6', 'e8d8bf', 'e0d0b8'].forEach((c, i) => F.lathe(0, 0, z + 0.014, [[(i / 5) * R * 0.99, 0], [((i + 1) / 5) * R * 0.99, 0]], material(c, 4), 32))
  F.ball(0, 0, z + 0.01, 0.017, 0.017, 0.015, brass, 12)
  // The rolled collar, the fluted lamp housing and the dome above it.
  const c = z + h + 0.012 * k,
    ringR = r * 1.06,
    t = 0.021 * k
  F.lathe(0, 0, c, Array.from({ length: 10 }, (_, i) => [ringR + t * Math.cos(-pi / 2 + (i / 9) * TAU), t * Math.sin(-pi / 2 + (i / 9) * TAU)]), brass, 34)
  F.lathe(0, 0, c + 0.004, [[ringR, 0], [0, 0.004]], brass, 40)
  times(16, (i) => F.cord([[Math.cos((i / 16) * TAU) * 0.052 * k, Math.sin((i / 16) * TAU) * 0.052 * k, c], [Math.cos((i / 16) * TAU) * 0.052 * k, Math.sin((i / 16) * TAU) * 0.052 * k, c + 0.085 * k]], 0.0105 * k, brass, 5))
  const D = 0.153 * k,
    d0 = c + 0.036 * k,
    H = 0.142 * k,
    arc = Array.from({ length: 9 }, (_, i) => [Math.cos((i / 8) * (pi / 2) * 0.97) * D, Math.sin((i / 8) * (pi / 2) * 0.97) * H])
  F.lathe(0, 0, d0, arc, brass, 34)
  F.lathe(0, 0, d0, arc.filter((_, i) => i % 2 === 0).map(([a, b]) => [a * 0.97, b * 0.97]).reverse(), brass, 24)
  F.lathe(0, 0, d0 + H - 0.006, [[0.034 * k, 0], [0.034 * k, 0.01], [0.012, 0.018], [0.01, 0.026], [0, 0.026]], brass, 24)
  // A flat brass ring, then the chain up to its ceiling plate.
  const loop = (z0, a, b, thick, across) => F.cord(Array.from({ length: 9 }, (_, i) => {
    const q = (i / 8) * TAU,
      s = Math.sin(q) * a
    return [across ? 0 : s, across ? s : 0, z0 + Math.cos(q) * b]
  }), thick, brass, 5)
  const e = d0 + H + 0.014 + 0.042 * k
  loop(e, 0.036 * k, 0.042 * k, 0.0075 * k, false)
  const link = 0.05,
    from = e + 0.042 * k + 0.012,
    n = Math.max(1, Math.round((top - 0.05 - from) / link)),
    step = (top - 0.05 - from) / n
  times(n, (i) => loop(from + (i + 0.5) * step, 0.0135, step * 0.62, 0.0042, i % 2 === 0))
  F.lathe(0, 0, top - 0.052, [[0, 0], [0.02, 0], [0.022, 0.02], [0.075, 0.026], [0.088, 0.034], [0.092, 0.05]], brass, 36)
}
// A small knife-pleated shade in the leaf print, bound in green, with the lamp glowing inside.
const folded = material('8d9270', 6)
function pleatedShade(F, u, v, z) {
  const [low, up, h, folds] = [0.08, 0.05, 0.14, 24]
  // Every fold shows a wide lit face and a narrow one turned away into shadow.
  times(folds, (k) => {
    for (const [p, q, m, n, t, col] of [[0, 0.68, 1.04, 0.99, 0.25, leafPrint], [0.68, 1, 0.99, 1.04, -1.5, folded]]) F.sheet(1, 1, (i, j) => {
      const a = ((k + p + (q - p) * i) / folds) * TAU,
        r = (low + (up - low) * j) * (m + (n - m) * i)
      return [u + Math.cos(a) * r, v + Math.sin(a) * r, z + h * j]
    }, col, () => {
      const a = ((k + (p + q) / 2) / folds) * TAU
      return [Math.cos(a) - t * Math.sin(a), Math.sin(a) + t * Math.cos(a), 0.3]
    })
  })
  for (const [r, q] of [[low, 0], [up, h - 0.007]]) F.lathe(u, v, z + q, [[r * 1.045, 0], [r * 1.045, 0.007]], greenVelvet, 26)
  F.lathe(u, v, z + 0.004, [[low * 0.95, 0], [up * 0.94, h - 0.008]], glow, 20)
  F.lathe(u, v, z + 0.03, [[0, 0], [low * 0.8, 0.001]], glow, 12)
  F.lathe(u, v, z + h - 0.02, [[up * 0.94, 0], [0, 0.001]], glow, 16)
}
export function twinSconce(F, u, z = 1.95, pleated = false) {
  feature(F, 'stile', u, 0.05, 0.1, z - 0.2, z + 0.2)
  F.padded(u, 0.055, z - 0.05, 0.075, 0.035, 0.27, brass, 0, 0.6)
  for (const s of sides) {
    F.cord([[u, 0.075, z - 0.09], [u + s * 0.05, 0.12, z - 0.14], [u + s * 0.105, 0.145, z - 0.1], [u + s * 0.11, 0.145, z - 0.02]], 0.0065, brass, 7)
    F.lathe(u + s * 0.11, 0.145, z - 0.02, [[0.02, 0], [0.022, 0.006], [0.01, 0.012], [0.01, 0.06]], brass, 14)
    if (pleated) pleatedShade(F, u + s * 0.11, 0.145, z + 0.035)
    else F.lathe(u + s * 0.11, 0.145, z + 0.04, [[0.068, 0], [0.048, 0.125], [0.0, 0.126]], glow, 22)
  }
  F.light(u, pleated ? 0.34 : 0.22, z + 0.08, 1, 2.1)
}

// The middle of each banquette on the gallery side.
const ARCH = 33.25,
  PRINT = 40.46
export function bistro({ daylight }) {
  counter()
  backBar()
  const wall = at(37.3, 35.76)
  const sign = material('f3dca0')
  // A tiled arch with the name of the room in brass, over a channel-back banquette.
  const arch = at(ARCH, 35.675)
  haloArch(arch, 0, 0.006, { half: 1.06, base: 1.06, spring: 2.32, rise: 0.94, fill: material('6b8a62', 26), trim: joinery, ring: 0.15, proud: 0.12, sill: false, power: 1.1 })
  for (const k of [0, 1, 2]) arch.print(0, 0.03 + k * 0.007, 2.12, 1, letterQuads('The Bistro', 0.17), k === 2 ? sign : agedBrass)
  sprig(arch, 0, 0.044, 2.52, 0.3, 1, sign)
  // Wall to wall under the arch, from the corner to the door trim, with the arch and the tables
  // centred on it. The second seat starts at the other side of the door.
  bench(wall, -7.16, -0.94, [[-6.66, 4], [-5.86, 1], [-5.07, 4], [-4.2, 2], [-3.02, 4], [-2.16, 2], [-1.42, 4]])
  bench(wall, 0.34, 5.98, [[0.84, 4], [2.23, 4], [3.02, 2], [4.09, 4], [5.48, 4]])
  // A pressed botanical in a brass frame over the second seat.
  const G = at(PRINT, 35.675)
  feature(G, 'art', 0, 0.02, 0.8, 1.5, 2.6)
  G.box(0, 0.025, 2.05, 0.78, 0.03, 1.08, brass)
  G.box(0, 0.034, 2.05, 0.74, 0.022, 1.04, paper)
  sprig(G, 0, 0.0465, 2.05, 0.86, 1, material('66744c'))
  pictureLight(G, 0, 0.04, 2.7, 0.4)
  // Forty seats: six tables for four, each with two chairs facing the banquette, then six tables
  // for two and four stools along the windows. Square marble tables on brass pedestals.
  const dark = material('5b4232', 6),
    solid = { inside: greenVelvet, wood: dark },
    pale = { inside: creamVelvet, wood: dark },
    leafy = { inside: creamVelvet, outside: leafPrint, seat: greenVelvet, wood: dark },
    // Solid green, solid cream and the leaf print, never two pairs alike in a row.
    pairs = [[leafy, solid], [pale, leafy], [solid, pale]]
  ;[ARCH - 2.05, ARCH, ARCH + 2.05, PRINT - 1.86, PRINT, PRINT + 1.86].forEach((x, i) => {
    const F = at(x, 36.72),
      z = TABLE
    squareTable(F, z, 1.06, 0.78)
    posy(F, -0.05, -0.06, z)
    card(F, 0.12, 0.02, z)
    for (const s of sides) {
      const look = pairs[i % 3][s > 0 ? 1 : 0]
      tubChair(x + s * 0.46, 37.6, pi - s * 0.16, look)
      if (look === leafy) cushion(at(x + s * 0.46, 37.6, pi - s * 0.16), 0.02, -0.13, 0.52, 0.34, greenVelvet, 0.1, 0.32)
      teacup(F, s * 0.29, 0.22, z, 1.2)
    }
  })
  windowBench(dark)
  windowBar(dark)
  for (const x of [33.3, 37.4, 41.5]) {
    chandelier(at(x, 38.45), 0, 0, 2.6, 4.34)
    at(x, 38.45).light(0, 0, 2.62, 4.6, 6.4)
  }
  for (const y of [37.1, 38.47, 39.84]) {
    pleatedPendant(44.5, y, 2.35, 3.88)
    at(44.5, y).light(0, 0, 2.3, 1.5, 3.2)
  }
  for (const u of [ARCH - 38.9, ARCH - 35.7, PRINT - 38.75, PRINT - 35.85]) twinSconce(wall, u, 1.95, true)
}
