import { material, shade, pi } from '../building/mesh.mjs'
import { at, times, sides, vary, smooth, plate, folded } from './boutique.mjs'
import { downlight } from './suites.mjs'
import { bowls, plates, boards, jug, herbPot } from './bistro.mjs'
import { leaf } from './restrooms.mjs'
import { sashWindow } from './tearoom.mjs'
import { feature, taupe } from '../building/millwork.mjs'
import { fitted, cupboard, drawers, fridge, warmer, bins, shelf, basket, sprayTap } from './scullery.mjs'

// The Bistro kitchen. The menu is light: pastries, salads, sandwiches, crab cakes and lobster
// rolls, so there is no range line. One side is a cold bench for salads and sandwiches. The
// other has a prep sink, a countertop oven, two induction rings and a sandwich press under a
// plain steel hood. It is finished like the Scullery, which it opens into.
const steel = material('d2d0ca', 3),
  brushed = material('b9b6af', 3),
  smoked = material('4a433a', 3),
  glassTop = material('3a3937', 23),
  brass = material('cbb584', 3),
  oak = material('dcc6a4', 2),
  block = material('c8b494', 2),
  linen = material('f4ecdf', 6),
  apron = material('6e755d', 6),
  peg = material('ab9478', 2),
  glow = material('fff0d4', 4),
  ember = material('f2a659', 4)
const TOP = 0.9,
  WIDE = 4.12
const ripe = material('a83a2c', 50),
  stalk = material('5f7a3c')
function tomato(F, u, v, z, r = 0.036, col = ripe) {
  F.ball(u, v, z + r * 0.85, r, r, r * 0.86, col, 16)
  times(5, (i) => F.blade(u, v, z + r * 1.68, r * 0.7, r * 0.22, i * 1.257 + u * 9, 0.05, stalk))
  F.cord([[u, v, z + r * 1.62], [u + 0.003, v, z + r * 1.98]], 0.0022, stalk, 5)
}
function loaf(F, u, v, z, turn, len = 0.3) {
  const crust = material('bb8a55', 49),
    [c, s] = [Math.cos(turn), Math.sin(turn)]
  F.ball(u, v, z + 0.045, ...(Math.abs(c) > 0.7 ? [len / 2, 0.066] : [0.066, len / 2]), 0.05, crust, 22)
  times(4, (i) => {
    const t = (i - 1.5) * len * 0.19,
      h = z + 0.045 + 0.05 * Math.sqrt(1 - (t / (len / 2)) ** 2)
    F.cord([[u + c * t - s * 0.034 - c * 0.02, v + s * t + c * 0.034 - s * 0.02, h - 0.008], [u + c * t, v + s * t, h - 0.001], [u + c * t + s * 0.034 + c * 0.02, v + s * t - c * 0.034 + s * 0.02, h - 0.008]], 0.0035, material('d9b27c', 49), 6)
  })
}

// A chilled rail of steel wells along the back of the bench, filled for salads and sandwiches.
function coldRail(F, from, to) {
  const w = to - from,
    n = 7,
    each = w / n
  F.box((from + to) / 2, 0.24, TOP + 0.045, w + 0.04, 0.3, 0.09, steel)
  const fill = ['8fa863', 'a83a2c', 'e9d9a0', 'd98a6a', 'b9c489', 'efe6cf', '7f9468']
  times(n, (i) => {
    const u = from + (i + 0.5) * each
    F.box(u, 0.24, TOP + 0.092, each - 0.03, 0.25, 0.004, brushed)
    const tone = material(fill[i], 6)
    times(26, (k) => F.ball(u + vary(-0.4, 0.4) * (each - 0.08), 0.24 + vary(-0.095, 0.095), TOP + 0.098 + vary(0, 0.012), vary(0.018, 0.03), vary(0.018, 0.03), vary(0.012, 0.02), shade(tone, vary(0.86, 1.14)), 8))
  })
}
function coldBench() {
  const F = fitted(at(50.775, 37.8, -pi / 2), [drawers, fridge, fridge, fridge, cupboard, drawers])
  coldRail(F, -1.32, 0.72)
  // A board of sandwiches under way, bread, and plates waiting.
  F.padded(-0.62, 0.49, TOP + 0.014, 0.6, 0.24, 0.028, block, 0, 0.12)
  loaf(F, -0.74, 0.49, TOP + 0.028, 0, 0.27)
  for (const [u, v] of [[-0.47, 0.52], [-0.41, 0.45], [-0.49, 0.44]]) tomato(F, u, v, TOP + 0.028)
  plates(F, 1.62, 0.36, TOP, 12, 0.135)
  bowls(F, 1.92, 0.36, TOP, 5, 0.1)
  boards(F, -1.72, TOP)
  for (const z of [1.64, 2.06]) shelf(F, z)
  F.box(0, 0.36, 1.614, WIDE - 0.1, 0.02, 0.012, glow)
  for (const u of [-1.4, -0.47, 0.47, 1.4]) F.light(u, 0.4, 1.54, 0.6, 1.5)
  times(5, (i) => plates(F, -1.75 + i * 0.32, 0.25, 1.661, 8 + (i % 3) * 3, i % 2 ? 0.105 : 0.135))
  times(4, (i) => bowls(F, 0.0 + i * 0.27, 0.25, 1.661, 5, 0.1))
  jug(F, 1.2, 0.25, 1.661, 0.85)
  herbPot(F, 1.6, 0.25, 1.661, 1, 1.1)
  times(5, (i) => basket(F, -1.6 + i * 0.8, 0.27, 2.081, 0.5, 0.28, 0.2, i % 2 === 0))
}
function hotBench() {
  const F = fitted(at(53.925, 39.1, pi / 2), [cupboard, bins, warmer, drawers, drawers, cupboard], { sink: -1.4 })
  sprayTap(F, -1.4)
  // Countertop convection oven with a glass door.
  const o = -0.3
  F.padded(o, 0.34, TOP + 0.29, 0.78, 0.56, 0.52, steel, 0, 0.05)
  F.box(o - 0.08, 0.625, TOP + 0.3, 0.52, 0.02, 0.36, smoked)
  F.box(o - 0.08, 0.63, TOP + 0.24, 0.44, 0.014, 0.012, ember)
  F.cord([[o - 0.3, 0.63, TOP + 0.46], [o - 0.3, 0.675, TOP + 0.46], [o + 0.14, 0.675, TOP + 0.46], [o + 0.14, 0.63, TOP + 0.46]], 0.01, steel, 12)
  for (const z of [0.18, 0.29, 0.4]) F.lathe(o + 0.29, 0.62, TOP + z, [[0.026, -0.02], [0.03, 0], [0.026, 0.02]], brushed, 18)
  for (const s of sides) for (const t of sides) F.lathe(o + s * 0.33, 0.34 + t * 0.2, TOP, [[0.02, 0], [0.02, 0.035]], smoked, 12)
  // Two induction rings with one steel pan.
  F.box(0.6, 0.37, TOP + 0.016, 0.72, 0.42, 0.03, glassTop)
  for (const s of sides) F.lathe(0.6 + s * 0.17, 0.37, TOP + 0.0315, [[0.128, 0], [0.132, 0.0012], [0.136, 0]], brushed, 40)
  F.lathe(0.43, 0.37, TOP + 0.032, [[0, 0], [0.12, 0], [0.142, 0.045], [0.146, 0.046], [0.124, 0.006], [0, 0.005]], steel, 36)
  F.cord([[0.43, 0.5, TOP + 0.07], [0.43, 0.6, TOP + 0.095], [0.43, 0.7, TOP + 0.1]], 0.009, steel, 10)
  times(3, (i) => F.ball(0.43 + Math.cos(i * 2.1) * 0.06, 0.37 + Math.sin(i * 2.1) * 0.06, TOP + 0.05, 0.036, 0.036, 0.013, material('c99a5c', 49), 14))
  // Sandwich press.
  F.padded(1.26, 0.36, TOP + 0.05, 0.38, 0.36, 0.08, brushed, 0, 0.2)
  F.padded(1.26, 0.36, TOP + 0.14, 0.38, 0.36, 0.08, steel, 0, 0.2)
  F.cord([[1.1, 0.53, TOP + 0.15], [1.1, 0.6, TOP + 0.17], [1.42, 0.6, TOP + 0.17], [1.42, 0.53, TOP + 0.15]], 0.01, smoked, 10)
  folded(F, 1.78, 0.36, TOP, 4, { w: 0.36, d: 0.28, cols: [linen] })
  // A plain steel hood over the oven and the rings.
  const h = 0.3
  F.box(h, 0.33, 2.13, 1.86, 0.64, 0.24, steel)
  F.box(h, 0.33, 2.005, 1.7, 0.5, 0.014, smoked)
  F.box(h, 0.24, 3.07, 0.46, 0.42, 1.66, brushed)
  F.box(h, 0.652, 2.13, 1.86, 0.008, 0.012, brushed)
  for (const s of sides) {
    F.lathe(h + s * 0.55, 0.36, 1.99, [[0, 0], [0.045, 0], [0.05, 0.008]], glow, 20)
    F.light(h + s * 0.55, 0.42, 1.85, 0.9, 1.9)
  }
  for (const z of [1.64, 2.06]) {
    shelf(F, z, -2.06, -0.72)
    shelf(F, z, 1.32, 2.06)
  }
  times(3, (i) => bowls(F, -1.8 + i * 0.4, 0.25, 1.661, 4, 0.115))
  times(2, (i) => basket(F, -1.7 + i * 0.6, 0.27, 2.081, 0.46, 0.28, 0.2, i === 0))
  plates(F, 1.52, 0.25, 1.661, 10, 0.12)
  jug(F, 1.84, 0.25, 1.661, 0.8)
  basket(F, 1.7, 0.27, 2.081, 0.46, 0.28, 0.2, true)
}
function refrigerator() {
  // One upright steel refrigerator on the street wall.
  const F = at(52.25, 41.22, pi),
    [w, tall] = [0.78, 2.04]
  F.solid(0, 0.36, w, 0.72)
  F.box(0, 0.34, tall / 2 + 0.03, w, 0.64, tall - 0.06, brushed)
  F.padded(0, 0.68, 1.02, w - 0.02, 0.06, 1.7, steel, 0, 0.04)
  F.cord([[-0.3, 0.7, 0.75], [-0.3, 0.755, 0.75], [-0.3, 0.755, 1.45], [-0.3, 0.7, 1.45]], 0.013, steel, 12)
  times(4, (i) => F.box(0, 0.664, 1.92 + i * 0.026, w - 0.06, 0.012, 0.012, steel))
  F.box(0, 0.32, 0.03, w - 0.04, 0.56, 0.06, smoked)
}
// A window onto the street, in line with the Bistro's, with an exhaust fan in the panel above the
// glass. The fan blows straight out through a louvered vent. The glass does not open, and the vent
// is more than 10 feet from the nearest Bistro window, so the air cannot drift back in.
export const AIR = { x: 50.75, half: 0.65 }
function airWindow(daylight) {
  const F = at(AIR.x, 41.3, pi),
    white = material('f0eee4', 16),
    [sill, head, top] = [1.13, 2.6, 3.3],
    front = 0.07,
    outside = -0.203,
    z = (head + top) / 2 - 0.01,
    R = 0.215
  sashWindow(F, 0, 2 * AIR.half, { sill, head, glass: outside, face: 0.0775, daylight, fixed: true })
  F.box(0, (front + outside) / 2 - 0.004, (head + top) / 2 + 0.004, 2 * AIR.half, front - outside - 0.008, top - head - 0.008, white)
  F.sheet(14, 8, (i, j) => [(i - 0.5) * 2 * AIR.half, front, head + (top - head) * j], white, () => [0, 1, 0])
  // One smooth face of wall above and below, so the shadows of the sill and casing fall evenly.
  for (const [z0, z1, rows] of [[0.21, sill - 0.03, 7], [top + 0.06, 3.654, 3]]) F.sheet(18, rows, (i, j) => [-1.09 + 2.5 * i, 0.0785, z0 + (z1 - z0) * j], taupe, () => [0, 1, 0])
  F.sheet(18, 1, (i, j) => [-1.09 + 2.5 * i, 0.076 + 0.047 * j, 3.655], white, () => [0, 0, -1])
  // The casing goes around the glass and the fan together.
  for (const s of sides) F.box(s * (AIR.half + 0.03), 0.086, (sill + top) / 2 - 0.03, 0.075, 0.026, top - sill + 0.06, white)
  F.box(0, 0.086, top + 0.035, 2 * AIR.half + 0.135, 0.026, 0.075, white)
  F.box(0, 0.08, head + 0.012, 2 * AIR.half, 0.03, 0.03, white)
  // The fan: a steel collar, five blades and a wire guard.
  const ringAt = (r, v, n = 40) => Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * 2 * pi) * r, v, z + Math.sin((i / n) * 2 * pi) * r])
  F.sheet(32, 1, (i, j) => [Math.cos(i * 2 * pi) * R * j, front + 0.003, z + Math.sin(i * 2 * pi) * R * j], smoked, () => [0, 1, 0])
  for (const [r, s] of [[R, 1], [R - 0.012, -1]]) F.sheet(40, 1, (i, j) => [Math.cos(i * 2 * pi) * r, front + 0.055 * j, z + Math.sin(i * 2 * pi) * r], steel, (i) => [s * Math.cos(i * 2 * pi), 0, s * Math.sin(i * 2 * pi)])
  times(5, (k) => F.sheet(4, 3, (i, j) => {
    const a = (k / 5) * 2 * pi + (i - 0.5) * (0.75 + 0.2 * j),
      r = 0.04 + 0.145 * j
    return [Math.cos(a) * r, front + 0.012 + 0.02 * i, z + Math.sin(a) * r]
  }, brushed, () => [0, 1, 0]))
  F.ball(0, front + 0.028, z, 0.045, 0.02, 0.045, steel, 16)
  F.cord(ringAt(R - 0.004, front + 0.057), 0.011, steel, 8)
  for (const r of [0.075, 0.125, 0.17]) F.cord(ringAt(r, front + 0.057, 28), 0.0025, steel, 5)
  times(8, (i) => { const a = (i / 8) * 2 * pi; F.cord([[Math.cos(a) * 0.03, front + 0.057, z + Math.sin(a) * 0.03], [Math.cos(a) * R, front + 0.057, z + Math.sin(a) * R]], 0.0025, steel, 5) })
  // Outside: a white louvered vent.
  times(6, (i) => F.box(0, outside - 0.02, z - 0.2 + i * 0.08, 0.5, 0.05, 0.022, white))
  for (const s of sides) F.box(s * 0.255, outside - 0.02, z, 0.02, 0.06, 0.46, white)
  F.light(0, 0.3, 1.9, 2.6, 4)
}
function passage() {
  // Aprons on oak pegs, on the way in from the counter.
  const F = at(49.15, 39.9)
  feature(F, 'gap', 0, 0.075, 1.7, 0.9, 1.9)
  F.box(0, 0.088, 1.76, 1.6, 0.026, 0.09, oak)
  times(5, (i) => {
    const u = (i - 2) * 0.33
    F.cord([[u, 0.1, 1.755], [u, 0.16, 1.77]], 0.011, peg, 12)
    if (i === 2) return
    F.padded(u, 0.115, 1.56, 0.17, 0.035, 0.32, i % 2 ? apron : linen, 0, 0.3)
    F.padded(u, 0.12, 1.2, 0.28, 0.05, 0.5, i % 2 ? apron : linen, 0, 0.3)
    F.cord([[u - 0.06, 0.12, 1.7], [u, 0.13, 1.79], [u + 0.06, 0.12, 1.7]], 0.004, i % 2 ? apron : linen, 6)
  })
}
export function kitchen({ daylight }) {
  coldBench()
  hotBench()
  refrigerator()
  airWindow(daylight)
  passage()
  const H = at(0, 0)
  for (const [x, y] of [[52.3, 36.6], [52.3, 38.2], [52.3, 39.8], [49.9, 40.6], [48.3, 40.6]]) downlight(H, x, y, 1.9)
}
