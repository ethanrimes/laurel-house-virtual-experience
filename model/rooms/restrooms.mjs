import { material, shade, pi, letterQuads } from '../building/mesh.mjs'
import { recessed } from '../building/coffers.mjs'
import { at, times, sides, folded, hydrangeas, robe } from './boutique.mjs'
import { glassVase } from './bistro.mjs'
import { counter, archMirror, drumSconce, votive, front, downlight } from './suites.mjs'
import { clad, drum, FACE } from './parlors.mjs'
import { stack } from './hall.mjs'
import { feature, hiddenDoor, powderPaper } from '../building/millwork.mjs'

// The restrooms: two private powder rooms off the Welcome Gallery, one beside the studios,
// and private toilet rooms inside the Dressing Suite.
const white = material('f0eee4', 16),
  gloss = material('ffffff', 16),
  marble = material('ffffff', 23),
  oak = material('f5e9d5', 33),
  brass = material('cbb584', 3),
  water = material('dfe9e4', 5),
  paper = material('fdfcf8', 6),
  sheet = material('fcf9f2', 6),
  linen = material('f4ecdf', 6),
  green = material('6e755d', 6),
  plateGreen = material('435030'),
  ink = material('f7f1e2'),
  floor = material('f6f1e6', 52),
  border = material('6b8a62', 46)

// A traditional toilet: a skirted oval bowl with its lid closed, and a moulded tank with a brass lever.
export function toilet(F, u, v0) {
  F.solid(u, v0 + 0.36, 0.42, 0.72)
  // Half width, back edge, front edge and height of each ring, from the foot to the rim.
  const P = [[0.125, 0.12, 0.52, 0], [0.128, 0.12, 0.525, 0.02], [0.112, 0.13, 0.5, 0.05], [0.108, 0.14, 0.5, 0.15], [0.135, 0.14, 0.58, 0.25], [0.172, 0.15, 0.665, 0.34], [0.182, 0.155, 0.69, 0.39], [0.182, 0.155, 0.69, 0.405]]
  const ring = (i, [w, a, b, z], g = 0) => {
    const t = i * 2 * pi,
      c = Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.86
    return [u + c * (w + g), v0 + (a + b) / 2 + Math.sin(t) * ((b - a) / 2 + g), z]
  }
  const between = (j) => {
    const k = Math.min(1, Math.max(0, j)) * (P.length - 1),
      n = Math.min(P.length - 2, Math.floor(k))
    return P[n].map((p, m) => p + (P[n + 1][m] - p) * (k - n))
  }
  const out = (i) => [Math.cos(i * 2 * pi), Math.sin(i * 2 * pi), 0]
  F.sheet(44, 14, (i, j) => ring(i, between(j)), gloss, out)
  // Seat and lid, with a fine shadow line between them.
  const rim = P.at(-1)
  for (const [z, h, g] of [[0.407, 0.016, 0.004], [0.427, 0.018, 0.006]]) {
    F.sheet(44, 1, (i, j) => ring(i, [rim[0], rim[1], rim[2], z + h * Math.min(1, Math.max(0, j))], g), gloss, out)
    F.sheet(44, 4, (i, j) => {
      const [x, y] = ring(i, [rim[0], rim[1], rim[2], 0], g),
        k = Math.min(1, Math.max(0, j)),
        [cu, cv] = [u, v0 + (rim[1] + rim[2]) / 2]
      return [cu + (x - cu) * k, cv + (y - cv) * k, z + h + 0.006 * (1 - k * k)]
    }, gloss, () => [0, 0, 1])
  }
  F.padded(u, v0 + 0.1, 0.6, 0.4, 0.17, 0.4, gloss, 0, 0.12)
  F.box(u, v0 + 0.1, 0.405, 0.3, 0.17, 0.05, gloss)
  F.padded(u, v0 + 0.1, 0.815, 0.44, 0.2, 0.035, gloss, 0, 0.2)
  F.ball(u - 0.13, v0 + 0.19, 0.73, 0.017, 0.01, 0.017, brass, 14)
  F.cord([[u - 0.13, v0 + 0.198, 0.73], [u - 0.065, v0 + 0.204, 0.722]], 0.0065, brass, 10)
}
// Paper on a brass holder. It hangs on whichever wall frame it is given.
function roll(F, u, v, z = 0.72) {
  for (const s of sides) F.cord([[u + s * 0.075, v, z + 0.03], [u + s * 0.075, v + 0.07, z + 0.02], [u + s * 0.075, v + 0.075, z]], 0.006, brass, 8)
  F.cord([[u - 0.08, v + 0.075, z], [u + 0.08, v + 0.075, z]], 0.007, brass, 8)
  F.cord([[u - 0.056, v + 0.075, z], [u + 0.056, v + 0.075, z]], 0.047, paper, 20)
  F.box(u, v + 0.121, z - 0.045, 0.108, 0.002, 0.09, paper)
}
function grabBar(F, a, b, z, v = FACE) {
  F.cord([[a, v, z], [a, v + 0.05, z], [b, v + 0.05, z], [b, v, z]], 0.0155, brass, 12)
  for (const u of [a, b]) F.ball(u, v + 0.004, z, 0.036, 0.007, 0.036, brass, 18)
}
function towelRail(F, u, z = 1.15, w = 0.5) {
  F.cord([[u - w / 2, FACE, z], [u - w / 2, FACE + 0.07, z], [u + w / 2, FACE + 0.07, z], [u + w / 2, FACE, z]], 0.008, brass, 10)
  F.padded(u, FACE + 0.07, z - 0.2, w * 0.62, 0.05, 0.44, sheet, 0, 0.12)
  F.box(u, FACE + 0.097, z - 0.36, w * 0.61, 0.003, 0.016, green)
}
// A square panelled door standing open, flat along a side wall. `s` is the hinge side.
export function leaf(x, y, w, turn) {
  const G = at(x, y, turn),
    H = 2.44
  G.solid(w / 2, 0, w, 0.05)
  G.box(w / 2, 0, 0.012 + (H - 0.012) / 2, w, 0.044, H - 0.012, white)
  for (const t of sides) {
    for (const [a, b] of [[0.2, 0.9], [1.08, 1.92], [2.04, 2.32]]) {
      const [p, q] = [0.13, w - 0.13]
      for (const [k, m, d] of [[0, 0.022, 0.012], [0.022, 0.012, 0.006]]) {
        for (const u of [p + k + m / 2, q - k - m / 2]) G.box(u, t * (0.022 + d / 2), (a + b) / 2, m, d, b - a - 2 * k, white)
        for (const z of [a + k + m / 2, b - k - m / 2]) G.box((p + q) / 2, t * (0.022 + d / 2), z, q - p - 2 * k, d, m, white)
      }
      G.box((p + q) / 2, t * 0.0255, (a + b) / 2, q - p - 0.13, 0.007, b - a - 0.13, white)
    }
    G.box(w - 0.06, t * 0.027, 0.99, 0.055, 0.01, 0.28, brass)
    G.cord([[w - 0.06, t * 0.03, 1.03], [w - 0.06, t * 0.07, 1.03], [w - 0.085, t * 0.077, 1.03], [w - 0.19, t * 0.077, 1.032]], 0.0115, brass, 12)
  }
}
export function plate(F, u, name) {
  feature(F, 'stile', u, FACE, 0.36, 1.42, 1.64)
  F.box(u, FACE + 0.02, 1.53, 0.34, 0.014, 0.1, brass)
  F.box(u, FACE + 0.026, 1.53, 0.324, 0.012, 0.084, plateGreen)
  F.print(u, FACE + 0.0335, 1.53, 1, letterQuads(name, 0.034), ink)
}
// Marble octagons with green dots, inside a border of green penny rounds, from wall to wall.
function tiled(x0, x1, y0, y1) {
  const F = at((x0 + x1) / 2, (y0 + y1) / 2),
    [w, d] = [x1 - x0, y1 - y0]
  F.box(0, 0, 0, w, d, 0.01, border)
  F.box(0, 0, 0.002, w - 0.36, d - 0.36, 0.01, brass)
  F.box(0, 0, 0.004, w - 0.384, d - 0.384, 0.01, floor)
}
function basin(F, c, w = 1.62, plain = false) {
  // Oak cabinet, marble top and a brass arched mirror between two sconces.
  const u = (x) => c + x,
    b = u(counter(F, u, -w / 2, w / 2, FACE + 0.02, 0.5, oak))
  archMirror(F, b, FACE + 0.04, { half: 0.36, base: 1.1, spring: 1.86 })
  for (const s of sides) drumSconce(F, b + s * 0.58, FACE + 0.035, 1.7, 0.85)
  if (!plain) glassVase(F, c + w / 2 - 0.2, FACE + 0.25, 0.897, 0.55, 6)
  folded(F, c - w / 2 + 0.2, FACE + 0.27, 0.897, 4, { w: 0.24, d: 0.17, cols: [sheet, linen] })
  if (!plain) votive(F, c + w / 2 - 0.42, FACE + 0.36, 0.897, 0.9)
}
// ---- Two powder rooms, side by side, opening from the Welcome Gallery ----
const [W, M, E, S, N] = [36.95, 38.6, 40.3, 30.5, 33.9]
export const POWDER = [37.66, 39.54]
function powder(s) {
  // s is the side of the outer wall, where the door hangs. The basin is on the middle wall.
  const [x0, x1] = s < 0 ? [W, M] : [M, E],
    door = POWDER[s < 0 ? 0 : 1],
    outer = s < 0 ? 'west' : 'east',
    inner = s < 0 ? 'east' : 'west',
    mid = (x0 + x1) / 2
  tiled(x0 + 0.075, x1 - 0.075, S + 0.075, N - 0.04)
  clad('north', N, x0 + 0.08, x1 - 0.08, [[door, 0.95, 'square']], powderPaper)
  const [B] = clad('south', S, x0 + 0.08, x1 - 0.08, [], powderPaper)
  const [O, o] = clad(outer, s < 0 ? W : E, S + 0.08, N - 0.08, [], powderPaper)
  const [I, q] = clad(inner, M, S + 0.08, N - 0.08, [], powderPaper)
  leaf(s < 0 ? x0 + 0.17 : x1 - 0.17, N - 0.12, 0.93, -pi / 2)
  const c = mid + s * 0.06
  toilet(B, c, FACE + 0.02)
  stack(B, c, FACE + 0.002, { z: 1.52, lamps: false })
  grabBar(B, c - 0.4, c + 0.4, 0.9)
  grabBar(O, o(31.0) - 0.42, o(31.0) + 0.42, 0.86)
  roll(I, q(31.14), FACE)
  towelRail(O, o(32.2))
  basin(I, q(32.35))
  drum(at(0, 0), mid, 32.15, 2.95, 0.3, 0.22, 3.4)
  for (const y of [31.05, 33.35]) downlight(at(0, 0), mid, y, 1)
}
// ---- The restroom by the studios, in the corner of the Back of House ----
export const REST = { x0: 38.7, x1: 42.14, y0: 5.05, y1: 7.2, door: 39.52 }
function studioRestroom() {
  const { x0, x1, y0, y1, door } = REST
  tiled(x0 + 0.075, x1 - 0.075, y0 + 0.075, y1 - 0.04)
  clad('north', y1, x0 + 0.08, x1 - 0.08, [[door, 0.95, 'square']], powderPaper)
  const [B] = clad('south', y0, x0 + 0.08, x1 - 0.08, [], powderPaper)
  const [A, a] = clad('west', x0, y0 + 0.08, y1 - 0.08, [], powderPaper)
  const [D, d] = clad('east', x1, y0 + 0.08, y1 - 0.08, [], powderPaper)
  leaf(x0 + 0.17, y1 - 0.12, 0.93, -pi / 2)
  basin(B, 39.95)
  toilet(B, 41.45, FACE + 0.02)
  stack(B, 41.45, FACE + 0.002, { z: 1.52, lamps: false })
  grabBar(B, 41.05, 41.85, 0.9)
  grabBar(D, d(5.75) - 0.45, d(5.75) + 0.45, 0.86)
  roll(D, d(6.42), FACE)
  towelRail(at(0, y1, pi), -41.2)
  drum(at(0, 0), 40.42, 6.15, 2.95, 0.34, 0.24, 3.2)
  recessed([38.9, 41.94, 5.25, 7], 3, 2, 0.4, 3.876)
}
// ---- The team's own restroom, inside the Back of House ----
export const STAFF = { x0: 51.86, x1: 54, y0: 5.05, y1: 7.2, door: 52.47 }
function staffRestroom() {
  const { x0, x1, y0, y1, door } = STAFF
  tiled(x0 + 0.075, x1 - 0.075, y0 + 0.04, y1 - 0.075)
  clad('south', y0, x0 + 0.08, x1 - 0.08, [[door, 0.95, 'square']], powderPaper)
  const [B] = clad('north', y1, x0 + 0.08, x1 - 0.08, [], powderPaper)
  const [A, a] = clad('west', x0, y0 + 0.08, y1 - 0.08, [], powderPaper)
  const [D, d] = clad('east', x1, y0 + 0.08, y1 - 0.08, [], powderPaper)
  leaf(x0 + 0.17, y0 + 0.12, 0.93, pi / 2)
  const c = -52.72
  toilet(B, c, FACE + 0.02)
  stack(B, c, FACE + 0.002, { z: 1.52, lamps: false })
  grabBar(B, c - 0.4, c + 0.4, 0.9)
  roll(A, a(6.62), FACE)
  basin(D, d(6.08), 1.24, true)
  drum(at(0, 0), 52.93, 6.1, 2.95, 0.3, 0.22, 3.2)
  recessed([52.06, 53.8, 5.25, 7], 2, 2, 0.4, 3.876)
  // Its name beside the door, on the receiving side.
  const N = at(door + 0.92, y0 - 0.082, pi)
  N.box(0, 0.008, 1.53, 0.34, 0.014, 0.1, brass)
  N.box(0, 0.014, 1.53, 0.324, 0.012, 0.084, plateGreen)
  N.print(0, 0.0215, 1.53, 1, letterQuads('Staff', 0.034), ink)
  // The doors from the Rear Gallery into the staff rooms.
  for (const x of [36.5, 37.9]) leaf(x, 7.06, 0.72, -pi / 2)
}
// ---- Private toilet rooms in the Dressing Suite, behind panelled doors like the lockers ----
export function cabins(F, a, widths) {
  const [back, deep, tall] = [FACE + 0.02, 1.62, 2.56],
    total = widths.reduce((p, q) => p + q, 0),
    b = a + total
  const wall = (u) => {
    F.box(u, (back + deep) / 2, tall / 2, 0.06, deep - back, tall, powderPaper)
    F.solid(u, (back + deep) / 2, 0.08, deep - back)
  }
  F.box((a + b) / 2, (back + deep) / 2, 0.004, total, deep - back, 0.012, floor)
  F.box((a + b) / 2, back + 0.006, tall / 2, total, 0.012, tall, powderPaper)
  F.box((a + b) / 2, (back + deep) / 2, tall + 0.02, total + 0.06, deep - back, 0.04, white)
  for (const [z, d, h] of [[2.57, 0.02, 0.06], [2.62, 0.045, 0.04], [2.66, 0.075, 0.04]]) F.box((a + b) / 2, (back + deep + d) / 2, z, total + 0.06 + 2 * d, deep + d - back, h, shade(green, 1.03))
  // The ends of the run are painted like its doors.
  for (const s of sides) F.box(s < 0 ? a - 0.034 : b + 0.034, (back + deep) / 2, tall / 2, 0.008, deep - back + 0.06, tall, green)
  let u = a
  wall(a)
  widths.forEach((w, i) => {
    const c = u + w / 2,
      open = i === widths.length - 1,
      W0 = open ? 0.92 : 0.72,
      side = w / 2 - W0 / 2
    // Green stiles on each side of the door, then the door itself.
    for (const s of sides) {
      F.box(c + s * (W0 / 2 + side / 2), deep, tall / 2, side + 0.004, 0.06, tall, green)
      F.solid(c + s * (W0 / 2 + side / 2), deep, side, 0.08)
    }
    F.box(c, deep, 2.4, W0, 0.06, 0.34, green)
    front(F, c, 2.4, W0 - 0.02, 0.26, deep + 0.03, green, { pull: '' })
    if (open) {
      const G = at(0, 0)
      const [x, y] = F.spot(c + W0 / 2, deep + 0.03)
      const L = at(x, y, F.turn + pi / 2 - 0.12)
      L.solid(W0 / 2, 0, W0, 0.05)
      L.box(W0 / 2, 0, 1.12, W0 - 0.01, 0.04, 2.2, green)
      for (const [t, Q] of [[1, L], [-1, at(x, y, F.turn + pi / 2 - 0.12 + pi)]])
        for (const [z, h] of [[1.52, 1.3], [0.48, 0.66]]) front(Q, (t * W0) / 2, z, W0 - 0.02, h, 0.02, green, { pull: '' })
      for (const t of sides) L.cord([[W0 - 0.07, t * 0.03, 1.02], [W0 - 0.07, t * 0.075, 1.02], [W0 - 0.18, t * 0.078, 1.022]], 0.011, brass, 12)
      grabBar(F, c - 0.42, c + 0.42, 0.98, back + 0.012)
      const R = F.spot(u + w - 0.03, 0),
        K = at(R[0], R[1], F.turn + pi / 2)
      grabBar(K, 0.5, 1.35, 0.86, 0)
      roll(K, 0.98, 0, 0.66)
    } else {
      F.solid(c, deep, W0, 0.08)
      F.box(c, deep, 1.12, W0 - 0.012, 0.045, 2.2, green)
      front(F, c, 1.52, W0 - 0.02, 1.36, deep + 0.022, green, { pull: '' })
      front(F, c, 0.45, W0 - 0.02, 0.74, deep + 0.022, green, { pull: '' })
      F.cord([[c + W0 / 2 - 0.07, deep + 0.03, 1.02], [c + W0 / 2 - 0.07, deep + 0.085, 1.02], [c + W0 / 2 - 0.18, deep + 0.088, 1.022]], 0.011, brass, 12)
      F.ball(c + W0 / 2 - 0.07, deep + 0.044, 1.12, 0.017, 0.008, 0.017, brass, 14)
    }
    toilet(F, c, back + 0.02)
    F.lathe(c, back + 0.7, tall - 0.012, [[0, 0.002], [0.04, 0.002]], material('fff0d4', 4), 20)
    F.light(c, back + 0.7, 2.3, 1, 2.2)
    u += w
    wall(u)
  })
  for (let k = a + 0.6; k < b; k += 1.2) F.light(k, deep - 0.1, 2.9, 0.5, 1.9)
}
// ---- The public restrooms, through the arch at the back of the Bistro ----
// A men's room and a family room, each private, on the public side of the biometric doors.
export const PUBLIC = { x0: 47.34, mid: 49, x1: 50.7, y0: 37, y1: 39.9, doors: [48.05, 49.99] }
function changingTable(F, u) {
  // Folded up against the wall: a moulded ivory leaf with a brass catch.
  feature(F, 'gap', u, FACE, 0.86, 0.74, 1.4)
  F.box(u, FACE + 0.02, 1.07, 0.82, 0.04, 0.58, white)
  F.padded(u, FACE + 0.07, 1.07, 0.8, 0.075, 0.55, gloss, 0, 0.16)
  F.box(u, FACE + 0.111, 0.86, 0.12, 0.012, 0.03, brass)
  F.box(u, FACE + 0.111, 1.2, 0.42, 0.006, 0.075, plateGreen)
  F.print(u, FACE + 0.1155, 1.2, 1, letterQuads('Baby Changing', 0.03), ink)
}
function publicRoom(s) {
  const { x0, mid: M, x1, y0, y1, doors } = PUBLIC,
    [a, b] = s < 0 ? [x0, M] : [M, x1],
    door = doors[s < 0 ? 0 : 1],
    mid = (a + b) / 2
  tiled(a + 0.075, b - 0.075, y0 + 0.04, y1 - 0.075)
  clad('south', y0, a + 0.08, b - 0.08, [[door, 0.95, 'square']], powderPaper)
  const [B, back] = clad('north', y1, a + 0.08, b - 0.08, [], powderPaper)
  const [O, o] = clad(s < 0 ? 'west' : 'east', s < 0 ? x0 : x1, y0 + 0.08, y1 - 0.08, [], powderPaper)
  const [I, q] = clad(s < 0 ? 'east' : 'west', M, y0 + 0.08, y1 - 0.08, [], powderPaper)
  leaf(s < 0 ? a + 0.17 : b - 0.17, y0 + 0.12, 0.93, pi / 2)
  const c = back(mid + s * 0.06)
  toilet(B, c, FACE + 0.02)
  // The room is too narrow for lamps beside the prints; the basin and the ceiling light it.
  stack(B, c, FACE + 0.002, { z: 1.52, lamps: false })
  grabBar(B, c - 0.4, c + 0.4, 0.9)
  grabBar(O, o(39.4) - 0.4, o(39.4) + 0.4, 0.86)
  roll(I, q(39.26), FACE)
  if (s > 0) changingTable(O, o(38.52))
  else towelRail(O, o(38.52))
  basin(I, q(38.06))
  drum(at(0, 0), mid, 38.4, 2.95, 0.3, 0.22, 3.4)
  downlight(at(0, 0), mid, 39.3, 1)
  // The name over the door, in brass on green.
  const N = at(door, y0, pi)
  N.box(0, 0.09, 3.02, 0.56, 0.018, 0.15, brass)
  N.box(0, 0.096, 3.02, 0.54, 0.014, 0.13, plateGreen)
  N.print(0, 0.1045, 3.02, 1, letterQuads(s < 0 ? 'Men' : 'Family', 0.06), ink)
}
// The staff door at the far end of the passage. It is paneled like the wall and stays closed, so
// guests at the restrooms never see into the kitchen.
export const KITCHEN_DOOR = 36.3
function lobby() {
  const W = at(PUBLIC.x1, 0, pi / 2),
    w = 0.9
  hiddenDoor(W, KITCHEN_DOOR, 0.078, { w, field: white, pull: true })
  for (const k of [0, 1]) W.print(KITCHEN_DOOR, 0.0885 + k * 0.004, 1.72, 1, letterQuads('Staff Only', 0.05), plateGreen)
  // Its kitchen side: two plain panels and a brass handle.
  const B = at(PUBLIC.x1, KITCHEN_DOOR, -pi / 2)
  B.box(0, 0.05, 1.94, w, 0.05, 3.86, white)
  for (const [z, h] of [[0.62, 0.8], [2.1, 1.7]])
    for (const s of sides) {
      B.box(s * (w / 2 - 0.14), 0.08, z, 0.022, 0.012, h, white)
      B.box(0, 0.08, z + s * (h / 2), w - 0.28, 0.012, 0.022, white)
    }
  const u = w / 2 - 0.07
  B.cord([[u, 0.08, 1.08], [u, 0.12, 1.1], [u, 0.12, 1.26], [u, 0.08, 1.28]], 0.007, brass, 8)
  drum(at(0, 0), 49.02, 36.3, 2.95, 0.3, 0.22, 4)
}

export function restrooms() {
  for (const s of sides) powder(s)
  for (const s of sides) publicRoom(s)
  lobby()
  studioRestroom()
  staffRestroom()
}
