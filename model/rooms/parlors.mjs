import { material, shade, padded, pi } from '../building/mesh.mjs'
import { layout } from '../../public/scripts/rooms.js'
import { run as panelled, crown, cover, feature, hiddenDoor, runner, nailSage, salonMill, salonPaper, softDamask, whiteTrim } from '../building/millwork.mjs'
import { archWindow } from '../building/windows.mjs'
import { at, here, times, sides, vary, smooth, plate, hydrangeas, gardenRoses, branches, books, candle, folded, flacon, dinnerware, tray } from './boutique.mjs'
import { glassVase, cushion, cafeChair, teacup, teapot, scone, gardenArch } from './bistro.mjs'
import { haloArch, cove, pictureLight } from '../building/layers.mjs'
import { SILL } from './springs.mjs'
import { curtain, cloth, across, lining, front, tap, archMirror, drumSconce, grandSconce, grandPull, sideTable, votive, picture, woodTray, downlight } from './suites.mjs'

// The Nail Salon, the Library and the Salon, dressed from their design images:
// olive panelling, linen and olive velvet, stone fireplaces, brass and hydrangeas.
const olive = material('888c78', 6),
  sagePaint = material('a3aa97', 6),
  joinery = material('797d6b', 6),
  // The lighter green backs behind glass and in the arched display shelves.
  showcase = material('b0b9a2', 6),
  ivoryWall = material('f8f4ec', 6),
  salonBeige = material('e8dbc6', 16),
  libraryGreen = material('7d816d', 6),
  camel = material('b8a080', 6),
  velvet = material('565d40', 6),
  linen = material('f4ecdf', 6),
  sprigPrint = material('e9dcc4', 37),
  beige = material('eadfcb', 6),
  boucle = material('faf4ea', 6),
  sheet = material('fcf9f2', 6),
  pillow = material('757a5e', 6),
  damask = material('f5f2eb', 14),
  taupe = material('d9cbb8', 6),
  oak = material('f5e9d5', 33),
  walnut = material('80644a', 2),
  mahogany = material('94826e', 2),
  lightOak = material('e2caa6', 2),
  marble = material('ffffff', 23),
  travertine = material('f1ece3', 15),
  white = material('f0eee4', 16),
  mill = salonMill,
  heather = material('d9cebd', 6),
  wool = material('dfd4c2', 31),
  gloss = material('ffffff'),
  porcelain = material('f8f5ee'),
  brass = material('cbb584', 3),
  agedBrass = material('a58c60', 3),
  iron = material('8c734b', 3),
  soot = material('6a5644'),
  firebrick = material('d8c0a0', 38),
  bark = material('7a6048', 2),
  cutWood = material('d9b98c', 2),
  ember = material('ff8a3c', 4),
  castStone = material('d7cebf', 39),
  hearthStone = material('ddd3c3', 15),
  brick = material('8a5a3c'),
  felt = material('4b5a38', 6),
  mirror = material('f5f5f0', 21),
  clear = material('ffffff', 22),
  water = material('e6efeb'),
  paper = material('fbf8f1'),
  ink = material('4c4a40'),
  foliage = material('5d7a4a'),
  shadeGlow = material('fbe8c8', 4),
  linenGlow = material('f5e6cc', 4),
  glow = material('fff0d4', 4),
  wax = material('fffaf0')
const creamTones = ['f8f5e8', 'efeedd', 'fcfaf2', 'e9ecd6']
const TOP = 3.62,
  FACE = 0.16

// ---- Rooms ----
// A frame along one wall, facing the room, and the way plan positions run along it.
const walls = {
  south: (y) => [at(0, y), (x) => x],
  north: (y) => [at(0, y, pi), (x) => -x],
  west: (x) => [at(x, 0, -pi / 2), (y) => -y],
  east: (x) => [at(x, 0, pi / 2), (y) => y],
}
// Painted panelling from floor to crown, stopping neatly at each arched door.
function clad(side, fixed, from, to, doors, col, scene = false) {
  const [F, q] = walls[side](fixed)
  const run = (a, b) => panelled(F, q(a), q(b), FACE, col, { own: true, lining: TOP, scene })
  cover(F, q(from), q(to))
  let last = from
  for (const [c, width, square] of [...doors, [to, 0]]) {
    const edge = width ? c - width / 2 - 0.215 : to
    if (edge - last > 0.05) run(last, edge)
    if (!width) break
    // Above the arch, the panelling follows the outside of the casing.
    const R = width / 2 + 0.215,
      rise = Math.min(0.77, width / 2) + 0.215,
      u = q(c)
    if (square) F.sheet(6, 4, (i, j) => [u + (i * 2 - 1) * R, FACE, 2.62 + (TOP - 2.62) * j], col, () => [0, 1, 0])
    else F.sheet(40, 3, (i, j) => {
      const a = pi * Math.min(1, Math.max(0, i)),
        z = 2.24 + rise * Math.sin(a)
      return [u + R * Math.cos(a), FACE + (scene ? 0.004 : 0), z + (TOP - z) * j]
    }, scene || col, () => [0, 1, 0])
    last = c + width / 2 + 0.215
  }
  crown(F, q(from), q(to), FACE, col, { own: true })
  return [F, q]
}
// A drum of pleated linen on brass, as in all three rooms.
function drum(F, u, v, z, r = 0.42, h = 0.3, power = 6, chains = false) {
  F.lathe(u, v, z, [[r, 0], [r, h]], linenGlow, 44)
  F.lathe(u, v, z + 0.02, [[0, 0], [r * 0.965, 0]], shadeGlow, 40)
  for (const k of [0, h - 0.012]) F.lathe(u, v, z + k, [[r - 0.004, 0], [r + 0.007, 0], [r + 0.007, 0.012], [r - 0.004, 0.012]], agedBrass, 44)
  F.ball(u, v, z + 0.005, 0.026, 0.026, 0.026, brass, 12)
  if (chains) {
    times(8, (i) => {
      const a = (i * pi) / 4
      F.cord([[u + Math.cos(a) * (r + 0.004), v + Math.sin(a) * (r + 0.004), z], [u + Math.cos(a) * (r + 0.004), v + Math.sin(a) * (r + 0.004), z + h]], 0.005, brass, 6)
    })
    times(4, (i) => {
      const a = (i * pi) / 2 + pi / 4,
        from = [u + Math.cos(a) * r, v + Math.sin(a) * r, z + h],
        to = [u + Math.cos(a) * 0.06, v + Math.sin(a) * 0.06, 3.82],
        links = 22
      times(links, (k) => {
        const p = (t) => from.map((m, j) => m + (to[j] - m) * t)
        F.cord([p(k / links), p((k + 0.86) / links)], k % 2 ? 0.0045 : 0.008, brass, 5)
      })
    })
  } else F.cord([[u, v, z + h * 0.6], [u, v, 3.86]], 0.009, brass, 8)
  F.lathe(u, v, 3.83, [[0.05, 0], [0.075, 0.03], [0.075, 0.05]], brass, 24)
  F.light(u, v, z - 0.14, power, 5.6)
}
// A soft wool carpet with a paler border and a bound edge.
function carpet(F, u, v, w, d, col = heather) {
  F.box(u, v, 0.007, w, d, 0.014, shade(col, 0.86))
  F.box(u, v, 0.009, w - 0.05, d - 0.05, 0.014, shade(col, 1.06))
  F.box(u, v, 0.0105, w - 0.26, d - 0.26, 0.014, shade(col, 0.9))
  F.box(u, v, 0.012, w - 0.32, d - 0.32, 0.014, col)
}
// How far a branch may reach before its leaves would touch the walls of its room.
const homes = layout.map((r) => [r.x, r.y, r.x + r.w, r.y + r.h])
function within(F, u, v, du, dv) {
  const [x, y] = F.spot(u, v),
    [p, q] = F.spot(u + du, v + dv),
    room = homes.find(([a, b, c, d]) => x > a && x < c && y > b && y < d)
  if (!room) return 1
  const gap = 0.27
  let k = 1
  for (const [from, to, lo, hi] of [[x, p, room[0] + gap, room[2] - gap], [y, q, room[1] + gap, room[3] - gap]]) {
    if (to < lo) k = Math.min(k, Math.max(0.15, (from - lo) / (from - to)))
    if (to > hi) k = Math.min(k, Math.max(0.15, (hi - from) / (to - from)))
  }
  return k
}
// Olive tree in a rounded stone pot, with slim silver-green leaves.
function oliveTree(F, u, v, k = 1, { pot = true, base = 0.46 } = {}) {
  if (pot) {
  F.solid(u, v, 0.5, 0.5)
  F.lathe(u, v, 0, smooth([[0.15, 0], [0.2, 0.08], [0.25, 0.26], [0.235, 0.4], [0.19, 0.46], [0.215, 0.5], [0.2, 0.505], [0.175, 0.46]], 4), travertine, 34)
  F.lathe(u, v, 0.455, [[0.185, 0], [0, 0.012]], soot, 20)
  }
  const H = base
  const trunk = (t) => [u + 0.05 * Math.sin(t * 4), v + 0.03 * Math.sin(t * 3 + 1), H + 0.72 * k * t]
  F.cord([0, 0.25, 0.5, 0.75, 1].map(trunk), 0.03 * k, walnut, 8, 0.6)
  times(22, (i) => {
    const a = i * 2.4,
      q = (i + 0.5) / 22,
      from = trunk(0.62 + 0.38 * (i % 5) / 5),
      wish = (0.8 - 0.42 * q) * k * vary(0.7, 1.05),
      reach = wish * within(F, from[0], from[1], Math.cos(a) * wish, Math.sin(a) * wish * 0.72),
      rise = (0.12 + 0.78 * q) * k
    const p = (t) => [from[0] + Math.cos(a) * reach * t ** 0.9, Math.max(-9, from[1] + Math.sin(a) * reach * 0.72 * t ** 0.9), from[2] + rise * t + 0.1 * k * Math.sin(t * pi)]
    F.cord([0, 0.25, 0.5, 0.75, 1].map(p), 0.0085 * k, walnut, 5, 0.3)
    times(18, (j) => {
      const s = p(0.2 + j * 0.0462),
        b = a + (j % 2 ? 1 : -1) * vary(0.5, 1.25)
      F.blade(...s, vary(0.13, 0.185) * k, 0.05 * k, b, vary(0.1, 1.1), shade(material(j % 3 ? '6f8258' : '8d9b76'), vary(0.75, 1.1)))
    })
  })
}

// ---- Upholstery ----
const lift = (x, y, turn) => (u, v, z, w, d, h, col, tilt = 0, power = 0.24, yaw = 0) =>
  padded(here(x) + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn), z, w, d, h, col, turn + yaw, power, tilt)
function throwOver(F, u, v0, v1, top, col, half = 0.09, drop = 0.4) {
  across(F, u, v0, v1, { half, top, edge: 0.045, crown: 0.004, lift: 0.012, drop, col, ripple: 0.006, fringe: true })
}
// Deep armchair for pedicures: high back, soft track arms, one pillow and a throw.
function loungeChair(x, y, turn, blanket, boucle = seatCloth, base = 0) {
  const F = at(x, y, turn),
    soft = lift(x, y, turn),
    P = (u, v, z, ...rest) => soft(u, v, z + base, ...rest)
  F.solid(0, 0, 0.9, 0.9)
  for (const s of sides) for (const t of sides) F.box(s * 0.36, t * 0.36, base + 0.03, 0.05, 0.05, 0.06, walnut)
  cloth(F, 0, 0, 0.84, 0.86, base + 0.05, base + 0.3, boucle, { r: 0.06, edge: 0.03 })
  P(0, 0.07, 0.4, 0.56, 0.76, 0.2, boucle, 0, 0.22)
  P(0, -0.3, 0.7, 0.62, 0.25, 0.86, boucle, 0.17, 0.26)
  P(0, -0.24, 0.66, 0.54, 0.2, 0.5, shade(boucle, 1.02), 0.17, 0.36)
  for (const s of sides) cloth(F, s * 0.36, 0.03, 0.17, 0.86, base + 0.06, base + 0.61, boucle, { r: 0.06, edge: 0.055 })
  cushion(F, 0.03, -0.06, base + 0.49, 0.36, pillow, 0.1, 0.34)
  if (blanket) throwOver(F, blanket * 0.36, -0.02, 0.3, base + 0.61, sheet)
}
// Curved dining armchair on slim wood legs, for the manicure tables.
function barrel(x, y, turn, boucle = seatCloth, legs = walnut) {
  const F = at(x, y, turn)
  F.solid(0, 0, 0.54, 0.54)
  for (const s of sides)
    for (const t of sides) F.cord([[s * 0.17, t * 0.15, 0.4], [s * 0.22, t * 0.21, 0]], 0.019, legs, 8, 0.6)
  F.lathe(0, 0.01, 0.35, smooth([[0.2, 0], [0.245, 0.03], [0.255, 0.09], [0.235, 0.13], [0.15, 0.142], [0, 0.145]], 3), boucle, 28)
  const reach = 1.85,
    curve = (q, k) => Math.sign(q) * Math.abs(q) ** k
  F.sheet(30, 12, (i, j) => {
    const q = Math.max(-1, Math.min(1, i * 2 - 1)),
      a = q * reach,
      end = Math.sqrt(Math.max(0, 1 - Math.abs(q) ** 14)),
      high = 0.84 - 0.2 * Math.abs(q) ** 2.4,
      t = j * 2 * pi,
      z = (high + 0.37) / 2 + ((high - 0.37) / 2) * (0.85 + 0.15 * end) * curve(Math.sin(t), 0.5),
      rad = 0.265 + 0.03 * ((z - 0.37) / 0.45) + 0.034 * end * curve(Math.cos(t), 0.75)
    return [Math.sin(a) * rad, -Math.cos(a) * rad + 0.01, z]
  }, boucle, (i, j) => {
    const a = (i * 2 - 1) * reach,
      t = j * 2 * pi
    return [Math.sin(a) * Math.cos(t), -Math.cos(a) * Math.cos(t), Math.sin(t)]
  })
}
function turnedLeg(F, u, v, h = 0.17, col = mahogany) {
  F.ball(u, v, 0.022, 0.012, 0.022, 0.022, agedBrass, 10)
  F.lathe(u, v, 0.035, [[0.014, 0], [0.02, 0.012], ...smooth([[0.016, 0.02], [0.03, (h - 0.035) * 0.55], [0.022, (h - 0.035) * 0.75], [0.034, h - 0.035]], 3)], col, 14)
}
// Rolled-arm club chair in olive velvet, on turned legs with brass casters.
function clubChair(x, y, turn, col = velvet, accent = linen) {
  const F = at(x, y, turn),
    P = lift(x, y, turn)
  F.solid(0, 0, 0.84, 0.88)
  for (const s of sides) for (const t of sides) turnedLeg(F, s * 0.33, t * 0.34)
  cloth(F, 0, 0.01, 0.78, 0.82, 0.16, 0.35, col, { r: 0.05, edge: 0.025 })
  P(0, 0.08, 0.42, 0.54, 0.74, 0.17, col, 0, 0.2)
  P(0, -0.33, 0.62, 0.7, 0.2, 0.74, col, 0.2, 0.3)
  P(0, -0.27, 0.68, 0.52, 0.17, 0.5, shade(col, 1.04), 0.2, 0.42)
  for (const s of sides) {
    cloth(F, s * 0.34, 0.04, 0.12, 0.76, 0.18, 0.54, col, { r: 0.03, edge: 0.02 })
    // The arm rolls forward and finishes in a flat disc with piping.
    const roll = [[s * 0.35, -0.34, 0.6], [s * 0.35, -0.2, 0.575], [s * 0.35, 0.1, 0.56], [s * 0.35, 0.43, 0.555]]
    F.cord(roll, 0.078, col, 18)
    const ring = []
    times(19, (i) => ring.push([s * 0.35 + Math.cos((i / 18) * 2 * pi) * 0.074, 0.432, 0.555 + Math.sin((i / 18) * 2 * pi) * 0.074]))
    F.cord(ring, 0.006, shade(col, 0.86), 6)
    F.sheet(18, 1, (i, j) => [s * 0.35 + Math.cos(i * 2 * pi) * 0.076 * j, 0.431, 0.555 + Math.sin(i * 2 * pi) * 0.076 * j], shade(col, 1.02), () => [0, 1, 0])
  }
  if (accent) cushion(F, 0.02, -0.09, 0.5, 0.38, accent, 0.14, 0.36)
}
// Linen lounge chair after the library image: one upholstered shell whose back
// sweeps down into sloped arms, a deep loose seat and tapered walnut legs.
const espresso = material('5d4636', 2)
// Given a width and more seats, the same frame makes a sofa.
function slopeChair(x, y, turn, col = linen, accent = material('a3937f', 6), { w = 0.8, seats = 1 } = {}) {
  const F = at(x, y, turn),
    P = lift(x, y, turn)
  F.solid(0, 0, w + 0.04, 0.86)
  for (const s of sides) for (const t of sides) F.lathe(s * (w / 2 - 0.08), t * 0.33, 0, [[0.013, 0], [0.026, 0.2]], oak, 10)
  cloth(F, 0, 0.02, w - 0.11, 0.74, 0.17, 0.34, col, { r: 0.15, edge: 0.02 })
  // The shell runs from one arm, round the back, to the other.
  const [half, front_, back, r] = [w / 2 - 0.05, 0.39, -0.33, 0.17],
    straight = front_ - (back + r),
    turnLen = (pi * r) / 2,
    across_ = 2 * (half - r),
    total = 2 * straight + 2 * turnLen + across_
  const line = (i) => {
    let d = Math.min(1, Math.max(0, i)) * total
    const mirror = d > total / 2
    if (mirror) d = total - d
    const m = mirror ? -1 : 1
    if (d < straight) return [m * half, front_ - d, m, 0]
    if (d < straight + turnLen) {
      const a = (d - straight) / r
      return [m * (half - r + r * Math.cos(a)), back + r - r * Math.sin(a), m * Math.cos(a), -Math.sin(a)]
    }
    return [m * (half - r - (d - straight - turnLen)), back, 0, -1]
  }
  const ease = (t) => ((t = Math.min(1, Math.max(0, t))), t * t * (3 - 2 * t)),
    round = (q, k) => Math.sign(q) * Math.abs(q) ** k,
    low = 0.18
  const shell = (i, j, k = 1) => {
    const [u, v, a, b] = line(i),
      high = 0.575 + 0.265 * ease((0.14 - v) / 0.44) + 0.012 * Math.max(0, -b) * Math.cos((u / half) * 1.4) * (seats > 1 ? 3 : 1),
      t = j * 2 * pi,
      z = (high + low) / 2 + ((high - low) / 2) * round(Math.sin(t), 0.32) * k,
      out = 0.054 * round(Math.cos(t), 0.6) * k + 0.17 * Math.max(0, z - 0.42) * Math.max(0, -b) ** 1.5
    return [u + a * out, v + b * out, z]
  }
  F.sheet(seats > 1 ? 120 : 76, 22, (i, j) => shell(i, j), col, (i, j) => {
    const [, , a, b] = line(i),
      t = j * 2 * pi
    return [a * Math.cos(t), b * Math.cos(t), Math.sin(t)]
  })
  for (const e of [0, 1]) {
    F.sheet(30, 1, (i, j) => shell(e, i, j), shade(col, 1.02), () => [0, 1, 0])
    F.cord(Array.from({ length: 41 }, (_, k) => shell(e, k / 40).map((c, q) => c + (q === 1 ? 0.002 : 0))), 0.0045, shade(col, 0.88), 5)
  }
  const each = (w - 0.225) / seats
  times(seats, (i) => {
    const u = (i - (seats - 1) / 2) * each
    P(u, 0.09, 0.42, each - 0.002, 0.7, 0.19, col, 0, 0.22)
    P(u, -0.22, 0.65, each - 0.035, 0.17, 0.42, shade(col, 1.03), 0.2, 0.4)
  })
  if (seats === 1 && accent) cushion(F, 0.01, -0.07, 0.5, 0.34, accent, 0.1, 0.36)
  if (seats > 1)
    for (const s of sides) {
      cushion(F, s * (half - 0.27), -0.1, 0.5, 0.47, damask, -s * 0.26, 0.34)
      cushion(F, s * (half - 0.56), -0.05, 0.5, 0.38, accent, -s * 0.12, 0.38)
    }
}
// Wood coffee table on an open frame, with books and flowers, after the second image.
const walnutTone = material('94826e', 2)
function coffeeTable(F, u, v, w, d, tableWood = walnutTone) {
  const z = 0.43,
    t = tableWood === brass ? 0.034 : 0.056
  F.solid(u, v, w, d)
  // The Salon's is polished brass: a slim open frame, a glass top and a brass shelf beneath.
  if (tableWood === brass) {
    for (const s of sides) {
      F.box(u, v + s * (d / 2 - t / 2), z - 0.017, w, t, 0.034, brass)
      F.box(u + s * (w / 2 - t / 2), v, z - 0.017, t, d - 2 * t, 0.034, brass)
      for (const q of sides) {
        F.box(u + s * (w / 2 - t / 2), v + q * (d / 2 - t / 2), (z - 0.034) / 2, t, t, z - 0.034, brass)
        F.ball(u + s * (w / 2 - t / 2), v + q * (d / 2 - t / 2), 0.03, 0.024, 0.024, 0.024, brass, 12)
      }
    }
    F.box(u, v, z - 0.008, w - 2 * t, d - 2 * t, 0.012, clear)
    F.box(u, v, 0.13, w - 2 * t + 0.004, d - 2 * t + 0.004, 0.016, brass)
    books(F, u - 0.3, v, 0.138, 3, { w: 0.36, cols: [covers[4], covers[8], covers[1]], print: brass })
    folded(F, u + 0.28, v, 0.138, 0.36, 0.3, 2)
  } else {
  F.box(u, v, z - 0.02, w + 0.03, d + 0.03, 0.04, tableWood)
  F.box(u, v, z - 0.075, w - 0.03, d - 0.03, 0.07, tableWood)
  for (const s of sides) {
    F.box(u, v + s * (d / 2 - 0.1), z + 0.0008, w - 0.2, 0.006, 0.0016, shade(tableWood, 0.8))
    F.box(u + s * (w / 2 - 0.1), v, z + 0.0008, 0.006, d - 0.2, 0.0016, shade(tableWood, 0.8))
    F.box(u, v + s * (d / 2 - t / 2), 0.1, w - 2 * t, t * 0.8, 0.034, tableWood)
    F.box(u + s * (w / 2 - t / 2), v, 0.1, t * 0.8, d - 2 * t, 0.034, tableWood)
    for (const q of sides) F.box(u + s * (w / 2 - t / 2), v + q * (d / 2 - t / 2), (z - 0.04) / 2, t, t, z - 0.04, tableWood)
  }
  }
  const top = books(F, u + 0.3, v - 0.04, z, 3, { w: 0.36, cols: [covers[8], covers[4], covers[1]], print: brass })
  books(F, u - 0.36, v + 0.05, z, 4, { w: 0.36, cols: [covers[4], covers[3], covers[8], covers[1]], print: brass })
  F.lathe(u + 0.3, v - 0.04, top, [[0.04, 0], ...smooth([[0.05, 0.01], [0.1, 0.06], [0.105, 0.12], [0.06, 0.175], [0.066, 0.19]], 4), [0.05, 0.188], [0, 0.17]], travertine, 30)
  gardenRoses(F, u + 0.3, v - 0.04, top + 0.185, 0.2, { blooms: 10 })
}
// A broad round coffee table in walnut, with flowers, books and a candle.
function roundTable(F, u, v, r = 0.58) {
  const z = 0.43
  F.solid(u, v, 2 * r * 0.86, 2 * r * 0.86)
  F.lathe(u, v, z - 0.036, [[r - 0.014, 0], [r, 0.008], [r + 0.003, 0.02], [r - 0.004, 0.034], [r - 0.012, 0.036], [0, 0.036]], espresso, 72)
  F.lathe(u, v, z - 0.105, [[r - 0.075, 0], [r - 0.075, 0.07]], espresso, 60)
  F.lathe(u, v, z - 0.108, [[r - 0.071, 0], [r - 0.068, 0.006], [r - 0.071, 0.012]], shade(espresso, 1.1), 60)
  times(4, (i) => {
    const a = ((i + 0.5) * pi) / 2,
      [c, s] = [Math.cos(a), Math.sin(a)]
    F.lathe(u + c * (r - 0.09), v + s * (r - 0.09), 0, [[0.016, 0], [0.033, z - 0.04]], espresso, 12)
  })
  hydrangeas(F, u - 0.02, v + 0.06, z, 0.92, 9, { tones: creamTones })
  books(F, u + 0.3, v - 0.16, z, 3, { w: 0.3, cols: [covers[4], covers[3], covers[1]], print: brass })
  F.lathe(u - 0.3, v - 0.2, z, plate(0.1), brass, 28)
  candle(F, u - 0.3, v - 0.2, z + 0.012, 0.034, 0.085, { lit: true })
}
// Brass chandelier: a slender stem, six swept arms and cream shades.
function chandelier(F, u, v, z, top = 3.86) {
  F.lathe(u, v, top - 0.015, [[0.012, 0], [0.05, 0.006], [0.07, 0.022], [0.072, 0.04]], brass, 28)
  F.cord([[u, v, z + 0.62], [u, v, 3.2], [u, v, top]], 0.007, brass, 8)
  F.lathe(u, v, z, [[0, -0.05], [0.014, -0.042], [0.02, -0.026], [0.012, -0.01], ...smooth([[0.03, 0.01], [0.042, 0.045], [0.02, 0.09], [0.013, 0.2], [0.013, 0.48], [0.032, 0.55], [0.014, 0.6]], 4), [0.007, 0.63]], brass, 22)
  times(6, (i) => {
    const a = (i * pi) / 3 + 0.26,
      p = (r, h) => [u + Math.cos(a) * r, v + Math.sin(a) * r, z + h]
    F.cord([p(0.018, 0.54), p(0.05, 0.36), p(0.1, 0.14), p(0.2, -0.01), p(0.33, -0.01), p(0.41, 0.07), p(0.42, 0.13)], 0.0075, brass, 9)
    const [x, y] = p(0.42, 0)
    F.lathe(x, y, z + 0.125, [[0.008, 0], [0.034, 0.006], [0.036, 0.012], [0.011, 0.016], [0.011, 0.09]], brass, 16)
    F.lathe(x, y, z + 0.185, [[0.088, 0], [0.056, 0.135]], shadeGlow, 22)
    F.lathe(x, y, z + 0.183, [[0.089, 0], [0.0885, 0.006]], linen, 22)
    F.lathe(x, y, z + 0.317, [[0.0568, 0], [0.056, 0.006]], linen, 22)
  })
}
const paperCloth = material('f8f3e8', 30),
  greens = [[-0.84, material('757a5e', 6), 0.46, 0.26], [-0.58, paperCloth, 0.44, 0.06], [0.84, material('757a5e', 6), 0.46, -0.26], [0.58, paperCloth, 0.44, -0.06]],
  creams = [[-0.84, material('565d40', 6), 0.46, 0.26], [-0.58, paperCloth, 0.44, 0.06], [0.84, material('565d40', 6), 0.46, -0.26], [0.58, paperCloth, 0.44, -0.06]]
// Tall linen dining chair with a camel back, piping and turned legs.
function diningChair(x, y, turn, arms = false) {
  const F = at(x, y, turn),
    half = 0.25,
    [inner, outer] = arms ? [velvet, velvet] : [herringbone, paperCloth]
  F.solid(0, 0, 0.5, 0.54)
  for (const s of sides) {
    // Turned light oak in front with a brass cup, splayed behind.
    F.lathe(s * 0.2, 0.2, 0, [[0.012, 0], [0.017, 0.004], [0.019, 0.055], [0.022, 0.06], ...smooth([[0.017, 0.066], [0.022, 0.13], [0.028, 0.2]], 3), [0.034, 0.21], [0.034, 0.228], [0.022, 0.236], [0.03, 0.26], [0.03, 0.31]], lightOak, 14)
    F.lathe(s * 0.2, 0.2, 0, [[0.0135, 0], [0.0195, 0.004], [0.0215, 0.052]], brass, 14)
    F.cord([[s * 0.2, -0.3, 0], [s * 0.2, -0.22, 0.32]], 0.021, lightOak, 8, 1.2)
  }
  cloth(F, 0, 0, 0.52, 0.52, 0.3, 0.485, inner, { r: 0.05, edge: 0.035, crown: 0.022, step: 0.07 })
  const crown = (u) => {
      const t = Math.min(1, Math.abs(u) / half)
      return 1.02 + 0.095 * (t < 0.72 ? Math.cos((t / 0.72) * (pi / 2)) ** 1.2 : 0) + 0.014 * (t > 0.72 ? Math.sin(((t - 0.72) / 0.28) * pi) : 0)
    },
    base = 0.36
  const face = (i, j, s) => {
    const u = (i * 2 - 1) * half,
      z = base + (crown(u) - base) * j,
      puff = 0.03 * (1 - Math.abs(i * 2 - 1) ** 4) * (1 - Math.abs(j * 2 - 1) ** 6)
    return [u, -0.235 - 0.17 * (z - base) + s * (0.036 + puff), z]
  }
  for (const s of sides) F.sheet(16, 6, (i, j) => face(i, j, s), s > 0 ? inner : outer, () => [0, s, 0.1])
  const edgeLine = (s) => [...[0, 0.35, 0.7, 1].map((j) => face(0, j, s)), ...times11.map((t) => face(t, 1, s)), ...[1, 0.7, 0.35, 0].map((j) => face(1, j, s))]
  const [a, b] = [edgeLine(1), edgeLine(-1)],
    n = a.length - 1
  const along = (L, i) => {
    const k = Math.min(n - 1, Math.max(0, Math.floor(i * n))),
      t = i * n - k
    return L[k].map((q, c) => q + (L[k + 1][c] - q) * t)
  }
  F.sheet(n, 1, (i, j) => {
    const [p, q] = [along(a, i), along(b, i)]
    return p.map((r, c) => r + (q[c] - r) * j)
  }, arms ? velvet : linen, (i) => [i * 2 - 1, 0, i > 0.2 && i < 0.8 ? 1 : 0.1])
  // Brass nailheads run round the back and the seat rail.
  times(38, (i) => {
    const [p, q] = [along(a, (i + 0.5) / 38), along(b, (i + 0.5) / 38)]
    const m = p.map((r, c) => r + (q[c] - r) * 0.72)
    F.ball(m[0] * 1.004, m[1], m[2] + (i > 8 && i < 29 ? 0.002 : 0), 0.0065, 0.0065, 0.0065, brass, 5)
  })
  times(13, (i) => F.ball((i - 6) * 0.036, 0.259, 0.315, 0.0065, 0.004, 0.0065, brass, 5))
  for (const s of sides) times(12, (i) => F.ball(s * 0.259, (i - 5.5) * 0.036, 0.315, 0.004, 0.0065, 0.0065, brass, 5))
  // A brass ring pull on the back, as on old hall chairs.
  F.ball(0, -0.235 - 0.17 * (0.98 - base) - 0.066, 0.98, 0.014, 0.008, 0.014, brass, 10)
  F.cord(Array.from({ length: 17 }, (_, k) => [Math.sin((k / 8) * pi) * 0.034, -0.235 - 0.17 * (0.945 - base) - 0.077, 0.945 + Math.cos((k / 8) * pi) * 0.034]), 0.004, brass, 6)
  if (arms)
    for (const s of sides) {
      F.cord([[s * 0.265, -0.27, 0.73], [s * 0.285, -0.05, 0.7], [s * 0.285, 0.15, 0.685]], 0.04, velvet, 14)
      F.ball(s * 0.285, 0.15, 0.685, 0.04, 0.022, 0.04, velvet, 12)
      F.ball(s * 0.285, 0.172, 0.685, 0.011, 0.007, 0.011, brass, 8)
      F.lathe(s * 0.28, 0.11, 0.4, [[0.02, 0], [0.03, 0.03], [0.016, 0.08], [0.028, 0.16], [0.018, 0.25]], lightOak, 14)
    }
}
// Oval-back chair in light oak, cream linen in front and soft sage damask behind.
function ovalChair(x, y, turn) {
  const F = at(x, y, turn)
  F.solid(0, 0, 0.48, 0.52)
  for (const s of sides) {
    F.lathe(s * 0.2, 0.2, 0, [[0.013, 0], [0.018, 0.02], ...smooth([[0.017, 0.03], [0.022, 0.16], [0.028, 0.3]], 3), [0.034, 0.31], [0.034, 0.325], [0.024, 0.335], [0.032, 0.35], [0.032, 0.42]], lightOak, 14)
    F.cord([[s * 0.2, -0.32, 0], [s * 0.19, -0.23, 0.36], [s * 0.17, -0.25, 0.5], [s * 0.15, -0.275, 0.62]], 0.018, lightOak, 8)
  }
  cloth(F, 0, 0, 0.5, 0.5, 0.35, 0.415, lightOak, { r: 0.1, edge: 0.01 })
  F.padded(0, 0.01, 0.452, 0.49, 0.49, 0.1, linen, 0, 0.32)
  const [cz, a, b] = [0.815, 0.232, 0.252],
    back = (p, q, d) => [p, -0.262 - 0.2 * (q - 0.56) + 0.13 * p * p * 3 + d, q]
  for (const [s, col] of [[1, linen], [-1, paperCloth]])
    F.sheet(32, 5, (i, j) => {
      const t = i * 2 * pi
      return back(Math.cos(t) * a * 0.95 * j, cz + Math.sin(t) * b * 0.95 * j, s * (0.008 + 0.026 * (1 - j ** 3)))
    }, col, () => [0, s, 0])
  F.cord(Array.from({ length: 41 }, (_, i) => back(Math.cos((i / 20) * pi) * a, cz + Math.sin((i / 20) * pi) * b, 0)), 0.0195, lightOak, 10)
  times(34, (i) => F.ball(...back(Math.cos((i / 17) * pi) * a * 0.885, cz + Math.sin((i / 17) * pi) * b * 0.89, 0.013), 0.0045, 0.0045, 0.0045, brass, 5))
}
// A deep, fully upholstered dining chair: olive velvet wraps round a thick seat and back cushion.
// A tall dining chair after the picture: cream velvet all over, a high back that leans and rolls
// over at the top, sides that sweep down to the seat, sage tweed, ivory welting and tapered wood legs.
const steps = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
// Sage green herringbone tweed, with ivory welting.
const sageTweed = material('a3a68c', 42),
  welting = material('f1e7d0', 6),
  chairOak = material('d6b78c', 18),
  camelLeather = material('b39a78', 47)
function tallChair(x, y, turn, cover = sageTweed, host = false) {
  const F = at(x, y, turn),
    P = lift(x, y, turn),
    clamp = (t) => Math.min(1, Math.max(0, t)),
    round = (q, k) => Math.sign(q) * Math.abs(q) ** k
  F.solid(0, 0, 0.6, 0.62)
  // Light oak legs, matched to the floor.
  const wood = chairOak
  for (const t of sides) {
    F.cord([[t * 0.215, 0.235, 0], [t * 0.218, 0.232, 0.17], [t * 0.222, 0.225, 0.34]], 0.019, wood, 10)
    F.cord([[t * 0.205, -0.31, 0], [t * 0.21, -0.255, 0.15], [t * 0.215, -0.22, 0.34]], 0.02, wood, 10)
  }
  // Seat: a deep upholstered rail with a crowned cushion.
  P(0, 0.02, 0.4, 0.55, 0.53, 0.17, cover, 0, 0.13)
  P(0, 0.035, 0.475, 0.5, 0.47, 0.11, cover, 0, 0.32)
  // The host chairs at the table ends carry a patterned lumbar pillow.
  if (host) P(0, -0.128, 0.66, 0.42, 0.13, 0.25, sprigPrint, 0, 0.42)
  // Brass nailheads, set a little apart along any line on the upholstery.
  // Heads 3/8 inch across sit 1/4 inch apart, in two rows with the same 1/4 inch between them.
  const studs = (path, face, gap = 0.0159) => {
    let last
    for (let k = 0; k <= 400; k++) {
      const p = path(k / 400)
      if (last && Math.hypot(...p.map((q, m) => q - last[m])) < gap) continue
      const n = typeof face === 'function' ? face(k / 400) : face,
        [a1, a2] = Math.abs(n[0]) > 0.7 ? [[0, 1, 0], [0, 0, 1]] : [[1, 0, 0], [0, n[2], -n[1]]]
      F.sheet(7, 1, (i, j) => {
        const t = i * 2 * pi,
          r = 0.0048 * Math.min(1, Math.max(0, j))
        return p.map((c, m) => c + r * (Math.cos(t) * a1[m] + Math.sin(t) * a2[m]) + n[m] * (0.0034 * (1 - Math.max(0, j) ** 2) + 0.0004))
      }, brass, () => n)
      last = p
    }
  }
  // The back, swept up its own leaning profile and over into the roll.
  const line = [[-0.222, 0.34], [-0.228, 0.46], [-0.236, 0.6], [-0.252, 0.76], [-0.276, 0.92], [-0.306, 1.04], [-0.336, 1.094], [-0.37, 1.106], [-0.397, 1.088], [-0.402, 1.058], [-0.386, 1.038]]
  const on = (t) => {
    const g = Math.min(0.9999, clamp(t)) * (line.length - 1),
      k = Math.floor(g),
      f = g - k,
      q = (n) => line[Math.max(0, Math.min(line.length - 1, n))]
    return [0, 1].map((d) => 0.5 * (2 * q(k)[d] + (q(k + 1)[d] - q(k - 1)[d]) * f + (2 * q(k - 1)[d] - 5 * q(k)[d] + 4 * q(k + 1)[d] - q(k + 2)[d]) * f * f + (3 * q(k)[d] - q(k - 1)[d] - 3 * q(k + 1)[d] + q(k + 2)[d]) * f ** 3))
  }
  const facing = (t) => {
    const [a, b] = [on(clamp(t) - 0.004 < 0 ? 0 : clamp(t) - 0.004), on(clamp(t) + 0.004)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]
  }
  const wide = (t) => 0.287 - 0.02 * clamp((t - 0.3) / 0.5)
  const thick = (t) => 0.036 - 0.01 * clamp((t - 0.45) / 0.3)
  const back = (i, j, k = 1) => {
    const a = i * 2 * pi,
      [v, z] = on(j),
      [nv, nz] = facing(j),
      u = wide(j) * round(Math.cos(a), 0.42) * k,
      out = thick(j) * round(Math.sin(a), 0.62) * k + 0.02 * (u / 0.27) ** 2 * (1 - clamp((j - 0.5) / 0.3))
    return [u, v + nv * out, z + nz * out]
  }
  F.sheet(36, 44, (i, j) => back(i, j), cover, (i, j) => {
    const a = i * 2 * pi,
      [nv, nz] = facing(j),
      [c, q] = [round(Math.cos(a), 1.4), round(Math.sin(a), 0.8)]
    return [c, q * nv, q * nz]
  })
  F.sheet(36, 1, (i, j) => back(i, 1, clamp(j)), cover, () => [0, 1, -0.2])
  // Sides that fall in one curve from the back to the front of the seat.
  const top = (v) => 0.478 + 0.36 * clamp((0.2 - v) / 0.44) ** 2.3
  for (const t of sides) {
    const wing = (i, j, k = 1) => {
      const v = -0.226 + 0.426 * clamp(i),
        a = j * 2 * pi,
        [lo, hi] = [0.322, top(v)]
      return [t * (0.266 + 0.022 * round(Math.cos(a), 0.6) * k), v, (lo + hi) / 2 + ((hi - lo) / 2) * round(Math.sin(a), 0.34) * k]
    }
    F.sheet(22, 18, (i, j) => wing(i, j), cover, (i, j) => [t * Math.cos(j * 2 * pi), 0, Math.sin(j * 2 * pi)])
    F.sheet(18, 1, (i, j) => wing(1, i, clamp(j)), cover, () => [0, 1, 0])
    // One row of nailheads runs just inside the welting and another along the bottom of the side.
    const skin = (v, z) => {
      const [lo, hi] = [0.322, top(v)],
        q = Math.min(1, Math.abs((2 * z - lo - hi) / (hi - lo))) ** (1 / 0.34)
      return [t * (0.2665 + 0.022 * Math.sqrt(1 - q * q) ** 0.6), v, z]
    }
    for (const row of [0, 0.0159]) {
      studs((k) => skin(-0.205 + 0.385 * k, top(-0.205 + 0.385 * k) - 0.019 - row), [t, 0, 0])
      studs((k) => skin(-0.205 + 0.385 * k, 0.343 + row), [t, 0, 0])
    }
    // On the back they run up both edges, just inside the welting.
    for (const row of [0, 0.0159]) studs((k) => {
      const p = back((t > 0 ? 1 : 0.5) - t * 0.085, 0.03 + 0.6 * k, 1.01)
      return [p[0] - t * row, p[1], p[2]]
    }, (k) => { const [v, z] = facing(0.03 + 0.6 * k); return [0, -v, -z] })
    // Ivory welting follows the curve of each side, turns down the front edge and climbs the back.
    F.cord([...steps(13, (k) => [t * 0.279, -0.215 + (0.405 * k) / 12, top(-0.215 + (0.405 * k) / 12) + 0.001]), [t * 0.279, 0.2, 0.46], [t * 0.279, 0.202, 0.4], [t * 0.279, 0.2, 0.33]], 0.0062, welting, 7)
    F.cord(steps(19, (k) => back(t > 0 ? 0 : 0.5, 0.3 + (0.7 * k) / 18, 1.006)), 0.0062, welting, 7)
  }
  F.cord(steps(9, (k) => [-0.25 + (0.5 * k) / 8, 0.268 + 0.012 * Math.sin((k / 8) * pi), 0.468]), 0.0062, welting, 7)
  for (const row of [0, 0.0159]) {
    studs((k) => [-0.245 + 0.49 * k, 0.284, 0.346 + row], [0, 1, 0])
    studs((k) => back(0.605 + 0.29 * k, 0.03 + row * 1.15, 1.01), [0, -1, 0])
  }
  F.cord(steps(9, (k) => [-0.25 + (0.5 * k) / 8, 0.268 + 0.012 * Math.sin((k / 8) * pi), 0.33]), 0.0062, welting, 7)
}
// A round table for ten, after the pedestal image: a thick softly rounded top on a broad
// drum of upright staves that widens to a stepped round base, all in warm mid-brown wood.
const tableWood = material('94826e', 2),
  stave = material('8a7863', 24)
function pedestal(T) {
  T.lathe(0, 0, 0, [[0.46, 0], [0.462, 0.012], [0.462, 0.062], ...smooth([[0.455, 0.07], [0.435, 0.078], [0.428, 0.09]], 3), [0.428, 0.108], ...smooth([[0.424, 0.114], [0.405, 0.12], [0.398, 0.132]], 3), [0.385, 0.136], [0.34, 0.1362]], tableWood, 96)
  const staves = 26
  T.sheet(staves * 8, 12, (i, j) => {
    const t = i * 2 * pi,
      r = 0.375 - 0.115 * Math.max(0, j) ** 0.9,
      e = Math.abs((((i * staves) % 1) + 1) % 1 - 0.5) * 2
    return [Math.cos(t) * (r - 0.005 * Math.max(0, e - 0.72) / 0.28), Math.sin(t) * (r - 0.005 * Math.max(0, e - 0.72) / 0.28), 0.134 + 0.53 * Math.max(0, j)]
  }, stave, (i) => [Math.cos(i * 2 * pi), Math.sin(i * 2 * pi), 0.2])
  T.lathe(0, 0, 0.655, [[0.26, 0], [0.3, 0.01], [0.3, 0.032], [0.62, 0.05], [0.64, 0.062]], tableWood, 72)
}
// The same table drawn as a rectangle with softly rounded corners: ten places on two pedestals.
function longTable(cx, cy) {
  const T = at(cx, cy),
    [half, deep, r] = [1.62, 0.6, 0.16]
  T.solid(0, 0, 2 * half - 0.1, 2 * deep - 0.1)
  for (const s of sides) pedestal(at(cx + s * 0.86, cy))
  // A point on the outline, drawn in by `k`, and the way it faces.
  const [p, q] = [half - r, deep - r],
    arc = (pi * r) / 2,
    around = 4 * (p + q) + 4 * arc
  const outline = (i, k) => {
    let d = (((i % 1) + 1) % 1) * around
    for (const [w, x0, y0, dx, dy] of [[2 * p, -p, -deep, 1, 0], [2 * q, half, -q, 0, 1], [2 * p, p, deep, -1, 0], [2 * q, -half, q, 0, -1]]) {
      const [nx, ny] = [dy, -dx]
      if (d <= w) return [x0 + dx * d - nx * k, y0 + dy * d - ny * k, nx, ny]
      d -= w
      if (d <= arc) {
        const t = d / r,
          [ex, ey] = [x0 + dx * w - nx * r, y0 + dy * w - ny * r],
          [mx, my] = [nx * Math.cos(t) + dx * Math.sin(t), ny * Math.cos(t) + dy * Math.sin(t)]
        return [ex + mx * (r - k), ey + my * (r - k), mx, my]
      }
      d -= arc
    }
    return outline(0, k)
  }
  const edge = [[0.1, 0.704], ...smooth([[0.045, 0.706], [0.02, 0.714], [0.014, 0.726]], 3), [0.012, 0.732], ...smooth([[0.004, 0.736], [0, 0.75], [0.003, 0.768], [0.014, 0.782]], 4), [0.03, 0.785], [0.075, 0.7848]]
  const along = (j) => {
    const g = Math.min(1, Math.max(0, j)) * (edge.length - 1),
      n = Math.min(edge.length - 2, Math.floor(g)),
      f = g - n
    return [0, 1].map((c) => edge[n][c] * (1 - f) + edge[n + 1][c] * f)
  }
  T.sheet(132, edge.length - 1, (i, j) => {
    const [k, z] = along(j),
      [u, v] = outline(i, k)
    return [u, v, z]
  }, tableWood, (i, j) => {
    const [, , nx, ny] = outline(i, 0)
    return [nx, ny, (j - 0.5) * 2.4]
  })
  // The top, laid as boards with a banded end, and the frame that carries it.
  T.sheet(24, 10, (i, j) => [(i - 0.5) * 2 * (half - 0.03), (j - 0.5) * 2 * (deep - r), 0.785], tableWood, () => [0, 0, 1])
  for (const s of sides) T.sheet(24, 3, (i, j) => {
    const g = Math.min(1, Math.max(0, j)),
      c = Math.sqrt(Math.max(0, (r - 0.03) ** 2 - ((r - 0.03) * g) ** 2))
    return [(i - 0.5) * 2 * (p + c), s * (q + (r - 0.03) * g), 0.785]
  }, tableWood, () => [0, 0, 1])
  for (const s of sides) T.box(s * (half - 0.2), 0, 0.7856, 0.005, 2 * deep - 0.06, 0.001, shade(tableWood, 0.78))
  T.box(0, 0, 0.675, 2.5, 0.42, 0.07, tableWood)
  const seat = (u, v, t, host) => {
    const P = at(cx + u, cy + v, t)
    setting(P, -0.225, 0, 1)
    const [x, y] = P.spot(0.33, 0)
    tallChair(x - here(0), y, t + pi / 2, sageTweed, host)
  }
  for (const s of sides) {
    for (const u of [-1.14, -0.38, 0.38, 1.14]) seat(u, s * deep, (s * pi) / 2)
    seat(s * half, 0, s > 0 ? 0 : pi, true)
  }
  // A long, low run of flowers with candles between the bowls.
  for (const [u, k, n] of [[0, 0.72, 11], [-0.66, 0.56, 8], [0.66, 0.56, 8]]) {
    T.lathe(u, 0, 0.785, smooth([[0.1, 0], [0.17, 0.035], [0.205, 0.095], [0.19, 0.145], [0.165, 0.158], [0.15, 0.15], [0.12, 0.1], [0, 0.08]], 4).map(([a, b]) => [a * k, b * k]), travertine, 36)
    gardenRoses(T, u, 0, 0.785 + 0.15 * k, 0.29 * k, { blooms: n + 1, buds: n - 2 })
  }
  for (const s of sides) for (const [u, v, h] of [[0.32, 0.05, 0.3], [0.39, -0.06, 0.22], [1.0, 0.03, 0.26]]) taper(T, s * u, s * v, 0.785, h)
}
// The console between the two tables: it ties them together and holds the lamps, flowers and
// spare linen. Finished on both sides, since guests see it from either table.
// A fitted buffet between the two tables: drawers over panelled doors on both long sides, so
// each table is served from its own, with turned corner posts and a marble top.
function salonBuffet(cx, cy, facing = 0, low = false) {
  const F = at(cx, cy, facing),
    [w, d, z] = [2.64, 0.64, 0.93]
  F.solid(0, 0, w, d)
  F.box(0, 0, 0.05, w - 0.06, d - 0.06, 0.1, shade(tableWood, 0.94))
  F.box(0, 0, 0.112, w - 0.02, d - 0.02, 0.024, tableWood)
  F.box(0, 0, 0.5, w - 0.1, d - 0.1, 0.76, tableWood)
  for (const [h, o] of [[0.872, 0.05], [0.888, 0.024]]) F.box(0, 0, h, w - o, d - o, 0.017, shade(tableWood, 1.03))
  F.box(0, 0, z - 0.016, w + 0.05, d + 0.05, 0.032, marble)
  F.box(0, 0, z - 0.037, w + 0.022, d + 0.022, 0.012, marble)
  for (const s of sides)
    for (const t of sides)
      F.lathe(s * (w / 2 - 0.045), t * (d / 2 - 0.045), 0.124, [[0.04, 0], [0.04, 0.05], ...smooth([[0.034, 0.056], [0.026, 0.075], [0.036, 0.1], [0.027, 0.14], [0.034, 0.36], [0.027, 0.6], [0.036, 0.64], [0.026, 0.665], [0.034, 0.684]], 4), [0.04, 0.69], [0.04, 0.74]], tableWood, 24)
  const each = (w - 0.2) / 4
  for (const turn of [0, pi]) {
    const S = at(cx, cy, facing + turn),
      v = d / 2 - 0.05
    times(4, (k) => {
      const u = (k - 1.5) * each
      front(S, u, 0.785, each - 0.014, 0.15, v, tableWood, { pull: 'none' })
      S.cord([[u - 0.05, v + 0.022, 0.785], [u - 0.05, v + 0.046, 0.785], [u + 0.05, v + 0.046, 0.785], [u + 0.05, v + 0.022, 0.785]], 0.005, brass, 8)
      front(S, u, 0.41, each - 0.014, 0.56, v, tableWood, { pull: [k % 2 ? -1 : 1, 1] })
    })
  }
  for (const s of sides) front(at(cx, cy, facing + (s * pi) / 2), 0, 0.5, d - 0.2, 0.72, w / 2 - 0.05, tableWood, { pull: 'none' })
  // In the middle of the room everything on top stays low, so the fire and the mural show across it.
  if (low) {
    for (const s of sides) {
      dinnerware(F, s * 0.52, 0, z, 6, 0.13, false)
      tray(F, s * 0.98, 0, z, 0.4, 0.36)
      for (const a of sides) for (const b of sides) stem(F, s * 0.98 + a * 0.08, b * 0.075, z + 0.012, 1)
    }
    F.lathe(0, 0, z, smooth([[0.07, 0], [0.12, 0.025], [0.145, 0.065], [0.13, 0.1], [0.115, 0.11], [0.1, 0.1], [0, 0.06]], 4), travertine, 36)
    gardenRoses(F, 0, 0, z + 0.105, 0.19, { blooms: 11, buds: 8 })
    return
  }
  // Lamps and flowers, with plates and folded napkins ready for the next course.
  for (const s of sides) {
    lamp(F, s * 1.06, 0, z, 1.5)
    times(7, (k) => F.lathe(s * 0.62, 0.02, z + k * 0.012, plate(0.125), porcelain, 28))
    books(F, s * 0.36, 0, z, 2, { w: 0.25, cols: [covers[4], covers[1]], print: brass })
  }
  brassUrn(F, 0, 0, z, 1, 15)
}
// A wide-bowled champagne coupe.
function coupe(F, u, v, z) {
  F.lathe(u, v, z, [[0.032, 0], [0.03, 0.003], [0.005, 0.008], [0.0035, 0.03], [0.0035, 0.092], [0.01, 0.1], [0.036, 0.112], [0.046, 0.132], [0.047, 0.146]], clear, 28)
  F.lathe(u, v, z + 0.13, [[0.043, 0], [0, 0]], material('f1dfae'), 24)
}
// A round marble table on a slim brass column. High for a chair, or low for a sofa.
function marbleRound(F, u, v, R, z) {
  F.solid(u, v, R * 1.7, R * 1.7)
  F.lathe(u, v, 0, [[R * 0.62, 0], [R * 0.63, 0.006], [R * 0.62, 0.014], [R * 0.3, 0.022], ...smooth([[0.05, 0.05], [0.028, 0.1], [0.026, z * 0.5], [0.028, z - 0.11], [0.06, z - 0.05], [R * 0.5, z - 0.034]], 4)], brass, 40)
  F.lathe(u, v, z - 0.034, [[0, 0], [R - 0.022, 0], [R - 0.018, 0.006]], brass, 56)
  F.lathe(u, v, z - 0.026, [[R - 0.02, 0], [R - 0.003, 0.003], [R, 0.012], [R - 0.003, 0.023], [R - 0.01, 0.026], [0, 0.026]], marble, 64)
}
// Where guests gather before dinner: a sofa beneath the mural with two armchairs opposite, and a
// small table for two at each end of the wall.
function champagneCorner(cx, cy) {
  roomy(cx, cy, -pi / 2, { w: 2.3, seats: 3, col: linen, pillows: [[-0.78, 0.46, velvet, 0.2], [-0.5, 0.36, sprigPrint, 0.08], [0.78, 0.46, velvet, -0.2], [0.5, 0.36, sprigPrint, -0.08]] })
  for (const s of sides) swivelChair(cx + 2.12, cy + s * 0.64, pi / 2 + s * 0.2, sprigPrint, velvet)
  const F = at(cx + 1.08, cy)
  marbleRound(F, 0, 0, 0.45, 0.45)
  // Champagne on ice, four coupes and flowers.
  F.lathe(0.12, 0.2, 0.45, [[0.062, 0], [0.066, 0.004], ...smooth([[0.074, 0.05], [0.09, 0.13], [0.1, 0.19]], 3), [0.106, 0.194], [0.106, 0.2], [0.094, 0.2], [0.088, 0.16], [0, 0.16]], brass, 40)
  bottle(F, 0.13, 0.21, 0.5, 1, '4d5a34')
  for (const [u, v] of [[-0.24, 0.12], [-0.29, 0.0], [0.27, 0.02], [0.24, -0.1]]) coupe(F, u, v, 0.45)
  glassVase(F, -0.04, -0.17, 0.45, 0.62, 6)
  votive(F, -0.24, -0.22, 0.45)
  for (const s of sides) {
    const y = cy + s * 3.5,
      T = at(cx + 0.6, y)
    marbleRound(T, 0, 0, 0.33, 0.72)
    glassVase(T, -0.12, 0, 0.72, 0.42, 4)
    votive(T, -0.02, -0.17, 0.72)
    for (const t of sides) {
      coupe(T, 0.1, t * 0.15, 0.72)
      gameChair(cx + 0.64, y + t * 0.7, t > 0 ? pi - 0.22 : 0.22)
    }
    at(0, 0).light(cx + 0.9, y, 2.3, 0.7, 2.4)
  }
}
// A backgammon table with a game set out, and two chairs drawn up to it.
function backgammon(cx, cy, turn = 0) {
  const F = at(cx, cy, turn),
    [w, d, z] = [0.92, 0.74, 0.74]
  F.solid(0, 0, w, d)
  for (const s of sides)
    for (const t of sides)
      F.lathe(s * (w / 2 - 0.06), t * (d / 2 - 0.06), 0, [[0.014, 0], [0.016, 0.03], ...smooth([[0.02, 0.05], [0.015, 0.07], [0.022, 0.3], [0.03, 0.5], [0.021, 0.54], [0.031, 0.57]], 4), [0.031, 0.68]], tableWood, 18)
  F.box(0, 0, 0.665, w - 0.07, d - 0.07, 0.09, tableWood)
  F.box(0, 0, z - 0.018, w, d, 0.018, tableWood)
  F.box(0, 0, z - 0.004, w - 0.02, d - 0.02, 0.01, tableWood)
  for (const s of sides) F.ball(0, s * (d / 2 - 0.028), 0.665, 0.011, 0.011, 0.011, brass, 10)
  // The board: an ivory leather field, a raised wood frame with a brass line, and a bar down the middle.
  const [B, D, mid] = [0.3, 0.238, 0.021],
    top = z + 0.004
  F.box(0, 0, top, 2 * B, 2 * D, 0.004, material('fffaee', 6))
  for (const s of sides) {
    F.box(0, s * (D + 0.014), top + 0.004, 2 * B + 0.056, 0.028, 0.022, shade(tableWood, 0.9))
    F.box(s * (B + 0.014), 0, top + 0.004, 0.028, 2 * D, 0.022, shade(tableWood, 0.9))
    F.box(0, s * (D + 0.002), top + 0.005, 2 * B, 0.004, 0.022, brass)
    F.box(s * (B + 0.002), 0, top + 0.005, 0.004, 2 * D, 0.022, brass)
  }
  F.box(0, 0, top + 0.004, 2 * mid, 2 * D, 0.018, shade(tableWood, 0.9))
  const on = top + 0.0042,
    step = (B - mid) / 6
  // Points are numbered as in play: 1 to 12 along the near side, 13 to 24 along the far side.
  const spot = (n) => {
    const k = n > 12 ? 25 - n : n,
      u = k < 7 ? mid + (6.5 - k) * step : -mid - (k - 6.5) * step
    return [u, n > 12 ? 1 : -1]
  }
  times(24, (i) => {
    const [u, s] = spot(i + 1)
    F.sheet(1, 1, (p, q) => {
      const [m, n] = [p, q].map((k) => Math.min(1, Math.max(0, k)))
      return [u + (m - 0.5) * step * 0.94 * (1 - n * 0.98), s * (D - 0.004 - 0.19 * n), on]
    }, i % 2 ? material('68704d', 6) : camel, () => [0, 0, 1])
  })
  const disc = (u, v, h, col) => F.lathe(u, v, h, [[0.0195, 0], [0.0205, 0.002], [0.0205, 0.007], [0.0185, 0.009], [0.012, 0.0075], [0, 0.0075]], col, 18)
  // The opening layout, a few moves in.
  for (const [col, men] of [[porcelain, { 24: 2, 13: 4, 8: 3, 6: 4, 5: 2 }], [material('3f4630', 6), { 1: 2, 12: 4, 17: 3, 19: 4, 18: 2 }]])
    for (const n in men) times(men[n], (k) => {
      const [u, s] = spot(+n)
      disc(u, s * (D - 0.026 - k * 0.0412), on, col)
    })
  for (const [u, v, r] of [[0.13, 0.015, 0.4], [0.165, -0.012, -0.3]]) F.box(u, v, on + 0.0065, 0.013, 0.013, 0.013, porcelain, r)
  // Leather dice cups, and a drink for each player.
  for (const s of sides) {
    F.lathe(s * (w / 2 - 0.062), s * 0.2, z + 0.001, [[0.031, 0], [0.036, 0.004], [0.038, 0.085], [0.034, 0.087], [0.031, 0.01], [0, 0.008]], camel, 20)
    tumbler(F, s * (w / 2 - 0.062), -s * 0.22, z + 0.001)
  }
  for (const s of sides) {
    const [x, y] = F.spot(0, s * 0.74)
    gameChair(x - here(0), y, turn + (s > 0 ? pi : 0))
  }
}
function roundDining(cx, cy) {
  const T = at(cx, cy),
    R = 1.12
  T.solid(0, 0, 1.75, 1.75)
  pedestal(T)
  T.lathe(0, 0, 0.7, [[R - 0.1, 0.004], ...smooth([[R - 0.045, 0.006], [R - 0.02, 0.014], [R - 0.014, 0.026]], 3), [R - 0.012, 0.032], ...smooth([[R - 0.004, 0.036], [R, 0.05], [R - 0.003, 0.068], [R - 0.014, 0.082]], 4), [R - 0.03, 0.085], [0, 0.085]], tableWood, 120)
  times(10, (i) => {
    const t = ((i + 0.5) / 10) * 2 * pi,
      P = at(cx, cy, t)
    setting(P, 0.885, 0, 1)
    tallChair(cx + Math.cos(t) * 1.44, cy + Math.sin(t) * 1.44, t + pi / 2)
  })
  // Flowers in a low stone bowl, with candles around it.
  T.lathe(0, 0, 0.785, smooth([[0.1, 0], [0.17, 0.035], [0.205, 0.095], [0.19, 0.145], [0.165, 0.158], [0.15, 0.15], [0.12, 0.1], [0, 0.08]], 4), travertine, 40)
  hydrangeas(T, 0, 0, 0.7, 0.98, 17, { vase: false, tones: creamTones, core: 0.96, full: 1.14, florets: 190 })
  branches(T, 0, 0, 0.86, 0.42, false)
  for (const [t, r, h] of [[0.5, 0.36, 0.3], [0.85, 0.42, 0.22], [2.6, 0.37, 0.27], [2.95, 0.42, 0.2], [4.7, 0.36, 0.3], [5.05, 0.42, 0.22]]) taper(T, Math.cos(t) * r, Math.sin(t) * r, 0.785, h)
}
const bulbs = material('fff0d2', 4)
const herringbone = material('f7f1e4', 28)
const times11 = [0.04, 0.14, 0.2, 0.28, 0.36, 0.44, 0.5, 0.56, 0.64, 0.72, 0.8, 0.86, 0.96]

// ---- Fireplace ----
// Stone surround on a panelled chimney breast. The fire itself is drawn by the shader.
// After the surround image: one broad rolled moulding, mitred round the opening on
// plain plinths, with a deep swept cornice above and a thick stone hearth below.
const ROLL = [[0, 0.02], [0, 0.055], [0.02, 0.055], [0.022, 0.078], [0.036, 0.09], [0.042, 0.104], [0.056, 0.138], [0.082, 0.168], [0.116, 0.186], [0.15, 0.19], [0.186, 0.182], [0.218, 0.162], [0.24, 0.136], [0.25, 0.122], [0.262, 0.122], [0.264, 0.146], [0.35, 0.146], [0.35, 0]]
const SWEEP = [[0, 0.146], [0.014, 0.146], [0.016, 0.158], [0.034, 0.184], [0.06, 0.196], [0.086, 0.186], [0.102, 0.164], [0.108, 0.152], [0.124, 0.152], [0.126, 0.166], [0.146, 0.166], [0.148, 0.176], [0.172, 0.182], [0.202, 0.202], [0.232, 0.24], [0.252, 0.284], [0.258, 0.3], [0.262, 0.312], [0.31, 0.318]]
// After the Salon image: fluted side columns, a carved frieze and a herringbone inner border.
function mantel(F, u, v0, ow, oh, base, top, stone) {
  const [slip, mid, cw] = [ow + 0.18, ow + 0.335, 0.27],
    [z0, z1] = [base + 0.24, oh + 0.14]
  const chevron = shade(stone, 1.05)
  for (const s of sides) {
    F.box(u + (s * (ow + slip)) / 2, v0 + 0.02, (base + z1 + 0.06) / 2, slip - ow, 0.04, z1 + 0.06 - base, chevron)
    F.box(u + s * (ow + 0.008), v0 + 0.028, (base + oh) / 2, 0.016, 0.056, oh - base, stone)
    const c = u + s * mid
    F.box(c, v0 + 0.06, (base + (oh + 0.21)) / 2, cw + 0.04, 0.12, (oh + 0.21) - base, stone)
    // Plinth, shaft with rounded flutes, and capital.
    F.box(c, v0 + 0.085, base + 0.085, cw + 0.07, 0.17, 0.17, stone)
    for (const [z, d, h] of [[base + 0.185, 0.155, 0.03], [base + 0.212, 0.143, 0.024]]) F.box(c, v0 + d / 2, z, cw + 0.04 + (d - 0.13), d, h, stone)
    const n = 5,
      each = (cw - 0.03) / n
    F.sheet(90, 40, (i, j) => {
      const a = (i - 0.5) * cw,
        z = z0 + (z1 - z0) * j,
        t = (a + (cw - 0.03) / 2) / each,
        q = t > 0 && t < n ? (t % 1) * 2 - 1 : 1,
        r = each * 0.41,
        x = (Math.abs(q) * each) / 2,
        e = Math.max(0, z0 + 0.05 + r - z, z - (z1 - 0.05 - r)),
        deep = Math.sqrt(Math.max(0, 1 - (x * x + e * e) / (r * r)))
      return [c + a, v0 + 0.136 - 0.017 * deep, z]
    }, stone, () => [0, 1, 0])
    for (const e of sides) F.box(c + (e * cw) / 2, v0 + 0.067, (z0 + z1) / 2, 0.004, 0.135, z1 - z0, stone)
    for (const [z, d, h] of [[oh + 0.147, 0.145, 0.018], [oh + 0.17, 0.155, 0.03], [oh + 0.196, 0.168, 0.026]]) F.box(c, v0 + d / 2, z, cw + 0.03 + (d - 0.14) * 2, d, h, stone)
  }
  F.box(u, v0 + 0.02, (oh + (oh + 0.21)) / 2, 2 * slip, 0.04, (oh + 0.21) - oh, chevron)
  F.box(u, v0 + 0.028, oh + 0.008, 2 * ow + 0.032, 0.056, 0.016, stone)
  // Frieze: a raised panel between two rosettes.
  const h = top - (oh + 0.208),
    z = (oh + 0.208) + h / 2
  F.box(u, v0 + 0.06, z, 2 * (mid + cw / 2) + 0.04, 0.12, h, stone)
  F.box(u, v0 + 0.0675, oh + 0.221, 2 * mid - cw - 0.04, 0.135, 0.026, stone)
  const half = mid - cw / 2 - 0.08
  for (const s of sides) {
    F.box(u, v0 + 0.125, z + 0.012 + s * 0.055, 2 * half, 0.012, 0.012, stone)
    F.box(u + s * (half - 0.006), v0 + 0.125, z + 0.012, 0.012, 0.012, 0.11, stone)
    F.box(u + s * mid, v0 + 0.07, z, cw + 0.04, 0.14, h, stone)
  }
  const petal = (x, y, a, w, l) => F.ball(x + Math.cos(a) * l * 0.5, v0 + y, z + 0.004 + Math.sin(a) * l * 0.5, Math.abs(Math.cos(a)) * l * 0.5 + w * 0.5, 0.012, Math.abs(Math.sin(a)) * l * 0.5 + w * 0.5, stone, 12)
  for (const [x, y] of [[-mid, 0.14], [0, 0.122], [mid, 0.14]]) {
    times(8, (i) => petal(u + x, y, (i * pi) / 4, 0.024, 0.062))
    F.ball(u + x, v0 + y + 0.006, z + 0.004, 0.017, 0.015, 0.017, stone, 14)
    if (!x) for (const s of sides) times(4, (i) => F.ball(u + s * (0.1 + i * 0.056), v0 + y, z + 0.004 + (i % 2 ? 0.014 : -0.01), 0.032 - i * 0.004, 0.011, 0.014, stone, 12))
  }
}
// One tall piece of furniture on each side of the Salon fire: deep cupboards and drawers under
// a stone top, arched display shelves above, and fluted pilasters carrying the shared crown.
function pilaster(F, c, v, z0, z1, w = 0.2, mill = salonMill) {
  const d = 0.05,
    n = 4,
    each = (w - 0.036) / n
  F.box(c, v + d / 2 + 0.008, z0 + 0.07, w + 0.03, d + 0.016, 0.14, mill)
  F.box(c, v + d / 2 + 0.004, z0 + 0.152, w + 0.014, d + 0.008, 0.024, mill)
  F.sheet(72, 14, (i, j) => {
    const a = (i - 0.5) * w,
      t = (a + (w - 0.036) / 2) / each,
      q = t > 0 && t < n ? (((t % 1) * 2 - 1) / 0.8) : 1
    return [c + a, v + d - 0.013 * Math.sqrt(Math.max(0, 1 - q * q)), z0 + 0.16 + (z1 - 0.13 - z0 - 0.16) * j]
  }, mill, () => [0, 1, 0])
  for (const s of sides) F.sheet(1, 14, (i, j) => [c + (s * w) / 2, v + d * i, z0 + 0.16 + (z1 - 0.29 - z0) * j], mill, () => [s, 0, 0])
  for (const [z, o, h] of [[z1 - 0.12, 0.006, 0.02], [z1 - 0.07, 0.002, 0.08], [z1 - 0.022, 0.012, 0.022], [z1 - 0.006, 0.02, 0.016]]) F.box(c, v + (d + o) / 2, z, w + 2 * o, d + o, h, mill)
}
// Painted the Library's green, so the two fireplace walls read as a pair.
function hearthCabinet(F, u, w, set, mill = libraryGreen) {
  const [back, face, deep] = [0.215, 0.44, 0.62],
    [half, base, spring] = [0.6, 1.0, 2.3],
    head = 3.24,
    arc = (a) => [u - Math.cos(a) * half, spring + Math.sin(a) * half]
  F.solid(u, deep / 2, w, deep)
  feature(F, 'gap', u, FACE, w, 0, 3.4)
  // Cupboards: a row of drawers over four panelled doors, on a stepped plinth.
  F.box(u, (0.08 + deep) / 2 - 0.012, 0.52, w - 0.01, deep - 0.104, 0.9, mill)
  F.box(u, (0.08 + deep) / 2, 0.065, w + 0.02, deep - 0.06, 0.13, mill)
  F.box(u, (0.08 + deep) / 2, 0.142, w + 0.004, deep - 0.075, 0.024, mill)
  const each = (w - 0.1) / 4
  times(4, (i) => {
    const c = u + (i - 1.5) * each
    front(F, c, 0.855, each - 0.012, 0.18, deep - 0.024, mill, { pull: 'none' })
    F.lathe(c, deep + 0.012, 0.855, [[0, 0]], brass, 6)
    F.cord([[c - 0.055, deep, 0.855], [c - 0.055, deep + 0.026, 0.855], [c + 0.055, deep + 0.026, 0.855], [c + 0.055, deep, 0.855]], 0.0055, brass, 8)
    front(F, c, 0.455, each - 0.012, 0.58, deep - 0.024, mill, { pull: [i % 2 ? -1 : 1, 1] })
  })
  F.box(u, (0.08 + deep) / 2 + 0.015, 0.962, w + 0.02, deep - 0.05, 0.024, mill)
  F.box(u, (0.08 + deep) / 2 + 0.02, 0.987, w + 0.05, deep - 0.03, 0.03, marble)
  // The arched upper part.
  for (const s of sides) {
    F.box(u + (s * (half + w / 2)) / 2, (0.08 + face) / 2, (base + 3.86) / 2, w / 2 - half, face - 0.082, 3.86 - base, mill)
    F.sheet(8, 30, (i, j) => [u + s * (half + (w / 2 - half) * i), face + 0.001, base + (3.1 - base) * j], mill, () => [0, 1, 0])
    F.box(u + s * half, (back + face) / 2, (base + spring) / 2, 0.004, face - back, spring - base, showcase)
    pilaster(F, u + s * (w / 2 - 0.12), face, base + 0.002, head, 0.2, mill)
  }
  F.sheet(44, 12, (i, j) => {
    const [x, z] = arc(i * pi)
    return [x, face + 0.001, z + (3.1 - z) * j]
  }, mill, () => [0, 1, 0])
  F.sheet(36, 6, (i, j) => [u + (i - 0.5) * w, face + 0.001, 3.1 + 0.76 * j], mill, () => [0, 1, 0])
  F.box(u, (0.08 + face) / 2, 3.46, 2 * half, face - 0.082, 0.8, mill)
  F.sheet(44, 3, (i, j) => {
    const [x, z] = arc(i * pi)
    return [x, back + (face - back) * j, z]
  }, showcase, (i, j, p) => [u - p[0], 0, spring - p[2]])
  F.sheet(12, 24, (i, j) => [u + (i - 0.5) * 2 * half, back, base + (spring - base) * j], showcase, () => [0, 1, 0])
  F.sheet(44, 8, (i, j) => {
    const [x, z] = arc(i * pi)
    return [u + (x - u) * j, back, spring + (z - spring) * j]
  }, showcase, () => [0, 1, 0])
  // Moulded casing and a keystone.
  const ring = (g, i) => (i < 0.2 ? [u - half - g, base + ((spring - base) * i) / 0.2] : i > 0.8 ? [u + half + g, base + ((spring - base) * (1 - i)) / 0.2] : [u - Math.cos(((i - 0.2) / 0.6) * pi) * (half + g), spring + Math.sin(((i - 0.2) / 0.6) * pi) * (half + g)])
  const steps = [[0, 0], [0, 0.022], [0.04, 0.022], [0.046, 0.03], [0.064, 0.036], [0.076, 0.03], [0.079, 0]]
  for (let k = 1; k < steps.length; k++) {
    const [[g0, d0], [g1, d1]] = [steps[k - 1], steps[k]]
    F.sheet(70, 1, (i, j) => {
      const [x, z] = ring(g0 + (g1 - g0) * j, Math.min(1, Math.max(0, i)))
      return [x, face + d0 + (d1 - d0) * j, z]
    }, mill, (i, j, p) => {
      const o = d0 - d1,
        [x, z] = [p[0] - u, Math.max(0, p[2] - spring)],
        r = Math.hypot(x, z) || 1
      return [(x / r) * o, g1 - g0 + 0.001, (z / r) * o]
    })
  }
  F.box(u, face + 0.026, spring + half + 0.05, 0.085, 0.052, 0.15, mill)
  // Frieze and crown, in line with the chimney breast.
  for (const [z, d, h] of [[3.262, 0.062, 0.04], [3.292, 0.074, 0.02]]) F.box(u, (face + d) / 2, z, w + 0.02, face + d, h, mill)
  for (const [z, d, h] of [[3.47, 0.066, 0.05], [3.62, 0.09, 0.06], [3.7, 0.14, 0.05], [3.77, 0.19, 0.06], [3.84, 0.23, 0.08]]) F.box(u, (face + d) / 2, z, w + 2 * d, face + d, h, mill)
  // Shelves, each with a hidden line of light, and a small lamp in the crown of the arch.
  const v = 0.33,
    row = 0.42
  times(4, (r) => {
    const z = base + 0.004 + r * row
    if (r) {
      F.box(u, (back + face) / 2 - 0.006, z - 0.015, 2 * half - 0.006, face - back - 0.012, 0.03, mill)
      F.box(u, back + 0.012, z - 0.036, 2 * half - 0.05, 0.012, 0.01, glow)
    }
    for (const s of sides) F.light(u + s * 0.3, face - 0.03, z + 0.33, 0.34, 1.15)
    archRow(F, u, v, z, (r + set) % 4)
  })
  F.light(u, face - 0.04, spring + 0.4, 0.55, 1.6)
  F.lathe(u, 0.33, spring + half - 0.03, [[0.035, 0], [0.035, 0.03]], brass, 20)
  F.lathe(u, 0.33, spring + half - 0.029, [[0, 0], [0.028, 0]], glow, 20)
  F.light(u, deep + 0.55, 1.5, 0.4, 2)
}
function archRow(F, u, v, z, k) {
  if (k === 0) {
    bookRow(F, u - 0.42, u - 0.06, v - 0.005, z, 0.36)
    ivy(F, u + 0.24, v - 0.01, z, 1.05)
  } else if (k === 1) {
    jar(F, u - 0.27, v, z, 0.8)
    candle(F, u + 0.02, v, z, 0.04, 0.11, { lit: true })
    const t = books(F, u + 0.29, v, z, 3, { w: 0.24, cols: [covers[4], covers[1], covers[7]], print: brass })
    F.lathe(u + 0.29, v, t, plate(0.055), brass, 24)
  } else if (k === 2) {
    const t = books(F, u - 0.26, v, z, 2, { w: 0.26, cols: [covers[1], covers[4]], print: brass })
    bowlOnShelf(F, u - 0.26, v, t, travertine)
    bookRow(F, u + 0.06, u + 0.4, v - 0.005, z, 0.36)
  } else {
    F.lathe(u - 0.26, v, z, smooth([[0.04, 0], [0.075, 0.05], [0.07, 0.13], [0.03, 0.19], [0.036, 0.215]], 4), agedBrass, 26)
    candle(F, u, v, z, 0.045, 0.09, { lit: true })
    jar(F, u + 0.26, v, z, 0.95)
  }
}
// Two rings of glowing alabaster panels on a brass frame.
function alabaster(x, y, z) {
  const F = at(x, y),
    panel = material('f8e9d0', 34)
  for (const [r, n, h, drop, pw] of [[0.62, 24, 0.36, 0, 0.142], [0.46, 18, 0.3, 0.13, 0.138]]) {
    times(n, (i) => {
      const a = ((i + (drop ? 0.5 : 0)) / n) * 2 * pi
      const P = at(x - Math.sin(a) * r, y + Math.cos(a) * r, a)
      P.padded(0, 0, z + h / 2 - drop, pw, 0.022, h, shade(panel, vary(0.95, 1.02)), 0, 0.13)
      P.ball(0, 0.014, z + h - drop - 0.032, 0.009, 0.007, 0.009, brass, 8)
    })
    F.lathe(0, 0, z + h - drop - 0.045, [[r - 0.024, 0], [r - 0.014, 0], [r - 0.014, 0.022], [r - 0.024, 0.022], [r - 0.024, 0]], brass, 60)
  }
  times(4, (i) => {
    const a = (i * pi) / 2 + pi / 4
    F.cord([[0, 0, z + 0.46], [Math.cos(a) * 0.3, Math.sin(a) * 0.3, z + 0.4], [Math.cos(a) * 0.602, Math.sin(a) * 0.602, z + 0.326]], 0.008, brass, 8)
    F.cord([[Math.cos(a) * 0.3, Math.sin(a) * 0.3, z + 0.4], [Math.cos(a) * 0.442, Math.sin(a) * 0.442, z + 0.136]], 0.006, brass, 6)
  })
  F.lathe(0, 0, z + 0.4, smooth([[0, 0], [0.035, 0.02], [0.045, 0.06], [0.02, 0.1], [0.014, 0.14]], 3), brass, 24)
  F.cord([[0, 0, z + 0.5], [0, 0, 3.86]], 0.013, brass, 12)
  F.lathe(0, 0, 3.815, [[0.012, 0], [0.05, 0.006], [0.08, 0.02], [0.082, 0.05]], brass, 28)
  F.light(0, 0, z - 0.28, 5.4, 5.6)
}
// Real logs on a brass grate, with embers beneath.
function woodpile(F, u, v, z, ow) {
  const k = ow / 0.8
  const log = (a, b, r) => {
    F.cord([a, [0, 1, 2].map((i) => (a[i] + b[i]) / 2 + (i === 2 ? 0.012 : 0.006)), b], r, bark, 14)
    for (const [p, q] of [[a, b], [b, a]]) {
      const d = [0, 1, 2].map((i) => p[i] - q[i]),
        n = Math.hypot(...d)
      const e = d.map((c) => c / n),
        h = Math.hypot(e[0], e[1]),
        [a1, b1] = [[-e[1] / h, e[0] / h, 0], [(-e[2] * e[0]) / h, (-e[2] * e[1]) / h, h]]
      F.sheet(16, 2, (i, j) => p.map((c, k) => c + e[k] * 0.002 + (a1[k] * Math.cos(i * 2 * pi) + b1[k] * Math.sin(i * 2 * pi)) * r * j), cutWood, () => e)
    }
  }
  for (const t of [-0.1, 0, 0.1]) F.cord([[u - 0.42 * k, v + t, z + 0.09], [u + 0.42 * k, v + t, z + 0.09]], 0.009, iron, 6)
  for (const s of sides) for (const t of [-0.1, 0.1]) F.cord([[u + s * 0.36 * k, v + t, z], [u + s * 0.36 * k, v + t, z + 0.09]], 0.009, iron, 6)
  log([u - 0.44 * k, v - 0.08, z + 0.165], [u + 0.4 * k, v - 0.05, z + 0.17], 0.068)
  log([u - 0.4 * k, v + 0.09, z + 0.16], [u + 0.45 * k, v + 0.08, z + 0.16], 0.062)
  log([u - 0.33 * k, v + 0.05, z + 0.285], [u + 0.3 * k, v - 0.05, z + 0.275], 0.058)
  log([u - 0.12 * k, v + 0.06, z + 0.3], [u + 0.34 * k, v - 0.03, z + 0.4], 0.044)
  times(26, (i) => F.ball(u + vary(-0.36, 0.36) * k, v + vary(-0.12, 0.14), z + 0.018, 0.026, 0.024, 0.017, i % 3 ? ember : bark, 8))
}
function fireplace(F, u, { stone, breast, w = 2.36, carved = false, grand = false, wide = false }) {
  const v0 = grand ? 0.6 : wide || carved ? 0.56 : 0.44,
    [ow, oh, base] = grand ? [0.82, 1.62, 0.46] : wide ? [0.8, 1.24, 0.1] : carved ? [0.76, 1.12, 0.1] : [0.6, 1.14, 0.1],
    lintel = grand ? 1.72 : wide ? 1.34 : carved ? 1.26 : 1.2,
    deep = v0 - 0.06,
    L = ROLL.at(-1)[0],
    out = carved ? ow + 0.49 : ow + L,
    top = oh + L + (carved ? 0.08 : 0)
  F.solid(u, 0.25, w + 0.02, 0.5)
  if (grand) F.solid(u, (v0 + 0.84) / 2, w - 0.02, v0 + 0.84)
  else F.solid(u, 0.7, 2 * out + 0.26, 0.56)
  for (const s of sides) F.box(u + (s * (w / 2 + ow + 0.02)) / 2, (v0 + 0.08) / 2, lintel / 2, w / 2 - ow - 0.02, v0 - 0.08, lintel, breast)
  F.box(u, (v0 + 0.08) / 2, (lintel + 3.46) / 2, w, v0 - 0.08, 3.48 - lintel, breast)
  // The crown turns out around the breast.
  for (const [z, d, h] of [[3.47, 0.03, 0.05], [3.62, 0.09, 0.06], [3.7, 0.14, 0.05], [3.77, 0.19, 0.06], [3.84, 0.23, 0.08]]) F.box(u, (v0 + d) / 2, z, w + 2 * d, v0 + d, h, breast === ivoryWall ? mill : breast)
  for (const s of sides) {
    const [a, b] = [ow + 0.1, w / 2]
    F.sheet(8, 34, (i, j) => [u + s * (a + (b - a) * i), v0 + 0.0015, 3.45 * j], breast, () => [0, 1, 0])
    if (grand || wide || carved) continue
    F.box(u + s * (w / 2 - 0.09), v0 + 0.006, 2.62, 0.024, 0.016, 1.48, breast)
    F.box(u, v0 + 0.006, s < 0 ? 1.88 : 3.36, w - 0.18, 0.016, 0.024, breast)
  }
  F.sheet(20, 24, (i, j) => [u + (i * 2 - 1) * (ow + 0.1), v0 + 0.0015, lintel + 0.05 + (3.4 - lintel) * j], breast, () => [0, 1, 0])
  // Firebox with splayed herringbone cheeks.
  F.box(u, 0.245, (base + oh) / 2, 2 * ow + 0.02, 0.02, oh - base + 0.02, material('b76128', 11))
  for (const s of sides) F.sheet(5, 9, (i, j) => [u + s * (ow - 0.12 + 0.12 * i), 0.255 + (v0 - 0.225) * i, base + (oh - base) * j], firebrick, () => [-s, 0.2, 0])
  F.box(u, 0.05 + deep / 2, oh + 0.03, 2 * ow + 0.04, deep, 0.06, soot)
  F.box(u, 0.05 + deep / 2, base, 2 * ow + 0.04, deep, 0.05, firebrick)
  woodpile(F, u, 0.4, base + 0.025, ow)
  if (carved) mantel(F, u, v0, ow, oh, base, top, stone)
  // The rolled surround.
  const foot = base + 0.2
  for (let k = carved ? 99 : 1; k < ROLL.length; k++) {
    const [t0, d0] = ROLL[k - 1],
      [t1, d1] = ROLL[k]
    const mix = (j) => [t0 + (t1 - t0) * j, v0 + d0 + (d1 - d0) * j]
    for (const s of sides)
      F.sheet(1, 6, (j, i) => {
        const [t, v] = mix(j)
        return [u + s * (ow + t), v, foot + (oh + t - foot) * i]
      }, stone, () => [s * (d0 - d1), t1 - t0, 0])
    F.sheet(1, 8, (j, i) => {
      const [t, v] = mix(j)
      return [u + (i * 2 - 1) * (ow + t), v, oh + t]
    }, stone, () => [0, t1 - t0, d0 - d1])
  }
  if (!carved) for (const s of sides) F.box(u + s * (ow + L / 2), v0 + 0.1, (base + foot) / 2, L + 0.02, 0.21, foot - base + 0.004, stone)
  // The cornice returns to the wall at both ends.
  for (let k = 1; k < SWEEP.length; k++) {
    const [h0, d0] = SWEEP[k - 1],
      [h1, d1] = SWEEP[k]
    const mix = (j) => [top + h0 + (h1 - h0) * j, d0 + (d1 - d0) * j]
    F.sheet(8, 1, (i, j) => {
      const [z, d] = mix(j)
      return [u + (i * 2 - 1) * (out + d - 0.146), v0 + d, z]
    }, stone, () => [0, h1 - h0, d0 - d1])
    for (const s of sides)
      F.sheet(2, 1, (i, j) => {
        const [z, d] = mix(j)
        return [u + s * (out + d - 0.146), v0 + d * i, z]
      }, stone, () => [s * (h1 - h0), 0, d0 - d1])
  }
  const [rise, reach] = SWEEP.at(-1),
    shelf = top + rise
  F.sheet(6, 2, (i, j) => [u + (i * 2 - 1) * (out + reach - 0.146), v0 + reach * j, shelf], stone, () => [0, 0, 1])
  if (grand) {
    // A raised stone hearth, chair height and deep enough to sit on, with a cushion at each end.
    const [half, front, z0, z1] = [w / 2 - 0.04, v0 + 0.74, 0.092, base - 0.072]
    F.sheet(16, 4, (i, j) => [u + (i * 2 - 1) * half, front, z0 + (z1 - z0) * j], stone, () => [0, 1, 0])
    for (const s of sides) F.sheet(5, 4, (i, j) => [u + s * half, v0 + 0.74 * i, z0 + (z1 - z0) * j], stone, () => [s, 0, 0])
    F.box(u, v0 + 0.33, base - 0.035, w - 0.01, 1, 0.07, shade(stone, 1.03))
    F.box(u, v0 + 0.3, 0.045, w - 0.04, 0.92, 0.09, stone)
    for (const s of sides) F.padded(u + s * 1.14, v0 + 0.56, base + 0.045, 0.86, 0.46, 0.09, sprigPrint, 0, 0.16)
  } else F.box(u, v0 + 0.26, base / 2, 2 * out + 0.32, 0.8, base, stone)
  // Andirons and grate.
  for (const s of sides) {
    const c = u + s * (ow - 0.18)
    F.lathe(c, 0.38, base + 0.025, [[0.04, 0], [0.02, 0.02], [0.013, 0.1], [0.026, 0.15], [0.012, 0.19], [0.016, 0.27], [0, 0.275]], brass, 14)
    F.ball(c, 0.38, base + 0.325, 0.03, 0.03, 0.03, brass, 14)
  }
  F.cord([[u - ow + 0.16, 0.38, base + 0.1], [u + ow - 0.16, 0.38, base + 0.1]], 0.009, iron, 6)
  F.light(u, v0 + (grand ? 1.3 : 1.05), base + 0.45, grand ? 1.9 : 1.25, grand ? 4.4 : 3.6)
  for (const s of sides) F.light(u + s * 0.3, 0.42, base + 0.42, 0.55, 1.8)
  if (grand) for (const s of sides) F.light(u + s * 0.75, 2.1, 0.5, 1, 1.9)
  return { shelf, v: v0 }
}
function taper(F, u, v, z, h = 0.26, lit = true) {
  F.lathe(u, v, z, [[0.05, 0], [0.052, 0.012], [0.03, 0.02], ...smooth([[0.013, 0.035], [0.02, 0.06], [0.011, 0.09], [0.015, h * 0.7], [0.011, h - 0.03]], 3), [0.03, h - 0.02], [0.028, h - 0.012], [0.015, h - 0.01], [0.015, h]], brass, 18)
  F.lathe(u, v, z + h - 0.005, [[0.0115, 0], [0.0095, 0.235], [0, 0.24]], wax, 10)
  if (lit) F.lathe(u, v, z + h + 0.236, [[0.002, 0], [0.008, 0.012], [0.006, 0.026], [0, 0.05]], glow, 8)
}
// Gilt frame round a landscape, with a brass picture light above.
function landscape(F, u, v, { z = 2.67, w = 1.44, h = 1.04, lamp = true } = {}) {
  F.box(u, v + 0.02, z, w, 0.03, h, material('ffffff', 13))
  for (const [k, t, d] of [[0, 0.03, 0.05], [0.026, 0.034, 0.07], [0.052, 0.022, 0.055]])
    for (const s of sides) {
      F.box(u + s * (w / 2 + k), v + d / 2, z, t, d, h + 2 * k + t, k === 0.026 ? brass : agedBrass)
      F.box(u, v + d / 2, z + s * (h / 2 + k), w + 2 * k, d, t, k === 0.026 ? brass : agedBrass)
    }
  if (!lamp) return void F.light(u, v + 0.6, z + 0.2, 0.7, 2.2)
  F.cord([[u - 0.3, v + 0.15, 3.33], [u + 0.3, v + 0.15, 3.33]], 0.022, agedBrass, 14)
  F.cord([[u - 0.28, v + 0.15, 3.306], [u + 0.28, v + 0.15, 3.306]], 0.01, glow, 8)
  for (const s of sides) F.cord([[u + s * 0.12, v, 3.3], [u + s * 0.12, v + 0.06, 3.38], [u + s * 0.12, v + 0.13, 3.35]], 0.007, agedBrass, 8)
  F.light(u, v + 0.35, 3.05, 0.8, 1.8)
}
// Gilt overmantel mirror with a shaped top and a small carved crest.
function overmantel(F, u, v, z0) {
  const half = 0.52,
    spring = z0 + 1.02,
    top = (a) => spring + 0.24 * Math.max(0, Math.cos((a * pi) / 2)) ** 0.8 - 0.05 * Math.sin(Math.min(1, Math.abs(a)) * pi) ** 2
  F.sheet(30, 6, (i, j) => {
    const a = i * 2 - 1
    return [u + a * half, v + 0.03, z0 + 0.04 + (top(a) - z0 - 0.04) * j]
  }, mirror, () => [0, 1, 0])
  const edge = [[u - half, v + 0.035, z0 + 0.03], [u - half, v + 0.035, (z0 + spring) / 2]]
  times(27, (i) => edge.push([u + (i / 13 - 1) * half, v + 0.035, top(i / 13 - 1)]))
  edge.push([u + half, v + 0.035, (z0 + spring) / 2], [u + half, v + 0.035, z0 + 0.03], [u, v + 0.035, z0 + 0.03], [u - half, v + 0.035, z0 + 0.03])
  F.cord(edge, 0.03, agedBrass, 10)
  F.cord(edge.map(([a, b, c]) => [u + (a - u) * 0.955, b + 0.02, c - (c > spring - 0.1 ? 0.025 : -0.02)]), 0.009, brass, 6)
  times(9, (i) => {
    const t = i / 4 - 1
    F.blade(u + t * 0.03, v + 0.055, top(0) + 0.0, 0.17 - 0.08 * Math.abs(t), 0.06, t < 0 ? pi : 0, 0.55 + 1.6 * (1 - Math.abs(t)), brass)
  })
  F.ball(u, v + 0.06, top(0) + 0.045, 0.04, 0.02, 0.05, brass, 14)
}

// ---- Shelves ----
const covers = ['d9c7a6', 'efe6d3', 'b79a74', 'cbb48f', 'f4eee0', '8f6f55', '8a6f4a', 'e2d3b6', '6b7355'].map((h) => material(h))
function bookRow(F, a, b, v, z, tall) {
  let u = a
  while (u < b - 0.05) {
    // Books run in short sets, as a collected library would.
    const col = covers[Math.floor(vary(0, 8.99))],
      h = vary(0.6, 0.88) * tall,
      w = vary(0.026, 0.046),
      n = Math.floor(vary(2, 7))
    for (let i = 0; i < n && u < b - w; i++) {
      const k = h * vary(0.985, 1.01)
      F.box(u + w / 2, v, z + k / 2, w - 0.003, 0.19, k, shade(col, vary(0.93, 1.05)))
      for (const q of [0.2, 0.78]) F.box(u + w / 2, v + 0.0955, z + k * q, w - 0.004, 0.0025, 0.006, brass)
      u += w
    }
  }
}
function ivy(F, u, v, z, k = 1) {
  F.lathe(u, v, z, [[0.045, 0], [0.065, 0.08], [0.068, 0.085], [0.058, 0.085], [0, 0.07]].map(([r, h]) => [r * k, h * k]), travertine, 18)
  times(8, (i) => {
    const a = (i / 7) * pi,
      reach = vary(0.05, 0.13) * k,
      fall = vary(0.05, 0.26) * k
    const p = (t) => [u + Math.cos(a) * reach * t * 1.3, v + 0.02 + (0.05 + Math.sin(a) * reach) * t, z + 0.09 * k + 0.09 * k * Math.sin(t * 2.4) - fall * t * t]
    F.cord([0, 0.3, 0.6, 1].map(p), 0.002, foliage, 4)
    times(8, (j) => F.blade(...p(0.15 + j * 0.115), 0.05 * k, 0.038 * k, a + (j % 2 ? 1 : -1) * vary(0.3, 1.2), vary(-0.3, 0.6), shade(foliage, vary(0.75, 1.2))))
  })
}
function bowlOnShelf(F, u, v, z, col = porcelain) {
  F.lathe(u, v, z, [[0.045, 0], [0.04, 0.015], ...smooth([[0.05, 0.02], [0.1, 0.06], [0.115, 0.1]], 3), [0.108, 0.1], [0.09, 0.06], [0, 0.035]], col, 26)
}
function jar(F, u, v, z, k = 1, col = travertine) {
  F.lathe(u, v, z, smooth([[0.05, 0], [0.1, 0.06], [0.115, 0.13], [0.085, 0.2], [0.05, 0.225], [0.062, 0.25], [0.05, 0.252], [0.04, 0.22], [0, 0.2]], 3).map(([r, h]) => [r * k, h * k]), col, 26)
}
// Built-in shelves over cupboards, painted olive.
function shelving(F, u, w, bays, fill, { col = joinery, depth = 0.4, rows = 5, lit = false, grand = false } = {}) {
  const v0 = 0.08,
    f = v0 + depth,
    up = f - 0.08,
    each = w / bays,
    z0 = 0.9,
    z1 = 3.08
  F.solid(u, f / 2, w, f)
  F.box(u, (v0 + f) / 2, 0.44, w, depth, 0.86, col)
  F.box(u, f - 0.005, 0.06, w + 0.02, 0.05, 0.12, shade(col, 0.96))
  F.box(u, (v0 + f + 0.02) / 2, 0.885, w + 0.03, depth + 0.02, 0.035, shade(col, 1.04))
  F.box(u, FACE + 0.055, 2, w, 0.02, 2.24, shade(col, 0.82))
  F.box(u, (v0 + up) / 2, 3.27, w, up - v0, 0.4, col)
  for (const [z, d] of [[3.16, 0.02], [3.36, 0.03], [3.41, 0.06], [3.46, 0.09]]) F.box(u, (v0 + up + d) / 2, z, w + 2 * d, up + d - v0, 0.05, shade(col, 1.03))
  times(bays + 1, (i) => F.box(u - w / 2 + i * each + (i ? (i === bays ? -0.03 : 0) : 0.03), (v0 + up) / 2 + 0.004, 2, i && i < bays ? 0.07 : 0.06, up - v0, 2.24, col))
  times(bays, (b) => {
    const c = u - w / 2 + (b + 0.5) * each
    for (const s of sides) {
      front(F, c + (s * each) / 4, 0.49, each / 2, 0.7, f, col, { pull: grand ? '' : [-s, 1] })
      if (grand) grandPull(F, c + s * 0.036, f + 0.024, 0.58, 0.3)
    }
    times(rows, (r) => {
      const h = (z1 - z0) / rows,
        z = z0 + r * h
      if (r) F.box(c, (v0 + up) / 2, z - 0.014, each - 0.06, up - v0 - 0.015, 0.028, shade(col, 1.04))
      fill(F, c, each - 0.09, FACE + 0.13, z + (r ? 0 : 0.003), h - 0.03, b, r)
    })
    if (lit) {
      F.box(c, up - 0.03, z1 - 0.01, each - 0.12, 0.02, 0.012, glow)
      F.light(c, up + 0.12, 2.5, 0.5, 1.7)
    } else {
      // Brass picture light over each bay.
      F.cord([[c, up, 3.27], [c, up + 0.12, 3.33], [c, up + 0.17, 3.29]], 0.007, agedBrass, 8)
      F.lathe(c, up + 0.17, 3.21, [[0.055, 0], [0.045, 0.045], [0.018, 0.075], [0, 0.08]], brass, 18)
      F.light(c, up + 0.3, 3.0, 0.7, 2.2)
    }
  })
}
function libraryShelf(F, c, w, v, z, h, b, r) {
  const a = c - w / 2,
    k = (b * 2 + r * 3) % 5
  if (k === 0) {
    bookRow(F, a, a + w * 0.58, v, z, h)
    const t = books(F, a + w * 0.79, v, z, 3, { w: Math.min(0.26, w * 0.36), cols: [covers[0], covers[4], covers[2]], print: brass })
    bowlOnShelf(F, a + w * 0.79, v, t)
  } else if (k === 1) {
    ivy(F, a + w * 0.17, v + 0.02, z, 1.15)
    bookRow(F, a + w * 0.36, a + w, v, z, h)
  } else if (k === 2) {
    bookRow(F, a, a + w * 0.4, v, z, h)
    picture(F, a + w * 0.56, v - 0.06, z + 0.16, Math.min(0.2, w * 0.25), 0.27)
    bookRow(F, a + w * 0.72, a + w, v, z, h)
  } else if (k === 3) {
    bookRow(F, a, a + w * 0.3, v, z, h)
    jar(F, a + w * 0.45, v, z, 0.95)
    const t = books(F, a + w * 0.77, v, z, 4, { w: Math.min(0.28, w * 0.38), cols: [covers[7], covers[2], covers[1], covers[8]], print: brass })
    candle(F, a + w * 0.77, v, t, 0.034, 0.07)
  } else bookRow(F, a, a + w, v, z, h)
}
function salonShelf(F, c, w, v, z, h, b, r) {
  const a = c - w / 2,
    k = (b * 2 + r) % 5
  if (k === 0) {
    folded(F, a + w * 0.25, v, z, 5, { w: w * 0.38, d: 0.2, cols: [sheet, linen] })
    jar(F, a + w * 0.74, v, z, 1.05)
  } else if (k === 1) {
    // Polishes, kept to the soft shades in the images.
    const cols = ['f6efdc', 'ead9b6', 'd3b684', 'b08d5c', '8a9170', '5d6748', 'f6f0e6'].map((q) => material(q))
    times(Math.floor((w - 0.06) / 0.05), (i) => polish(F, a + 0.045 + i * 0.05, v + 0.03, z, cols[Math.floor(i / 2) % 7]))
  } else if (k === 2) {
    const t = books(F, a + w * 0.28, v, z, 2, { w: w * 0.4, cols: [covers[4], covers[1]], print: brass })
    votive(F, a + w * 0.28, v, t)
    glassVase(F, a + w * 0.73, v + 0.01, z, 0.52, 5, { florets: 90 })
  } else if (k === 3) ivy(F, a + w * 0.7, v + 0.03, z, 1.35), candle(F, a + w * 0.2, v, z, 0.045, 0.1, { lit: true }), candle(F, a + w * 0.36, v + 0.03, z, 0.04, 0.07)
  else {
    times(4, (i) => flacon(F, a + w * (0.14 + i * 0.13), v, z, [0, 1, 0, 3][i]))
    bowlOnShelf(F, a + w * 0.8, v, z, travertine)
  }
}
function polish(F, u, v, z, col) {
  F.lathe(u, v, z, [[0.0165, 0], [0.018, 0.004], [0.018, 0.034], [0.009, 0.042], [0.008, 0.045]], col, 10)
  F.lathe(u, v, z + 0.045, [[0.0095, 0], [0.0075, 0.042], [0, 0.043]], brass, 8)
}

// ---- The Nail Salon ----
const seatCloth = sageTweed,
  creamLinen = material('f3e9d9', 35),
  bowlWhite = material('fffcf4', 16),
  oatmeal = material('f0e7d8', 56),
  binding = material('8f9f7c', 6),
  stepOak = material('e9d9c0', 2)
// A handwoven oatmeal rug. Its near edge can curve around the footbath steps.
function wovenRug(F, a, b, near, far) {
  const n = Math.max(2, Math.round((b - a) / 0.05)),
    lay = (grow, z, col) => F.sheet(n, 6, (i, j) => {
      const u = a - grow + (b - a + 2 * grow) * i,
        v = near(u) - grow
      return [u, v + (far + grow - v) * j, z]
    }, col, () => [0, 0, 1])
  lay(0.045, 0.007, binding)
  lay(0, 0.011, oatmeal)
}
// A low oak step with a rounded front, under each armchair and its footbath.
const STEP = { high: 0.085, half: 0.5, front: 1.58 }
function oakStep(F, c) {
  const { high, half, front } = STEP,
    outline = (r, back) => [[c - r, back], ...steps(13, (i) => [c - r, back + ((front - back) * (i + 1)) / 14]), ...steps(33, (i) => {
      const a = pi - (i / 32) * pi
      return [c + r * Math.cos(a), front + r * Math.sin(a)]
    }), ...steps(13, (i) => [c + r, front - ((front - back) * (i + 1)) / 14]), [c + r, back]],
    side = (r, lo, hi) => {
      const L = outline(r, 0.1)
      F.sheet(L.length - 1, 1, (i, j) => [...L[Math.round(i * (L.length - 1))], lo + (hi - lo) * j], stepOak, (i) => {
        const [u, v] = L[Math.round(i * (L.length - 1))]
        return v <= front ? [Math.sign(u - c), 0, 0] : [(u - c) / r, (v - front) / r, 0]
      })
    }
  side(half - 0.014, 0, high - 0.02)
  side(half, high - 0.024, high)
  F.sheet(24, 14, (i, j) => {
    const u = (i * 2 - 1) * half,
      end = front + Math.sqrt(Math.max(0, half * half - u * u))
    return [c + u, 0.1 + (end - 0.1) * j, high]
  }, stepOak, () => [0, 0, 1])
}
// A slim brass table with a round oak top, between the armchairs.
function perch(F, u, v, flowers) {
  F.solid(u, v, 0.4, 0.4)
  F.lathe(u, v, 0.012, [[0.15, -0.006], [0.156, 0], [0.15, 0.006], [0.144, 0], [0.15, -0.006]], brass, 36)
  for (const a of [0.5, 2.6, 4.7]) F.cord([[u + 0.15 * Math.cos(a), v + 0.15 * Math.sin(a), 0.006], [u + 0.15 * Math.cos(a), v + 0.15 * Math.sin(a), 0.6]], 0.008, brass, 8)
  F.lathe(u, v, 0.598, [[0, 0], [0.186, 0], [0.19, 0.004], [0.19, 0.02]], brass, 40)
  F.lathe(u, v, 0.6, [[0.183, 0.02], [0.183, 0.016], [0, 0.016]], stepOak, 40)
  if (flowers) glassVase(F, u - 0.03, v - 0.04, 0.616, 0.68, 6)
  votive(F, u + 0.09, v + 0.09, 0.616)
}
function basin(F, u, v) {
  // A low scalloped white footbath on the oak step, with a brass spout at its back corner.
  F.solid(u, v, 1, 0.96)
  const step = STEP.high
  const outer = smooth([[0.23, 0], [0.31, 0.03], [0.352, 0.1], [0.366, 0.18], [0.362, 0.25]], 4)
  F.sheet(140, outer.length - 1, (i, j) => {
    const k = Math.min(outer.length - 1, Math.max(0, j * (outer.length - 1))),
      a = Math.min(outer.length - 2, Math.floor(k)),
      [r0, h0] = outer[a],
      [r1, h1] = outer[a + 1],
      r = r0 + (r1 - r0) * (k - a),
      h = h0 + (h1 - h0) * (k - a),
      t = i * 2 * pi,
      flute = 1 - 0.085 * (1 - Math.abs(Math.sin(t * 7))) ** 1.8 * Math.min(1, (0.262 - h) * 14)
    return [u + Math.cos(t) * r * flute, v + Math.sin(t) * r * flute, step + h]
  }, bowlWhite, (i) => [Math.cos(i * 2 * pi), Math.sin(i * 2 * pi), 0])
  F.lathe(u, v, step + 0.25, [[0.362, 0], [0.364, 0.012], [0.354, 0.022], [0.336, 0.022], [0.324, 0.01], [0.31, -0.1], [0.24, -0.17]], bowlWhite, 60)
  // Clean and ready for the next guest, with a brass drain.
  F.lathe(u, v, step + 0.08, [[0.24, 0], [0.18, -0.012], [0.12, -0.018], [0.06, -0.02], [0, -0.02]], bowlWhite, 60)
  F.lathe(u, v, step + 0.06, [[0.034, 0], [0.032, 0.005], [0.012, 0.007], [0, 0.007]], brass, 24)
  const T = [[u + 0.27, v - 0.215, step + 0.255], [u + 0.27, v - 0.215, step + 0.415]]
  times(9, (i) => {
    const a = pi - (i / 8) * pi
    T.push([u + 0.27 - (0.08 + 0.08 * Math.cos(a)) * 0.78, v - 0.215 + (0.08 + 0.08 * Math.cos(a)) * 0.62, step + 0.435 + 0.09 * Math.sin(a)])
  })
  T.push([T[10][0], T[10][1], step + 0.385])
  F.cord(T, 0.0145, brass, 14)
  F.lathe(u + 0.27, v - 0.215, step + 0.25, [[0.026, 0], [0.026, 0.02], [0.016, 0.03]], brass, 16)
  F.cord([[u + 0.27, v - 0.215, step + 0.3], [u + 0.335, v - 0.23, step + 0.307]], 0.008, brass, 8)
}
function manicureTable(x, y, turn, flowers, wide = 1.22) {
  // Top runs along u: the guest sits on the -v side and the technician on +v.
  const F = at(x, y, turn),
    z = 0.76,
    end = wide / 2
  F.solid(0, 0, wide - 0.02, 0.54)
  cloth(F, 0, 0, wide, 0.56, z - 0.055, z, oak, { r: 0.11, edge: 0.008 })
  for (const s of sides) cloth(F, s * (end - 0.21), 0, 0.3, 0.46, 0, z - 0.054, shade(oak, 0.97), { r: 0.1, edge: 0.004 })
  // Domed brass lamp on an arched stem.
  const lamp = 0.19 - end
  const L = [[lamp, 0.14, z + 0.02], [lamp, 0.14, z + 0.27]]
  times(11, (i) => {
    const a = pi - (i / 10) * pi * 0.92
    L.push([lamp + 0.125 + 0.125 * Math.cos(a), 0.14 - (0.125 + 0.125 * Math.cos(a)) * 0.35, z + 0.29 + 0.125 * Math.sin(a)])
  })
  F.cord(L, 0.0085, brass, 10)
  F.lathe(lamp, 0.14, z, [[0.075, 0], [0.075, 0.012], [0.012, 0.02]], brass, 26)
  const [lu, lv] = L[L.length - 1]
  F.lathe(lu, lv, z + 0.215, smooth([[0.118, 0], [0.112, 0.045], [0.075, 0.092], [0.02, 0.108], [0, 0.11]], 3), brass, 32)
  F.lathe(lu, lv, z + 0.222, [[0, 0], [0.108, 0]], glow, 24)
  F.light(lu, lv - 0.02, z + 0.17, 0.35, 1.1)
  // Polish tray, folded linen and a hand rest.
  F.box(0.12, 0.17, z + 0.006, 0.26, 0.1, 0.012, brass)
  for (const s of sides) F.box(0.12, 0.17 + s * 0.048, z + 0.016, 0.26, 0.006, 0.03, brass)
  times(5, (i) => polish(F, 0.03 + i * 0.045, 0.17, z + 0.012, material(['f6efdc', 'd3b684', 'b08d5c', '8a9170', 'f6f0e6'][i])))
  F.padded(0.02, -0.06, z + 0.03, 0.3, 0.12, 0.055, sheet, 0, 0.4)
  folded(F, -0.12, 0.05, z, 2, { w: 0.2, d: 0.13, cols: [sheet, linen] })
  if (flowers) glassVase(F, end - 0.17, 0.08, z, 0.72, 7)
  else votive(F, end - 0.19, 0.13, z, 1.1), candle(F, end - 0.11, 0.08, z, 0.035, 0.08)
}
// A narrow landscape in oils, framed in brass. In the Nail Salon the sconces alone light it.
function portrait(F, u, z = 2.06, w = 0.62, h = 0.98, lamp = false) {
  feature(F, 'art', u, FACE + 0.03, w + 0.1, z - h / 2 - 0.05, z + h / 2 + 0.05)
  F.box(u, FACE + 0.035, z, w, 0.03, h, material('ffffff', 10))
  for (const s of sides) {
    F.box(u + s * (w / 2 + 0.018), FACE + 0.04, z, 0.036, 0.06, h + 0.072, brass)
    F.box(u, FACE + 0.04, z + s * (h / 2 + 0.018), w, 0.06, 0.036, brass)
  }
  if (lamp) pictureLight(F, u, FACE + 0.05, z + h / 2 + 0.09, Math.min(0.5, w * 0.62))
  F.light(u, FACE + 0.6, z + 0.4, 0.4, 1.8)
}
// Panelled wall with wide arched windows onto the water, which are drawn in springs.mjs. The
// wainscot and chair rail run on beneath the glass.
function cladView(side, fixed, from, to, windows, col) {
  const [F, q] = walls[side](fixed)
  const run = (a, b, lining) => panelled(F, q(a), q(b), FACE, col, { own: true, lining })
  cover(F, q(from), q(to))
  let last = from
  for (const [c, w] of windows) {
    const R = w / 2 + 0.215,
      rise = Math.min(0.77, w / 2) + 0.215
    run(last, c - R, TOP)
    feature(F, 'gap', q(c), FACE, 2 * R, SILL - 0.05, 3.2)
    run(c - R, c + R, SILL)
    // Under a papered window the white wainscot carries on up to the sill.
    if (col === softDamask) F.sheet(Math.ceil((2 * R) / 0.08), 3, (i, j) => [q(c) + (i - 0.5) * 2 * R, FACE + 0.012, 0.98 + (SILL - 1.02) * j], whiteTrim, () => [0, 1, 0])
    F.sheet(40, 3, (i, j) => {
      const a = pi * Math.min(1, Math.max(0, i)),
        z = 2.24 + rise * Math.sin(a)
      return [q(c) + R * Math.cos(a), FACE, z + (TOP - z) * j]
    }, col, () => [0, 1, 0])
    F.box(q(c), FACE + 0.03, SILL - 0.02, 2 * R + 0.06, 0.1, 0.04, marble)
    last = c + R
  }
  run(last, to, TOP)
  crown(F, q(from), q(to), FACE, col, { own: true })
  return [F, q]
}
// Garden roses and eucalyptus in clear glass, or in a stone jar.
function posy(F, u, v, z, k = 1) {
  glassVase(F, u, v, z, 0.55 * k, 3, { bare: true })
  gardenRoses(F, u, v, z + 0.14 * k, 0.13 * k, { blooms: 6, buds: 4 })
}
// A built-in corner banquette in the shelves' sage paint, upholstered in cream linen. The first leg
// runs along wall A and fills the corner. The second turns along wall F.
const BENCH = 0.66
function cornerBanquette(A, F, [a0, a1], [f0, f1]) {
  const paint = nailSage,
    reach = FACE + BENCH,
    leg = (W, from, to, open, inner) => {
      const w = to - from,
        mid = (from + to) / 2
      W.solid(mid, reach / 2, w, reach)
      W.box(mid, reach - 0.09, 0.045, w, 0.06, 0.09, shade(paint, 0.9))
      W.box(mid, FACE + BENCH / 2, 0.2, w, BENCH - 0.05, 0.25, paint)
      W.box(mid, FACE + BENCH / 2 + 0.005, 0.342, w, BENCH + 0.01, 0.034, shade(paint, 1.03))
      // Framed panels along the base, clear of the corner where the two legs meet.
      const [p0, p1] = [Math.max(from, inner ?? from), to].map((k, i) => k + (i && open < 0 && inner === undefined ? -BENCH : 0)),
        n = Math.max(1, Math.round((p1 - p0) / 0.75))
      times(n, (i) => panel(W, p0 + ((i + 0.5) * (p1 - p0)) / n, (p1 - p0) / n, reach - 0.022))
      // The back rises to the chair rail and ends in a slim painted ledge.
      const [s0, s1] = [inner === undefined ? from : f0, to]
      W.box((s0 + s1) / 2, FACE + 0.035, 0.64, s1 - s0, 0.07, 0.58, paint)
      W.box((s0 + s1) / 2, FACE + 0.055, 0.945, s1 - s0, 0.13, 0.03, shade(paint, 1.03))
      // A low arm closes the open end.
      const end = open < 0 ? from + 0.025 : to - 0.025
      W.box(end, FACE + BENCH / 2, 0.315, 0.05, BENCH + 0.012, 0.63, paint)
      W.box(end, FACE + BENCH / 2, 0.64, 0.07, BENCH + 0.02, 0.025, shade(paint, 1.03))
    },
    panel = (W, u, w, v) => front(W, u, 0.21, w, 0.225, v, paint, { pull: '' }),
    soft = (W, from, to, n, back, m) => {
      const each = (to - from) / n
      times(n, (i) => W.padded(from + (i + 0.5) * each, FACE + 0.07 + (BENCH - 0.075) / 2, 0.415, each - 0.005, BENCH - 0.075, 0.12, creamLinen, 0, 0.14))
      const [b0, b1] = back
      times(m, (i) => W.padded(b0 + ((i + 0.5) * (b1 - b0)) / m, FACE + 0.13, 0.69, (b1 - b0) / m - 0.004, 0.14, 0.46, shade(creamLinen, 1.02), 0, 0.2))
    }
  leg(A, a0, a1, -1)
  leg(F, f0 + reach - FACE, f1, 1, f0 + reach - FACE)
  soft(A, a0 + 0.05, a1, 4, [a0 + 0.05, a1], 4)
  soft(F, f0 + BENCH, f1 - 0.05, 1, [f0 + 0.2, f1 - 0.05], 2)
  for (const [W, u, size, c, turn] of [
    [A, a0 + 0.3, 0.44, velvet, 0.2], [A, a0 + 0.58, 0.35, sprigPrint, 0.08], [A, a0 + 1.62, 0.4, damask, -0.06],
    [A, a1 - 0.44, 0.44, sprigPrint, -0.5], [F, f1 - 0.28, 0.44, velvet, -0.2], [F, f1 - 0.55, 0.35, damask, -0.08],
  ]) cushion(W, u, FACE + 0.27, 0.47, size, c, turn, 0.3)
}
function nailSalon() {
  const [W, E, S, N] = [17.3, 24.24, 23.2, 33.9],
    mid = (W + E) / 2,
    // Wallpaper above white wainscot, as in the Ritual Suites.
    col = softDamask,
    O = at(0, 0)
  // Two windows look onto the pool. The pedicure chairs face them across the room.
  const windows = [[28.3, 2.6], [32.07, 1.9]]
  const [F, f] = cladView('east', E, S + 0.08, N - 0.08, windows, col)
  const [G, g] = clad('west', W, S + 0.08, N - 0.08, [[24.5, 1.5]], col)
  const [A] = clad('south', S, W + 0.08, E - 0.08, [], col)
  const [B, b] = clad('north', N, W + 0.08, E - 0.08, [], col)
  // Six matching stations, evenly spaced. Each has a cream armchair and a white basin on an oak step.
  const station = (i) => 26.24 + i * 1.378
  times(6, (i) => {
    const y = station(i)
    oakStep(G, g(y))
    loungeChair(W + 0.68, y, -pi / 2, i % 2 ? 1 : -1, creamLinen, STEP.high)
    basin(G, g(y), STEP.front + 0.03)
    G.light(g(y), 1.5, 1.15, 0.5, 1.6)
    G.light(g(y), 2.5, 0.75, 0.3, 1.3)
  })
  // One landscape in three panels fills two thirds of the wall above them, between two pairs of sconces.
  for (const i of [-1, 0, 1]) portrait(G, g(29.685 + i * 1.92), 2.1, 1.78, 1.24, true)
  for (const s of sides) grandSconce(G, g(29.685 + s * 3.5), FACE, 1.92, 1)
  // One rug carries every chair, step and table, with an even border of oak floor around it.
  wovenRug(G, g(N - 0.42), g(S + 0.52), () => 0.36, E - W - 0.42)
  // Six manicure tables along the window wall, across from the pedicure chairs. Guests face the
  // glass, and the technicians have an aisle of their own behind the tables.
  times(6, (i) => {
    const y = 26.42 + i * 1.34
    manicureTable(E - 1.39, y, -pi / 2, false, 0.96)
    if (i % 3 === 1) posy(O, E - 1.5, y + 0.36, 0.76, 0.8)
    barrel(E - 1.87, y, -pi / 2, creamLinen, chairOak)
    stool(E - 0.8, y)
  })
  // Guests wait on a built-in banquette in the corner, with a coffee table in front of it. It stops
  // short of the first manicure table, so the technicians can reach their aisle.
  const [left, right] = [21.1, E - FACE]
  cornerBanquette(A, F, [left, right], [S + FACE, 24.99])
  coffeeTable(O, 22.4, 24.75, 1.15, 0.6, chairOak)
  perch(A, left - 0.35, 0.42, true)
  portrait(A, (left + right) / 2, 2.06, 1.4, 0.88)
  for (const s of sides) grandSconce(A, (left + right) / 2 + s * 1.12, FACE, 1.92, 1)
  // The shelves of polishes and towels fill the rest of that wall.
  shelving(A, 19.02, 2.6, 2, salonShelf, { col: nailSage, depth: 0.3, lit: true, rows: 4 })
  portrait(B, b(mid + 0.15), 2.1, 0.8, 1.16)
  for (const s of sides) grandSconce(B, b(mid + 0.15) + s * 0.72, FACE, 1.92, 0.9)
  oliveTree(O, mid + 0.15, N - 0.55, 0.9)
  for (const y of [24.6, 26.8, 29, 31.2, 33]) downlight(O, mid + 0.1, y, 0.4)
  // Neutral light keeps the greens soft and true.
  for (const y of [26.4, 31]) {
    drum(O, mid + 0.1, y, 2.72, 0.42, 0.28, 0.6)
    O.light(mid + 0.1, y, 2.62, 4.6, 6.4, 1)
  }
  cove(G, g(N) + 0.3, g(S) - 0.3, FACE, whiteTrim, { z: 3.37 })
  cove(A, W + 0.3, E - 0.3, FACE, whiteTrim, { z: 3.37 })
}
// A hushed sitting room beside the pool, for tea and rest between the heat and the water.
function quietLounge() {
  const [W, E, S, N] = [35.7, 40.3, 11.94, 16.54],
    col = sagePaint,
    O = at(0, 0),
    [x0, y0] = [37.9, 14.24],
    // Walnut-toned cabinets like the treatment suites', and camel leather for the chairs.
    wood = material('a58d72', 2)
  clad('west', W, S + 0.08, N - 0.08, [[14.5, 1.9]], col)
  const [D, d] = clad('east', E, S + 0.08, N - 0.08, [], col)
  const [A] = clad('south', S, W + 0.08, E - 0.08, [], col)
  const [B, b] = clad('north', N, W + 0.08, E - 0.08, [], col)
  // Books take the place of the nail polishes on these shelves.
  const quiet = (F, c, w, v, z, h, b, r) => (b === 0 && r === 1 ? times(2, (i) => books(F, c + (i - 0.5) * w * 0.5, v, z, 3 - i, { w: w * 0.36, cols: [covers[8], covers[4], covers[1]], print: brass })) : salonShelf(F, c, w, v, z, h, b, r))
  shelving(D, d(y0), 2.6, 2, quiet, { col: wood, depth: 0.3, lit: true, rows: 4 })
  for (const s of sides) grandSconce(D, d(y0) + s * 1.68, FACE, 1.92, 1)
  for (const [F, u] of [[A, x0], [B, b(x0)]]) {
    portrait(F, u, 2.1, 0.8, 1.16)
    for (const s of sides) grandSconce(F, u + s * 0.72, FACE, 1.92, 0.9)
    cove(F, u - 1.8, u + 1.8, FACE, col, { z: 3.37 })
  }
  carpet(O, x0, y0, 3.3, 3.7, wool)
  O.solid(x0, y0, 0.86, 0.86)
  O.lathe(x0, y0, 0, [[0.3, 0], [0.3, 0.03], [0.24, 0.05], [0.24, 0.38], [0.3, 0.4]], oak, 48)
  O.lathe(x0, y0, 0.4, [[0.47, 0], [0.48, 0.008], [0.48, 0.032], [0.47, 0.04], [0, 0.04]], marble, 60)
  O.lathe(x0, y0, 0.44, [[0.04, 0], ...smooth([[0.05, 0.01], [0.1, 0.06], [0.105, 0.12], [0.06, 0.175], [0.066, 0.19]], 4), [0.05, 0.188], [0, 0.17]], travertine, 30)
  gardenRoses(O, x0, y0, 0.625, 0.22, { blooms: 12, buds: 8 })
  books(O, x0 + 0.24, y0 - 0.2, 0.44, 2, { w: 0.26, cols: [covers[4], covers[1]], print: brass })
  for (const s of sides) for (const t of sides) slopeChair(x0 + t * 0.52, y0 + s * 1.3, s > 0 ? pi : 0, camelLeather, paperCloth)
  for (const y of [S + 0.62, N - 0.62]) oliveTree(O, E - 0.75, y, 1)
  drum(O, x0, y0, 2.62, 0.5, 0.32, 5.4)
  for (const y of [12.9, 15.6]) downlight(O, 36.5, y, 0.9)
}
// The technician's round stool, in the same bouclé.
function stool(x, y) {
  const F = at(x, y)
  F.solid(0, 0, 0.36, 0.36)
  F.lathe(0, 0, 0, [[0.17, 0], [0.17, 0.014], [0.026, 0.03], [0.02, 0.4], [0.05, 0.41]], brass, 28)
  F.lathe(0, 0, 0.4, smooth([[0.15, 0], [0.185, 0.02], [0.192, 0.05], [0.17, 0.085], [0, 0.092]], 3), boucle, 32)
}

// ---- The Library ----
// Six-sided brass lantern with candles.
function cageLantern(F, u, v, z, power = 4.6) {
  const ring = (r, h) => times7.map((i) => [u + Math.cos((i * pi) / 3) * r, v + Math.sin((i * pi) / 3) * r, h])
  const levels = [[0.17, z], [0.25, z + 0.46], [0.1, z + 0.62]]
  for (const [r, h] of levels) for (let i = 0; i < 6; i++) F.cord([ring(r, h)[i], ring(r, h)[i + 1]], 0.0095, agedBrass, 6)
  for (let i = 0; i < 6; i++) {
    F.cord([ring(...levels[0])[i], ring(...levels[1])[i]], 0.0095, agedBrass, 6)
    F.cord([ring(...levels[1])[i], ring(0.18, z + 0.55)[i], ring(...levels[2])[i]], 0.008, agedBrass, 6)
    const [a, b] = [ring(...levels[0]), ring(...levels[1])]
    F.sheet(1, 1, (s, t) => [0, 1, 2].map((k) => (a[i][k] + (a[i + 1][k] - a[i][k]) * s) * (1 - t) + (b[i][k] + (b[i + 1][k] - b[i][k]) * s) * t), clear, () => [Math.cos(((i + 0.5) * pi) / 3), Math.sin(((i + 0.5) * pi) / 3), 0])
  }
  F.cord([[u, v, z + 0.12], [u, v, 3.86]], 0.009, agedBrass, 8)
  F.ball(u, v, z - 0.02, 0.022, 0.022, 0.03, agedBrass, 12)
  F.cord([[u, v, z - 0.02], [u, v, z + 0.14]], 0.008, agedBrass, 6)
  for (let i = 0; i < 6; i++) F.cord([[u, v, z], ring(0.17, z)[i]], 0.006, agedBrass, 6)
  times(4, (i) => {
    const a = (i * pi) / 2 + 0.4,
      p = [u + Math.cos(a) * 0.085, v + Math.sin(a) * 0.085]
    F.cord([[u, v, z + 0.12], [(u + p[0]) / 2, (v + p[1]) / 2, z + 0.09], [...p, z + 0.13]], 0.006, brass, 6)
    F.lathe(...p, z + 0.13, [[0.024, 0], [0.026, 0.008], [0.012, 0.01], [0.0115, 0.13]], wax, 12)
    F.lathe(...p, z + 0.26, [[0.003, 0], [0.012, 0.02], [0.008, 0.045], [0, 0.08]], glow, 10)
  })
  F.lathe(u, v, 3.83, [[0.05, 0], [0.075, 0.03], [0.075, 0.05]], agedBrass, 24)
  F.light(u, v, z - 0.1, power, 6.4)
}
const times7 = [0, 1, 2, 3, 4, 5, 6]
// A deep, soft sofa or armchair with rolled arms and loose cushions.
function roomy(x, y, turn, { w = 2.5, seats = 3, col = linen, pillows = [] } = {}) {
  const F = at(x, y, turn),
    P = lift(x, y, turn)
  F.solid(0, 0, w, 1)
  for (const s of sides) for (const t of sides) turnedLeg(F, s * (w / 2 - 0.12), t * 0.38, 0.13, tableWood)
  cloth(F, 0, 0.01, w - 0.12, 0.9, 0.12, 0.33, col, { r: 0.06, edge: 0.03 })
  P(0, -0.37, 0.56, w - 0.14, 0.25, 0.78, col, 0.12, 0.26)
  for (const s of sides) {
    const u = s * (w / 2 - 0.115)
    cloth(F, u, 0.02, 0.17, 0.9, 0.14, 0.56, col, { r: 0.04, edge: 0.02 })
    F.cord([[u, -0.4, 0.62], [u, -0.2, 0.6], [u, 0.15, 0.585], [u, 0.475, 0.58]], 0.108, col, 22)
    const face = (k) => Array.from({ length: 25 }, (_, i) => [u + Math.cos((i / 12) * pi) * k, 0.477, 0.58 + Math.sin((i / 12) * pi) * k])
    F.cord(face(0.103), 0.007, shade(col, 0.88), 6)
    F.sheet(22, 1, (i, j) => [u + Math.cos(i * 2 * pi) * 0.106 * j, 0.476, 0.58 + Math.sin(i * 2 * pi) * 0.106 * j], shade(col, 1.02), () => [0, 1, 0])
  }
  const each = (w - 0.45) / seats
  times(seats, (i) => {
    const u = (i - (seats - 1) / 2) * each
    P(u, 0.1, 0.42, each - 0.004, 0.8, 0.23, col, 0, 0.26)
    P(u, -0.17, 0.75, each - 0.02, 0.27, 0.54, shade(col, 1.03), 0.2, 0.46)
  })
  for (const [u, size, c, a] of pillows) cushion(F, u, 0.02, 0.51, size, c, a, 0.34)
}
// A round swivel chair, upholstered all over, on a low turned base.
function swivelChair(x, y, turn, col = beige, accent = sprigPrint) {
  const F = at(x, y, turn),
    P = lift(x, y, turn)
  F.solid(0, 0, 0.84, 0.84)
  F.lathe(0, 0, 0, [[0.3, 0], [0.31, 0.012], [0.305, 0.045], [0.12, 0.055], [0.12, 0.12]], tableWood, 40)
  F.lathe(0, 0.01, 0.1, smooth([[0.3, 0], [0.365, 0.02], [0.385, 0.1], [0.385, 0.22]], 3), col, 48)
  const reach = 2.02,
    round = (q, k) => Math.sign(q) * Math.abs(q) ** k
  const shell = (i, j) => {
    const q = Math.max(-1, Math.min(1, i * 2 - 1)),
      a = q * reach,
      end = Math.sqrt(Math.max(0, 1 - Math.abs(q) ** 16)),
      high = 0.82 - 0.2 * Math.abs(q) ** 2,
      t = j * 2 * pi,
      z = (high + 0.14) / 2 + ((high - 0.14) / 2) * (0.9 + 0.1 * end) * round(Math.sin(t), 0.4),
      rad = 0.36 + 0.05 * ((z - 0.14) / 0.6) + 0.062 * end * round(Math.cos(t), 0.7)
    return [Math.sin(a) * rad, -Math.cos(a) * rad + 0.02, z]
  }
  F.sheet(56, 18, shell, col, (i, j) => {
    const a = (i * 2 - 1) * reach,
      t = j * 2 * pi
    return [Math.sin(a) * Math.cos(t), -Math.cos(a) * Math.cos(t), Math.sin(t)]
  })
  P(0, 0.09, 0.4, 0.62, 0.66, 0.23, col, 0, 0.36)
  P(0, -0.19, 0.67, 0.56, 0.2, 0.42, shade(col, 1.03), 0.18, 0.46)
  if (accent) cushion(F, 0, -0.04, 0.5, 0.36, accent, 0.08, 0.32)
}
// A slim table between back to back sofas, with flowers and books.
function sofaTable(x, y, w) {
  const F = at(x, y)
  F.solid(0, 0, w, 0.32)
  F.box(0, 0, 0.765, w, 0.32, 0.035, tableWood)
  F.box(0, 0, 0.71, w - 0.08, 0.26, 0.08, tableWood)
  F.box(0, 0, 0.16, w - 0.08, 0.26, 0.03, tableWood)
  for (const s of sides) for (const t of sides) F.box(s * (w / 2 - 0.07), t * 0.115, 0.36, 0.05, 0.05, 0.72, tableWood)
  // Kept low, so the fire shows between the sofas.
  bowlOnShelf(F, -0.8, 0, books(F, -0.8, 0, 0.783, 3, { w: 0.3, cols: [covers[8], covers[4], covers[1]], print: brass }), brass)
  F.lathe(0, 0, 0.783, [[0.07, 0], ...smooth([[0.09, 0.01], [0.15, 0.05], [0.16, 0.09]], 3), [0.15, 0.09], [0, 0.07]], travertine, 36)
  hydrangeas(F, 0, 0, 0.62, 0.74, 8, { vase: false, tones: creamTones, core: 0.96, full: 1.1 })
  books(F, 0.75, 0, 0.783, 4, { w: 0.3, cols: [covers[4], covers[3], covers[8], covers[1]], print: brass })
}
function lampTable(F, u, v, power = 1.6) {
  F.solid(u, v, 0.52, 0.52)
  F.lathe(u, v, 0, [[0.17, 0], [0.17, 0.02], ...smooth([[0.12, 0.035], [0.035, 0.08], [0.05, 0.2], [0.028, 0.36], [0.05, 0.5], [0.14, 0.56]], 4)], mahogany, 26)
  F.lathe(u, v, 0.56, [[0.25, 0], [0.262, 0.008], [0.262, 0.022], [0.252, 0.03], [0, 0.03]], mahogany, 40)
  lamp(F, u, v, 0.59, power)
  return 0.59
}
function lamp(F, u, v, z, power) {
  F.lathe(u, v, z, [[0.075, 0], [0.075, 0.02], ...smooth([[0.055, 0.03], [0.09, 0.09], [0.1, 0.2], [0.075, 0.29], [0.035, 0.32]], 4), [0.02, 0.33], [0.012, 0.42]], travertine, 30)
  F.lathe(u, v, z + 0.4, [[0.215, 0], [0.13, 0.25]], shadeGlow, 40)
  F.lathe(u, v, z + 0.4, [[0.216, 0], [0.216, 0.008]], linen, 40)
  F.lathe(u, v, z + 0.652, [[0.131, -0.007], [0.128, 0.002]], linen, 32)
  F.ball(u, v, z + 0.68, 0.012, 0.012, 0.018, brass, 10)
  F.light(u, v, z + 0.45, power, 3.4)
}
// Mahjong: green felt, brass edge, four walls of tiles and a game under way.
function mahjong(x, y, turn) {
  const F = at(x, y, turn),
    z = 0.75,
    half = 0.49
  F.solid(0, 0, 1, 1)
  F.box(0, 0, z - 0.02, 2 * half, 2 * half, 0.03, mahogany)
  F.box(0, 0, z - 0.002, 2 * half - 0.12, 2 * half - 0.12, 0.012, felt)
  F.box(0, 0, z - 0.08, 2 * half - 0.1, 2 * half - 0.1, 0.09, mahogany)
  for (const s of sides) {
    F.box(0, s * (half - 0.03), z + 0.002, 2 * half, 0.06, 0.022, mahogany)
    F.box(s * (half - 0.03), 0, z + 0.002, 0.06, 2 * half - 0.12, 0.022, mahogany)
    F.box(0, s * (half - 0.063), z + 0.006, 2 * half - 0.12, 0.007, 0.018, brass)
    F.box(s * (half - 0.063), 0, z + 0.006, 0.007, 2 * half - 0.12, 0.018, brass)
    for (const t of sides) F.lathe(s * 0.41, t * 0.41, 0, [[0.016, 0], [0.018, 0.05], [0.034, 0.52], [0.036, 0.67]], mahogany, 12)
  }
  const tile = (u, v, flat, a = 0, kind = 0) => {
    const [w, d, h] = flat ? [0.026, 0.035, 0.019] : [0.026, 0.019, 0.035],
      top = z + 0.004,
      c = Math.cos(a),
      s = Math.sin(a)
    F.box(u, v, top + h / 2, w, d, h, porcelain, a)
    if (!flat) return
    // Dots, bamboo or a character, drawn small on the face.
    const mark = (p, q, m, n, col) => F.box(u + p * c - q * s, v + p * s + q * c, top + h + 0.0004, m, n, 0.0008, col, a)
    const red = material('a8453a'),
      jade = material('5f7346')
    if (kind === 0) for (const p of sides) for (const q of [-1, 0, 1]) mark(p * 0.0055, q * 0.009, 0.0055, 0.0055, q ? jade : red)
    else if (kind === 1) for (const p of [-1, 0, 1]) mark(p * 0.0065, 0, 0.003, 0.022, p ? jade : red)
    else mark(0, 0.006, 0.014, 0.003, ink), mark(0, 0, 0.003, 0.013, ink), mark(0, -0.008, 0.013, 0.006, red)
  }
  times(4, (k) => {
    const a = (k * pi) / 2,
      c = Math.cos(a),
      s = Math.sin(a),
      put = (p, q) => [p * c - q * s, p * s + q * c]
    times(13, (i) => tile(...put(-0.163 + i * 0.0272, 0.355), false, a))
    times(15, (i) => tile(...put(-0.19 + i * 0.0272, 0.27), true, a, 3))
    if (k !== 2) times(4 + k, (i) => tile(...put(-0.06 + i * 0.03, 0.2), true, a, (i + k) % 3))
  })
  times(13, (i) => tile(-0.09 + (i % 5) * 0.042 + vary(-0.006, 0.006), -0.05 + Math.floor(i / 5) * 0.055, true, vary(-0.3, 0.3), i % 3))
  times(4, (k) => {
    const a = (k * pi) / 2 + turn
    cafeChair(x - Math.sin(a) * -0.74, y + Math.cos(a) * -0.74, a)
  })
}
// The founding register, open on a writing desk.
function register(F, u) {
  F.solid(u, 0.5, 1.5, 0.6)
  F.box(u, 0.5, 0.755, 1.5, 0.62, 0.035, mahogany)
  F.box(u, 0.5, 0.68, 1.4, 0.54, 0.12, mahogany)
  for (const s of sides) {
    for (const t of sides) F.lathe(u + s * 0.66, 0.5 + t * 0.24, 0, [[0.014, 0], [0.018, 0.06], [0.03, 0.5], [0.024, 0.56], [0.032, 0.62]], mahogany, 14)
    F.ball(u + s * 0.35, 0.78, 0.68, 0.012, 0.014, 0.012, brass, 10)
    F.box(u + s * 0.35, 0.772, 0.68, 0.6, 0.006, 0.08, shade(mahogany, 1.12))
  }
  const z = 0.773
  F.box(u, 0.53, z + 0.008, 0.5, 0.34, 0.016, pillow)
  for (const s of sides) {
    F.sheet(10, 1, (i, j) => [u + s * 0.235 * i, 0.375 + 0.31 * j, z + 0.018 + 0.026 * Math.sin(pi * Math.min(1, Math.max(0, i)) ** 0.55)], paper, () => [0, 0, 1])
    times(11, (k) => {
      const len = vary(0.09, 0.15),
        a = 0.05
      F.sheet(4, 1, (i, j) => {
        const t = (a + len * i) / 0.235
        return [u + s * 0.235 * (s > 0 ? t : 1 - t * 0.98), 0.405 + k * 0.024 + 0.0028 * j, z + 0.0195 + 0.026 * Math.sin(pi * (s > 0 ? t : 1 - t * 0.98) ** 0.55)]
      }, ink, () => [0, 0, 1])
    })
  }
  F.cord([[u + 0.3, 0.42, z + 0.006], [u + 0.38, 0.58, z + 0.012]], 0.005, brass, 8, 0.6)
  F.lathe(u + 0.55, 0.44, z, [[0.08, 0], [0.08, 0.012], [0.014, 0.024], [0.01, 0.24]], brass, 22)
  F.lathe(u + 0.55, 0.44, z + 0.22, [[0.13, 0], [0.075, 0.15]], shadeGlow, 30)
  F.light(u + 0.55, 0.46, z + 0.2, 0.9, 2)
  glassVase(F, u - 0.54, 0.44, z, 0.62, 6)
}
// A square white column from the floor to the ceiling beam.
function column(x, y) {
  const F = at(x, y)
  F.solid(0, 0, 0.36, 0.36)
  F.box(0, 0, 1.95, 0.27, 0.27, 3.88, libraryGreen)
  for (const [z, w, h] of [[0.1, 0.37, 0.2], [0.215, 0.34, 0.03], [0.24, 0.31, 0.025], [3.5, 0.3, 0.025], [3.66, 0.3, 0.03], [3.7, 0.33, 0.05], [3.75, 0.37, 0.05], [3.815, 0.42, 0.08], [3.87, 0.44, 0.035]]) F.box(0, 0, z, w, w, h, libraryGreen)
  times(4, (k) => {
    const P = at(x, y, (k * pi) / 2)
    for (const s of sides) {
      P.box(s * 0.085, 0.138, 1.87, 0.014, 0.01, 3.02, libraryGreen)
      P.box(0, 0.138, 1.87 + s * 1.503, 0.184, 0.01, 0.014, libraryGreen)
    }
  })
}
function divider(x, y0, y1) {
  for (const y of [y0 + 0.17, y1 - 0.17]) column(x, y)
  const [a, b] = [y0 + 0.31, y1 - 0.31],
    w = b - a,
    m = (a + b) / 2,
    bays = Math.round(w / 0.75)
  const M = at(x, m, pi / 2)
  M.solid(0, 0, w, 0.48)
  M.box(0, 0, 0.05, w, 0.44, 0.1, shade(joinery, 0.95))
  M.box(0, 0, 0.6, w, 0.016, 1, shade(joinery, 0.86))
  M.box(0, 0, 1.075, w, 0.5, 0.035, lightOak)
  M.box(0, 0, 1.045, w, 0.47, 0.025, shade(joinery, 1.04))
  for (const z of [0.112, 0.575]) M.box(0, 0, z, w, 0.45, 0.026, shade(joinery, 1.04))
  times(bays + 1, (i) => M.box(-w / 2 + 0.02 + (i * (w - 0.04)) / bays, 0, 0.57, 0.04, 0.46, 0.93, joinery))
  for (const t of [pi / 2, -pi / 2]) {
    const F = at(x, m, t),
      each = (w - 0.04) / bays
    times(bays, (i) => times(2, (r) => {
      const c = -w / 2 + 0.02 + (i + 0.5) * each,
        z = r ? 0.589 : 0.126,
        k = (i + r + (t > 0 ? 1 : 0)) % 3,
        [p, q] = [c - each / 2 + 0.035, c + each / 2 - 0.035]
      if (k === 2) {
        folded(F, c - each * 0.2, 0.125, z, 2, { w: each * 0.36, d: 0.18, cols: [linen, velvet] })
        jar(F, c + each * 0.24, 0.125, z, 0.8)
      } else if (k === 1) {
        bookRow(F, p, c + 0.03, 0.125, z, 0.4)
        books(F, c + each * 0.27, 0.125, z, 4, { w: each * 0.34, cols: [covers[1], covers[8], covers[4], covers[2]], print: brass })
      } else bookRow(F, p, q, 0.125, z, 0.4)
    }))
  }
  // A few things on top, kept low so the room stays open.
  const top = 1.093
  glassVase(M, 0, 0, top, 0.8, 7)
  if (w > 1.8) {
    const t = books(M, -0.75, 0, top, 3, { w: 0.32, cols: [covers[8], covers[4], covers[1]], print: brass })
    bowlOnShelf(M, -0.75, 0, t, brass)
    jar(M, 0.75, 0, top, 1.15)
  }
}
// Cut-glass decanters, green bottles and stemware for the bar.
function decanter(F, u, v, z, k = 1, col = 'c08a4a') {
  F.lathe(u, v, z, [[0, 0.004], [0.042 * k, 0.004], [0.044 * k, 0.09 * k], [0, 0.09 * k]], material(col), 20)
  F.lathe(u, v, z, [[0.046 * k, 0], [0.05 * k, 0.01], [0.05 * k, 0.12 * k], [0.018 * k, 0.16 * k], [0.017 * k, 0.2 * k], [0.026 * k, 0.21 * k]], clear, 20)
  F.ball(u, v, z + 0.235 * k, 0.022 * k, 0.022 * k, 0.026 * k, clear, 12)
}
function bottle(F, u, v, z, k = 1, col = '4d5a34') {
  F.lathe(u, v, z, smooth([[0.036, 0], [0.038, 0.02], [0.038, 0.17], [0.014, 0.22], [0.013, 0.285]], 3).map(([r, h]) => [r * k, h * k]), material(col), 18)
  F.lathe(u, v, z, [[0.0385 * k, 0.05 * k], [0.0385 * k, 0.13 * k]], paper, 18)
  F.lathe(u, v, z + 0.27 * k, [[0.016 * k, 0], [0.016 * k, 0.03 * k], [0, 0.03 * k]], brass, 14)
}
function stem(F, u, v, z, k = 1) {
  F.lathe(u, v, z, [[0.032 * k, 0.002], [0.005, 0.008], [0.004, 0.08 * k], [0.026 * k, 0.1 * k], [0.034 * k, 0.14 * k], [0.028 * k, 0.19 * k]], clear, 16)
  F.lathe(u, v, z + 0.189 * k, [[0.0285 * k, 0], [0.027 * k, 0.0015]], gloss, 16)
}
function tumbler(F, u, v, z) {
  F.lathe(u, v, z, [[0, 0.004], [0.034, 0.003], [0.038, 0.085]], clear, 16)
  F.lathe(u, v, z + 0.084, [[0.0385, 0], [0.037, 0.0015]], gloss, 16)
}
// Game chair after the bar image: a wrapped back in linen, a dark wood rail and brass nails.
// A barrel armchair with a dark wood rail and one row of nailheads.
function gameChair(x, y, turn, { inside = beige, outside = sprigPrint, seat = inside, wood = mahogany } = {}) {
  const F = at(x, y, turn)
  F.solid(0, 0, 0.58, 0.58)
  for (const s of sides) {
    turnedLeg(F, s * 0.21, 0.2, 0.37, wood)
    F.cord([[s * 0.2, -0.2, 0.37], [s * 0.23, -0.27, 0]], 0.02, wood, 8, 0.7)
  }
  cloth(F, 0, 0.0, 0.52, 0.5, 0.36, 0.43, wood, { r: 0.12, edge: 0.012 })
  F.padded(0, 0.03, 0.475, 0.5, 0.5, 0.13, seat, 0, 0.3)
  const reach = 1.72,
    high = (q) => 0.9 - 0.2 * Math.abs(q) ** 2.2,
    wall = (q, z, d) => {
      const a = q * reach,
        r = 0.285 + 0.05 * ((z - 0.4) / 0.5) + d
      return [Math.sin(a) * r, -Math.cos(a) * r + 0.02, z]
    }
  for (const [d, col] of [[0.026, outside], [-0.026, inside]])
    F.sheet(34, 8, (i, j) => {
      const q = Math.max(-1, Math.min(1, i * 2 - 1))
      return wall(q, 0.38 + (high(q) - 0.38) * j, d)
    }, col, (i) => [Math.sin((i * 2 - 1) * reach) * d, -Math.cos((i * 2 - 1) * reach) * d, 0])
  const rail = Array.from({ length: 35 }, (_, i) => wall(i / 17 - 1, high(i / 17 - 1), 0))
  F.cord([wall(-1, 0.38, 0), wall(-1, 0.55, 0), ...rail, wall(1, 0.55, 0), wall(1, 0.38, 0)], 0.029, wood, 10)
  times(27, (i) => {
    const q = (i - 13) / 13.6
    F.ball(...wall(q, high(q) - 0.045, 0.028), 0.0065, 0.0065, 0.0065, brass, 6)
  })
}
// Glass-front wine fridge with the bottles lying on their racks.
function wineFridge(F, u, w, f) {
  F.box(u, f - 0.0175, 0.49, w - 0.01, 0.04, 0.76, material('2b2a28', 3))
  F.box(u, f + 0.004, 0.49, w - 0.1, 0.008, 0.66, material('3a2f22'))
  times(6, (r) => {
    const z = 0.225 + r * 0.103
    F.box(u, f + 0.008, z - 0.026, w - 0.11, 0.008, 0.012, lightOak)
    times(5, (i) => {
      const a = u + (i - 2) * 0.088
      F.ball(a, f + 0.006, z + 0.012, 0.033, 0.006, 0.033, material(['4d5a34', '5a3a2c', '4d5a34', '6b7355'][(i + r) % 4]), 14)
      F.ball(a, f + 0.012, z + 0.012, 0.014, 0.006, 0.014, material(['8a6f4a', 'cbb584', 'e2d3b6'][(i * 2 + r) % 3]), 10)
    })
  })
  F.box(u, f + 0.012, 0.832, w - 0.12, 0.004, 0.012, glow)
  F.sheet(1, 1, (i, j) => [u + (i - 0.5) * (w - 0.1), f + 0.022, 0.16 + 0.66 * j], clear, () => [0, 1, 0])
  F.cord([[u - w / 2 + 0.05, f + 0.05, 0.3], [u - w / 2 + 0.05, f + 0.05, 0.7]], 0.009, brass, 10)
  for (const z of [0.33, 0.67]) F.cord([[u - w / 2 + 0.05, f + 0.05, z], [u - w / 2 + 0.05, f, z]], 0.006, brass, 8)
}
// The bar, from the image: glass cabinets either side of an arched alcove with open shelves.
function bar(G, c, { W = 3.62, paint = joinery, china = false } = {}) {
  const joinery = paint,
    // In the Salon the glass cabinets stand on the counter as towers.
    tower = paint === libraryGreen,
    [front0, up, back] = [0.58, tower ? 0.45 : 0.4, 0.2],
    side = china ? W / 2 - 0.76 : 0.76,
    half = W / 2 - side,
    counter = 0.94,
    edge = shade(joinery, 1.04),
    // Small painted tile behind the lit shelves of the Salon pieces, pale stone in the Library.
    lined = paint === libraryGreen ? material('eadfca', 41) : material('f1e7d6', 25),
    caseBack = showcase
  G.solid(c, 0.3, W, 0.6)
  for (const [u, w] of china ? sides.map((s) => [c + s * (half + side / 2), side]) : [[c, W]]) {
    G.box(u, (0.08 + front0) / 2, 0.47, w, front0 - 0.08, 0.86, joinery)
    G.box(u, front0 - 0.02, 0.05, w + 0.01, 0.03, 0.1, shade(joinery, 0.85))
  }
  if (!china) G.box(c, 0.345, counter - 0.022, W + 0.05, 0.53, 0.044, marble)
  else for (const s of sides) G.box(c + s * (half + side / 2 + 0.012), 0.345, counter - 0.022, side + 0.024, 0.53, 0.044, marble)
  if (!china) wineFridge(G, c - W / 2 + 0.33, 0.62, front0)
  const rest = [c - W / 2 + (china ? 0.02 : 0.66), c + W / 2 - 0.02],
    each = (rest[1] - rest[0]) / 6
  times(6, (i) => {
    const u = rest[0] + (i + 0.5) * each
    if (china) return
    front(G, u, 0.78, each, 0.2, front0, joinery, { pull: 'bar' })
    front(G, u, 0.4, each, 0.54, front0, joinery, { pull: [i % 2 ? -1 : 1, 1] })
  })
  if (china) for (const s of sides) times(2, (i) => {
    const w = (side - 0.03) / 2,
      u = c + s * (half + 0.01 + (i + 0.5) * w)
    front(G, u, 0.78, w, 0.2, front0, joinery, { pull: 'bar' })
    front(G, u, 0.4, w, 0.54, front0, joinery, { pull: [(i ? -1 : 1) * s, 1] })
  })
  // Upper glass cabinets, lit inside and filled with glasses.
  for (const s of sides) {
    const u = c + s * (half + side / 2),
      [z0, z1] = [tower ? counter + 0.028 : 1.42, 3.08]
    G.box(u, back + 0.005, (z0 + z1) / 2, side, 0.012, z1 - z0, caseBack)
    if (!tower) G.box(u, back - 0.02, (counter + z0) / 2, side, 0.05, z0 - counter, lined)
    else G.box(u, (0.08 + up) / 2 + 0.008, counter + 0.03, side + 0.012, up - 0.064, 0.06, edge)
    for (const t of sides) {
      G.box(u + t * (side / 2 - 0.016), (0.08 + up) / 2, (z0 + z1) / 2, 0.032, up - 0.08, z1 - z0, joinery)
      const [d, dw] = [u + (t * side) / 4, side / 2 - 0.012]
      for (const e of sides) {
        G.box(d + e * (dw / 2 - 0.022), up + 0.01, (z0 + z1) / 2, 0.044, 0.022, z1 - z0, edge)
        G.box(d, up + 0.01, e < 0 ? z0 + 0.026 : z1 - 0.026, dw - 0.088, 0.022, 0.052, edge)
      }
      for (const z of tower ? [1.46, 2.0, 2.54] : [1.97, 2.52]) G.box(d, up + 0.01, z, dw - 0.088, 0.016, 0.014, edge)
      G.sheet(1, 1, (i, j) => [d + (i - 0.5) * (dw - 0.088), up + 0.012, z0 + 0.05 + (z1 - z0 - 0.1) * j], clear, () => [0, 1, 0])
      if (tower) G.cord([[u + t * 0.03, up + 0.02, z0 + 0.62], [u + t * 0.03, up + 0.05, z0 + 0.62], [u + t * 0.03, up + 0.05, z0 + 0.92], [u + t * 0.03, up + 0.02, z0 + 0.92]], 0.0065, brass, 8)
      else G.ball(u + t * 0.035, up + 0.032, z0 + 0.34, 0.011, 0.013, 0.011, brass, 10)
    }
    for (const z of [z0 - 0.012, z1 + 0.012]) G.box(u, (0.08 + up) / 2, z, side, up - 0.08, 0.03, joinery)
    if (!tower) {
      G.box(u, up - 0.1, z0 - 0.032, side - 0.1, 0.014, 0.01, glow)
      G.light(u, up - 0.03, z0 - 0.12, 0.42, 1.2)
    }
    times(tower ? 5 : 4, (r) => {
      const z = z0 + (tower ? 0.034 : 0.004) + r * 0.41
      if (r) G.box(u, (back + up) / 2, z - 0.01, side - 0.07, up - back - 0.03, 0.014, lightOak)
      times(2, (q) => times(7, (i) => !china && (r % 2 ? tumbler : stem)(G, u + (i - 3) * 0.092, 0.26 + q * 0.08, z)))
      if (china) chinaRow(G, u, z, r + (s > 0 ? 1 : 0))
      G.light(u, up - 0.02, z + 0.33, china ? 0.34 : 0.2, 0.9)
    })
    G.box(u, up - 0.03, z1 - 0.008, side - 0.1, 0.014, 0.01, glow)
  }
  // One cornice across the whole piece.
  G.box(c, (0.08 + up) / 2, 3.27, W, up - 0.08, 0.38, joinery)
  for (const [z, d] of [[3.12, 0.018], [3.36, 0.03], [3.41, 0.06], [3.46, 0.09]]) G.box(c, (0.08 + up + d) / 2, z, W + 2 * d, up + d - 0.08, 0.05, edge)
  if (china) return archedChina(G, c, half - 0.002, joinery, caseBack)
  // The alcove: a broad arch over two shelves, with a lit stone back.
  const [spring, rise] = [2.52, 0.4],
    inner = half - 0.09,
    arc = (i) => [c - Math.cos(i * pi) * inner, spring + Math.sin(i * pi) * rise]
  G.sheet(24, 24, (i, j) => [c + (i - 0.5) * 2 * half, back, counter + (3.1 - counter) * j], lined, () => [0, 1, 0])
  G.sheet(48, 10, (i, j) => {
    const [x, z] = arc(i)
    return [x, up, z + (3.1 - z) * j]
  }, joinery, () => [0, 1, 0])
  G.sheet(48, 3, (i, j) => {
    const [x, z] = arc(i)
    return [x, back + (up - back) * j, z]
  }, edge, (i, j, p) => [c - p[0], 0, spring - 1 - p[2]])
  G.cord(Array.from({ length: 41 }, (_, i) => arc(i / 40)).map(([x, z]) => [x, up + 0.004, z + 0.012]), 0.013, edge, 8)
  for (const s of sides) G.box(c + s * (half - 0.045), (0.08 + up) / 2, (counter + 3.1) / 2, 0.09, up - 0.08, 3.1 - counter, joinery)
  for (const z of [1.5, 2.0]) {
    G.box(c, (back + up) / 2 - 0.01, z, 2 * half - 0.18, up - back - 0.02, 0.045, joinery)
    G.box(c, up - 0.06, z - 0.026, 2 * half - 0.26, 0.014, 0.01, glow)
    for (const x of [-0.7, 0, 0.7]) G.light(c + x, up - 0.02, z - 0.12, 0.4, 1.25)
  }
  for (const x of [-0.6, 0.6]) G.light(c + x, up + 0.12, 2.72, 0.45, 1.5)
  // Upper shelf: bottles, a small landscape, and an urn with ivy.
  const v = 0.29,
    [a, b] = [1.523, 2.023]
  times(3, (i) => bottle(G, c + 0.78 - i * 0.12, v, b, 1.08, ['4d5a34', '3f4a2c', '6b4a30'][i]))
  G.box(c + 0.06, 0.225, b + 0.24, 0.6, 0.02, 0.4, material('ffffff', 10))
  for (const s of sides) {
    G.box(c + 0.06 + s * 0.315, 0.232, b + 0.24, 0.035, 0.034, 0.47, agedBrass)
    G.box(c + 0.06, 0.232, b + 0.24 + s * 0.215, 0.66, 0.034, 0.035, agedBrass)
  }
  jar(G, c - 0.45, v, b, 1.05)
  ivy(G, c - 0.76, v, b, 1.35)
  // Lower shelf: books and stoneware.
  bookRow(G, c + 0.62, c + 0.9, v, a, 0.36)
  jar(G, c + 0.42, v, a, 0.75)
  teapot(G, c + 0.05, v, a)
  times(2, (i) => teacup(G, c - 0.17 - i * 0.14, v, a, 0.75, false))
  const t = books(G, c - 0.62, v, a, 3, { w: 0.26, cols: [covers[8], covers[4], covers[1]], print: brass })
  bowlOnShelf(G, c - 0.62, v, t, brass)
  // On the counter: a brass tap over the sink, boards, decanters and greenery.
  G.box(c, 0.36, counter + 0.001, 0.5, 0.32, 0.003, material('8d8a82', 3))
  G.box(c, 0.36, counter + 0.002, 0.46, 0.28, 0.003, material('5c5a54', 3))
  tap(G, c, 0.25, counter)
  if (!tower) for (const [x, h, w] of [[-0.62, 0.36, 0.2], [-0.74, 0.29, 0.17]]) G.padded(c + x, 0.235 + (h < 0.3 ? 0.03 : 0), counter + h / 2, w, 0.018, h, lightOak, 0, 0.22)
  glassVase(G, c + 0.62, 0.36, counter, 0.7, 6, { bare: true })
  gardenRoses(G, c + 0.62, 0.36, counter + 0.185, 0.17, { blooms: 8, buds: 5, tall: 1 })
  // The drinks tray and lemons stand at the sides, or in the middle between the towers.
  const tray = tower ? c - 0.58 : c - half - 0.36
  G.lathe(tray, 0.36, counter, plate(0.18), brass, 34)
  decanter(G, tray - 0.06, 0.34, counter + 0.012, 1.1)
  decanter(G, tray + 0.06, 0.33, counter + 0.012, 1, '9a5f32')
  for (const x of [-0.07, 0.03]) tumbler(G, tray + x, 0.44, counter + 0.012)
  G.light(c, 1.3, 2.9, 0.8, 2.6)
  if (tower) return
  bowlOnShelf(G, c + half + 0.36, 0.36, counter, porcelain)
  times(6, (i) => G.ball(c + half + 0.36 + Math.cos(i * 1.257) * (i < 5 ? 0.055 : 0), 0.36 + Math.sin(i * 1.257) * (i < 5 ? 0.055 : 0), counter + (i < 5 ? 0.085 : 0.125), 0.036, 0.029, 0.029, material('d9bf5e'), 14))
}
// A tall arched china cupboard with glazed double doors, from the image.
function archedChina(G, c, wide, paint, inner) {
  const [back, face] = [0.2, 0.62],
    [half, base, spring] = [0.6, 0.17, 2.24],
    edge = shade(paint, 1.04),
    arc = (a, h = half) => [c - Math.cos(a) * h, spring + Math.sin(a) * h],
    limit = (x, h = half) => spring + Math.sqrt(Math.max(0, h * h - x * x))
  G.solid(c, face / 2, 2 * wide, face)
  G.box(c, (0.08 + face) / 2, base / 2, 2 * wide, face - 0.08, base, paint)
  G.box(c, (0.08 + face) / 2 + 0.008, 0.06, 2 * wide + 0.016, face - 0.064, 0.12, edge)
  for (const s of sides) {
    G.box(c + (s * (half + wide)) / 2, (0.08 + face) / 2, (base + 3.46) / 2, wide - half, face - 0.082, 3.46 - base, paint)
    G.sheet(4, 32, (i, j) => [c + s * (half + (wide - half) * i), face + 0.001, base + (3.06 - base) * j], paint, () => [0, 1, 0])
    G.box(c + s * half, (back + face) / 2, (base + spring) / 2, 0.004, face - back, spring - base, inner)
  }
  G.sheet(44, 8, (i, j) => {
    const [x, z] = arc(i * pi)
    return [x, face + 0.001, z + (3.06 - z) * j]
  }, paint, () => [0, 1, 0])
  G.box(c, (0.08 + face) / 2, 3.26, 2 * wide, face - 0.08, 0.4, paint)
  for (const [z, d] of [[3.12, 0.018], [3.36, 0.03], [3.41, 0.06], [3.46, 0.09]]) G.box(c, (0.08 + face + d) / 2, z + 0.001, 2 * wide + 2 * d, face + d - 0.08, 0.05, edge)
  G.sheet(12, 26, (i, j) => [c + (i - 0.5) * 2 * half, back, base + (spring - base) * j], inner, () => [0, 1, 0])
  G.sheet(44, 8, (i, j) => {
    const [x, z] = arc(i * pi)
    return [c + (x - c) * j, back, spring + (z - spring) * j]
  }, inner, () => [0, 1, 0])
  G.sheet(44, 4, (i, j) => {
    const [x, z] = arc(i * pi)
    return [x, back + (face - back) * j, z]
  }, inner, (i, j, p) => [c - p[0], 0, spring - p[2]])
  G.box(c, (back + face) / 2, base + 0.006, 2 * half, face - back, 0.012, lightOak)
  // Moulded casing.
  const ring = (g, i) => (i < 0.2 ? [c - half - g, base + ((spring - base) * i) / 0.2] : i > 0.8 ? [c + half + g, base + ((spring - base) * (1 - i)) / 0.2] : [c - Math.cos(((i - 0.2) / 0.6) * pi) * (half + g), spring + Math.sin(((i - 0.2) / 0.6) * pi) * (half + g)])
  const clamp = (i) => Math.min(1, Math.max(0, i))
  const steps = [[0, -0.02], [0, 0.018], [0.03, 0.018], [0.036, 0.028], [0.056, 0.034], [0.068, 0.028], [0.071, 0]]
  for (let k = 1; k < steps.length; k++) {
    const [[g0, d0], [g1, d1]] = [steps[k - 1], steps[k]]
    G.sheet(70, 1, (i, j) => {
      const [x, z] = ring(g0 + (g1 - g0) * j, clamp(i))
      return [x, face + d0 + (d1 - d0) * j, z]
    }, edge, (i, j, p) => {
      const o = d0 - d1,
        [x, z] = [p[0] - c, Math.max(0, p[2] - spring)],
        q = Math.hypot(x, z) || 1
      return [(x / q) * o, g1 - g0 + 0.001, (z / q) * o]
    })
  }
  // Glazed doors: arched frames, slim bars and long brass pulls.
  const v = face - 0.014
  for (const [g0, g1, d0, d1] of [[0, -0.048, 0, 0], [-0.048, -0.048, 0, -0.022]])
    G.sheet(70, 1, (i, j) => {
      const [x, z] = ring(g0 + (g1 - g0) * j, clamp(i))
      return [x, v + d0 + (d1 - d0) * j, z]
    }, edge, (i, j, p) => (d1 ? [c - p[0], 0, 1.4 - p[2]] : [0, 1, 0]))
  G.box(c, v - 0.011, base + 0.045, 2 * half, 0.022, 0.09, edge)
  const top = limit(0) - 0.02
  G.box(c, v - 0.011, (base + top) / 2, 0.088, 0.022, top - base, edge)
  G.box(c, v + 0.001, (base + top) / 2, 0.005, 0.003, top - base, shade(paint, 0.55))
  for (const s of sides) {
    const x = s * 0.31,
      t = limit(x) - 0.02
    G.box(c + x, v - 0.011, (base + t) / 2, 0.016, 0.018, t - base, edge)
    G.cord([[c + s * 0.026, v, 1.12], [c + s * 0.026, v + 0.034, 1.12], [c + s * 0.026, v + 0.034, 1.5], [c + s * 0.026, v, 1.5]], 0.007, brass, 10)
  }
  const row = 0.42
  times(6, (k) => {
    const z = base + 0.012 + (k + 1) * row,
      w = z > spring ? Math.sqrt(half * half - (z - spring) ** 2) : half
    if (z < 2.72) G.box(c, v - 0.011, z - 0.012, 2 * w - 0.03, 0.018, 0.016, edge)
  })
  G.sheet(1, 1, (i, j) => [c + (i - 0.5) * 2 * (half - 0.03), v - 0.012, base + 0.08 + (spring - base - 0.08) * j], clear, () => [0, 1, 0])
  G.sheet(30, 1, (i, j) => {
    const [x, z] = arc(i * pi, half - 0.03)
    return [c + (x - c) * j, v - 0.012, spring + (z - spring) * j]
  }, clear, () => [0, 1, 0])
  // Six lit shelves of china.
  times(6, (k) => {
    const z = base + 0.013 + k * row,
      w = z > spring ? Math.sqrt(half * half - (z - spring) ** 2) : half
    if (k) {
      G.box(c, (back + face) / 2 - 0.03, z - 0.012, 2 * w - 0.01, face - back - 0.08, 0.022, lightOak)
      G.box(c, back + 0.012, z - 0.03, 2 * w - 0.06, 0.012, 0.01, glow)
    }
    for (const s of sides) G.light(c + s * 0.28, face - 0.12, z + 0.34, 0.5, 1.05)
    if (k === 5) {
      jar(G, c, 0.36, z, 1)
      for (const s of sides) standing(G, c + s * 0.29, 0.32, z, 0.11)
    } else if (k === 4) {
      for (const x of [-0.42, 0, 0.42]) standing(G, c + x, 0.32, z, x ? 0.14 : 0.17)
    } else if (k === 0) {
      for (const s of sides) times(10, (i) => G.lathe(c + s * 0.16, 0.38, z + i * 0.014, plate(0.125), porcelain, 26))
      for (const s of sides) bowlOnShelf(G, c + s * 0.44, 0.38, z, porcelain)
    } else for (const s of sides) chinaRow(G, c + s * 0.29, z, k + (s > 0 ? 1 : 0))
  })
  G.light(c, face - 0.1, spring + 0.42, 0.45, 1.4)
  G.light(c, face + 0.9, 1.9, 0.6, 2.4)
}
// Plates standing on edge, stacked bowls and teacups for the china cabinet.
function standing(G, u, v, z, r, rim = velvet) {
  for (const [k, col, d] of [[1, porcelain, 0], [0.9, rim, 0.004], [0.86, porcelain, 0.006], [0.62, shade(porcelain, 0.95), 0.008]])
    G.sheet(30, 1, (i, j) => [u + Math.cos(i * 2 * pi) * r * k * j, v - 0.05 + 0.3 * (r + Math.sin(i * 2 * pi) * r * k * j) * -0.5 + 0.05 + d, z + r + Math.sin(i * 2 * pi) * r * k * j], col, () => [0, 1, 0.1])
}
function chinaRow(G, u, z, r) {
  if (r % 3 === 0) for (const s of [-1, 0, 1]) standing(G, u + s * 0.21, 0.29, z, 0.1)
  else if (r % 3 === 1) {
    for (const s of sides) times(5, (i) => G.lathe(u + s * 0.18, 0.3, z + i * 0.018, plate(0.085), porcelain, 22))
    teapot(G, u, 0.29, z)
  } else times(4, (i) => teacup(G, u - 0.24 + i * 0.16, 0.3, z, 0.7, false))
}
function library() {
  const [W, E, S, N] = [40.3, 52.2, 11.1, 21.5]
  const [F] = clad('south', S, W + 0.08, E - 0.08, [[46.25, 1.8]], libraryGreen)
  const [G, g] = clad('north', N, W + 0.08, E - 0.08, [[46.25, 3.5]], libraryGreen)
  const [L, l] = clad('west', W, S + 0.08, N - 0.08, [], libraryGreen)
  const [R, r] = clad('east', E, S + 0.08, N - 0.08, [], libraryGreen)
  // A great limestone fireplace in the middle of the room's long wall, with a raised hearth to sit on.
  const C = 16.3,
    fire = r(C),
    M = fireplace(R, fire, { stone: hearthStone, breast: hearthStone, w: 3.3, grand: true })
  landscape(R, fire, M.v, { z: 2.86, w: 1.4, h: 0.71, lamp: false })
  for (const s of sides) {
    tubeSconce(R, fire + s * 1.3, M.v, 2.86, 0.3)
    taper(R, fire + s * 1.02, M.v + 0.15, M.shelf, 0.2)
    taper(R, fire + s * 1.13, M.v + 0.19, M.shelf, 0.13)
    shelving(R, fire + s * 2.24, 1.16, 1, (...q) => libraryShelf(...q.slice(0, 6), s < 0 ? 0 : 1, q[7]))
  }
  jar(R, fire - 0.8, M.v + 0.16, M.shelf, 0.95)
  bowlOnShelf(R, fire + 0.78, M.v + 0.16, books(R, fire + 0.78, M.v + 0.15, M.shelf, 2, { w: 0.28, cols: [covers[1], covers[4]], print: brass }), brass)
  shelving(F, 43.42, 3, 3, libraryShelf)
  shelving(F, 49.7, 3.6, 3, (...q) => libraryShelf(...q.slice(0, 6), q[6] + 1, q[7]))
  // Two sofas back to back, each with its own circle: two swivel chairs opposite and two armchairs at the head, facing the fire.
  const mid = 48.65
  sofaTable(mid, C, 2.3)
  for (const s of sides) {
    const out = s > 0 ? 0 : pi
    // Each rug reaches under every chair, the lamp table and the feet of its sofa.
    F.box(48.125, C + s * 2.06 - S, 0.008, 4.85, 3.82, 0.016, material('f3e6cf', 12))
    roomy(mid, C + s * 0.7, out, { pillows: [[-0.86, 0.48, damask, 0.24], [-0.56, 0.38, camel, 0.1], [0.86, 0.48, damask, -0.24], [0.56, 0.38, sprigPrint, -0.1]] })
    for (const t of sides) swivelChair(mid + t * 0.78, C + s * 3.2, (s > 0 ? pi : 0) + t * s * 0.16)
    lampTable(at(mid, C + s * 3.42), 0, 0)
    for (const v of [1.52, 2.62]) roomy(46.42, C + s * v, -pi / 2, { w: 0.98, seats: 1, col: camel, pillows: [[0.02, 0.42, sprigPrint, 0.1]] })
    coffeeTable(at(mid, C + s * 2, out), 0, 0, 1.25, 0.66)
  }
  // Beyond the bookcases, an arched mirror on one side. On the other, a staff door hidden in the paneling.
  estateMirror(R, r(12.28), 0.6)
  hiddenDoor(R, r(20.3), 0.163, { w: 1.06, field: libraryGreen, paint: libraryGreen, joint: shade(libraryGreen, 0.62), pull: true })
  cove(R, r(S) + 0.2, r(N) - 0.2, FACE, libraryGreen, { z: 3.37 })
  cove(L, l(N) + 0.2, l(S) - 0.2, FACE, libraryGreen, { z: 3.37 })
  cove(G, g(E) + 0.2, g(W) - 0.2, FACE, libraryGreen, { z: 3.37 })
  register(G, g(50.1))
  picture(G, g(50.1), FACE + 0.03, 1.95, 0.6, 0.8)
  for (const s of sides) drumSconce(G, g(50.1 + s * 0.72), FACE, 1.85)
  // The games side: mahjong, a round puzzle table and the bar.
  const mj = 13.95
  carpet(at(42.35, mj), 0, 0, 2.7, 2.7)
  mahjong(42.35, mj, 0)
  backgammon(41.62, 16.3, pi / 2)
  F.box(42.5, 18.1 - S, 0.008, 3.4, 3.5, 0.016, material('f3e6cf', 12))
  const O = at(42.5, 18.1)
  O.solid(0, 0, 1.15, 1.15)
  O.lathe(0, 0, 0, [[0.33, 0], [0.34, 0.03], [0.3, 0.05], ...smooth([[0.24, 0.06], [0.1, 0.12], [0.13, 0.26], [0.13, 0.42], [0.08, 0.54], [0.14, 0.64]], 4), [0.36, 0.69]], tableWood, 40)
  O.lathe(0, 0, 0.69, [[0.64, 0], [0.668, 0.008], [0.67, 0.026], [0.655, 0.038], [0, 0.038]], tableWood, 72)
  O.lathe(0, 0, 0.7285, [[0.6, 0], [0.594, 0.0006]], brass, 72)
  puzzle(O, 0.04, -0.02, 0.729)
  for (const s of sides) for (const t of sides) gameChair(42.5 + s * 0.7, 18.1 + t * 0.7, Math.atan2(s, -t))
  bar(G, g(42.3))
  // Low bookcases between white columns divide the room and leave a wide way through.
  divider(44.7625, 12.38, 15.22)
  divider(44.7625, 17.38, 19.42)
  portrait(L, l(16.3), 2.24, 0.62, 0.98, true)
  for (const s of sides) drumSconce(L, l(16.3 + s * 0.8), FACE, 1.85)
  for (const y of [13.2, 18.35]) picture(L, l(y), FACE + 0.03, 1.95, 0.6, 0.8)
  const H = at(0, 0)
  for (const [x, y] of [[42.35, 14.567], [48.5, 14.567], [48.5, 18.033], [42.5, 18.033]]) {
    chandelier(H, x, y, 2.42)
    H.light(x, y, 2.75, x < 44 ? 1.25 : 0.95, 3.8)
  }
  for (const [x, y] of [[46.25, 13], [46.25, 19.8], [51, 12.4], [50.8, 20]]) H.light(x, y, 3.2, 0.6, 3.6)
}
function puzzle(F, u, v, z) {
  // A garden scene, nearly finished, with loose pieces waiting beside it.
  const [nx, ny, s] = [12, 9, 0.036]
  const tone = (i, j) => (j > 5 ? ['cddbe0', 'dfe6e2', 'c2d2d8'] : j > 3 ? ['7f9468', '94a77a', '6b8157'] : ['b7bf86', '8fa066', 'd9c9a0'])[(i * 7 + j * 5) % 3]
  times(nx, (i) => times(ny, (j) => {
    if ((i > 8 && j < 3) || (i * 5 + j * 3) % 23 === 0) return
    F.box(u + (i - nx / 2) * s, v - (j - ny / 2) * s, z + 0.002, s - 0.0012, s - 0.0012, 0.004, material(tone(i, j)))
  }))
  times(16, (i) => F.box(u + 0.2 + vary(-0.02, 0.14), v + 0.06 + vary(-0.02, 0.2), z + 0.002, s * 0.9, s * 0.9, 0.004, material(tone(i, i % 9)), vary(0, 3)))
  teacup(F, u - 0.33, v + 0.2, z, 0.8)
}

// ---- The Salon ----
function setting(F, u, v, s, round = false) {
  // One place, facing the table from the side s.
  const z = 0.785,
    T = (a, b) => [u + b * s, v + a]
  F.lathe(u, v, z, plate(0.178), brass, 36)
  F.lathe(u, v, z + 0.012, plate(0.135), porcelain, 32)
  F.lathe(u, v, z + 0.032, [[0.133, 0], [0.126, -0.0025]], pillow, 32)
  F.lathe(u, v, z + 0.022, plate(0.1), porcelain, 28)
  F.padded(u, v, z + 0.05, 0.085, 0.17, 0.03, sheet, 0, 0.35)
  F.cord([[u - 0.045, v, z + 0.05], [u, v, z + 0.067], [u + 0.045, v, z + 0.05]], 0.0022, foliage, 5)
  times(4, (i) => F.blade(u, v, z + 0.068, 0.045, 0.018, i * 1.57 + 0.6, 0.25, foliage))
  for (const [a, w] of round ? [[-0.2, 0.012], [0.2, 0.013]] : [[-0.215, 0.012], [-0.24, 0.012], [0.21, 0.013], [0.235, 0.011]]) {
    const [p, q] = T(a, round ? 0.03 : 0)
    F.box(p, q, z + 0.004, 0.19, w * 0.45, 0.004, brass)
    F.box(p - s * 0.075, q, z + 0.005, 0.05, w * 1.35, 0.004, brass)
  }
  for (const [a, b, k] of [[0.13, -0.19, 1], [0.05, -0.215, 0.86], [0.195, -0.125, 0.72]]) {
    const [p, q] = T(a, b)
    F.lathe(p, q, z, [[0.034, 0.002], [0.005, 0.008], [0.004, 0.08], [0.02, 0.095], [0.034, 0.13], [0.033, 0.18], [0.03, 0.2]].map(([r, h]) => [r * k, h * k]), clear, 16)
    F.lathe(p, q, z + 0.199 * k, [[0.0305 * k, 0], [0.029 * k, 0.0015]], gloss, 16)
  }
}
function brassUrn(F, u, v, z, k, heads) {
  F.lathe(u, v, z, [[0.075, 0], [0.078, 0.014], ...smooth([[0.03, 0.03], [0.02, 0.06], [0.04, 0.085], [0.1, 0.12], [0.125, 0.18], [0.135, 0.215]], 3), [0.128, 0.216], [0.1, 0.17], [0, 0.15]].map(([r, h]) => [r * k, h * k]), agedBrass, 32)
  hydrangeas(F, u, v, z - 0.06 * k, k, heads, { vase: false, tones: creamTones, core: 0.96, full: 1.14, florets: k > 1 ? 210 : 130 })
  branches(F, u, v, z + 0.12 * k, 0.55 * k, false)
}
// One long table for twenty, kept as the other choice: SALON=long draws it.
function longDining() {
  // The table: light oak with brass feet and a brass line in the apron, on turned legs joined by a stretcher.
  const x = 46.25,
    y = 27.75,
    T = at(x, y),
    len = 7.1
  T.solid(0, 0, 1.3, len)
  T.box(0, 0, 0.765, 1.32, len, 0.04, lightOak)
  T.box(0, 0, 0.735, 1.28, len - 0.04, 0.02, shade(lightOak, 0.9))
  T.box(0, 0, 0.67, 1.12, len - 0.24, 0.11, lightOak)
  for (const v of [-3.3, -1.1, 1.1, 3.3])
    for (const s of sides) {
      T.lathe(s * 0.46, v, 0, [[0.045, 0], [0.062, 0.006], [0.064, 0.05], [0.058, 0.062]], brass, 20)
      T.box(s * 0.46, v, 0.12, 0.11, 0.11, 0.12, lightOak)
      T.lathe(s * 0.46, v, 0.18, smooth([[0.045, 0], [0.032, 0.025], [0.065, 0.12], [0.055, 0.19], [0.03, 0.25], [0.05, 0.29], [0.036, 0.33], [0.05, 0.37]], 3), lightOak, 20)
      T.box(s * 0.46, v, 0.6, 0.11, 0.11, 0.1, lightOak)
      if (s > 0) T.box(0, v, 0.12, 0.86, 0.06, 0.05, lightOak)
    }
  T.box(0, 0, 0.12, 0.07, 6.6, 0.05, lightOak)
  for (const s of sides) {
    T.box(s * 0.561, 0, 0.645, 0.004, len - 0.3, 0.012, brass)
    T.box(0, s * (len / 2 - 0.119), 0.645, 1.06, 0.004, 0.012, brass)
  }
  // Linen runner falling over both ends.
  const half = len / 2
  T.sheet(3, 60, (i, j) => {
    const p = (j * 2 - 1) * (half + 0.36),
      a = Math.abs(p),
      s = Math.sign(p)
    return a < half ? [(i - 0.5) * 0.42, p, 0.788] : [(i - 0.5) * 0.42, s * (half + 0.006), 0.788 - (a - half)]
  }, paperCloth, (i, j) => (Math.abs(j * 2 - 1) * (half + 0.36) < half ? [0, 0, 1] : [0, j < 0.5 ? -1 : 1, 0.1]))
  times(9, (i) => {
    const v = (i - 4) * 0.742
    for (const s of sides) {
      setting(T, s * 0.45, v, s)
      tallChair(x + s * 0.96, y + v, (s * pi) / 2)
    }
  })
  for (const s of sides) {
    const v = s * (half - 0.2)
    diningChair(x, y + s * (half + 0.36), s > 0 ? pi : 0, true)
    T.lathe(0, v, 0.79, plate(0.165), material('f2ede2'), 34)
    T.lathe(0, v, 0.802, plate(0.135), porcelain, 32)
    T.padded(0, v, 0.832, 0.17, 0.085, 0.03, sheet, 0, 0.35)
  }
  brassUrn(T, 0, 0, 0.79, 1.35, 13)
  for (const s of sides) {
    brassUrn(T, 0, s * 1.75, 0.79, 0.85, 8)
    taper(T, 0.03, s * 0.75, 0.79, 0.34)
    taper(T, -0.07, s * 0.98, 0.79, 0.27)
    taper(T, 0.05, s * 2.35, 0.79, 0.3)
    taper(T, -0.06, s * 2.62, 0.79, 0.22)
  }
  carpet(at(x, y - 0.05), 0, 0, 4.1, 9.4, wool)
  crystal(x, y, 2.28)
}
// Brass frame with stepped tiers of crystal prisms, after the rectangular chandelier.
const prism = material('f6ecd8', 36)
const drops = (F, points, top, h) =>
  points.forEach(([u, v], i) => {
    const d = h * vary(0.985, 1.015)
    F.box(u, v, top - d / 2, 0.0165, 0.0165, d, i % 5 === 3 ? clear : shade(prism, vary(0.93, 1.04)), pi / 4)
    F.ball(u, v, top - 0.004, 0.006, 0.006, 0.006, brass, 6)
  })
function crystal(x, y, z, { L = 4.3, turn = 0, tiers = [[0.62, 4.3, 0.24, 0], [0.42, 3.9, 0.25, 0.17]], power = 3.6 } = {}) {
  const F = at(x, y, turn),
    W = tiers[0][0]
  const rails = (w, l, h, t) => {
    for (const s of sides) {
      F.box((s * w) / 2, 0, h, t, l + t, t, brass)
      F.box(0, (s * l) / 2, h, w, t, t, brass)
    }
  }
  for (const [w, l, h, drop] of tiers) {
    const top = z + 0.42 - drop,
      [n, m] = [Math.round(l / 0.031), Math.round(w / 0.031)]
    drops(F, sides.flatMap((s) => [...Array.from({ length: n }, (_, i) => [(s * w) / 2, ((i + 0.5) / n - 0.5) * l]), ...Array.from({ length: m }, (_, i) => [((i + 0.5) / m - 0.5) * w, (s * l) / 2])]), top, h)
    rails(w, l, top + 0.008, 0.018)
  }
  rails(W + 0.02, L + 0.02, z + 0.45, 0.045)
  for (const k of [-2, -1, 0, 1, 2]) F.box(0, k * L * 0.163, z + 0.45, W, 0.03, 0.03, brass)
  F.box(0, 0, z + 0.45, 0.03, L, 0.03, brass)
  const n = Math.round(L * 3.3)
  times(n, (i) => {
    const v = ((i + 0.5) / n - 0.5) * (L - 0.3)
    for (const s of sides) {
      F.lathe(s * 0.11, v, z + 0.37, [[0.011, 0], [0.011, 0.08]], brass, 8)
      F.ball(s * 0.11, v, z + 0.34, 0.017, 0.017, 0.035, bulbs, 8)
    }
  })
  for (const s of sides) {
    const c = s * L * 0.3256
    F.lathe(0, c, 3.83, [[0.05, 0], [0.075, 0.03], [0.075, 0.055]], brass, 24)
    times(26, (k) => {
      const q = (3.83 - z - 0.47) / 26
      F.cord([[0, c, z + 0.47 + k * q], [0, c, z + 0.47 + (k + 0.86) * q]], k % 2 ? 0.005 : 0.011, brass, 6)
    })
  }
  for (const k of [-1, 0, 1]) F.light(0, k * L * 0.35, z - 0.2, power, 5.2)
}
// The same crystal in rounds, for the Concierge: tiers of prisms on brass rings.
// Brass branches hung with glass drops, from the same image.
const teardrop = smooth([[0.0015, 0], [0.004, -0.022], [0.0105, -0.045], [0.0145, -0.06], [0.0125, -0.073], [0.006, -0.081], [0, -0.083]], 3)
function branchChandelier(x, y, z, reach = 0.86) {
  const F = at(x, y)
  const drop = (u, v, h, i) => {
    const l = vary(0.03, 0.13)
    F.cord([[u, v, h], [u, v, h - l]], 0.0011, brass, 4)
    F.lathe(u, v, h - l, teardrop.map(([r, q]) => [r * vary(0.98, 1.02) * 1.25, q * 1.15]), i % 5 < 2 ? prism : clear, 12)
  }
  let k = 0
  const tip = (u, v, h) => {
    k++
    if (k % 3 === 0) {
      F.lathe(u, v, h - 0.004, [[0.008, 0], [0.01, 0.006], [0.0065, 0.022]], brass, 10)
      F.ball(u, v, h + 0.036, 0.0085, 0.0085, 0.019, bulbs, 8)
    }
    drop(u, v, h, k)
  }
  times(20, (i) => {
    const a = (i / 20) * 2 * pi + vary(-0.1, 0.1),
      l = reach * (i % 2 ? vary(0.62, 0.78) : vary(0.92, 1)),
      lift = i % 2 ? vary(0.06, 0.2) : vary(-0.02, 0.07),
      bend = vary(-0.3, 0.3)
    const on = (t) => {
      const q = a + bend * t * t,
        r = l * t
      return [Math.cos(q) * r, Math.sin(q) * r, z + lift * Math.sin((t * pi) / 1.6) + 0.02 * Math.sin(t * 13 + i)]
    }
    F.cord(Array.from({ length: 9 }, (_, j) => on(j / 8)), 0.0075, brass, 7, 0.55)
    tip(...on(1))
    for (const [t, side, len] of [[0.34, 1, 0.2], [0.48, -1, 0.24], [0.64, 1, 0.22], [0.76, -1, 0.17], [0.88, 1, 0.12]]) {
      const [u, v, h] = on(t),
        q = a + bend * t * t + side * vary(0.5, 0.95),
        m = len * vary(0.8, 1.15),
        up = vary(-0.05, 0.13)
      const end = [u + Math.cos(q) * m, v + Math.sin(q) * m, h + up]
      F.cord([[u, v, h], [u + Math.cos(q + 0.2) * m * 0.5, v + Math.sin(q + 0.2) * m * 0.5, h + up * 0.35], end], 0.0048, brass, 6, 0.6)
      tip(...end)
      if (t < 0.8) drop(u, v, h, k + i)
    }
  })
  F.ball(0, 0, z, 0.05, 0.05, 0.035, brass, 16)
  F.cord([[0, 0, z], [0, 0, 3.85]], 0.004, agedBrass, 6)
  for (const i of [0, 1, 2]) {
    const a = (i / 3) * 2 * pi + 0.4
    F.cord([[Math.cos(a) * 0.5, Math.sin(a) * 0.5, z + 0.05], [Math.cos(a) * 0.06, Math.sin(a) * 0.06, 3.84]], 0.0022, agedBrass, 5)
  }
  F.lathe(0, 0, 3.825, [[0, 0], [0.13, 0], [0.135, 0.006], [0.135, 0.04], [0.12, 0.06]], brass, 40)
  F.light(0, 0, z - 0.3, 6.8, 6.4)
}
// A slender sconce: one lamp in a clear glass tube on a brass rod.
function tubeSconce(F, u, v, z, power = 0.55) {
  F.box(u, v + 0.012, z, 0.05, 0.024, 0.22, brass)
  for (const s of sides) F.cord([[u, v + 0.02, z + s * 0.09], [u, v + 0.075, z + s * 0.09]], 0.006, brass, 8)
  F.lathe(u, v + 0.075, z - 0.27, [[0, 0], [0.007, 0.004], [0.007, 0.11], [0.032, 0.115], [0.032, 0.135], [0.01, 0.137]], brass, 18)
  F.lathe(u, v + 0.075, z + 0.13, [[0.01, 0], [0.032, 0.002], [0.032, 0.022], [0.007, 0.027], [0.007, 0.13], [0, 0.135]], brass, 18)
  F.lathe(u, v + 0.075, z - 0.135, [[0.029, 0], [0.029, 0.267]], clear, 24)
  F.ball(u, v + 0.075, z, 0.0095, 0.0095, 0.095, bulbs, 10)
  F.light(u, v + 0.2, z + 0.05, power, 1.9)
}
export function crystalRound(x, y, z, k = 1, tiers = [[0.6, 0.62, 0.24], [0.46, 0.45, 0.24], [0.31, 0.28, 0.24], [0.16, 0.12, 0.2]], power = 3.2) {
  const F = at(x, y)
  const [R, high] = tiers[0]
  for (const [r, top, h] of tiers) {
    const n = Math.round((2 * pi * r * k) / 0.031)
    drops(F, Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 2 * pi) * r * k, Math.sin((i / n) * 2 * pi) * r * k]), z + top, h)
    F.lathe(0, 0, z + top, [[r * k - 0.009, 0], [r * k + 0.009, 0], [r * k + 0.009, 0.018], [r * k - 0.009, 0.018], [r * k - 0.009, 0]], brass, 64)
    times(Math.round(r * 20), (i) => {
      const a = (i / Math.round(r * 20)) * 2 * pi
      F.ball(Math.cos(a) * r * k * 0.72, Math.sin(a) * r * k * 0.72, z + top - 0.07, 0.016, 0.016, 0.034, bulbs, 8)
    })
  }
  F.lathe(0, 0, z + high, [[R * k - 0.012, 0], [R * k + 0.014, 0], [R * k + 0.014, 0.05], [R * k - 0.012, 0.05]], brass, 72)
  times(6, (i) => {
    const a = (i / 6) * 2 * pi
    F.cord([[Math.cos(a) * R * k, Math.sin(a) * R * k, z + high + 0.04], [Math.cos(a) * 0.25, Math.sin(a) * 0.25, z + high + 0.14], [0, 0, z + high + 0.28]], 0.007, brass, 8)
  })
  F.lathe(0, 0, z, smooth([[0, -0.1], [0.012, -0.09], [0.026, -0.06], [0.012, -0.03], [0.01, 0], [0.01, high + 0.28]], 3), brass, 16)
  F.lathe(0, 0, z + high + 0.24, smooth([[0.012, 0], [0.034, 0.03], [0.02, 0.07], [0.012, 0.09]], 3), brass, 20)
  const links = Math.round((3.83 - z - high - 0.32) / 0.045)
  if (links > 0)
    times(links, (i) => {
    const q = (3.83 - z - high - 0.32) / links
    F.cord([[0, 0, z + high + 0.32 + i * q], [0, 0, z + high + 0.32 + (i + 0.86) * q]], i % 2 ? 0.005 : 0.011, brass, 6)
  })
  F.lathe(0, 0, 3.83, [[0.05, 0], [0.085, 0.03], [0.085, 0.055]], brass, 24)
  F.light(0, 0, z - 0.25, power, 6.4)
}
function salon() {
  const [W, E, S, N] = [40.3, 52.2, 21.5, 33.9]
  const [P] = clad('south', S, W + 0.08, E - 0.08, [[46.25, 3.5]], salonPaper)
  const [G, g] = clad('north', N, W + 0.08, E - 0.08, [[46.25, 2.2]], salonPaper)
  const [L, l] = clad('west', W, S + 0.08, N - 0.08, [], salonPaper, material('ffffff', 40))
  const [R, r] = clad('east', E, S + 0.08, N - 0.08, [], salonPaper)
  // Pressed botanicals between sconces, on either side of the Library doors.
  for (const c of [42.55, 50.05]) {
    picture(P, c, FACE + 0.03, 1.98, 0.72, 0.98)
    for (const s of sides) drumSconce(P, c + s * 0.78, FACE, 1.85)
  }
  // The Library's great limestone fireplace, with the same raised hearth to sit on.
  const fire = r(27.7),
    M = fireplace(R, fire, { stone: hearthStone, breast: hearthStone, w: 3.3, grand: true })
  landscape(R, fire, M.v, { z: 2.86, w: 1.4, h: 0.71, lamp: false })
  jar(R, fire - 0.8, M.v + 0.16, M.shelf, 0.95)
  bowlOnShelf(R, fire + 0.78, M.v + 0.16, books(R, fire + 0.78, M.v + 0.15, M.shelf, 2, { w: 0.28, cols: [covers[1], covers[4]], print: brass }), brass)
  // Cupboards and arched shelves on either side join the chimney breast as one piece, green inside.
  for (const s of sides) {
    tubeSconce(R, fire + s * 1.3, M.v, 2.86, 0.3)
    taper(R, fire + s * 1.02, M.v + 0.15, M.shelf, 0.2)
    taper(R, fire + s * 1.13, M.v + 0.19, M.shelf, 0.13)
    hearthCabinet(R, fire + s * 2.56, 1.8, s > 0 ? 0 : 2)
  }
  // An arched mirror at one end of the fireplace wall. At the other, a staff door hidden in the wainscot and paper.
  estateMirror(R, r(22.93), 0.7)
  hiddenDoor(R, r(32.2), 0.163, { w: 1.06, field: salonPaper, papered: true, joint: material('b8ae96', 6), pull: true })
  // The feature wall across from the fire: one misty landscape from end to end, washed with light.
  const m = l(27.2)
  for (const x of [-2.8, -1.4, 0, 1.4, 2.8]) L.light(m + x, FACE + 1.3, 2.7, 0.6, 3)
  L.light(l(22.6), FACE + 1.2, 2.6, 0.5, 2.6)
  cove(L, l(N) + 0.2, l(S) - 0.2, FACE, salonBeige, { z: 3.37 })
  cove(P, W + 0.2, E - 0.2, FACE, salonBeige, { z: 3.37 })
  cove(G, g(E) + 0.2, g(W) - 0.2, FACE, salonBeige, { z: 3.37 })
  // Two tables for ten, one on each side of the fire, with a buffet between them. One rug carries every
  // piece of furniture in the room, with a border of bare oak left around it.
  if (!process.env.SALON) {
    at(0, 0).box(45.63, 27.75, 0.008, 9.82, 9.7, 0.016, material('fdf8ee', 12))
    // The wood buffet serves both tables, with drawers and cupboards on each side.
    salonBuffet(45.95, 27.7, 0, true)
    for (const x of [45.1, 46.8]) at(0, 0).light(x, 27.7, 2.1, 0.5, 1.6)
    // Below the mural, a backgammon table for two between a pair of lamps.
    champagneCorner(40.98, 27.7)
    for (const s of sides) lampTable(at(41.12, 27.7), 0, s * 1.62, 0.75)
    for (const s of sides) at(0, 0).light(41.95, 27.7 + s * 0.5, 2.3, 0.85, 2.4)
    // Two camel leather club chairs by the hearth, with a brass table between them.
    for (const s of sides) roomy(49.5, 27.7 + s * 1.6, s < 0 ? -0.62 : 0.62 - pi, { w: 0.98, seats: 1, col: camelLeather, pillows: [[0.02, 0.42, damask, 0.1]] })
    coffeeTable(at(49.15, 27.7, pi / 2), 0, 0, 1.3, 0.78, brass)
  }
  if (process.env.SALON === 'long') longDining()
  else for (const y of [25.2, 30.3]) {
    ;(process.env.SALON === 'round' ? roundDining : longTable)(45.95, y)
    // A slim crystal chandelier over each table, in two stepped tiers.
    // They hang 36 inches above the table, the usual height over a dining table.
    at(0, 0).light(45.95, y, 2.9, 1.5, 5.2)
    crystal(45.95, y, 1.63, { L: 1.96, turn: pi / 2, tiers: [[0.46, 1.96, 0.22, 0], [0.3, 1.74, 0.22, 0.16]], power: 0.62 })
  }
  for (const [a, b] of [[42, 23.2], [42.2, 32], [50.2, 32], [46.2, 32.1], [46.2, 21.9], [50.2, 21.9]]) at(0, 0).light(a, b, 3.1, 0.42, 3.4)
  // A built-in bar on one side of the gallery door, and the matching china cabinet on the other.
  bar(G, g(49.85), { W: 3.4, paint: libraryGreen })
  bar(G, g(42.65), { W: 3.4, paint: libraryGreen, china: true })
  oliveTree(L, l(22.35), 0.55, 1.5)
  pocketDoors()
}
// A tall arched mirror with a fine brass grid above the chair rail, between two sconces.
function estateMirror(F, u, half) {
  const [base, spring] = [1.12, 2.98 - half]
  feature(F, 'gap', u, FACE, 2 * half + 0.16, base - 0.04, spring + half + 0.04)
  gardenArch(at(...F.spot(u, FACE - 0.02), F.turn), material('f5f5f0', 21), { half, base, spring, rise: half, rows: 6 })
  for (const s of sides) drumSconce(F, u + s * (half + 0.24), FACE, 1.85, 1)
  F.light(u, 1.1, 2.6, 1.6, 4)
}
// One panelled leaf, drawn part way across a staff door to screen the Scullery.
export function staffDoor(x, y, width, turn = -pi / 2, tall = 2.9) {
  const F = at(x, y, turn),
    w = width * 0.42,
    u = -width / 2 + w / 2
  F.solid(u, 0, w, 0.06)
  F.box(u, 0, tall / 2, w, 0.052, tall, mill)
  for (const t of sides) {
    const v = t * 0.028
    for (const [z0, z1] of [[0.24, 0.92], [1.2, 2.2]]) {
      for (const q of sides) F.box(u + q * (w / 2 - 0.11), v, (z0 + z1) / 2, 0.022, 0.014, z1 - z0, shade(mill, 1.04))
      for (const z of [z0, z1]) F.box(u, v, z, w - 0.2, 0.014, 0.022, shade(mill, 1.04))
    }
    F.box(u + w / 2 - 0.05, t * 0.029, 1.05, 0.04, 0.008, 0.19, brass)
  }
}
// Panelled pocket doors, drawn part way out of the wall.
function pocketDoors() {
  const F = at(46.25, 21.5)
  for (const s of sides) {
    const u = s * 1.5,
      w = 0.5
    F.solid(u, 0, w, 0.06)
    F.box(u, 0, 1.45, w, 0.052, 2.9, mill)
    for (const t of sides) {
      const v = t * 0.028
      for (const [z0, z1] of [[0.24, 0.92], [1.2, 2.2]]) {
        for (const q of sides) F.box(u + q * 0.15 - s * 0.03, v, (z0 + z1) / 2, 0.022, 0.014, z1 - z0, shade(mill, 1.04))
        for (const z of [z0, z1]) F.box(u - s * 0.03, v, z, 0.322, 0.014, 0.022, shade(mill, 1.04))
      }
      F.box(u - s * 0.215, t * 0.029, 1.05, 0.04, 0.008, 0.19, brass)
      F.box(u - s * 0.215, t * 0.0325, 1.05, 0.02, 0.004, 0.14, agedBrass)
    }
  }
}

export { gameChair, chandelier, shelving, clad, drum, carpet, oliveTree, barrel, clubChair, cageLantern, jar, ivy, olive, joinery, ivoryWall, FACE }

export function parlors({ art }) {
  nailSalon()
  quietLounge()
  library()
  salon()
}
