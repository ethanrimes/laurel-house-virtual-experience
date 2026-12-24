import { material, shade, padded, vault, box, solid, light, pi } from './mesh.mjs'
import { at, times, sides, vary, smooth, hydrangeas, branches, folded, robe } from './boutique.mjs'
import { glassVase, cushion } from './bistro.mjs'
import { sideTable, votive, downlight } from './suites.mjs'
import { oliveTree } from './parlors.mjs'
import { glazed, pull } from './concierge.mjs'
import { haloArch, underglow, lantern, glow, ember } from './layers.mjs'

// The Caldarium and the five heat and water rooms beside it, dressed from their
// design images: warm travertine, lit arches, lanterns, green glazed tile and brass.
const travertine = material('f4f0e9', 15),
  deep = material('e9e3d8', 15),
  weathered = material('c4b9a8', 15),
  mosaic = material('efe8dc', 25),
  tile = material('6b8a62', 26),
  cedar = material('ffd3a8', 27),
  plank = material('dcae7c', 2),
  bench = material('ffd6ac', 2),
  rock = material('77736d'),
  bronze = material('5e4b36', 3),
  upright = material('ffd8b0', 24),
  sash = material('1e1d1c', 3),
  iron = material('8c734b', 3),
  brass = material('cbb584', 3),
  agedBrass = material('a58c60', 3),
  walnut = material('80644a', 2),
  linen = material('f4ecdf', 6),
  sheet = material('fcf9f2', 6),
  taupe = material('d9cbb8', 6),
  olive = material('565d40', 6),
  clear = material('ffffff', 22),
  foam = material('f4fbf6'),
  stream = material('cdd6cf', 4),
  ice = material('eef6f5'),
  soot = material('4a3628'),
  water = material('579081', 5)
const creamTones = ['f8f5e8', 'efeedd', 'fcfaf2', 'e9ecd6']
const FACE = 0.17,
  TOP = 3.45
const walls = {
  south: (y) => [at(0, y), (x) => x],
  north: (y) => [at(0, y, pi), (x) => -x],
  west: (x) => [at(x, 0, -pi / 2), (y) => -y],
  east: (x) => [at(x, 0, pi / 2), (y) => y],
}
// Smooth stone or timber from floor to crown, following the arched doors.
function face(side, fixed, from, to, doors, col, top = TOP) {
  const [F, q] = walls[side](fixed)
  const run = (a, b) => F.box(q((a + b) / 2), (FACE + 0.08) / 2, top / 2, b - a, FACE - 0.08, top, col)
  let last = from
  for (const [c, width = 1.5, square] of doors) {
    if (square) {
      run(last, c - width / 2)
      F.box(q(c), (FACE + 0.08) / 2, (top + 3.1) / 2, width, FACE - 0.08, top - 3.1, col)
      last = c + width / 2
      continue
    }
    const R = width / 2 + 0.2,
      rise = Math.min(0.77, width / 2) + 0.2
    if (c - R > last + 0.03) run(last, c - R)
    F.sheet(40, 3, (i, j) => {
      const a = pi * Math.min(1, Math.max(0, i)),
        z = 2.24 + rise * Math.sin(a)
      return [q(c) + R * Math.cos(a), FACE, z + (top - z) * j]
    }, col, () => [0, 1, 0])
    last = c + R
  }
  if (to > last + 0.03) run(last, to)
  return [F, q]
}

// ---- Loose pieces ----
function towelRoll(F, u, v, z, len = 0.34, r = 0.062) {
  const T = 2 * pi
  F.sheet(20, 1, (i, j) => [u + Math.cos(i * T) * r, v + (j - 0.5) * len, z + r + Math.sin(i * T) * r], sheet, (i) => [Math.cos(i * T), 0, Math.sin(i * T)])
  for (const s of sides) F.sheet(20, 2, (i, j) => [u + Math.cos(i * T) * r * j, v + s * (len / 2 + 0.012 * (1 - j * j)), z + r + Math.sin(i * T) * r * j], sheet, () => [0, s, 0])
  F.cord(Array.from({ length: 30 }, (_, k) => {
    const a = k * 0.55,
      d = (r * 0.9 * k) / 29
    return [u + Math.cos(a) * d, v + len / 2 + 0.013 * (1 - (k / 29) ** 2) + 0.001, z + r + Math.sin(a) * d]
  }), 0.0028, taupe, 4)
}
function towelStack(F, u, v, z, len) {
  for (const s of sides) towelRoll(F, u + s * 0.066, v, z, len)
  towelRoll(F, u, v, z + 0.112, len)
}
// A large weathered jar holding an olive tree.
function jarTree(F, u, v, k = 1, tree = 1.3) {
  F.solid(u, v, 0.6 * k, 0.6 * k)
  F.lathe(u, v, 0, smooth([[0.17, 0], [0.22, 0.08], [0.32, 0.32], [0.33, 0.48], [0.25, 0.68], [0.17, 0.77], [0.21, 0.83], [0.215, 0.85], [0.18, 0.85], [0.15, 0.78]], 4).map(([r, h]) => [r * k, h * k]), weathered, 40)
  F.lathe(u, v, 0.78 * k, [[0.16 * k, 0], [0, 0.01]], soot, 18)
  oliveTree(F, u, v, tree, { pot: false, base: 0.76 * k })
}
function pillow(F, u, v, z, w, d, h, col) {
  F.padded(u, v, z, w, d, h, col, 0, 0.4)
}
// Heated lounger: one long curve of stone mosaic, warm underneath.
function lounger(F, u, v, w = 0.74) {
  const line = smooth([[0, 1.0], [0.09, 1.03], [0.28, 0.88], [0.58, 0.57], [0.84, 0.43], [1.08, 0.43], [1.34, 0.52], [1.58, 0.52], [1.78, 0.4], [1.9, 0.17], [1.93, 0.06]], 5),
    n = line.length - 1
  const curve = (j) => {
    const t = Math.min(0.99999, Math.max(0, j)) * n,
      k = Math.floor(t)
    return [0, 1].map((m) => line[k][m] + (line[k + 1][m] - line[k][m]) * (t - k))
  }
  F.solid(u, v + 0.96, w, 1.92)
  // The stone is warmest down the middle of the back and seat, and glows there.
  const bands = 8,
    lengths = 20
  times(bands, (b) => times(lengths, (k) => {
    const heat = Math.sin((pi * (b + 0.5)) / bands) ** 0.8 * Math.sin(pi * Math.min(1, (k + 1.2) / (lengths * 0.74))) ** 0.7
    const mix = (p, q) => Math.round(p + (q - p) * (heat || 0)).toString(16).padStart(2, '0')
    F.sheet(1, 3, (i, j) => {
      const [a, z] = curve((k + j) / lengths)
      return [u + ((b + i) / bands - 0.5) * w, v + a, z]
    }, material(mix(0xef, 0xff) + mix(0xe8, 0xc4) + mix(0xdc, 0x8c), 25), () => [0, 0.45, 1])
  }))
  for (const s of sides) F.cord(Array.from({ length: 34 }, (_, k) => {
    const [a, z] = curve(0.03 + (k / 33) * 0.9)
    return [u + s * (w / 2 + 0.004), v + a, z - 0.035]
  }), 0.007, ember, 6)
  for (const [a, z] of [[0.36, 1.08], [0.66, 0.82], [0.98, 0.72]]) F.light(u, v + a, z, 0.3, 0.9)
  for (const s of sides)
    F.sheet(50, 4, (i, j) => {
      const [a, z] = curve(i)
      return [u + (s * w) / 2, v + a, 0.06 + (z - 0.06) * j]
    }, mosaic, () => [s, 0, 0])
  F.sheet(4, 4, (i, j) => [u + (i - 0.5) * w, v, 0.06 + 0.94 * j], mosaic, () => [0, -1, 0])
  F.box(u, v + 0.95, 0.03, w - 0.07, 1.84, 0.045, ember)
  F.light(u, v + 2.05, 0.1, 0.3, 1.1)
  for (const s of sides) F.light(u + s * (w / 2 + 0.12), v + 1, 0.09, 0.26, 1.1)
  // Olive throw over the foot.
  const h = w / 2 + 0.014
  F.sheet(26, 16, (i, j) => {
    const x = (i * 2 - 1) * (h + 0.24),
      a = Math.abs(x),
      [p, z] = curve(0.55 + 0.27 * j)
    const fall = Math.max(0, a - h)
    return [u + Math.sign(x) * (Math.min(a, h) + 0.006 * Math.sin(j * 31) * (fall > 0 ? 1 : 0)), v + p + 0.05 * i, z + 0.016 + 0.003 * Math.sin(j * 40) - fall]
  }, olive, (i) => (Math.abs(i * 2 - 1) * (h + 0.24) > h ? [i < 0.5 ? -1 : 1, 0, 0] : [0, 0.2, 1]))
  cushion(F, u, v + 0.5, 0.55, 0.4, olive, 0, 0.95)
}
// Low walnut daybed with linen cushions, facing the pool.
function daybed(x, y, dir) {
  const F = at(x, y),
    soft = (u, v, z, w, d, h, col, tilt = 0, power = 0.2) => padded(x + u, y + v, z, w, d, h, col, 0, power, tilt)
  F.solid(0, 0, 1.96, 0.84)
  F.box(0, 0, 0.225, 1.96, 0.82, 0.07, walnut)
  for (const s of sides) for (const t of sides) F.lathe(s * 0.88, t * 0.33, 0, [[0.017, 0], [0.026, 0.19]], walnut, 12)
  for (const s of sides) soft(s * 0.485, 0, 0.345, 0.96, 0.8, 0.18, linen)
  // The raised end, built up in two soft wedges.
  const B = at(x - dir * 0.76, y, (-dir * pi) / 2)
  padded(x - dir * 0.8, y, 0.63, 0.78, 0.2, 0.52, linen, (-dir * pi) / 2, 0.24, 0.3)
  cushion(B, 0, 0.21, 0.43, 0.42, olive, 0, 0.4)
  F.sheet(20, 12, (i, j) => {
    const v = (j * 2 - 1) * 0.56,
      a = Math.abs(v)
    return [dir * (0.52 + 0.3 * i), Math.sign(v) * Math.min(a, 0.412), 0.441 + 0.004 * Math.sin(i * 40) - Math.max(0, a - 0.412)]
  }, taupe, (i, j) => (Math.abs(j * 2 - 1) * 0.56 > 0.412 ? [0, j < 0.5 ? -1 : 1, 0] : [0, 0, 1]))
  towelRoll(at(x + dir * 0.28, y, pi / 2), 0, 0, 0.436, 0.42, 0.07)
}
function brassDrum(F, u, v, h = 0.5) {
  F.solid(u, v, 0.38, 0.38)
  F.lathe(u, v, 0, [[0.185, 0], [0.185, h - 0.012], [0.19, h - 0.01], [0.19, h], [0, h]], brass, 36)
}
function streams(F, u, v, z0, z1, r, n, ring = 0) {
  times(n, (i) => {
    const a = i * 2.39996,
      d = ring + (r - ring) * Math.sqrt((i + 0.5) / n)
    F.cord([[u + Math.cos(a) * d, v + Math.sin(a) * d, z0], [u + Math.cos(a) * d, v + Math.sin(a) * d, z1]], vary(0.0008, 0.0016), stream, 4)
  })
}
function splash(F, u, v, z, r, n = 70) {
  times(n, () => {
    const a = vary(0, 2 * pi),
      d = r * vary(0.7, 1.12) ** 0.5
    F.ball(u + Math.cos(a) * d, v + Math.sin(a) * d, z, vary(0.03, 0.09), vary(0.03, 0.09), 0.012, foam, 5)
  })
}
function linearDrain(F, u, v, w = 1.2) {
  F.box(u, v, 0.012, w, 0.1, 0.006, agedBrass)
  times(Math.round(w / 0.034), (i) => F.box(u - w / 2 + 0.02 + i * 0.034, v, 0.0155, 0.014, 0.072, 0.003, iron))
}
function wallLight(F, u, z = 1.95, power = 0.75) {
  F.box(u, FACE + 0.012, z, 0.075, 0.024, 0.34, brass)
  for (const s of sides) F.lathe(u, FACE + 0.085, z + s * 0.15 - 0.012, [[0, 0], [0.05, 0], [0.05, 0.024], [0, 0.024]], brass, 22)
  F.lathe(u, FACE + 0.085, z - 0.14, [[0.042, 0], [0.042, 0.28]], glow, 22)
  F.light(u, FACE + 0.24, z, power, 2.2)
}
function ledge(F, u, v, w, d, h) {
  F.solid(u, v, w, d)
  F.box(u, v, (h - 0.05) / 2, w - 0.03, d - 0.03, h - 0.05, deep)
  F.padded(u, v, h - 0.025, w, d, 0.05, travertine, 0, 0.06)
  underglow(F, u, v + d / 2 + 0.002, 0.03, w - 0.08, { power: 0.22 })
}
function robeHook(F, u, z = 1.92) {
  F.ball(u, FACE + 0.006, z + 0.02, 0.03, 0.012, 0.03, brass, 14)
  F.cord([[u, FACE, z + 0.02], [u, FACE + 0.12, z + 0.02], [u, FACE + 0.135, z + 0.045]], 0.007, brass, 8)
  robe(F, u, FACE + 0.12, z, { turn: 0, len: 1.16, trim: linen, col: sheet })
}

// ---- The Caldarium ----
const cx = 28.8,
  cy = 19.9
export function caldarium() {
  const [W, E, S, N] = [17.3, 40.3, 13.2, 26.6]
  // A lower, broader vault than a public bath: grand, but close enough to feel held.
  vault(cx, cy, 4.18, 23.2, 2.3, 6.61, 0.3, travertine)
  for (const x of [W, E]) box(x, cy, 5.6, 0.16, 13.4, 2.9, travertine)
  const [A] = face('south', S, W + 0.08, E - 0.08, [[19], [38.4]], travertine, 4.2)
  const [B, b] = face('north', N, W + 0.08, E - 0.08, times5.map((i) => [19.6 + i * 4.6, 1.82, true]), travertine, 4.2)
  const [C, c] = face('west', W, S + 0.08, N - 0.08, [[16.2, 1.9], [24, 1.9]], travertine, 4.2)
  const [D, d] = face('east', E, S + 0.08, N - 0.08, [], travertine, 4.2)
  // Piers and arcades down both sides, with sconces and a cove at the spring of the vault.
  for (let i = 0; i <= 5; i++) {
    const x = 17.65 + i * 4.46
    for (const s of sides) {
      const y = cy + s * 6.36,
        P = at(x, y - s * 0.42, s > 0 ? pi : 0)
      box(x, y, 2.1, 0.65, 0.84, 4.2, travertine)
      for (const [z, w, h] of [[3.12, 0.72, 0.05], [3.2, 0.8, 0.09], [3.31, 0.9, 0.08]]) box(x, y, z, w, 0.88 + w * 0.09, h, travertine)
      for (const [z, w, h] of [[0.17, 0.76, 0.34], [0.38, 0.72, 0.07]]) box(x, y, z, w, 0.92, h, deep)
      P.box(0, 0.012, 2.4, 0.09, 0.024, 0.5, brass)
      for (const t of sides) P.lathe(0, 0.1, 2.4 + t * 0.2 - 0.015, [[0, 0], [0.066, 0], [0.066, 0.03], [0, 0.03]], brass, 26)
      P.lathe(0, 0.1, 2.215, [[0.056, 0], [0.056, 0.37]], glow, 26)
      light(x, y - s * 0.78, 2.4, 1.7, 3.2)
      light(x, y - s * 0.7, 4.55, 1.5, 4)
    }
    for (const s of sides) box(x, cy + s * 6.32, 4.68, 1.1, 0.56, 0.96, shade(travertine, 0.62))
    if (i < 5) for (const s of sides) vault(x + 2.23, cy + s * 6.23, 3.22, 0.48, 1.68, 1.95, 0.22, travertine, false)
  }
  for (const s of sides) {
    box(cx, cy + s * 5.98, 4.19, 22.6, 0.12, 0.05, travertine)
    box(cx, cy + s * 6.02, 4.222, 22.5, 0.04, 0.012, glow)
    times(9, (i) => light(cx + (i - 4) * 2.48, cy + s * 5.72, 4.42, 0.9, 3))
  }
  times(4, (i) => light(20.6 + i * 5.46, cy, 4.7, 3.2, 6.4))

  // The pool, with a line of light below its coping.
  box(cx, cy, 0.03, 13.2, 4.23, 0.05, water, 0, 0, 0.16)
  solid(cx, cy, 13.2, 4.23)
  for (const s of sides) {
    box(cx, cy + s * 2.25, 0.047, 13.76, 0.28, 0.102, travertine)
    box(cx + s * 6.74, cy, 0.047, 0.28, 4.24, 0.102, travertine)
    box(cx, cy + s * 2.105, 0.066, 13.2, 0.012, 0.018, ember)
    box(cx + s * 6.595, cy, 0.066, 0.012, 4.2, 0.018, ember)
    times(6, (i) => light(cx + (i - 2.5) * 2.3, cy + s * 1.9, 0.2, 0.34, 1.7))
  }
  // The ceiling rain shower: a lit stone ring with a curtain of water into the pool.
  const R = at(24.3, cy),
    z0 = 3.62
  R.lathe(0, 0, z0, [[0.86, 0], [1.06, 0], [1.08, 0.03], [1.08, 0.3], [1.04, 0.34], [0.86, 0.34], [0.86, 0]], travertine, 64)
  R.lathe(0, 0, z0 + 0.12, [[0, 0], [0.86, 0]], glow, 48)
  R.lathe(0, 0, z0 - 0.012, [[0.9, 0], [1.02, 0], [1.02, 0.014], [0.9, 0.014]], brass, 60)
  times(3, (i) => {
    const a = (i * 2 * pi) / 3
    R.cord([[Math.cos(a) * 0.97, Math.sin(a) * 0.97, z0 + 0.32], [Math.cos(a) * 0.97, Math.sin(a) * 0.97, 6.4]], 0.014, brass, 10)
  })
  R.light(0, 0, z0 - 0.1, 3, 4.6)
  streams(R, 0, 0, z0, 0.06, 0.95, 330, 0.62)
  splash(R, 0, 0, 0.062, 0.9, 120)

  // Heated loungers under lit arches on the quiet side of the pool.
  for (const x of [24.34, cx, 33.26]) {
    haloArch(A, x, FACE, { half: 1.32, base: 0.86, spring: 1.95, rise: 1.12, fill: mosaic, trim: travertine, ring: 0.12, proud: 0.12, power: 1.3 })
    for (const s of sides) {
      lounger(A, x + s * 0.68, 0.38)
    }
    brassDrum(A, x, 0.78)
    glassVase(A, x + 0.02, 0.72, 0.5, 0.72, 8)
    votive(A, x - 0.09, 0.89, 0.5, 1.1)
  }
  // Daybeds between the doors to the heat rooms.
  for (const [i, x] of [22.11, 26.57, 31.03, 35.49].entries()) {
    const dir = i < 2 ? 1 : -1
    daybed(x, 25.2, dir)
    const T = at(x + dir * 1.17, 25.28)
    T.solid(0, 0, 0.34, 0.34)
    T.lathe(0, 0, 0, [[0.12, 0], [0.12, 0.012], [0.014, 0.02], [0.014, 0.5], [0.175, 0.505], [0.18, 0.51], [0.18, 0.522], [0, 0.522]], agedBrass, 30)
    glassVase(T, 0, 0, 0.522, 0.66, 7)
  }
  const G = at(0, 0)
  for (const x of [21.35, 26.55, 31.05]) for (const y of [17.25, 22.55]) lantern(G, x, y, 0, 1.25, true)
  for (const y of [17.1, 22.7]) lantern(G, 36.6, y, 0, 1.25, true)

  // West end: a deep lit niche with a great urn of hydrangeas and olive.
  const u = c(cy)
  haloArch(C, u, FACE, { half: 1.32, base: 0.05, spring: 2.05, rise: 1.28, fill: deep, trim: travertine, ring: 0.26, proud: 0.42, sill: false, power: 1.8 })
  C.solid(u, 0.85, 1.5, 0.9)
  C.padded(u, 0.85, 0.09, 1.5, 0.9, 0.18, travertine, 0, 0.06)
  C.lathe(u, 0.85, 0.18, smooth([[0.19, 0], [0.19, 0.05], [0.1, 0.1], [0.08, 0.17], [0.2, 0.24], [0.29, 0.38], [0.31, 0.55], [0.35, 0.62], [0.36, 0.64], [0.3, 0.64], [0.26, 0.55]], 4), weathered, 44)
  hydrangeas(C, u, 0.9, 0.34, 2.05, 15, { vase: false, tones: creamTones, core: 0.96, full: 1.14 })
  branches(C, u, 0.8, 0.78, 1.25, false)
  C.light(u, 1.7, 2.6, 1.2, 3)
  for (const s of sides) {
    oliveTree(C, u + s * 2.12, 0.62, 1.42)
    lantern(C, u + s * 1.2, 1.25, 0, 1.35, true)
    wallLight(C, u + s * 2.12, 2.2, 0.9)
  }
  // East end: a long stone ledge, three small niches, robes and fresh towels.
  const v = d(cy)
  // Tall tiled arches with olive trees stand on either side.
  for (const y of [15.5, 24.3]) {
    haloArch(D, d(y), FACE, { half: 0.82, base: 0.05, spring: 2.05, rise: 0.82, fill: mosaic, trim: travertine, ring: 0.14, proud: 0.12, sill: false, power: 1.1 })
    oliveTree(D, d(y), 0.62, 1.42)
  }
  ledge(D, v, FACE + 0.3, 5, 0.6, 0.45)
  for (const [k, s] of [[0, -1.62], [1, 0], [2, 1.62]]) {
    haloArch(D, v + s, FACE, { half: 0.4, base: 0.92, spring: 1.85, fill: deep, trim: travertine, ring: 0.08, proud: 0.12, power: 0.8 })
    if (k === 1) glassVase(D, v + s, FACE + 0.09, 0.92, 0.85, 9)
    else for (const t of sides) votive(D, v + s + t * 0.12, FACE + 0.09, 0.92, 1.4 + t * 0.35)
  }
  for (const s of sides) robeHook(D, v + s * 0.81)
  lantern(D, v - 1.62, FACE + 0.33, 0.45, 1)
  lantern(D, v + 2.12, FACE + 0.33, 0.45, 1.15)
  towelStack(D, v - 0.35, FACE + 0.3, 0.45)
  towelStack(D, v + 1.35, FACE + 0.3, 0.45)
  F_basket(D, v - 2.2, FACE + 0.3, 0.45)
  jarTree(at(0, 0), 18.1, 14.3, 0.9, 1.2)
}
const times5 = [0, 1, 2, 3, 4]
function F_basket(F, u, v, z) {
  F.lathe(u, v, z, [[0.12, 0], [0.15, 0.02], [0.16, 0.13], [0.15, 0.135], [0.14, 0.03], [0, 0.03]], agedBrass, 28)
  for (const s of sides) towelRoll(F, u + s * 0.055, v, z + 0.04, 0.24, 0.05)
}

// ---- The heat and water rooms ----
// v runs from the back wall towards the door, u across the room.
function shell(x, col) {
  face('west', x - 2.3, 26.68, 30.42, [], col)
  face('east', x + 2.3, 26.68, 30.42, [], col)
  face('south', 26.6, x - 2.22, x + 2.22, [[x, 1.82, true]], col)
  thermalDoor(x)
  face('north', 30.5, x - 2.22, x + 2.22, [], col)
  return at(x, 30.5, pi)
}
// Floor-to-ceiling black doors with divided glass. One leaf stands open into the room.
function thermalDoor(x) {
  const F = at(x, 26.6),
    half = 0.91,
    top = 3.1
  for (const s of sides) F.box(s * (half - 0.03), 0, top / 2, 0.06, 0.36, top, sash)
  F.box(0, 0, top - 0.03, 2 * half, 0.36, 0.06, sash)
  F.box(0, 0, 0.004, 2 * half, 0.34, 0.008, agedBrass)
  const leaf = { top: top - 0.065, depth: 0.05 }
  glazed(F, -half + 0.062, -0.004, 2, leaf)
  F.solid(-half / 2, 0, half, 0.1)
  const hinge = half - 0.09
  glazed(F, 0.06, 0.9, 2, { ...leaf, v: hinge, along: false })
  F.solid(hinge, 0.48, 0.06, 0.86)
  for (const t of sides) {
    pull(F, -0.075, t * 0.07, 1.14, 0.8)
    pull(F, hinge + t * 0.07, 0.83, 1.14, 0.8)
    for (const k of sides) {
      F.box(-0.075, t * 0.045, 1.14 + k * 0.32, 0.012, 0.05, 0.012, brass)
      F.box(hinge + t * 0.045, 0.83, 1.14 + k * 0.32, 0.05, 0.012, 0.012, brass)
    }
  }
}
// Far-infrared emitter: a dark bronze honeycomb with the element glowing behind it,
// set in a timber frame.
function infrared(F, u, v, z, w, h) {
  for (const s of sides) {
    F.box(u, v + 0.012, z + s * (h / 2 + 0.02), w + 0.08, 0.05, 0.04, bench)
    F.box(u + s * (w / 2 + 0.02), v + 0.012, z, 0.04, 0.05, h, bench)
  }
  F.box(u, v - 0.004, z, w, 0.012, h, material('b85a26', 4))
  const cols = Math.round(w / 0.022),
    rows = Math.round(h / 0.0195)
  times(rows, (j) => times(cols, (i) => F.ball(u - w / 2 + ((i + 0.5 + (j % 2) * 0.5) * w) / (cols + 0.5), v + 0.004, z - h / 2 + ((j + 0.5) * h) / rows, 0.0103, 0.004, 0.0095, material('2c1c13'), 6)))
  for (const s of sides) F.light(u + s * w * 0.25, v + 0.22, z, 0.1, 0.95, -1)
}
const amber = material('ffc878', 4)
function sauna(x) {
  const F = shell(x, cedar),
    ceiling = 2.78,
    B = FACE + 0.055
  F.box(0, 1.72, ceiling + 0.025, 4.28, 3.1, 0.05, cedar)
  F.box(0, 3.25, 2.95, 4.28, 0.05, 0.4, cedar)
  // Corner posts and a slim timber cornice.
  for (const s of sides) F.box(s * 2.1, FACE + 0.03, ceiling / 2, 0.06, 0.06, ceiling, bench)
  // Two deep benches. Each has a thick front rail, wide slats and an amber line of
  // light beneath, washing the upright boards behind.
  for (const [v, z, d] of [[0.52, 0.94, 0.72], [1.22, 0.5, 0.74]]) {
    const front = v + d / 2
    F.box(0, front - 0.025, z - 0.06, 4.24, 0.05, 0.12, bench)
    times(7, (i) => F.box(0, v - d / 2 + 0.05 + (i * (d - 0.1)) / 6.55, z - 0.018, 4.24, (d - 0.1) / 7.35, 0.036, bench))
    const riser = front - 0.17,
      low = z > 0.6 ? 0.5 : 0
    times(40, (i) => F.box(-2.067 + i * 0.106, riser, (low + z - 0.1) / 2, 0.103, 0.02, z - 0.1 - low, shade(upright, vary(0.95, 1.03))))
    F.box(0, front - 0.06, z - 0.122, 4.16, 0.02, 0.012, amber)
    times(9, (i) => F.light((i - 4) * 0.47, front - 0.05, z - 0.17, 0.62, 0.95))
  }
  F.solid(0, 0.85, 4.3, 1.5)
  // One long backrest in two halves, with an infrared panel in each and light above and below.
  for (const s of sides) {
    const m = s * 1.053
    for (const [z, h] of [[1.215, 0.115], [1.585, 0.115]]) F.box(m, B + 0.03, z, 2.09, 0.05, h, bench)
    for (const z of [1.318, 1.4, 1.482]) for (const t of sides) F.box(m + t * 0.79, B + 0.03, z, 0.51, 0.042, 0.066, bench)
    F.box(m, B - 0.02, 1.4, 2.05, 0.02, 0.3, material('5c3a22'))
    infrared(F, m, B + 0.03, 1.4, 0.98, 0.17)
    for (const z of [1.142, 1.658]) {
      F.box(m, B - 0.005, z, 2.03, 0.02, 0.012, amber)
      times(5, (i) => F.light(m + (i - 2) * 0.42, FACE + 0.09, z + (z > 1.5 ? 0.06 : -0.05), 0.42, 0.85))
    }
  }
  folded(F, 1.7, 0.56, 0.94, 3, { w: 0.44, d: 0.34, cols: [sheet, linen] })
  // Stone heater: rough rocks in a bronze basket, inside a slatted timber guard.
  const [h, k] = [-1.5, 2.4]
  F.solid(h, k, 1.02, 1.02)
  for (const s of sides) {
    F.box(h, k + s * 0.485, 0.83, 1.06, 0.09, 0.075, bench)
    F.box(h + s * 0.485, k, 0.83, 0.09, 0.9, 0.075, bench)
    F.box(h, k + s * 0.485, 0.09, 1.0, 0.045, 0.06, bench)
    F.box(h + s * 0.485, k, 0.09, 0.045, 0.94, 0.06, bench)
    for (const t of sides) F.box(h + s * 0.485, k + t * 0.485, 0.42, 0.08, 0.08, 0.84, bench)
    times(9, (i) => {
      F.box(h - 0.38 + i * 0.095, k + s * 0.485, 0.44, 0.042, 0.03, 0.7, bench)
      F.box(h + s * 0.485, k - 0.38 + i * 0.095, 0.44, 0.03, 0.042, 0.7, bench)
    })
  }
  F.lathe(h, k, 0.03, [[0.3, 0], [0.31, 0.62], [0.38, 0.64], [0.395, 0.66], [0.395, 0.71], [0.38, 0.72], [0.33, 0.72]], bronze, 48)
  times(34, (i) => {
    const a = (i / 34) * 2 * pi
    F.box(h + Math.cos(a) * 0.375, k + Math.sin(a) * 0.375, 0.36, 0.012, 0.035, 0.6, bronze, a)
  })
  times(26, (i) => {
    const a = i * 2.4,
      r = 0.29 * Math.sqrt((i + 0.4) / 26)
    F.ball(h + Math.cos(a) * r, k + Math.sin(a) * r, 0.77 + 0.13 * (1 - (r / 0.3) ** 2) + vary(-0.02, 0.02), vary(0.075, 0.115), vary(0.065, 0.1), vary(0.055, 0.085), shade(rock, vary(0.75, 1.2)), 7)
  })
  F.light(h, k, 1.35, 0.7, 1.5)
  // Bronze bucket and ladle.
  F.lathe(1.35, 1.3, 0.5, [[0.1, 0], [0.13, 0.2], [0.133, 0.205], [0.12, 0.2], [0.105, 0.14], [0, 0.14]], agedBrass, 30)
  F.cord([[1.3, 1.3, 0.66], [1.48, 1.33, 0.87]], 0.012, bench, 8)
  for (const u of [-1.1, 0.9]) {
    F.light(u, 2.3, 2.5, 1.7, 3.6)
    F.light(u, 2.9, 1.5, 0.8, 3)
  }
}
// Eucalyptus stems with round silver-green leaves.
function eucalyptus(F, u, v, z, k = 1) {
  times(11, (i) => {
    const a = i * 2.4,
      reach = vary(0.2, 0.42) * k,
      rise = vary(0.45, 0.8) * k
    const p = (t) => [u + Math.cos(a) * reach * t ** 1.6, v + Math.sin(a) * reach * 0.8 * t ** 1.6, z - 0.12 + rise * t]
    F.cord([0, 0.25, 0.5, 0.75, 1].map(p), 0.0045 * k, walnut, 5, 0.4)
    times(12, (j) => {
      const l = vary(0.08, 0.115) * k * (1.15 - j * 0.045)
      F.blade(...p(0.24 + j * 0.066), l, l * 0.92, a + (j % 2 ? 1 : -1) * vary(0.6, 1.6), vary(-0.1, 1), shade(material('8fa58e'), vary(0.8, 1.15)))
    })
  })
}
function steam(x) {
  const F = shell(x, travertine)
  // Barrel vault springing from a line of light.
  F.sheet(30, 14, (i, j) => [Math.cos(i * pi) * 2.12, FACE + 3.56 * j, 2.16 + Math.sin(i * pi) * 1.18], travertine, (i) => [-Math.cos(i * pi), 0, -Math.sin(i * pi)])
  for (const s of sides) {
    F.box(s * 2.07, 1.95, 2.13, 0.09, 3.56, 0.04, travertine)
    F.box(s * 2.08, 1.95, 2.155, 0.03, 3.5, 0.012, ember)
    times(3, (i) => F.light(s * 1.9, 0.7 + i * 1.25, 2.32, 0.6, 2.3))
  }
  haloArch(F, 0, FACE, { half: 0.92, base: 0.62, spring: 1.75, rise: 0.92, fill: tile, trim: travertine, ring: 0.1, proud: 0.09, sill: false, power: 1.1 })
  // One rounded stone bench around three sides.
  F.solid(0, 0.48, 4.3, 0.66)
  F.box(0, 0.42, 0.16, 4.2, 0.46, 0.32, deep)
  F.padded(0, 0.48, 0.42, 4.24, 0.66, 0.3, travertine, 0, 0.13)
  underglow(F, 0, 0.78, 0.262, 2.7, { power: 0.4 })
  for (const s of sides) {
    F.solid(s * 1.79, 1.85, 0.66, 2.2)
    F.box(s * 1.86, 1.8, 0.16, 0.5, 2.1, 0.32, deep)
    F.padded(s * 1.8, 1.83, 0.42, 0.66, 2.24, 0.3, travertine, 0, 0.13)
    F.box(s * 1.5, 1.85, 0.262, 0.016, 1.95, 0.014, ember)
    times(3, (i) => F.light(s * 1.36, 1.1 + i * 0.72, 0.2, 0.32, 1.2))
  }
  F.lathe(0, 0.46, 0.57, smooth([[0.06, 0], [0.12, 0.03], [0.2, 0.1], [0.205, 0.115], [0.19, 0.112], [0.1, 0.05], [0, 0.045]], 4), travertine, 36)
  times(7, (i) => F.blade(vary(-0.08, 0.08), 0.46 + vary(-0.06, 0.06), 0.655, 0.1, 0.09, i * 0.9, vary(0, 0.4), material('8fa58e')))
  towelStack(F, -1.8, 1.25, 0.57)
  for (const s of sides) votive(F, 1.72 + s * 0.09, 0.62 - s * 0.05, 0.57, 1.5 + s * 0.3)
  F.box(0, 2.3, 0.013, 0.2, 0.2, 0.006, agedBrass)
  times(5, (i) => times(5, (j) => F.box(-0.07 + i * 0.035, 2.23 + j * 0.035, 0.0165, 0.018, 0.018, 0.002, iron)))
  // A tall stone jar of eucalyptus by the door.
  F.solid(-1.72, 3.42, 0.44, 0.44)
  F.lathe(-1.72, 3.42, 0, smooth([[0.13, 0], [0.18, 0.08], [0.24, 0.42], [0.19, 0.68], [0.13, 0.74], [0.155, 0.79], [0.13, 0.79], [0.1, 0.7]], 4), travertine, 34)
  eucalyptus(F, -1.72, 3.42, 0.8, 1.05)
  F.light(0, 2, 2.5, 0.9, 3)
}
function rain(x) {
  const F = shell(x, travertine)
  haloArch(F, 0, FACE, { half: 1.28, base: 0.06, spring: 1.98, rise: 1.05, fill: tile, trim: travertine, ring: 0.13, proud: 0.16, sill: false, power: 1.6 })
  const v = 1.35
  F.lathe(0, v, 2.86, [[0, 0], [0.42, 0], [0.43, 0.01], [0.43, 0.04], [0.06, 0.055], [0.024, 0.09], [0.024, 1]], brass, 48)
  times(60, (i) => {
    const a = i * 2.4,
      r = 0.39 * Math.sqrt((i + 0.5) / 60)
    F.lathe(Math.cos(a) * r, v + Math.sin(a) * r, 2.852, [[0, 0], [0.007, 0], [0.007, 0.008]], iron, 6)
  })
  streams(F, 0, v, 2.85, 0.02, 0.38, 120)
  splash(F, 0, v, 0.016, 0.4, 34)
  // Brass thermostat, hand shower and rail on the tile.
  F.cord([[0.42, FACE + 0.07, 1.12], [0.42, FACE + 0.07, 2.05]], 0.01, brass, 10)
  for (const z of [1.14, 2.02]) F.cord([[0.42, FACE, z], [0.42, FACE + 0.07, z]], 0.012, brass, 10)
  F.cord([[0.42, FACE + 0.09, 1.82], [0.42, FACE + 0.2, 1.9], [0.42, FACE + 0.23, 1.9]], 0.012, brass, 10)
  F.lathe(0.42, FACE + 0.24, 1.86, [[0, 0], [0.055, 0], [0.058, 0.012], [0.02, 0.03], [0, 0.03]], brass, 24)
  F.cord([[0.42, FACE + 0.09, 1.8], [0.55, FACE + 0.12, 1.3], [0.44, FACE + 0.12, 0.8], [0.2, FACE + 0.08, 1.04]], 0.006, agedBrass, 8)
  F.box(0, FACE + 0.035, 1.12, 0.36, 0.05, 0.06, brass)
  for (const s of sides) {
    F.cord([[s * 0.13, FACE + 0.05, 1.12], [s * 0.13, FACE + 0.12, 1.12]], 0.026, brass, 18)
    F.cord([[s * 0.13, FACE + 0.105, 1.12], [s * 0.13, FACE + 0.105, 1.185]], 0.006, brass, 8)
  }
  linearDrain(F, 0, 2.05, 1.5)
  for (const s of sides) wallLight(F, s * 1.82, 2.1)
  // Ledge with towels and a lantern, a robe, and a jar with an olive tree.
  const [L, l] = walls.east(x + 2.3)
  ledge(L, l(28.9), FACE + 0.23, 2, 0.46, 0.46)
  towelStack(L, l(29.3), FACE + 0.23, 0.46)
  lantern(L, l(28.4), FACE + 0.23, 0.46, 1.05)
  robeHook(L, l(29.45), 1.98)
  haloArch(L, l(28.4), FACE, { half: 0.3, base: 1.24, spring: 1.95, fill: deep, trim: travertine, ring: 0.07, proud: 0.1, power: 0.6 })
  for (const s of sides) votive(L, l(28.4) + s * 0.09, FACE + 0.08, 1.24, 1.2 + s * 0.25)
  jarTree(F, 1.7, 2.75, 0.85, 1.15)
  lantern(F, 1.62, 1.5, 0, 1.2, true)
  downlight(F, 0, 2.9, 1.1)
}
function plunge(x) {
  const F = shell(x, travertine)
  haloArch(F, 0, FACE, { half: 1.02, base: 0.8, spring: 1.95, rise: 0.92, fill: tile, trim: travertine, ring: 0.12, proud: 0.12, power: 1.4 })
  // The plunge: raised stone sides, and two wide steps.
  const [w, d, v] = [3.3, 1.95, 1.24]
  F.solid(0, v, w, d)
  F.box(0, v, 0.655, w - 0.3, d - 0.3, 0.034, water, 0)
  for (const s of sides) {
    F.box(0, v + s * (d / 2 - 0.1), 0.32, w, 0.2, 0.64, deep)
    F.box(s * (w / 2 - 0.1), v, 0.32, 0.2, d, 0.64, deep)
    F.padded(0, v + s * (d / 2 - 0.1), 0.7, w + 0.04, 0.26, 0.09, travertine, 0, 0.12)
    F.padded(s * (w / 2 - 0.1), v, 0.7, 0.26, d + 0.04, 0.09, travertine, 0, 0.12)
    F.box(0, v + s * (d / 2 - 0.232), 0.682, w - 0.46, 0.01, 0.014, ember)
    F.box(s * (w / 2 - 0.232), v, 0.682, 0.01, d - 0.46, 0.014, ember)
    times(3, (i) => F.light((i - 1) * 0.95, v + s * 0.6, 0.82, 0.3, 1.2))
  }
  F.solid(0, 2.47, 1.16, 0.56)
  for (const [y, h, e] of [[2.34, 0.42, 0.28], [2.6, 0.21, 0.3]]) {
    F.box(0, y, h / 2, 1.12, e, h, deep)
    F.padded(0, y, h - 0.012, 1.16, e + 0.03, 0.045, travertine, 0, 0.1)
    underglow(F, 0, y + e / 2 + 0.012, h - 0.045, 1.04, { power: 0.22 })
  }
  underglow(F, -1.15, v + d / 2 + 0.004, 0.03, 0.9, { power: 0.25 })
  underglow(F, 1.15, v + d / 2 + 0.004, 0.03, 0.9, { power: 0.25 })
  // A brass blade of cold water falls from the arch.
  F.box(0, FACE + 0.14, 1.36, 0.72, 0.26, 0.035, brass)
  times(76, (i) => {
    const u = -0.33 + (i * 0.66) / 75
    F.cord([[u, FACE + 0.26, 1.355], [u, FACE + 0.31, 1.2], [u + vary(-0.004, 0.004), FACE + 0.35, 0.67]], vary(0.0011, 0.0022), stream, 4)
  })
  times(26, () => F.ball(vary(-0.36, 0.36), FACE + 0.36 + vary(-0.05, 0.07), 0.675, 0.05, 0.04, 0.012, foam, 5))
  lantern(F, -1.42, 0.42, 0.745, 0.95)
  lantern(F, 1.42, 2.08, 0.745, 0.8)
  towelStack(F, -1.4, 2.06, 0.745, 0.24)
  for (const s of sides) wallLight(F, s * 1.68, 2.1)
  const [L, l] = walls.west(x - 2.3)
  robeHook(L, l(27.75), 1.98)
  robeHook(L, l(28.25), 1.98)
  jarTree(F, 1.76, 2.95, 0.8, 1.05)
  downlight(F, 0, 2.7, 1.1)
}
// Flake ice falls from a chute into a drained stone basin. Guests come straight from
// the heat, take a handful, smooth it over arms and legs, and move on within a minute,
// so there is room to stand, a drain underfoot and somewhere to hang a robe.
function iceRoom(x) {
  const F = shell(x, travertine),
    v = 0.98,
    snow = material('fbfdfd'),
    drift = material('ccd4d6', 4),
    flake = material('eaf4f6')
  haloArch(F, 0, FACE, { half: 1.12, base: 0.06, spring: 2, rise: 0.98, fill: tile, trim: travertine, ring: 0.13, proud: 0.16, sill: false, power: 1.7 })
  // Basin: a broad limestone bowl on a drum, with a line of cool light under the rim.
  F.solid(0, v, 1.24, 1.24)
  F.lathe(0, v, 0, smooth([[0.4, 0], [0.4, 0.05], [0.33, 0.1], [0.3, 0.3], [0.33, 0.46], [0.5, 0.6], [0.6, 0.74], [0.62, 0.84], [0.62, 0.88]], 5), travertine, 64)
  F.lathe(0, v, 0.88, [[0.62, 0], [0.615, 0.018], [0.555, 0.02], [0.54, 0.004], [0.52, -0.07]], travertine, 64)
  F.lathe(0, v, 0.852, [[0.545, 0], [0.538, 0.014]], glow, 56)
  // A heap of fine flake ice, soft like new snow.
  const heap = (r) => 0.845 + 0.2 * Math.cos((Math.min(1, r / 0.54) * pi) / 2) ** 1.25
  F.sheet(60, 16, (i, j) => {
    const a = i * 2 * pi,
      r = 0.54 * j
    return [Math.cos(a) * r, v + Math.sin(a) * r, heap(r) + 0.007 * Math.sin(a * 9 + r * 31) * Math.sin(r * 47) * j]
  }, drift, () => [0, 0, 1])
  times(620, (i) => {
    const a = i * 2.39996,
      r = 0.53 * Math.sqrt((i + 0.5) / 620),
      s = vary(0.012, 0.03)
    F.box(Math.cos(a) * r, v + Math.sin(a) * r, heap(r) + vary(-0.002, 0.008), s, s * vary(0.5, 1), s * vary(0.2, 0.45), i % 3 ? drift : i % 2 ? snow : flake, i * 1.3, vary(-0.7, 0.7))
  })
  // The chute, through a brass plate in the tile. The ice maker sits behind the wall.
  F.box(0, FACE + 0.03, 1.72, 0.5, 0.03, 0.42, brass)
  F.box(0, FACE + 0.05, 1.72, 0.3, 0.012, 0.23, soot)
  F.sheet(16, 8, (i, j) => {
    const a = pi * (1 + i)
    return [Math.cos(a) * 0.14, FACE + 0.03 + 0.42 * j, 1.77 - 0.2 * j + Math.sin(a) * 0.12]
  }, brass, () => [0, 0, -1])
  F.sheet(16, 8, (i, j) => {
    const a = pi * (1 + i)
    return [Math.cos(a) * 0.132, FACE + 0.03 + 0.42 * j, 1.772 - 0.2 * j + Math.sin(a) * 0.112]
  }, agedBrass, () => [0, 0, 1])
  for (const s of sides) F.cord([[s * 0.136, FACE + 0.03, 1.772], [s * 0.136, FACE + 0.45, 1.572]], 0.007, brass, 8)
  times(110, (i) => {
    const t = i / 110,
      s = vary(0.012, 0.026)
    F.box(vary(-0.09, 0.09), FACE + 0.05 + 0.4 * t, 1.69 - 0.2 * t + vary(0, 0.03), s, s, s * 0.5, snow, i, vary(-0.6, 0.6))
  })
  times(90, () => {
    const t = vary(0, 1),
      s = vary(0.009, 0.022)
    F.box(vary(-0.08, 0.08), FACE + 0.46 + 0.16 * t + vary(-0.02, 0.02), 1.5 - 0.46 * t * t - 0.02 * t, s, s, s * 0.5, snow, t * 9, vary(-0.8, 0.8))
  })
  F.light(0, v + 0.1, 1.42, 0.8, 1.7, 1)
  // Brass scoop, resting in the ice, and small bowls to carry it in.
  F.cord([[0.3, v + 0.3, 1.0], [0.5, v + 0.5, 1.13]], 0.011, brass, 10)
  F.ball(0.27, v + 0.27, 0.985, 0.075, 0.065, 0.035, brass, 14)
  // Meltwater runs to a ring drain round the basin.
  F.lathe(0, v, 0.004, [[0.74, 0.004], [0.8, 0.004]], agedBrass, 72)
  times(72, (i) => {
    const a = (i / 72) * 2 * pi
    F.box(Math.cos(a) * 0.77, v + Math.sin(a) * 0.77, 0.0095, 0.04, 0.012, 0.003, iron, a)
  })
  // A short ledge with bowls and towels on one side, robes on the other.
  const [K, k] = walls.west(x - 2.3),
    [E, e] = walls.east(x + 2.3)
  ledge(K, k(28.9), FACE + 0.2, 1.5, 0.4, 0.86)
  times(4, (i) => K.lathe(k(28.9) - 0.42, FACE + 0.2, 0.86 + i * 0.022, [[0.04, 0], [0.075, 0.03], [0.09, 0.06], [0.086, 0.06], [0.07, 0.032], [0, 0.012]], brass, 28))
  towelStack(K, k(28.9) + 0.36, FACE + 0.2, 0.86)
  haloArch(K, k(28.9), FACE, { half: 0.4, base: 1.2, spring: 1.95, fill: deep, trim: travertine, ring: 0.08, proud: 0.1, power: 0.7 })
  glassVase(K, k(28.9), FACE + 0.1, 1.2, 0.62, 7)
  for (const y of [28.55, 29.25]) robeHook(E, e(y), 1.98)
  jarTree(F, -1.72, 0.62, 0.8, 1.05)
  lantern(F, 1.7, 0.6, 0, 1.2, true)
  for (const s of sides) wallLight(F, s * 1.72, 2.1)
  downlight(F, 0, 2.6, 1.3)
}
export function springs() {
  caldarium()
  sauna(19.6)
  steam(24.2)
  rain(28.8)
  plunge(33.4)
  iceRoom(38)
}
