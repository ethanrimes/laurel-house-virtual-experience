import { material, shade, padded, vault, box, solid, light, pi } from '../building/mesh.mjs'
import { at, times, sides, vary, smooth, hydrangeas, branches, folded, robe } from './boutique.mjs'
import { glassVase, cushion, teapot, teacup, teaStand } from './bistro.mjs'
import { sideTable, votive, downlight, curtain } from './suites.mjs'
import { oliveTree } from './parlors.mjs'
import { pull } from './concierge.mjs'
import { haloArch, underglow, lantern, glow, ember, polished } from '../building/layers.mjs'
import { softDamask } from '../building/millwork.mjs'

// The Caldarium and the five heat and water rooms beside it, dressed from their
// design images: warm travertine, lit arches, lanterns, green glazed tile and brass.
const travertine = material('f4f0e9', 15),
  deep = material('e9e3d8', 15),
  weathered = material('c4b9a8', 15),
  mosaic = material('efe8dc', 25),
  tile = material('6b8a62', 26),
  // Penny rounds in the same green glass as the tall wall tile.
  penny = material('6b8a62', 46),
  // The heated loungers: penny rounds in three lighter greens.
  paleRounds = material('6b8a62', 54),
  // Planters and the great urn: smooth cream glaze.
  glazed = material('f3eee0', 16),
  welting = material('5f6a45', 6),
  throwGreen = material('56684a', 48),
  throwEdge = material('4b5b3f', 6),
  pillowBeige = material('fbf4e6', 6),
  drapery = material('fffaf1', 6),
  cedar = material('ffd3a8', 27),
  plank = material('dcae7c', 2),
  bench = material('ffd6ac', 2),
  rock = material('77736d'),
  bronze = material('5e4b36', 3),
  upright = material('ffd8b0', 24),
  iron = material('8c734b', 3),
  brass = material('cbb584', 3),
  agedBrass = material('a58c60', 3),
  walnut = material('80644a', 2),
  marble = material('ffffff', 23),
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
// A round brass chandelier in two tiers, set with open candles and hung on a long stem.
const taper = material('fbf1dc', 6),
  flame = material('fff0c4', 4)
function candleRings(F, u, v, z) {
  const spot = (a, r, h) => [u + Math.cos(a) * r, v + Math.sin(a) * r, z + h]
  // Arms are drawn through their points as one smooth curve.
  const arm = (a, list) => F.cord(smooth(list, 4).map(([r, h]) => spot(a, r, h)), 0.0105, brass, 8)
  for (const [r, h, n, off] of [[0.98, 0, 16, 0], [0.56, 0.62, 9, 0.2]]) {
    // A deep hoop with a bead along each edge.
    F.lathe(u, v, z + h, [[r - 0.008, 0], [r + 0.008, 0], [r + 0.014, 0.008], [r + 0.008, 0.016], [r + 0.008, 0.066], [r + 0.014, 0.074], [r + 0.008, 0.082], [r - 0.008, 0.082], [r - 0.008, 0]], brass, 72)
    times(n, (i) => {
      const a = (i / n) * 2 * pi + off,
        [x, y, q] = spot(a, r, h + 0.08)
      F.lathe(x, y, q, [[0.012, 0], [0.018, 0.012], [0.05, 0.022], [0.056, 0.034], [0.05, 0.034], [0.024, 0.028], [0.024, 0.06], [0, 0.06]], brass, 14)
      F.lathe(x, y, q + 0.055, [[0.0175, 0], [0.0175, 0.155], [0.013, 0.161], [0, 0.156]], taper, 12)
      F.lathe(x, y, q + 0.214, [[0.002, 0], [0.011, 0.016], [0.0085, 0.038], [0, 0.074]], flame, 8)
    })
  }
  // Six swept arms carry both rings from the turned stem.
  times(6, (i) => {
    const a = (i / 6) * 2 * pi + 0.1
    arm(a, [[0.03, 1.16], [0.16, 1.2], [0.34, 1.05], [0.5, 0.82], [0.56, 0.68]])
    arm(a, [[0.56, 0.64], [0.66, 0.5], [0.86, 0.3], [0.96, 0.16], [0.98, 0.06]])
    arm(a, [[0.03, -0.1], [0.3, -0.16], [0.66, -0.13], [0.9, -0.04], [0.98, 0.02]])
  })
  F.lathe(u, v, z, [[0, -0.26], [0.02, -0.245], [0.03, -0.215], [0.014, -0.19], [0.05, -0.15], [0.066, -0.1], [0.04, -0.05], [0.018, 0], [0.018, 0.42], [0.036, 0.46], [0.02, 0.5], [0.02, 0.98], [0.05, 1.05], [0.062, 1.14], [0.04, 1.22], [0.014, 1.27]], brass, 24)
  F.cord([[u, v, z + 1.26], [u, v, 6.46]], 0.011, brass, 8)
  F.lathe(u, v, 6.38, [[0.13, 0], [0.13, 0.03], [0.05, 0.06]], brass, 28)
  F.light(u, v, z - 0.35, 1.3, 5.4)
  times(4, (i) => F.light(...spot((i * pi) / 2 + 0.4, 0.8, 0.5), 0.42, 2.6))
}
function jarTree(F, u, v, k = 1, tree = 1.3, pot = weathered) {
  F.solid(u, v, 0.6 * k, 0.6 * k)
  F.lathe(u, v, 0, smooth([[0.17, 0], [0.22, 0.08], [0.32, 0.32], [0.33, 0.48], [0.25, 0.68], [0.17, 0.77], [0.21, 0.83], [0.215, 0.85], [0.18, 0.85], [0.15, 0.78]], 4).map(([r, h]) => [r * k, h * k]), pot, 40)
  F.lathe(u, v, 0.78 * k, [[0.16 * k, 0], [0, 0.01]], soot, 18)
  oliveTree(F, u, v, tree, { pot: false, base: 0.76 * k })
}
// A round wood planter with two brass bands, holding an olive tree.
// A fluted cream planter on a turned foot, with a band of brass laurel leaves below the rim.
function planter(F, u, v, tree = 1.3, k = 1) {
  F.solid(u, v, 0.52 * k, 0.52 * k)
  const T = 2 * pi,
    lathe = (list, col = glazed, n = 44) => F.lathe(u, v, 0, list.map((q) => q.map((m) => m * k)), col, n)
  lathe([[0.185, 0], [0.19, 0.01], [0.19, 0.035], [0.17, 0.045], ...smooth([[0.15, 0.055], [0.14, 0.075], [0.165, 0.1]], 3)])
  F.sheet(144, 10, (i, j) => {
    const r = (0.165 + 0.083 * Math.sin((Math.min(1, Math.max(0, j)) * pi) / 2.15) - 0.0075 * Math.abs(Math.sin(i * pi * 24))) * k
    return [u + Math.cos(i * T) * r, v + Math.sin(i * T) * r, (0.1 + 0.29 * j) * k]
  }, glazed, (i) => [Math.cos(i * T), Math.sin(i * T), -0.15])
  lathe([[0.247, 0.388], [0.252, 0.392], [0.252, 0.455], [0.268, 0.468], [0.272, 0.482], [0.268, 0.5], [0.24, 0.5], [0.232, 0.44]])
  for (const h of [0.396, 0.45]) lathe([[0.2525, h - 0.003], [0.256, h], [0.2525, h + 0.003]], brass)
  times(30, (i) => {
    const a = (i / 30) * T,
      p = (t, h) => [u + Math.cos(a + t) * 0.254 * k, v + Math.sin(a + t) * 0.254 * k, h * k]
    for (const w of sides) F.cord([p(0, 0.423), p(0.09, 0.423 + w * 0.009), p(0.17, 0.423 + w * 0.016)], 0.0058 * k, brass, 5, 0.35)
  })
  F.lathe(u, v, 0.45 * k, [[0.236 * k, 0], [0, 0.012]], soot, 20)
  oliveTree(F, u, v, tree, { pot: false, base: 0.45 * k })
}
// Green piping along the seams of a cushion made with padded(). flat follows the front and back faces.
function piping(x, y, z, w, d, h, yaw = 0, power = 0.2, tilt = 0, flat = false) {
  const F = at(0, 0),
    [ca, sa, ct, st] = [Math.cos(yaw), Math.sin(yaw), Math.cos(tilt), Math.sin(tilt)],
    curve = (q) => Math.sign(q) * Math.abs(q) ** power
  for (const s of sides) F.cord(Array.from({ length: 65 }, (_, i) => {
    const a = (i / 64) * 2 * pi,
      [p, r] = [curve(Math.cos(a)) * 0.988, curve(Math.sin(a)) * 0.988],
      [u, v, l] = flat ? [(w / 2) * p, (s * d * 0.8) / 2, (h / 2) * r] : [(w / 2) * p, (d / 2) * r, (s * h * 0.8) / 2]
    return [x + u * ca - (v * ct - l * st) * sa, y + u * sa + (v * ct - l * st) * ca, z + v * st + l * ct]
  }), 0.0065, welting, 6)
}
function pillow(F, u, v, z, w, d, h, col) {
  F.padded(u, v, z, w, d, h, col, 0, 0.4)
}
// Heated lounger: one long curve of green glass penny rounds, warm underneath.
function lounger(F, u, v, w = 0.74) {
  const line = smooth([[0, 1.0], [0.09, 1.03], [0.28, 0.88], [0.58, 0.57], [0.84, 0.43], [1.08, 0.43], [1.34, 0.52], [1.58, 0.52], [1.78, 0.4], [1.9, 0.17], [1.93, 0.06]], 5),
    n = line.length - 1
  const curve = (j) => {
    const t = Math.min(0.99999, Math.max(0, j)) * n,
      k = Math.floor(t)
    return [0, 1].map((m) => line[k][m] + (line[k + 1][m] - line[k][m]) * (t - k))
  }
  F.solid(u, v + 0.96, w, 1.92)
  // Mixed light greens from head to foot. The heat shows as a soft glow of light on the glass.
  F.sheet(8, 60, (i, j) => {
    const [a, z] = curve(j)
    return [u + (i - 0.5) * w, v + a, z]
  }, paleRounds, () => [0, 0.45, 1])
  for (const s of sides) F.cord(Array.from({ length: 34 }, (_, k) => {
    const [a, z] = curve(0.03 + (k / 33) * 0.9)
    return [u + s * (w / 2 + 0.004), v + a, z - 0.035]
  }), 0.007, ember, 6)
  for (const [a, z] of [[0.36, 1.08], [0.66, 0.82], [0.98, 0.72]]) F.light(u, v + a, z, 0.3, 0.9)
  for (const s of sides)
    F.sheet(50, 4, (i, j) => {
      const [a, z] = curve(i)
      return [u + (s * w) / 2, v + a, 0.06 + (z - 0.06) * j]
    }, paleRounds, () => [s, 0, 0])
  F.sheet(4, 4, (i, j) => [u + (i - 0.5) * w, v, 0.06 + 0.94 * j], paleRounds, () => [0, -1, 0])
  F.box(u, v + 0.95, 0.03, w - 0.07, 1.84, 0.045, ember)
  F.light(u, v + 2.05, 0.1, 0.3, 1.1)
  for (const s of sides) F.light(u + s * (w / 2 + 0.12), v + 1, 0.09, 0.26, 1.1)
  // A green wool throw, folded into a narrow strip and hung over the end.
  const [from, to] = [0.665, 0.965]
  const lay = (i, j, lift, half) => {
    const [a, z] = curve(from + (to - from) * j),
      [b, y] = curve(from + (to - from) * j + 0.01),
      m = Math.hypot(b - a, y - z) || 1
    return [u + (i * 2 - 1) * half, v + a - ((y - z) / m) * lift, z + ((b - a) / m) * lift]
  }
  F.sheet(6, 34, (i, j) => lay(i, j, 0.04, 0.126), throwGreen, () => [0, 0.35, 1])
  for (const [lift, half] of [[0.031, 0.127], [0.019, 0.13], [0.008, 0.128]])
    for (const e of [0, 1]) F.cord(Array.from({ length: 24 }, (_, k) => lay(e, k / 23, lift, half)), 0.0095, throwEdge, 7)
  for (const lift of [0.031, 0.019, 0.008]) for (const e of [0, 1]) F.cord([lay(0, e, lift, 0.127), lay(1, e, lift, 0.127)], 0.0095, throwEdge, 7)
  times(17, (k) => {
    const i = (k + 0.5) / 17,
      p = lay(i, 1, 0.02, 0.122),
      q = lay(i, 0.97, 0.02, 0.122),
      dir = p.map((m, n) => m - q[n]),
      m = Math.hypot(...dir),
      step = (d) => p.map((c, n) => c + (dir[n] / m) * d + (n === 0 ? 0.05 * d * Math.sin(k * 2.1) : 0))
    F.cord([p, step(0.035), step(0.066)], 0.0042, throwEdge, 5)
  })
  cushion(F, u, v + 0.5, 0.55, 0.44, pillowBeige, 0, 0.95)
}
// A double chaise like the cover picture's: two deep cushions side by side on a low bronze frame,
// in the green and ivory floral with green piping and solid green pillows. Its back is at v = 0.
function chaise(F, u, v0) {
  const [X, Y] = F.spot(0, 0),
    turn = F.turn,
    soft = (a, b, z, w, d, h, col, tilt = 0, power = 0.2) => {
      const [x, y] = F.spot(a, b)
      padded(x, y, z, w, d, h, col, turn, power, tilt)
    }
  F.solid(u, v0 + 1.12, 1.6, 1.9)
  F.box(u, v0 + 1.14, 0.235, 1.6, 1.86, 0.06, bronze)
  for (const s of sides) for (const b of [0.28, 2.0]) F.lathe(u + s * 0.72, v0 + b, 0, [[0.018, 0], [0.032, 0.21]], bronze, 12)
  for (const s of sides) {
    const c = u + s * 0.4
    soft(c, v0 + 1.26, 0.365, 0.79, 1.6, 0.2, softDamask, 0, 0.14)
    const [x, y] = F.spot(c, v0 + 1.26)
    piping(x, y, 0.365, 0.79, 1.6, 0.2, turn, 0.14)
    // The back leans against the wall side, with a pillow in front of it.
    soft(c, v0 + 0.42, 0.66, 0.77, 0.21, 0.6, softDamask, 0.3, 0.22)
    const [p, q] = F.spot(c, v0 + 0.42)
    piping(p, q, 0.66, 0.77, 0.21, 0.6, turn, 0.22, 0.3, true)
    cushion(F, c, v0 + 0.64, 0.47, 0.46, olive, 0, 0.6)
  }
  towelRoll(F, u + 0.4, v0 + 1.3, 0.466, 0.42, 0.07)
  F.light(u, v0 + 1.3, 2.4, 0.7, 2.6)
}
// A single armchair to match the double chaises, for the end of the pool.
function poolChair(x, y, turn) {
  const F = at(x, y, turn),
    soft = (a, b, z, w, d, h, tilt = 0, power = 0.2) => {
      const [p, q] = F.spot(a, b)
      padded(p, q, z, w, d, h, softDamask, turn, power, tilt)
      piping(p, q, z, w, d, h, turn, power, tilt, tilt > 0)
    }
  F.solid(0, 0, 0.84, 0.86)
  F.box(0, 0.02, 0.235, 0.82, 0.8, 0.06, bronze)
  for (const s of sides) for (const t of sides) F.lathe(s * 0.36, 0.02 + t * 0.35, 0, [[0.018, 0], [0.032, 0.21]], bronze, 12)
  soft(0, 0.1, 0.365, 0.62, 0.7, 0.2, 0, 0.16)
  soft(0, -0.33, 0.62, 0.78, 0.2, 0.66, 0.2, 0.24)
  for (const s of sides) soft(s * 0.36, 0.06, 0.44, 0.13, 0.74, 0.36, 0, 0.24)
  cushion(F, 0, -0.12, 0.47, 0.42, olive, 0, 0.5)
}
// Tea by the water: a round marble table with a pot, cups and a tiered stand, and four armchairs.
function teaTable(x, y, r = 0.5) {
  const F = at(x, y)
  F.solid(0, 0, 2 * r - 0.1, 2 * r - 0.1)
  F.lathe(0, 0, 0, [[0.24, 0], [0.24, 0.014], ...smooth([[0.2, 0.025], [0.05, 0.06], [0.04, 0.14], [0.06, 0.28], [0.036, 0.4], [0.09, 0.52]], 4)], polished, 36)
  F.lathe(0, 0, 0.52, [[r - 0.01, 0], [r, 0.006], [r, 0.026], [r - 0.008, 0.032], [0, 0.032]], marble, 56)
  teaStand(F, 0, 0.02, 0.552, 1.05)
  teapot(F, 0.27, -0.12, 0.552, 0.6)
  for (const a of [0.96, 2.18, 4.1, 5.32]) teacup(F, Math.cos(a) * (r - 0.12), Math.sin(a) * (r - 0.12), 0.552, a)
  F.light(0, 0, 2.3, 1, 2.8)
}
function teaGroup(x, y) {
  teaTable(x, y)
  for (const s of sides) for (const a of [0.96, 2.18]) poolChair(x + Math.cos(s * a) * 1.2, y + Math.sin(s * a) * 1.2, s * a + pi / 2)
}
// The tea service: a brass urn with its spout, a pot, and cups ready on a tray.
function teaService(F, u, v, z) {
  F.box(u + 0.02, v, z + 0.008, 1.02, 0.4, 0.016, polished)
  F.box(u + 0.02, v, z + 0.014, 0.98, 0.36, 0.008, walnut)
  const b = z + 0.018
  F.lathe(u - 0.3, v - 0.03, b, smooth([[0.085, 0], [0.09, 0.012], [0.045, 0.035], [0.04, 0.06], [0.1, 0.11], [0.125, 0.19], [0.12, 0.28], [0.085, 0.335], [0.09, 0.345], [0.05, 0.375], [0.014, 0.39], [0.02, 0.41], [0, 0.425]], 4), polished, 44)
  for (const s of sides) F.cord([[u - 0.3 + s * 0.115, v - 0.03, b + 0.27], [u - 0.3 + s * 0.165, v - 0.03, b + 0.285], [u - 0.3 + s * 0.16, v - 0.03, b + 0.2], [u - 0.3 + s * 0.118, v - 0.03, b + 0.17]], 0.007, polished, 8)
  F.cord([[u - 0.3, v + 0.08, b + 0.12], [u - 0.3, v + 0.135, b + 0.12], [u - 0.3, v + 0.145, b + 0.095]], 0.009, polished, 8)
  F.ball(u - 0.3, v + 0.12, b + 0.142, 0.022, 0.006, 0.01, polished, 10)
  teapot(F, u + 0.0, v - 0.02, b, 0.4)
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) teacup(F, u + 0.2 + i * 0.17, v - 0.085 + j * 0.165, b, 0.5, false)
}
function brassDrum(F, u, v, h = 0.5) {
  F.solid(u, v, 0.38, 0.38)
  F.lathe(u, v, 0, [[0.185, 0], [0.185, h - 0.012], [0.19, h - 0.01], [0.19, h], [0, h]], polished, 36)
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
  const [B, b] = face('north', N, W + 0.08, E - 0.08, times5.map((i) => [19.6 + i * 4.6, 1.82]), travertine, 4.2)
  const [C, c] = face('west', W, S + 0.08, N - 0.08, [[16.2, 1.9], [24, 1.9]], travertine, 4.2)
  const [D, d] = face('east', E, S + 0.08, N - 0.08, [], travertine, 4.2)
  // Stone ribs cross the vault from pier to pier, so it reads as a series of bays.
  times(6, (i) => vault(17.65 + i * 4.46, cy, 4.18, 0.46, 2.3 - 0.13, 6.61 - 0.13, 0.13, travertine))
  // Green glazed tile lines the lower wall behind the daybeds, under a stone cap.
  for (const [p, q] of [[17.4, 18.44], ...[0, 1, 2, 3].map((i) => [20.76 + i * 4.6, 23.04 + i * 4.6]), [39.16, 40.2]]) {
    B.box(b((p + q) / 2), FACE + 0.012, 0.6, q - p, 0.024, 1.2, tile)
    B.box(b((p + q) / 2), FACE + 0.025, 1.225, q - p, 0.06, 0.05, travertine)
  }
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
      light(x, y - s * 0.78, 2.4, 1.6, 3)
      light(x, y - s * 0.7, 4.55, 1, 3.4)
    }
    for (const s of sides) box(x, cy + s * 6.32, 4.68, 1.1, 0.56, 0.96, shade(travertine, 0.62))
    if (i < 5) for (const s of sides) vault(x + 2.23, cy + s * 6.23, 3.22, 0.48, 1.68, 1.95, 0.22, travertine, false)
  }
  // Light washes up the vault from the top of the arcade. Nothing crosses in front of the arches.
  for (const s of sides) {
    times(9, (i) => light(cx + (i - 4) * 2.48, cy + s * 5.72, 4.42, 0.6, 3))
  }
  times(4, (i) => light(20.6 + i * 5.46, cy, 4.7, 1.7, 6.4))

  // Three great two-tier candle chandeliers hang down the middle of the room.
  const H = at(0, cy)
  for (const x of [28.4, 32.9, 37.4]) candleRings(H, x, 0, 3.3)
  // A border of green penny rounds edged in brass frames the pool like a rug.
  for (const s of sides) {
    box(cx, cy + s * 2.93, -0.001, 15.12, 0.28, 0.012, penny)
    box(cx + s * 7.42, cy, -0.001, 0.28, 5.58, 0.012, penny)
    for (const k of [-0.147, 0.147]) {
      box(cx, cy + s * (2.93 + k), 0, 15.12 + 2 * k, 0.014, 0.013, brass)
      box(cx + s * (7.42 + k), cy, 0, 0.014, 5.86 + 2 * k, 0.013, brass)
    }
  }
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
    haloArch(A, x, FACE, { half: 1.32, base: 0.86, spring: 1.95, rise: 1.12, fill: tile, trim: travertine, ring: 0.12, proud: 0.12, power: 1.3 })
    for (const s of sides) {
      lounger(A, x + s * 0.68, 0.38)
      // Full linen drapes soften each bay, tied to a brass rod.
      curtain(A, x + s * 1.69 - 0.2, x + s * 1.69 + 0.2, FACE + 0.12, drapery, 3.2)
    }
    A.cord([[x - 1.95, FACE + 0.12, 3.24], [x + 1.95, FACE + 0.12, 3.24]], 0.014, brass, 10)
    // A warm pool of light over each pair.
    A.light(x, 1.5, 3.1, 1.5, 3.6)
    for (const s of sides) A.light(x + s * 1.6, 0.75, 1.9, 0.5, 1.8)
    brassDrum(A, x, 0.78)
    glassVase(A, x + 0.02, 0.72, 0.5, 0.72, 8)
    votive(A, x - 0.09, 0.89, 0.5, 1.1)
  }
  // Olive trees in wood planters stand before the piers between them.
  for (const x of [22.11, 26.57, 31.03, 35.49]) planter(at(0, 0), x, cy - 5.42, 1.12, 1.15)
  // Double chaises between the doors to the heat rooms, facing the pool, each with a table
  // of flowers and a lantern on the floor.
  for (const [i, x] of [21.9, 26.5, 31.1, 35.7].entries()) {
    const F = at(x, 26.42, pi),
      s = i % 2 ? -1 : 1
    chaise(F, 0, 0)
    lantern(F, s * 1.04, 1.5, 0, 1.45, true)
    const T = at(x + s * 1.0, 25.95)
    T.solid(0, 0, 0.34, 0.34)
    T.lathe(0, 0, 0, [[0.12, 0], [0.12, 0.012], [0.014, 0.02], [0.014, 0.5], [0.175, 0.505], [0.18, 0.51], [0.18, 0.522], [0, 0.522]], polished, 30)
    glassVase(T, 0, 0, 0.522, 0.66, 7)
  }
  // At the end of the pool, four armchairs gather round a tea table on one side of the room. On the
  // other, a pair looks down the water with a table of flowers between them.
  teaGroup(37.95, cy + 2.35)
  {
    const y = cy - 2.05
    for (const t of sides) poolChair(37.72, y + t * 0.72, pi / 2 + t * 0.12)
    const T = at(37.8, y)
    T.solid(0, 0, 0.34, 0.34)
    T.lathe(0, 0, 0, [[0.12, 0], [0.12, 0.012], [0.014, 0.02], [0.014, 0.5], [0.175, 0.505], [0.18, 0.51], [0.18, 0.522], [0, 0.522]], polished, 30)
    glassVase(T, 0, 0, 0.522, 0.66, 7)
    T.light(-0.3, 0, 2.3, 0.7, 2.4)
  }
  const G = at(0, 0)
  // Lanterns stand on the floor between the pairs of loungers. The pool's edge stays clear.
  for (const x of [22.11, 26.57, 31.03, 35.49]) lantern(G, x, 15.35, 0, 1.45, true)
  // The same arched glass doors close the ways in from the Spa Gallery and the Dressing Suite.
  for (const y of [16.2, 24]) archedDoors(17.3, y, -pi / 2, 0.95)
  for (const x of [19, 38.4]) archedDoors(x, 13.2, 0, 0.75)

  // West end: a deep lit niche with a great urn of hydrangeas and olive.
  const u = c(cy)
  haloArch(C, u, FACE, { half: 1.32, base: 0.05, spring: 2.05, rise: 1.28, fill: tile, trim: travertine, ring: 0.26, proud: 0.42, sill: false, power: 1.8 })
  C.solid(u, 0.85, 1.5, 0.9)
  C.padded(u, 0.85, 0.09, 1.5, 0.9, 0.18, travertine, 0, 0.06)
  C.lathe(u, 0.85, 0.18, smooth([[0.19, 0], [0.19, 0.05], [0.1, 0.1], [0.08, 0.17], [0.2, 0.24], [0.29, 0.38], [0.31, 0.55], [0.35, 0.62], [0.36, 0.64], [0.3, 0.64], [0.26, 0.55]], 4), glazed, 44)
  hydrangeas(C, u, 0.9, 0.34, 2.05, 15, { vase: false, tones: creamTones, core: 0.96, full: 1.14 })
  branches(C, u, 0.8, 0.78, 1.25, false)
  C.light(u, 1.7, 2.6, 1.2, 3)
  for (const s of sides) {
    planter(C, u + s * 2.12, 0.62, 1.42)
    lantern(C, u + s * 1.2, 1.25, 0, 1.35, true)
    wallLight(C, u + s * 2.12, 2.2, 0.9)
  }
  // East end: a long stone ledge, three small niches, robes and fresh towels.
  const v = d(cy)
  // Tall tiled arches with olive trees stand on either side.
  for (const y of [15.5, 24.3]) {
    haloArch(D, d(y), FACE, { half: 0.82, base: 0.05, spring: 2.05, rise: 0.82, fill: tile, trim: travertine, ring: 0.14, proud: 0.12, sill: false, power: 1.1 })
    planter(D, d(y), 0.62, 1.42)
  }
  ledge(D, v, FACE + 0.3, 5, 0.6, 0.45)
  for (const [k, s] of [[0, -1.62], [1, 0], [2, 1.62]]) {
    haloArch(D, v + s, FACE, { half: 0.4, base: 0.92, spring: 1.85, fill: tile, trim: travertine, ring: 0.08, proud: 0.12, power: 0.8 })
    if (k === 1) glassVase(D, v + s, FACE + 0.09, 0.92, 0.85, 9)
    else for (const t of sides) votive(D, v + s + t * 0.12, FACE + 0.09, 0.92, 1.4 + t * 0.35)
  }
  for (const s of sides) robeHook(D, v + s * 0.81)
  lantern(D, v - 1.62, FACE + 0.33, 0.45, 1)
  lantern(D, v + 2.12, FACE + 0.33, 0.45, 1.15)
  towelStack(D, v - 0.35, FACE + 0.3, 0.45)
  // Tea is served from the ledge, beside the table.
  teaService(D, v + 1.2, FACE + 0.31, 0.45)
  F_basket(D, v - 2.2, FACE + 0.3, 0.45)
  planter(at(0, 0), 18.1, 14.3, 1.2, 1.2)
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
  face('south', 26.6, x - 2.22, x + 2.22, [[x, 1.82]], col)
  archedDoors(x, 26.6, 0, 0.91)
  face('north', 30.5, x - 2.22, x + 2.22, [], col)
  return at(x, 30.5, pi)
}
// A pair of arched glass doors in slim bronze, inside a stone arch. One leaf stands open,
// towards +v. Every way out of the Caldarium has the same pair.
const doorBronze = material('7b5d40', 3)
function archedDoors(x, y, turn, half) {
  const F = at(x, y, turn),
    rise = Math.min(0.77, half) - 0.012,
    span = half - 0.012
  F.box(0, 0, 0.004, 2 * half, 0.3, 0.008, doorBronze)
  const h = (q) => 2.24 + rise * Math.sqrt(Math.max(0, 1 - ((span - q) / span) ** 2))
  // The frame in the reveal follows the arch.
  F.cord([[-span, 0, 0], [-span, 0, 2.24]], 0.019, doorBronze, 10)
  F.cord([[span, 0, 0], [span, 0, 2.24]], 0.019, doorBronze, 10)
  F.cord(Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * pi; return [-Math.cos(a) * span, 0, 2.24 + Math.sin(a) * rise] }), 0.019, doorBronze, 10)
  // q runs from the hinge to the meeting stile, along the closed or the opened leaf.
  const w = span - 0.03
  for (const open of [false, true]) {
    const P = open ? (q, d = 0) => [span - 0.035 + d, 0.03 + q] : (q, d = 0) => [-span + 0.025 + q, d],
      top = (q) => h(q + 0.025) - 0.045,
      bar = (list, r) => F.cord(list.map(([q, z]) => [...P(q), z]), r, doorBronze, 8)
    const curve = (a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const q = a + ((b - a) * i) / n; return [q, top(q)] })
    bar([[0.012, 0.03], [0.012, top(0.012)]], 0.017)
    bar([[w - 0.012, 0.03], [w - 0.012, top(w - 0.012)]], 0.017)
    bar(curve(0.012, w - 0.012), 0.017)
    F.box(...P(w / 2), 0.14, open ? 0.03 : w, open ? w : 0.03, 0.22, doorBronze)
    // Slim divided lights.
    bar([[w / 2, 0.25], [w / 2, top(w / 2)]], 0.0085)
    for (const z of [0.95, 1.6, 2.24]) bar([[0.012, z], [w - 0.012, z]], 0.0085)
    F.sheet(10, 6, (i, j) => { const q = w * Math.min(1, Math.max(0, i)); return [...P(q), 0.25 + (top(q) - 0.25) * j] }, clear, () => (open ? [1, 0, 0] : [0, 1, 0]))
    for (const t of sides) {
      const [a, b] = P(w - 0.05, t * 0.07)
      pull(F, a, b, 1.14, 0.7)
      for (const k of sides) F.cord([[...P(w - 0.05, 0), 1.14 + k * 0.28], [a, b, 1.14 + k * 0.28]], 0.006, brass, 8)
    }
  }
  F.solid(-half / 2, 0, half, 0.08)
  F.solid(span - 0.035, 0.03 + w / 2, 0.06, w)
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
  // Two generous stacks of fresh towels on the upper bench.
  for (const [u, n] of [[1.24, 7], [1.74, 5]]) folded(F, u, 0.56, 0.94, n, { w: 0.44, d: 0.34, cols: [sheet, linen] })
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
  F.lathe(1.35, 1.3, 0.5, [[0.1, 0], [0.13, 0.2], [0.133, 0.205], [0.12, 0.2], [0.105, 0.14], [0, 0.14]], doorBronze, 30)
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
  F.box(0, 2.3, 0.013, 0.2, 0.2, 0.006, doorBronze)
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
  F.cord([[0.42, FACE + 0.09, 1.8], [0.55, FACE + 0.12, 1.3], [0.44, FACE + 0.12, 0.8], [0.2, FACE + 0.08, 1.04]], 0.006, doorBronze, 8)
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
  times(64, () => F.ball(vary(-0.38, 0.38), FACE + 0.36 + vary(-0.05, 0.08), 0.672, vary(0.008, 0.022), vary(0.008, 0.02), 0.008, stream, 5))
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
    frost = material('f4f9f9', 43)
  // One piece of crushed ice: a small block with every corner knocked out of true.
  const shard = (u, w, z, s) => {
    const [a, b] = [vary(0, pi), vary(-0.9, 0.9)],
      size = [s, s * vary(0.55, 1), s * vary(0.4, 0.8)]
    const P = Array.from({ length: 8 }, (_, i) => {
      const [x, y, h] = [i & 1, (i >> 1) & 1, i >> 2].map((k, n) => (k - 0.5) * size[n] * vary(0.55, 1.2)),
        [y1, h1] = [y * Math.cos(b) - h * Math.sin(b), y * Math.sin(b) + h * Math.cos(b)]
      return [u + x * Math.cos(a) - y1 * Math.sin(a), w + x * Math.sin(a) + y1 * Math.cos(a), z + h1]
    })
    for (const f of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 4, 5], [2, 3, 6, 7], [0, 2, 4, 6], [1, 3, 5, 7]]) {
      const [p, q, r, t] = f.map((k) => P[k]),
        mid = [0, 1, 2].map((k) => (p[k] + q[k] + r[k] + t[k]) / 4),
        [e, g] = [[0, 1, 2].map((k) => q[k] - p[k]), [0, 1, 2].map((k) => r[k] - p[k])]
      let out = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]]
      const len = Math.hypot(...out) * Math.sign(out[0] * (mid[0] - u) + out[1] * (mid[1] - w) + out[2] * (mid[2] - z) || 1)
      out = out.map((k) => k / len)
      F.sheet(1, 1, (i, j) => [0, 1, 2].map((k) => (p[k] * (1 - i) + q[k] * i) * (1 - j) + (r[k] * (1 - i) + t[k] * i) * j), frost, () => out)
    }
  }
  haloArch(F, 0, FACE, { half: 1.12, base: 0.06, spring: 2, rise: 0.98, fill: tile, trim: travertine, ring: 0.13, proud: 0.16, sill: false, power: 1.7 })
  // Basin: a broad limestone bowl on a turned pedestal, with a line of cool light under the rim.
  F.solid(0, v, 1.24, 1.24)
  F.lathe(0, v, 0, smooth([[0.4, 0], [0.4, 0.05], [0.33, 0.1], [0.3, 0.3], [0.33, 0.46], [0.5, 0.6], [0.6, 0.74], [0.62, 0.84], [0.62, 0.88]], 5), travertine, 72)
  for (const [r, z, t] of [[0.405, 0.03, 0.02], [0.305, 0.3, 0.017], [0.622, 0.865, 0.016]]) F.lathe(0, v, z, [[r - 0.004, -t], [r + t * 0.7, -t * 0.7], [r + t, 0], [r + t * 0.7, t * 0.7], [r - 0.004, t]], travertine, 72)
  F.lathe(0, v, 0.88, [[0.62, 0], [0.615, 0.018], [0.555, 0.02], [0.54, 0.004], [0.52, -0.07]], travertine, 72)
  F.lathe(0, v, 0.852, [[0.545, 0], [0.538, 0.014]], glow, 56)
  // The bowl is heaped with crushed ice, larger pieces lying over fine ones.
  const lump = (a, r) => 0.008 * Math.sin(a * 7 + r * 38) * Math.sin(r * 51 + a * 3) + 0.006 * Math.sin(a * 17 - r * 63),
    heap = (r, a = 0) => 0.872 + 0.25 * Math.cos((Math.min(1, r / 0.55) * pi) / 2) ** 1.15 + lump(a, r) * Math.min(1, r * 9)
  const slope = (a, r) => {
    const [dx, dy] = [0.004, 0.004],
      f = (x, y) => heap(Math.hypot(x, y), Math.atan2(y, x)),
      [x, y] = [Math.cos(a) * r, Math.sin(a) * r],
      n = [f(x - dx, y) - f(x + dx, y), f(x, y - dy) - f(x, y + dy), 2 * dx],
      len = Math.hypot(...n)
    return n.map((k) => k / len)
  }
  F.sheet(90, 26, (i, j) => {
    const a = i * 2 * pi - pi,
      r = 0.55 * Math.max(0.001, j)
    return [Math.cos(a) * r, v + Math.sin(a) * r, heap(r, a) - 0.006]
  }, frost, (i, j) => slope(i * 2 * pi - pi, 0.55 * Math.max(0.001, j)))
  times(2600, (i) => {
    const a = ((i * 2.39996 + pi) % (2 * pi)) - pi,
      r = 0.545 * Math.sqrt((i + 0.5) / 2600),
      s = i % 9 === 0 ? vary(0.034, 0.05) : i % 3 === 0 ? vary(0.022, 0.034) : vary(0.012, 0.022)
    shard(Math.cos(a) * r, v + Math.sin(a) * r, heap(r, a) + vary(-0.004, 0.006), s)
  })
  // The chute, through a limestone plate in the tile. The ice maker sits behind the wall.
  F.box(0, FACE + 0.03, 1.72, 0.5, 0.03, 0.42, travertine)
  F.box(0, FACE + 0.05, 1.72, 0.3, 0.012, 0.23, soot)
  F.sheet(16, 8, (i, j) => {
    const a = pi * (1 + i)
    return [Math.cos(a) * 0.14, FACE + 0.03 + 0.42 * j, 1.77 - 0.2 * j + Math.sin(a) * 0.12]
  }, travertine, () => [0, 0, -1])
  F.sheet(16, 8, (i, j) => {
    const a = pi * (1 + i)
    return [Math.cos(a) * 0.132, FACE + 0.03 + 0.42 * j, 1.772 - 0.2 * j + Math.sin(a) * 0.112]
  }, travertine, () => [0, 0, 1])
  for (const s of sides) F.cord([[s * 0.136, FACE + 0.03, 1.772], [s * 0.136, FACE + 0.45, 1.572]], 0.007, travertine, 8)
  // Ice lies thick in the chute, spills over its lip and drops to the top of the heap.
  times(420, (i) => {
    const t = (i + 0.5) / 420,
      q = vary(-1, 1),
      bed = 1.665 - 0.2 * t + 0.045 * q * q
    shard(q * 0.105, FACE + 0.05 + 0.41 * t, bed + vary(0, 0.05) * (1 - 0.6 * q * q), vary(0.014, 0.034))
  })
  times(520, (i) => {
    const t = Math.sqrt((i + 0.5) / 520),
      spread = 0.062 * (1 - 0.35 * t)
    shard(vary(-spread, spread), FACE + 0.455 + 0.3 * t + vary(-0.028, 0.028), 1.505 - 0.4 * t * t, vary(0.009, 0.021))
  })
  F.light(0, v + 0.1, 1.42, 0.8, 1.7, 1)
  // Brass scoop, resting in the ice, and small bowls to carry it in.
  F.cord([[0.3, v + 0.3, 1.005], [0.5, v + 0.5, 1.135]], 0.011, polished, 10)
  F.ball(0.265, v + 0.265, 1.0, 0.078, 0.068, 0.036, polished, 18)
  // Meltwater runs to a ring drain round the basin, set in a band of green penny rounds edged in brass.
  F.lathe(0, v, 0.004, [[1.02, 0.002], [0.8, 0.002]], material('7fa274', 46), 96)
  for (const r of [0.8, 1.02]) F.lathe(0, v, 0.004, [[r + 0.006, 0.004], [r - 0.006, 0.004]], polished, 96)
  F.lathe(0, v, 0.004, [[0.8, 0.004], [0.74, 0.004]], travertine, 72)
  times(72, (i) => {
    const a = (i / 72) * 2 * pi
    F.box(Math.cos(a) * 0.77, v + Math.sin(a) * 0.77, 0.0095, 0.04, 0.012, 0.003, iron, a)
  })
  // A short ledge with bowls and towels on one side, robes on the other.
  const [K, k] = walls.west(x - 2.3),
    [E, e] = walls.east(x + 2.3)
  ledge(K, k(28.9), FACE + 0.2, 1.5, 0.4, 0.86)
  times(4, (i) => K.lathe(k(28.9) - 0.42, FACE + 0.2, 0.86 + i * 0.022, [[0.04, 0], [0.075, 0.03], [0.09, 0.06], [0.086, 0.06], [0.07, 0.032], [0, 0.012]], polished, 28))
  towelStack(K, k(28.9) + 0.36, FACE + 0.2, 0.86)
  haloArch(K, k(28.9), FACE, { half: 0.4, base: 1.2, spring: 1.95, fill: deep, trim: travertine, ring: 0.08, proud: 0.1, power: 0.7 })
  glassVase(K, k(28.9), FACE + 0.1, 1.2, 0.62, 7)
  for (const y of [28.55, 29.25]) robeHook(E, e(y), 1.98)
  // The planter and lantern are the same warm brass as the scoop and bowls.
  jarTree(F, -1.72, 0.62, 0.8, 1.05, polished)
  lantern(F, 1.7, 0.6, 0, 1.2, true)
  // A soft light in front of it, so the carved stone reads.
  F.light(1.35, 1.35, 1.15, 0.5, 1.5)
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
