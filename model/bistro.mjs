import { material, shade, letterQuads, pi } from './mesh.mjs'
import { at, times, sides, vary, smooth, scaled, plate, bowl, hydrangeas, gardenRoses, branches, sprig, topiary, candle } from './boutique.mjs'
import { softDamask } from './millwork.mjs'
import { feature, gingerJar } from './millwork.mjs'
import { clad } from './parlors.mjs'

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
  moss = material('8b9570', 6),
  oak = material('c9a577', 2),
  // The open shelves behind the counter are natural oak, posts and all.
  shelfWood = material('a98b6b', 2),
  damask = material('f5f2eb', 14),
  linen = material('f5f2eb', 6),
  sage = material('bdc3ab', 6),
  forest = material('4f5a3c', 6),
  glow = material('fff0d4', 4),
  paper = material('fbf8f1'),
  foliage = material('5d7a4a')
// Bakery colours
const crust = material('dba458'),
  golden = material('c98840'),
  crumb = material('f6e8c8'),
  biscuit = material('e5bd7c'),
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
function rectTable(F, u, v, w, d) {
  F.solid(u, v, w, d)
  const z = TABLE
  F.box(u, v, z - 0.003, w - 0.012, d - 0.012, 0.006, marble)
  F.box(u, v, z - 0.017, w, d, 0.022, marble)
  F.box(u, v, z - 0.034, w - 0.03, d - 0.03, 0.012, brass)
  // A brass column and foot at each end, or one in the middle of a small table.
  for (const k of w > 0.9 ? sides : [0]) {
    const c = u + k * (w / 2 - 0.2)
    F.box(c, v, 0.009, k ? 0.13 : 0.4, 0.46, 0.018, brass)
    F.box(c, v, 0.023, k ? 0.1 : 0.34, 0.4, 0.01, brass)
    F.lathe(c, v, 0.026, [[0.048, 0], [0.048, 0.01], ...smooth([[0.036, 0.02], [0.027, 0.045]]), [0.025, 0.6], [0.036, 0.612], [0.036, 0.628], [0.027, 0.64], [0.09, 0.675], [0.09, 0.686]], brass, 24)
  }
}
// Square top on a brass column and a stepped square foot.
function squareTable(F, u, v, size = 0.74) {
  F.solid(u, v, size, size)
  const z = TABLE
  F.box(u, v, z - 0.003, size - 0.012, size - 0.012, 0.006, marble)
  F.box(u, v, z - 0.017, size, size, 0.022, marble)
  F.box(u, v, z - 0.034, size - 0.03, size - 0.03, 0.012, brass)
  F.box(u, v, 0.008, 0.46, 0.46, 0.016, brass)
  F.box(u, v, 0.021, 0.4, 0.4, 0.01, brass)
  F.lathe(u, v, 0.024, [[0.075, 0], [0.075, 0.012], ...smooth([[0.05, 0.022], [0.04, 0.05]]), [0.038, 0.6], [0.05, 0.615], [0.05, 0.63], [0.04, 0.645], [0.13, 0.676], [0.13, 0.686]], brass, 32)
}
// Tub chair upholstered all over, inside and out and down to its short feet.
export function teaChair(x, y, turn, cover = damask, seat = moss) {
  const F = at(x, y, turn)
  F.solid(0, -0.02, 0.54, 0.56)
  for (const s of sides)
    for (const t of sides) {
      F.lathe(s * 0.17, t * 0.165 - 0.015, 0, [[0.0125, 0], [0.0145, 0.035]], brass, 12)
      F.lathe(s * 0.17, t * 0.165 - 0.015, 0.035, [[0.0145, 0], [0.022, 0.115]], oak, 12)
    }
  F.lathe(0, 0, 0.135, [...smooth([[0.18, 0], [0.232, 0.008], [0.25, 0.04], [0.256, 0.2], [0.25, 0.25]], 3), [0.2, 0.256]], cover, 32)
  F.lathe(0, 0, 0.386, smooth([[0.2, 0], [0.242, 0.01], [0.254, 0.045], [0.24, 0.085], [0.16, 0.108], [0, 0.115]], 3), seat, 32)
  F.lathe(0, 0, 0.384, [[0.25, 0], [0.256, 0.004], [0.25, 0.008]], shade(seat, 0.8), 32)
  const reach = 1.62,
    curve = (q, k) => Math.sign(q) * Math.abs(q) ** k,
    low = 0.145
  const back = (i, j) => {
    const q = Math.max(-1, Math.min(1, i * 2 - 1)),
      a = q * reach,
      end = Math.sqrt(Math.max(0, 1 - Math.abs(q) ** 16)),
      high = 0.86 - 0.05 * q * q - 0.15 * Math.abs(q) ** 5,
      t = j * TAU,
      z = (high + low) / 2 + ((high - low) / 2) * (0.9 + 0.1 * end) * curve(Math.sin(t), 0.42),
      rise = Math.max(0, z - 0.4) / 0.46,
      rad = 0.266 + 0.036 * (0.35 + 0.65 * end) * curve(Math.cos(t), 0.7)
    return [Math.sin(a) * rad * (1 + 0.05 * rise), -Math.cos(a) * rad - 0.05 * rise * rise * Math.max(0, Math.cos(a)), z]
  }
  F.sheet(36, 18, back, cover, (i, j) => {
    const a = (i * 2 - 1) * reach,
      t = j * TAU
    return [Math.sin(a) * Math.cos(t), -Math.cos(a) * Math.cos(t), Math.sin(t)]
  })
  // Rounded fronts close the two arms.
  for (const e of [0, 1]) F.sheet(18, 1, (i, j) => {
    const p = back(e, i),
      m = back(e, 0).map((k, n) => (k + back(e, 0.5)[n]) / 2)
    return p.map((k, n) => m[n] + (k - m[n]) * Math.min(1, Math.max(0, j)))
  }, cover, () => [0, 1, 0])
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
// The Bistro's cut flowers: garden roses in coral, pink, butter, apricot and lavender.
const garden = ['eeaea6', 'f3d98c', 'ea8f78', 'f8eedd', 'c3b4dc', 'f2bd8e', 'd97b8c']
function posy(F, u, v, z, k, blooms = 6, from = 0) {
  glassVase(F, u, v, z, k, 5, { bare: true })
  gardenRoses(F, u, v, z + 0.27 * k, 0.25 * k, { blooms, buds: 4, tall: 1, tones: garden.map((_, i) => garden[(i * 3 + from) % 7]) })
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
  (F, u, v, z, i) => times(3, (k) => macaron(F, u, v, z + k * 0.034, [pistachio, material('eab9b2'), material('ecd596')][(i + k) % 3], 0.024)),
  (F, u, v, z) => creamTart(F, u, v, z, 0.036),
  (F, u, v, z) => scone(F, u, v, z, 0.037),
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
function teaStand(F, u, v, z, k = 1) {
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
  F.cord(loop, t, brass, 5)
}
export function teacup(F, u, v, z, turn = 0, tea = true) {
  F.lathe(u, v, z, plate(0.073), porcelain, 30)
  goldLine(F, u, v, z + 0.021, 0.0725)
  const cup = z + 0.009
  F.lathe(u, v, cup, [[0.021, 0], [0.022, 0.005], ...smooth([[0.018, 0.009], [0.031, 0.024], [0.039, 0.043], [0.044, 0.058]]), [0.042, 0.058], [0.037, 0.045]], porcelain, 28)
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
  for (const [h, w, d] of [[0.004, 0.105, 0.19], [0.011, 0.1, 0.186]]) F.padded(u, v, z + h, w, d, 0.0085, col, turn, 0.16)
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
  F.box(mid, 0.6, 0.138, w - 0.03, 0.03, 0.018, brass)
  const legs = Math.round(w / 1.3) + 1
  times(legs, (i) => {
    for (const v of [0.09, 0.56]) F.lathe(from + 0.12 + ((w - 0.24) * i) / (legs - 1), v, 0, [[0.013, 0], [0.024, 0.135]], walnut, 12)
  })
  pillows.forEach(([u, k]) => {
    cushion(F, u, 0.27, 0.465, 0.42, k % 2 ? forest : softDamask, 0.12, 0.32)
    if (k > 1) cushion(F, u + 0.27, 0.33, 0.465, 0.36, softDamask, -0.16, 0.36)
  })
}

// ---- The marble counter ----
const black = material('23221f', 6)
// A low porcelain bowl of garden flowers in pink, coral, butter yellow, lavender and cream.
function gardenBowl(F, u, v, z) {
  F.lathe(u, v, z, smooth([[0.075, 0], [0.08, 0.012], [0.135, 0.05], [0.165, 0.11], [0.158, 0.112], [0.12, 0.06], [0, 0.04]], 3), porcelain, 40)
  goldLine(F, u, v, z + 0.111, 0.163, 0.003)
  gardenRoses(F, u, v, z + 0.105, 0.24, { blooms: 17, buds: 11, tall: 0.95, tones: garden })
}
// ---- The kitchen shelves ----
// A lidded glass jar filled with one kind of fruit.
const fruits = {
  lemon: ['ecc94f', 0.0235, 1.22],
  orange: ['e08b30', 0.0285, 1],
  lime: ['8fae45', 0.0235, 1.1],
  apple: ['b13a30', 0.0295, 1],
  plum: ['6b3a5a', 0.0235, 1.05],
  pear: ['b9bd62', 0.027, 1],
  cherry: ['94202b', 0.0155, 1],
  apricot: ['eba65a', 0.025, 1],
}
function fruitJar(F, u, v, z, kind, k = 1) {
  const [hex, r, long] = fruits[kind],
    col = material(hex),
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
function herbPot(F, u, v, z, kind, k = 1) {
  const clay = kind % 2 ? material('f3eee2') : material('c98f6b')
  F.lathe(u, v, z, scaled([[0.05, 0], [0.066, 0.085], [0.073, 0.087], [0.073, 0.108], [0.064, 0.108], [0.062, 0.096], [0, 0.096]], k), clay, 26)
  F.lathe(u, v, z + 0.094 * k, [[0.062 * k, 0], [0, 0.004]], material('4a3a2c'), 18)
  const up = z + 0.095 * k,
    [hex, stems, tall, spread, leaf, wide, pairs] = [
      ['6f9a45', 13, 0.13, 0.075, 0.056, 0.036, 4],
      ['6d8463', 17, 0.2, 0.06, 0.03, 0.005, 12],
      ['8aa464', 26, 0.09, 0.095, 0.016, 0.01, 6],
      ['5c9550', 14, 0.15, 0.085, 0.045, 0.027, 5],
      ['7ba250', 30, 0.2, 0.05, 0, 0, 0],
    ][kind]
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
// A glass case with a front that arches out and over, divided into sections by slim black bars.
function pastryCase(F, u, z, w) {
  const d = 0.5,
    v = 0.12,
    h = 0.42,
    front = v + d / 2,
    back = v - d / 2,
    lip = 0.13,
    crest = 0.1,
    lanes = 4,
    lane = (w - 0.1) / lanes
  // The front runs straight up a little, then sweeps back to the flat top.
  const angle = (t) => (Math.max(0, t - 0.2) / 0.8) * (pi / 2)
  const sweep = (t, off = 0) => {
    const a = angle(t)
    return t < 0.2 ? [front - 0.008 + off, z + 0.034 + (lip - 0.034) * (t / 0.2)] : [crest + (front - 0.008 - crest + off) * Math.cos(a), z + lip + (h - 0.006 - lip + off) * Math.sin(a)]
  }
  F.box(u, v, z + 0.016, w, d, 0.032, black)
  F.box(u, v, z + 0.036, w - 0.05, d - 0.05, 0.01, marble)
  F.sheet(4, 20, (i, j) => {
    const [y, q] = sweep(j)
    return [u + (i - 0.5) * (w - 0.03), y, q]
  }, glass, (i, j) => [0, Math.cos(angle(j)), Math.sin(angle(j))])
  for (const s of sides) F.sheet(3, 20, (i, j) => {
    const [y, q] = sweep(j)
    return [u + s * (w / 2 - 0.006), back + (y - back) * i, q]
  }, glass, () => [s, 0, 0])
  F.sheet(4, 1, (i, j) => [u + (i - 0.5) * (w - 0.03), back + (crest - back) * j, z + h - 0.006], glass, () => [0, 0, 1])
  // Black bars follow the curve between the sections, with one along the middle and the crest.
  for (let n = 0; n <= lanes; n++) {
    const x = n === 0 ? u - w / 2 + 0.008 : n === lanes ? u + w / 2 - 0.008 : u - w / 2 + 0.05 + lane * n,
      thick = n % lanes ? 0.0062 : 0.0088
    F.cord(Array.from({ length: 19 }, (_, k) => { const [y, q] = sweep(k / 18, 0.002); return [x, y, q] }), thick, black, 8)
    F.cord([[x, crest, z + h - 0.004], [x, back + 0.008, z + h - 0.004]], thick, black, 8)
    F.box(x, back + 0.008, z + h / 2, thick * 2, 0.014, h, black)
  }
  for (const [y, q] of [sweep(0.56, 0.002), [crest, z + h - 0.004], [back + 0.008, z + h - 0.004]]) F.cord([[u - w / 2 + 0.008, y, q], [u + w / 2 - 0.008, y, q]], 0.0062, black, 8)
  // Glass shelf on a slim edge, with warm light under the top and the shelf.
  const shelf = z + 0.225
  F.sheet(4, 1, (i, j) => [u + (i - 0.5) * (w - 0.04), v - 0.04 + (j - 0.5) * (d - 0.16), shelf], glass, () => [0, 0, 1])
  for (const s of sides) F.box(u, v - 0.04 + (s * (d - 0.16)) / 2, shelf - 0.003, w - 0.034, 0.007, 0.01, black)
  F.box(u, crest - 0.02, z + h - 0.018, w - 0.06, 0.014, 0.008, glow)
  F.box(u, v + 0.12, shelf - 0.012, w - 0.06, 0.01, 0.007, glow)
  for (const k of [-0.33, 0, 0.33]) F.light(u + k * w, v + 0.1, z + h - 0.05, 0.5, 1.2)
  // Bakes set out in trays, two rows to a shelf.
  for (const [level, y, depth, start] of [[z + 0.042, v + 0.02, 0.36, u > 0 ? 0 : 3], [shelf + 0.003, v - 0.04, 0.29, u > 0 ? 5 : 1]])
    times(lanes, (n) => {
      const mid = u - w / 2 + 0.05 + lane * (n + 0.5)
      F.lathe(mid, y, level, [[0, 0.002], [0.96, 0.002], [1, 0.011], [0.98, 0.012], [0.94, 0.005], [0, 0.005]], porcelain, 28, lane * 0.47, depth / 2)
      const draw = bakes[(start + n * 2 + (level > shelf ? 1 : 0)) % bakes.length]
      for (const row of sides) times(3, (i) => draw(F, mid + (i - 1) * lane * 0.27, y + row * depth * 0.215, level + 0.0055, i + n))
      F.box(mid, y + depth * 0.5 + 0.004, level + 0.017, 0.05, 0.002, 0.028, paper, 0, 0.25)
    })
}
function counter() {
  // u runs across the room and v faces the guests as they walk in.
  const F = at(44.62, 38.45, pi / 2),
    w = 4.3,
    top = 0.93
  F.solid(0, 0.03, w + 0.06, 0.98)
  F.box(0, 0, 0.055, w - 0.05, 0.72, 0.11, brass)
  F.box(0, 0, 0.495, w, 0.78, 0.79, marble)
  F.box(0, 0.005, 0.125, w + 0.024, 0.804, 0.03, marble)
  F.box(0, 0.005, top - 0.045, w + 0.024, 0.804, 0.026, marble)
  F.box(0, 0.01, top - 0.014, w + 0.07, 0.87, 0.036, marble)
  // Raised marble panels, outlined by a fine brass bead.
  const panel = (u, z, pw, ph) => {
    for (const s of sides) {
      F.box(u + s * (pw / 2 - 0.018), 0.396, z, 0.036, 0.016, ph, marble)
      F.box(u, 0.396, z + s * (ph / 2 - 0.018), pw - 0.072, 0.016, 0.036, marble)
      F.box(u + s * (pw / 2 - 0.039), 0.3935, z, 0.005, 0.011, ph - 0.076, brass)
      F.box(u, 0.3935, z + s * (ph / 2 - 0.039), pw - 0.076, 0.011, 0.005, brass)
    }
  }
  for (const s of sides) times(2, (i) => panel(s * (0.93 + i * 0.8), 0.5, 0.74, 0.62))
  // Centre bay stands proud and taller, for the flowers.
  F.box(0, 0.075, 0.66, 1.0, 0.88, 1.12, marble)
  F.box(0, 0.075, 0.125, 1.03, 0.91, 0.03, marble)
  F.box(0, 0.075, 0.07, 0.98, 0.86, 0.09, brass)
  F.box(0, 0.075, 1.205, 1.024, 0.904, 0.024, marble)
  F.box(0, 0.075, 1.236, 1.07, 0.95, 0.038, marble)
  for (const s of sides) {
    F.box(s * 0.42, 0.521, 0.66, 0.006, 0.012, 0.9, brass)
    F.box(0, 0.521, 0.66 + s * 0.45, 0.846, 0.012, 0.006, brass)
  }
  F.print(0, 0.5185, 0.72, 1, letterQuads('The Bistro', 0.098), agedBrass)
  sprig(F, 0, 0.5185, 0.93, 0.17, 1, agedBrass)
  F.box(0, 0.52, 0.595, 0.2, 0.004, 0.004, brass)
  for (const s of sides) {
    pastryCase(F, s * 1.325, top + 0.005, 1.58)
    times(3, (i) => cakeDome(F, s * (0.8 + i * 0.52), 0.015, top + 0.421, i + (s > 0 ? 3 : 0)))
  }
  gardenBowl(F, 0, 0.06, 1.255)
  // Plates and napkins ready beside the flowers.
  for (const s of sides) times(6, (i) => F.lathe(s * 0.4, 0.2, 1.256 + i * 0.008, plate(0.085), porcelain, 26))
}
// A tall arched window or mirror with a slim bronze grid.
export function gardenArch(F, daylight, { half, base, spring, rise, rows = 5, frame = brass }) {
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
  for (let i = -2; i <= 2; i++) {
    const u = i * half * 0.36
    F.box(u, 0.043, (base + spring + rise * Math.sqrt(1 - (u / half) ** 2)) / 2, 0.015, 0.02, spring - base + rise * Math.sqrt(1 - (u / half) ** 2), frame)
  }
  times(rows, (i) => {
    const z = base + 0.32 + i * 0.36,
      k = z < spring ? 1 : Math.sqrt(Math.max(0, 1 - ((z - spring) / rise) ** 2))
    F.box(0, 0.043, z, half * 2 * k, 0.02, 0.015, frame)
  })
}
function backBar() {
  // The whole end wall is panelled in Laurel House green, as the feature of the room.
  const forest = material('3c4a2c', 19)
  clad('east', 47.34, 35.68, 41.22, [[36.55, 1.3]], forest)
  const F = at(47.18, 38.45, pi / 2),
    mid = 0.9
  feature(F, 'gap', mid, 0.02, 3.56, 0.9, 3.12)
  // Open shelving across the whole wall, built entirely of natural oak.
  const [bottom, top] = [0.918, 3.1],
    w = 1.15
  for (const e of [-1.5, -0.5, 0.5, 1.5])
    for (const v of [0.035, 0.285]) F.box(mid + e * w, v, (bottom + top) / 2, 0.038, 0.034, top - bottom, shelfWood)
  for (const e of [-1.5, -0.5, 0.5, 1.5]) F.box(mid + e * w, 0.16, top + 0.012, 0.05, 0.3, 0.024, shelfWood)
  const order = ['lemon', 'plum', 'orange', 'lime', 'apple', 'apricot', 'cherry', 'pear']
  for (const s of [-1, 0, 1]) {
    const c = mid + s * w
    ;[1.6, 2.02, 2.44, 2.86].forEach((z, i) => {
      F.box(c, 0.16, z - 0.012, w - 0.038, 0.3, 0.036, shelfWood)
      F.box(c, 0.045, z - 0.036, w - 0.08, 0.012, 0.008, glow)
      for (const t of sides) F.light(c + t * 0.27, 0.17, z - 0.1, 0.3, 1.3)
      const at0 = z + 0.006,
        k = (i + s + 4) % 3
      if (k === 0) {
        // Stacks of dinner plates and bowls.
        for (const t of sides) times(10, (j) => F.lathe(c + t * 0.33, 0.16, at0 + j * 0.0125, [[0.05, 0], [0.122, 0.012], [0.117, 0.014], [0, 0.006]], porcelain, 30))
        times(5, (j) => F.lathe(c, 0.16, at0 + j * 0.026, bowl(0.088), porcelain, 28))
        times(7, (j) => F.lathe(c + 0.165 * (i % 2 ? 1 : -1), 0.2, at0 + j * 0.01, [[0.03, 0], [0.07, 0.01], [0.066, 0.012], [0, 0.005]], porcelain, 24))
      } else if (k === 1) times(4, (j) => fruitJar(F, c + (j - 1.5) * 0.262, 0.16, at0, order[(j + i * 2 + s * 3 + 9) % 8], j % 2 ? 0.94 : 1.08))
      else times(4, (j) => herbPot(F, c + (j - 1.5) * 0.262, 0.17, at0, (j + i + s + 3) % 5, 1.06))
    })
    F.light(c, 0.42, 3.05, 0.5, 1.8)
  }
  gingerJar(F, 0.05, 0.3, 0.918, 1.35)
  herbPot(F, -0.42, 0.3, 0.918, 0, 1.5)
  herbPot(F, -0.2, 0.32, 0.918, 1, 1.35)
  // Working counter behind, with the espresso machine and china.
  F.solid(0.9, 0.3, 3.5, 0.6)
  F.box(0.9, 0.29, 0.47, 3.5, 0.52, 0.82, paper)
  F.box(0.9, 0.29, 0.05, 3.46, 0.48, 0.1, brass)
  F.box(0.9, 0.3, 0.9, 3.56, 0.58, 0.036, marble)
  times(5, (i) => {
    const u = -0.5 + i * 0.7
    for (const s of sides) {
      F.box(u + s * 0.29, 0.556, 0.48, 0.016, 0.014, 0.6, shade(paper, 0.95))
      F.box(u, 0.556, 0.48 + s * 0.3, 0.58, 0.014, 0.016, shade(paper, 0.95))
    }
    F.ball(u + 0.24, 0.57, 0.62, 0.012, 0.014, 0.012, brass, 8)
  })
  const m = 1.85,
    z = 0.918
  F.padded(m, 0.28, z + 0.27, 0.86, 0.42, 0.4, porcelain, 0, 0.16)
  F.box(m, 0.29, z + 0.04, 0.84, 0.44, 0.06, brass)
  for (const s of sides) {
    F.box(m + s * 0.44, 0.28, z + 0.26, 0.018, 0.44, 0.44, brass)
    F.lathe(m + s * 0.2, 0.49, z + 0.16, [[0.028, 0], [0.034, 0.012], [0.034, 0.05], [0.026, 0.06]], brass, 16)
    F.cord([[m + s * 0.2, 0.5, z + 0.18], [m + s * 0.2, 0.6, z + 0.172]], 0.011, walnut, 8)
    F.lathe(m + s * 0.2, 0.49, z + 0.075, [[0.02, 0], [0.032, 0.05], [0.03, 0.05], [0, 0.01]], porcelain, 16)
  }
  times(5, (i) => times(2, (j) => F.lathe(m - 0.3 + i * 0.15, 0.26, z + 0.47 + j * 0.035, [[0.022, 0], [0.042, 0.05], [0.04, 0.05], [0.02, 0.008]], porcelain, 16)))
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
export function twinSconce(F, u, z = 1.95) {
  feature(F, 'stile', u, 0.05, 0.1, z - 0.2, z + 0.2)
  F.padded(u, 0.055, z - 0.05, 0.075, 0.035, 0.27, brass, 0, 0.6)
  for (const s of sides) {
    F.cord([[u, 0.075, z - 0.09], [u + s * 0.05, 0.12, z - 0.14], [u + s * 0.105, 0.145, z - 0.1], [u + s * 0.11, 0.145, z - 0.02]], 0.0065, brass, 7)
    F.lathe(u + s * 0.11, 0.145, z - 0.02, [[0.02, 0], [0.022, 0.006], [0.01, 0.012], [0.01, 0.06]], brass, 14)
    F.lathe(u + s * 0.11, 0.145, z + 0.04, [[0.068, 0], [0.048, 0.125], [0.0, 0.126]], glow, 22)
  }
  F.light(u, 0.22, z + 0.08, 1, 2.1)
}

export function bistro({ daylight }) {
  counter()
  backBar()
  // Banquettes: v runs from the wall into the room.
  const street = at(37.3, 41.08, pi),
    wall = at(37.3, 35.76)
  banquette(street, -5.95, 6.0, [[-5.4, 2], [-3.75, 1], [-1.9, 2], [0, 2], [2.0, 1], [3.6, 2], [5.3, 1]])
  banquette(wall, -6.0, -1.85, [[-5.5, 2], [-3.9, 1], [-2.5, 0]])
  // The way across to the Scullery opens between these two seats.
  banquette(wall, 0.92, 2.88, [[1.3, 2], [2.5, 1]])
  banquette(wall, 4.92, 5.95, [[5.35, 1]])
  // Rectangular tables along both banquettes: x, y, width, setting, turn. Two chairs face each long one.
  const settings = [
    ...[32.3, 34.3, 36.3, 38.3, 40.3, 42.3].map((x, i) => [x, 40.03, 1.2, i, 0]),
    ...[[32.4, 1.2], [34.4, 1.2], [39.2, 1.2], [42.75, 0.66]].map(([x, w], i) => [x, 36.83, w, i + 1, pi]),
  ]
  for (const [x, y, w, kind, turn] of settings) {
    const F = at(x, y, turn),
      z = TABLE,
      places = w > 1 ? [-0.3, 0.3] : [0]
    rectTable(F, 0, 0, w, 0.72)
    for (const u of places) {
      teaChair(x + Math.cos(turn) * u, y - Math.cos(turn) * 0.62, turn + 0.05 * Math.sin(kind * 2.3 + u * 9), softDamask)
      teacup(F, u + 0.12, -0.2, z, 0.5)
      napkin(F, u - 0.09, -0.225, z, 0.06, kind % 2 ? sage : linen)
      if (w > 1) teacup(F, u - 0.1, 0.2, z, 2.7)
    }
    if (kind % 3 === 1 && w > 1) {
      teaStand(F, -0.06, 0.02, z, 0.94)
      teapot(F, 0.2, 0.03, z, 2.4)
      posy(F, -0.42, 0.02, z, 0.42, 5, kind)
    } else {
      posy(F, 0, 0.05, z, 0.52, 6, kind)
      if (w > 1) for (const s of sides) candle(F, s * 0.3, 0.02, z, 0.03, 0.06, { lit: true })
    }
  }
  // Two square tables down the middle, either side of the way in from the gallery.
  for (const x of [35.6, 38.4]) {
    const F = at(x, 38, pi),
      z = TABLE
    squareTable(F, 0, 0)
    teaChair(x - 0.65, 38, -pi / 2 + 0.06, moss, moss)
    teaChair(x + 0.65, 38, pi / 2 - 0.05, moss, moss)
    teacup(F, -0.255, 0.12, z, 2.6)
    teacup(F, 0.255, 0.13, z, 0.5)
    napkin(F, -0.1, 0.275, z, 1.35)
    napkin(F, 0.13, 0.275, z, 1.75)
    if (x > 37) {
      // Laid for afternoon tea for two.
      teaStand(F, 0, -0.03, z, 1.08)
      posy(F, -0.25, -0.17, z, 0.5, 6, 2)
      teapot(F, 0.24, -0.15, z, 2.75)
      preserve(F, -0.035, 0.185, z, jam)
      preserve(F, 0.05, 0.19, z, cream)
    } else posy(F, 0, -0.1, z, 0.58, 7, 1)
  }
  for (const x of [32.9, 35.6, 38.4, 41.4]) for (const y of [37.025, 39.875]) domePendant(x, y)
  for (const u of [-5.55, -2.35, 1.15, 6.3]) twinSconce(wall, u)
}
