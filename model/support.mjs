import { material, shade, pi } from './mesh.mjs'
import { feature } from './millwork.mjs'
import { at, times, sides, weave, folded, flacon, branches } from './boutique.mjs'
import { glassVase } from './bistro.mjs'
import { counter, front, drumSconce, gardenWindow, picture, trolley } from './suites.mjs'
import { clad, drum, jar, oliveTree, shelving, FACE } from './parlors.mjs'
import { lockers } from './dressing.mjs'
import { haloArch, cove, underglow } from './layers.mjs'

// Wellness Support, one long strip on the plan, set out as three small rooms joined
// by arches: guest check-in, the linen room, and a supply room with a real window.
const cream = material('f3ebdc', 6),
  trim = material('f4eee2', 6),
  oak = material('a58d72', 24),
  velvet = material('565d40', 6),
  marble = material('ffffff', 23),
  damask = material('f5f2eb', 14),
  linen = material('f4ecdf', 6),
  sheet = material('fcf9f2', 6),
  sage = material('bdc3ab', 6),
  gloss = material('f7f5f0'),
  steel = material('c9c8c4', 3),
  dark = material('8f8570'),
  brass = material('cbb584', 3),
  agedBrass = material('a58c60', 3),
  shadeGlow = material('fff0d4', 4),
  daylight = material('fff7dc', 7)
const S = 19.6,
  N = 22.3,
  WAY = [[21.2, 1.4]]

// Shelves behind the check-in desk: folded robes by size, slippers in pairs, and keys.
function robeShelf(F, c, w, v, z, h, b, r) {
  times(h > 0.5 ? 4 : 3, (k) => {
    F.padded(c, v, z + 0.045 + k * 0.09, Math.min(0.46, w * 0.84), 0.27, 0.09, k % 2 ? linen : sheet, 0.012 * Math.sin(k * 3), 0.24)
    F.box(c, v + 0.138, z + 0.045 + k * 0.09, 0.045, 0.006, 0.08, belt)
    F.box(c + 0.026, v + 0.143, z + 0.04 + k * 0.09, 0.045, 0.006, 0.018, belt, 0.3)
  })
}
function slipper(F, u, v, z) {
  F.padded(u, v, z + 0.012, 0.088, 0.25, 0.024, sheet, 0, 0.4)
  F.ball(u, v + 0.062, z + 0.032, 0.045, 0.066, 0.034, linen, 14)
  F.ball(u, v - 0.004, z + 0.034, 0.028, 0.012, 0.02, shade(linen, 0.7), 10)
}
function slipperShelf(F, c, w, v, z, h, b, r) {
  if (r === 2) {
    // Locker keys on brass hooks, each with its own green tag.
    F.box(c, v - 0.1, z + h * 0.45, w * 0.92, 0.02, h * 0.78, linen)
    times(3, (j) =>
      times(5, (i) => {
        const u = c + (i - 2) * w * 0.17,
          q = z + h * 0.72 - j * h * 0.24
        F.ball(u, v - 0.078, q, 0.008, 0.012, 0.008, brass, 8)
        F.cord([[u, v - 0.07, q], [u + 0.004, v - 0.066, q - 0.03]], 0.003, brass, 5)
        F.box(u + 0.004, v - 0.066, q - 0.05, 0.024, 0.006, 0.042, belt)
      }),
    )
    return
  }
  const n = Math.max(2, Math.floor(w / 0.25))
  times(n, (i) => {
    const u = c + (i - (n - 1) / 2) * (w / n)
    for (const s of sides) slipper(F, u + s * 0.05, v, z)
  })
}
const belt = material('6e755d', 6),
  paint = material('6e755d', 6)
function staffGate(F, a, b) {
  // Low panelled swing gate with a brass latch, between the desk and the wall.
  const w = b - a - 0.03,
    u = (a + b) / 2
  F.box(u, 0, 0.53, w, 0.04, 0.8, paint)
  for (const s of sides) front(s > 0 ? F : F.back, s * u, 0.53, w, 0.8, 0.02, paint, { pull: '' })
  F.box(u, 0, 0.95, w + 0.02, 0.075, 0.035, oak)
  const inner = Math.abs(a) < Math.abs(b) ? a : b,
    side = Math.sign(u)
  F.ball(inner + side * 0.06, 0.05, 0.84, 0.018, 0.02, 0.018, brass, 12)
  for (const z of [0.28, 0.78]) F.lathe(u + side * (w / 2 + 0.008), 0, z, [[0.012, 0], [0.012, 0.09]], brass, 12)
}
// Fruit for guests in a woven basket: apples, pears, oranges and lemons.
function fruitBasket(F, u, v, z) {
  weave(F, u, v, z, 0.36, 0.25, 0.1)
  F.padded(u, v, z + 0.1, 0.33, 0.22, 0.03, linen, 0, 0.3)
  const apple = material('a8452f'), orange = material('d98a35'), lemon = material('e6c455'), pear = material('a9b45c')
  const kinds = [apple, pear, orange, lemon]
  times(17, (i) => {
    const top = i > 10,
      a = i * 2.4,
      r = top ? 0.045 * Math.sqrt((i - 10) / 3) : 0.105 * Math.sqrt((i + 0.7) / 11),
      col = kinds[(i * 3 + (i >> 2)) % 4],
      k = col === lemon ? 0.029 : 0.036,
      [x, y, h] = [u + Math.cos(a) * r * 1.35, v + Math.sin(a) * r * 0.86, z + (top ? 0.185 : 0.135)]
    F.ball(x, y, h, k * (col === lemon ? 1.25 : 1), k, k * 0.94, col, 16)
    if (col === pear) F.ball(x, y, h + 0.032, 0.021, 0.021, 0.028, col, 12)
    if (col === apple || col === pear) F.cord([[x, y, h + k * 0.8], [x + 0.004, y, h + k + (col === pear ? 0.038 : 0.012)]], 0.0016, dark, 5)
  })
}
// Locker keys on brass hooks in a framed board, each on a ring with its own green tag.
function keyBoard(F, u, v, z, w = 0.96, h = 1.16) {
  feature(F, 'art', u, v, w, z - h / 2, z + h / 2)
  F.box(u, v + 0.012, z, w - 0.06, 0.02, h - 0.06, linen)
  for (const s of sides) {
    F.box(u + s * (w / 2 - 0.03), v + 0.028, z, 0.06, 0.056, h, oak)
    F.box(u, v + 0.028, z + s * (h / 2 - 0.03), w, 0.056, 0.06, oak)
    F.box(u + s * (w / 2 - 0.064), v + 0.026, z, 0.008, 0.03, h - 0.12, brass)
    F.box(u, v + 0.026, z + s * (h / 2 - 0.064), w - 0.12, 0.03, 0.008, brass)
  }
  const [n, m] = [7, 5]
  times(m, (j) => {
    const q = z + h / 2 - 0.14 - j * 0.2
    F.box(u, v + 0.026, q, w - 0.16, 0.014, 0.034, oak)
    times(n, (i) => {
      const x = u + (i - (n - 1) / 2) * 0.112
      F.cord([[x, v + 0.03, q], [x, v + 0.052, q - 0.004], [x, v + 0.056, q + 0.008]], 0.0032, brass, 6)
      if ((i * 3 + j * 5) % 11 === 4) return
      const tilt = 0.05 * Math.sin(i * 2.7 + j * 4.1)
      F.cord(Array.from({ length: 13 }, (_, k) => [x + Math.cos((k / 6) * pi) * 0.011, v + 0.047, q - 0.011 + Math.sin((k / 6) * pi) * 0.011]), 0.0014, agedBrass, 5)
      // The key: a round bow, a shaft and its teeth.
      const down = (d, side = 0) => [x - 0.012 + side + tilt * d, v + 0.046, q - 0.02 - d]
      F.cord(Array.from({ length: 13 }, (_, k) => { const p = down(0.012); return [p[0] + Math.cos((k / 6) * pi) * 0.0095, p[1], p[2] + Math.sin((k / 6) * pi) * 0.0095] }), 0.0026, brass, 6)
      F.cord([down(0.022), down(0.075)], 0.0028, brass, 6)
      for (const d of [0.062, 0.072]) F.cord([down(d), down(d, 0.012)], 0.0026, brass, 5)
      F.box(x + 0.017 + tilt * 0.05, v + 0.043, q - 0.062, 0.026, 0.005, 0.058, belt)
      F.box(x + 0.017 + tilt * 0.05, v + 0.0462, q - 0.066, 0.016, 0.002, 0.022, sheet)
    })
  })
  F.light(u, v + 0.42, z + 0.5, 0.45, 1.7)
}
function deskRoom() {
  const [W, E] = [10.4, 15.4],
    middle = 20.95,
    line = 13.15
  const [A] = clad('south', S, W + 0.08, E - 0.08, [], cream)
  const [B, b] = clad('north', N, W + 0.08, E - 0.08, [], cream)
  clad('west', W, S + 0.08, N - 0.08, WAY, cream)
  clad('east', E, S + 0.08, N - 0.08, [[21, 1.5]], cream)
  // Built-in storage behind the desk, in view of the guests it serves.
  shelving(A, 11.24, 1.3, 2, robeShelf, { col: oak, depth: 0.4, rows: 5, lit: true })
  shelving(B, b(11.24), 1.3, 2, slipperShelf, { col: oak, depth: 0.4, rows: 5, lit: true })
  // The check-in desk faces the door. F looks toward guests, K toward the team.
  const F = at(line, middle, -pi / 2),
    K = at(line, middle, pi / 2),
    half = 0.62
  F.back = K
  F.solid(0, -0.08, 2 * half, 0.62)
  F.box(0, 0.12, 0.54, 2 * half, 0.16, 0.96, paint)
  F.box(0, 0.12, 0.035, 2 * half + 0.02, 0.2, 0.07, agedBrass)
  for (const s of sides) {
    front(F, (s * half) / 2, 0.57, half - 0.03, 0.86, 0.2, paint, { pull: '' })
    F.box(s * (half - 0.03), -0.2, 0.54, 0.06, 0.5, 0.96, paint)
    staffGate(F, ...(s > 0 ? [half + 0.01, 1.17] : [-1.17, -half - 0.01]))
  }
  F.box(0, 0.09, 1.04, 2 * half + 0.08, 0.36, 0.035, marble)
  F.box(0, 0.09, 1.017, 2 * half + 0.05, 0.33, 0.012, agedBrass)
  F.box(0, -0.24, 0.77, 2 * half - 0.12, 0.44, 0.035, oak)
  K.box(0, 0.2, 0.62, 2 * half - 0.14, 0.38, 0.12, oak)
  // Computer for the team, below the counter line so it never dominates the room.
  F.box(0.22, -0.16, 0.795, 0.2, 0.15, 0.012, steel)
  F.box(0.22, -0.13, 0.9, 0.03, 0.018, 0.2, steel)
  F.box(0.22, -0.15, 1.09, 0.5, 0.018, 0.3, steel)
  F.box(0.22, -0.16, 1.093, 0.475, 0.004, 0.272, material('f3efe6'))
  F.box(0.22, -0.34, 0.797, 0.36, 0.12, 0.014, gloss)
  // On the counter: keys ready in a tray, a basket of fruit, and flowers.
  keyBoard(A, 12.72, FACE + 0.02, 1.98)
  glassVase(F, -0.46, 0.09, 1.058, 0.5, 5, { florets: 90 })
  F.box(0.03, 0.14, 1.066, 0.26, 0.17, 0.014, agedBrass)
  times(3, (i) => {
    F.box(-0.05 + i * 0.08, 0.14, 1.079, 0.034, 0.075, 0.01, belt)
    F.ball(-0.05 + i * 0.08, 0.19, 1.079, 0.012, 0.012, 0.005, brass, 10)
  })
  fruitBasket(F, 0.42, 0.09, 1.0575)
  // Guest side: a bench for changing shoes beneath papered arches, and a picture opposite.
  const c = 14.36
  A.solid(c, 0.36, 1.3, 0.4)
  A.box(c, 0.36, 0.4, 1.3, 0.42, 0.05, oak)
  A.padded(c, 0.36, 0.475, 1.26, 0.4, 0.11, velvet, 0, 0.2)
  for (const s of sides) for (const t of sides) A.box(c + s * 0.6, 0.36 + t * 0.16, 0.19, 0.05, 0.05, 0.38, oak)
  for (const s of [-0.4, 0, 0.4]) weave(A, c + s, 0.34, 0.01, 0.34, 0.28, 0.24)
  haloArch(A, c, FACE + 0.03, { half: 0.55, base: 1.12, spring: 2.02, rise: 0.55, fill: damask, trim, ring: 0.1, proud: 0.08, power: 0.9 })
  for (const s of sides) drumSconce(A, c + s * 0.83, FACE + 0.03, 1.85, 0.8)
  picture(B, b(c), FACE + 0.03, 1.95, 0.7, 0.94)
  for (const s of sides) drumSconce(B, b(c + s * 0.72), FACE + 0.03, 1.85, 0.8)
  drum(at(0, 0), 14.3, 20.95, 3, 0.4, 0.24, 1.9)
  drum(at(0, 0), 12.2, 20.95, 3, 0.34, 0.22, 1.7)
  cove(B, b(E) + 0.2, b(W) - 0.2, FACE, cream, { z: 3.37, power: 0.45 })
}
function linens(F, c, w, v, z, h, b, r) {
  const k = (b + r) % 3,
    a = c - w / 2
  if (k === 2) {
    weave(F, c, v + 0.01, z, Math.min(0.36, w * 0.6), 0.24, 0.2)
    folded(F, c, v + 0.01, z + 0.12, 2, { w: Math.min(0.28, w * 0.5), d: 0.17, cols: [linen, sheet] })
  } else {
    const n = Math.max(1, Math.floor(w / 0.38))
    times(n, (i) => folded(F, a + ((i + 0.5) * w) / n, v, z, k ? 4 : 5, { w: 0.31, d: 0.22, cols: k ? [linen, sage, linen] : [sheet, linen] }))
  }
}
// A front-loading washer set in under the marble.
function washer(F, u, v) {
  F.box(u, v - 0.27, 0.46, 0.6, 0.54, 0.8, gloss)
  F.box(u, v + 0.004, 0.8, 0.58, 0.012, 0.1, shade(gloss, 0.96))
  F.box(u + 0.13, v + 0.012, 0.8, 0.16, 0.006, 0.045, dark)
  F.ball(u - 0.12, v + 0.018, 0.8, 0.026, 0.016, 0.026, brass, 14)
  const ring = (r) => Array.from({ length: 33 }, (_, i) => [u + Math.cos((i / 32) * 2 * pi) * r, v + 0.02, 0.43 + Math.sin((i / 32) * 2 * pi) * r])
  F.sheet(32, 2, (i, j) => [u + Math.cos(i * 2 * pi) * 0.17 * j, v + 0.022 - 0.012 * (1 - j), 0.43 + Math.sin(i * 2 * pi) * 0.17 * j], dark, () => [0, 1, 0])
  F.cord(ring(0.19), 0.024, steel, 10)
}
function linenRoom() {
  const [W, E] = [5.1, 10.4]
  const [A] = clad('south', S, W + 0.08, E - 0.08, [], cream)
  const [B, b] = clad('north', N, W + 0.08, E - 0.08, [], cream)
  clad('west', W, S + 0.08, N - 0.08, WAY, cream)
  clad('east', E, S + 0.08, N - 0.08, WAY, cream)
  for (const x of [5.95, 9.55]) shelving(A, x, 1.35, 2, linens, { col: oak, depth: 0.42, rows: 5, lit: true })
  // Folding counter with a sink, and two washers under the same marble.
  counter(A, (u) => u, 6.66, 7.62, 0.12, 0.52, oak, false)
  A.solid(8.24, 0.38, 1.24, 0.52)
  for (const u of [7.94, 8.55]) washer(A, u, 0.63)
  A.box(8.245, 0.39, 0.878, 1.25, 0.55, 0.036, marble)
  A.box(8.245, 0.131, 0.95, 1.25, 0.022, 0.11, marble)
  folded(A, 8.0, 0.38, 0.896, 4, { w: 0.34, d: 0.28, cols: [sheet, linen], tie: true })
  folded(A, 8.5, 0.38, 0.896, 3, { w: 0.34, d: 0.28, cols: [sage, linen], tie: true })
  // Two floating oak shelves above, with light underneath.
  for (const [i, z] of [1.5, 1.92].entries()) {
    A.box(7.75, 0.24, z, 2.0, 0.22, 0.035, oak)
    A.box(7.75, 0.3, z - 0.022, 1.9, 0.014, 0.01, shadeGlow)
    A.light(7.2, 0.45, z - 0.1, 0.35, 1.5)
    A.light(8.3, 0.45, z - 0.1, 0.35, 1.5)
    if (i) times(3, (k) => folded(A, 7.05 + k * 0.7, 0.24, z + 0.018, 3, { w: 0.34, d: 0.19, cols: [linen, sheet] }))
    else {
      times(6, (k) => flacon(A, 6.95 + k * 0.09, 0.24, z + 0.018, k % 3))
      jar(A, 7.8, 0.24, z + 0.018, 0.75)
      jar(A, 8.1, 0.24, z + 0.018, 0.6)
      branches(A, 8.5, 0.24, z + 0.018, 0.4, false)
    }
  }
  for (const x of [6.75, 8.75]) picture(B, b(x), FACE + 0.03, 1.95, 0.7, 0.94)
  for (const x of [5.85, 7.75, 9.65]) drumSconce(B, b(x), FACE + 0.03, 1.85)
  drum(at(0, 0), 7.75, 21.3, 3, 0.4, 0.24, 1.9)
  cove(B, b(E) + 0.2, b(W) - 0.2, FACE, cream, { z: 3.37, power: 0.45 })
}
function supplyRoom() {
  const [W, E] = [0, 5.1]
  const [A] = clad('south', S, W + 0.08, E - 0.08, [], cream)
  const [B, b] = clad('north', N, W + 0.08, E - 0.08, [], cream)
  const [C, c] = clad('west', W, S + 0.08, N - 0.08, [], cream)
  clad('east', E, S + 0.08, N - 0.08, WAY, cream)
  gardenWindow(C, daylight, c(21.1), 0.7, FACE + 0.055, { base: 0.5, top: 3, gather: 0.2 })
  lockers(A, 0.75, 6)
  trolley(4.62, 20.02, 0)
  // Packing bench under two pictures, clear of the way through.
  B.solid(b(2.3), 0.3, 1.9, 0.36)
  B.box(b(2.3), 0.3, 0.42, 1.9, 0.38, 0.05, oak)
  B.padded(b(2.3), 0.3, 0.49, 1.84, 0.36, 0.1, linen, 0, 0.2)
  for (const s of sides) B.box(b(2.3) + s * 0.88, 0.3, 0.2, 0.05, 0.34, 0.4, oak)
  for (const s of [-0.55, 0, 0.55]) weave(B, b(2.3) + s, 0.3, 0.02, 0.42, 0.26, 0.26)
  underglow(B, b(2.3), 0.15, 0.385, 1.6, { power: 0.2 })
  for (const s of sides) picture(B, b(2.3) + s * 0.42, FACE + 0.03, 1.95, 0.62, 0.84)
  for (const s of sides) drumSconce(B, b(2.3) + s * 1.05, FACE + 0.03, 1.85)
  drum(at(0, 0), 2.55, 21.2, 3, 0.4, 0.24, 1.9)
  cove(B, b(E) + 0.2, b(W) - 0.35, FACE, cream, { z: 3.37, power: 0.45 })
}
export function support() {
  deskRoom()
  linenRoom()
  supplyRoom()
}
