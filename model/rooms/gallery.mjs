import { material, shade, pi } from '../building/mesh.mjs'
import { at, times, sides, hydrangeas, candle, books, bowl } from './boutique.mjs'
import { twinSconce, gardenArch, cushion } from './bistro.mjs'
import { sashWindow, leafPrint, creamVelvet, greenLeafPrint } from './tearoom.mjs'
import { stack, porcelainLamp, hallSconce } from './hall.mjs'
import { plate, POWDER } from './restrooms.mjs'
import { runner, feature, joinery, wainscot, hallRail, hallField, ring, FRAME, FRAMEWIDE } from '../building/millwork.mjs'

// The Welcome Gallery: a broad, daylit promenade. Rugs, ceiling bays and
// seating break its length into rooms, and arched glass looks into the Boutique
// and Bistro. Coordinates here are final, after the plan adjustment in rooms.js.
export const NORTH = 33.075,
  SOUTH = 35.525,
  CENTER = 34.3
const BAY = 5.4

const white = material('f0eee4', 16),
  marble = material('ffffff', 23),
  oak = material('ab9373', 2),
  brass = material('cbb584', 3),
  velvet = material('5f6b48', 6),
  jute = material('d5d5cf', 6),
  sage = material('bdc3ab', 6),
  glow = material('fff0d4', 4),
  porcelain = material('f8f5ee')

// Slim oak console with a marble top, brass feet and an open lower shelf.
function console_(x, kind, below = false) {
  const F = at(x, NORTH),
    w = 1.45,
    top = 0.86
  F.solid(0, 0.22, w, 0.38)
  F.box(0, 0.22, top - 0.0175, w, 0.38, 0.035, marble)
  F.box(0, 0.22, top - 0.08, w - 0.07, 0.32, 0.09, oak)
  F.box(0, 0.22, 0.2, w - 0.1, 0.3, 0.03, oak)
  for (const s of sides) {
    for (const t of sides) {
      F.lathe(s * (w / 2 - 0.07), 0.22 + t * 0.125, 0.06, [[0.017, 0], [0.026, 0.68]], oak, 12)
      F.lathe(s * (w / 2 - 0.07), 0.22 + t * 0.125, 0, [[0.013, 0], [0.018, 0.062]], brass, 12)
    }
    F.ball(s * 0.32, 0.385, top - 0.08, 0.012, 0.012, 0.012, brass, 8)
  }
  const m = kind % 2 ? -1 : 1
  hydrangeas(F, m * 0.36, 0.22, top, 0.72, 9)
  // White porcelain lamp, with two framed prints and brass sconces above. Under a window
  // the console stays low.
  if (!below) {
    stack(F, 0, 0.002, { z: 1.5, reach: 0.72 })
    porcelainLamp(F, m * -0.44, 0.22, top)
  }
  const z = books(F, m * -0.08, 0.23, top, 2, { rot: 0.08, w: 0.26 }) ?? top + 0.07
  candle(F, m * -0.08, 0.23, z, 0.032, 0.09)
  F.lathe(0, 0.22, 0.215, bowl(0.17), porcelain, 28)
  books(F, 0.42, 0.22, 0.215, 3, { w: 0.28 })
  books(F, -0.42, 0.22, 0.215, 2, { w: 0.28 })
}
// A slender neoclassical leg: a square block with a brass rosette, a turned collar, a
// fluted taper and a small brass foot.
function flutedLeg(F, u, v, top, s) {
  F.box(u, v, top - 0.03, 0.054, 0.054, 0.062, oak)
  F.ball(u, v + s * 0.027, top - 0.03, 0.014, 0.006, 0.014, brass, 14)
  F.lathe(u, v, top - 0.088, [[0.016, 0], [0.024, 0.005], [0.024, 0.012], [0.017, 0.016], [0.021, 0.027]], oak, 20)
  const z1 = top - 0.086,
    z0 = 0.034
  F.sheet(64, 5, (i, j) => {
    const a = i * 2 * pi,
      r = (0.0125 + 0.0095 * j) * (1 - 0.13 * Math.abs(Math.cos(a * 5)))
    return [u + Math.cos(a) * r, v + Math.sin(a) * r, z0 + (z1 - z0) * j]
  }, oak, (i) => [Math.cos(i * 2 * pi), Math.sin(i * 2 * pi), 0])
  F.lathe(u, v, 0, [[0.009, 0], [0.015, 0.006], [0.0165, 0.016], [0.0125, 0.026], [0.0145, 0.03], [0.0145, 0.036], [0, 0.036]], brass, 18)
}
// Tufted bench in the Bistro's green velvet, on a moulded wood frame with fluted legs.
function bench(x, w = 1.36) {
  const F = at(x, SOUTH, pi)
  F.solid(0, 0.32, w, 0.44)
  F.box(0, 0.32, 0.326, w - 0.03, 0.41, 0.04, shade(velvet, 0.82))
  F.box(0, 0.32, 0.281, w - 0.05, 0.4, 0.05, oak)
  F.box(0, 0.32, 0.257, w - 0.035, 0.415, 0.009, oak)
  F.box(0, 0.32, 0.305, w - 0.028, 0.422, 0.008, brass)
  times(4, (i) => F.padded((i - 1.5) * (w / 4), 0.32, 0.4, w / 4 + 0.004, 0.44, 0.13, velvet, 0, 0.3))
  for (const s of sides) for (const t of sides) {
    flutedLeg(F, s * (w / 2 - 0.05), 0.32 + t * 0.178, 0.307, t)
  }
}
const rug = (x) => runner(at(x, CENTER), 0, 0, 4.5, 1.42)
function drum(x, z = 3.12, r = 0.3) {
  const F = at(x, CENTER)
  F.lathe(0, 0, 3.86, [[0.07, 0], [0.07, 0.012], [0.02, 0.03]], brass, 20)
  F.tube(0, 0, (z + 3.87) / 2, 0.008, 3.87 - z, brass, 0.008, 8)
  F.lathe(0, 0, z - 0.14, [[0, 0.004], [r * 0.97, 0.004], [r, 0], [r * 0.93, 0.28], [0, 0.281]], glow, 36)
  for (const [h, k] of [[-0.142, 1.012], [0.132, 0.942]]) F.lathe(0, 0, z + h, [[r * k, 0], [r * k + 0.004, 0.003], [r * k + 0.002, 0.014], [r * k * 0.97, 0.014]], brass, 36)
  F.light(0, 0, z - 0.22, 5.6, 6)
}
// A built-in seat the full width of the hallway: a panelled white base and a long velvet
// cushion, 18 inches from the floor, with the window rising straight from it.
const SEAT = 0.457
function windowSeat(F, w, wall) {
  const deep = 0.52,
    front = wall + deep,
    v = wall + deep / 2
  F.solid(0, v, w, deep)
  F.box(0, v - 0.01, 0.18, w, deep - 0.02, 0.36, joinery)
  F.box(0, front - 0.004, 0.045, w, 0.024, 0.09, joinery)
  F.box(0, front - 0.007, 0.096, w, 0.016, 0.012, joinery)
  // The face behind the panel frames is one finely divided sheet, so its paint takes the light evenly.
  F.sheet(Math.ceil(w / 0.06), 5, (i, j) => [(i - 0.5) * w, front - 0.0095, 0.1 + 0.256 * j], joinery, () => [0, 1, 0])
  const n = 3,
    each = (w - 0.12) / n
  times(n, (i) => {
    const u = (i - 1) * each
    for (const [k, t, d] of [[0, 0.018, 0.014], [0.018, 0.009, 0.008]])
      for (const s of sides) {
        F.box(u + s * (each / 2 - 0.04 - k), front - 0.01 + d / 2, 0.228, t, d, 0.17 - 2 * k, joinery)
        F.box(u, front - 0.01 + d / 2, 0.228 + s * (0.085 - k - t / 2), each - 0.08 - 2 * k, d, t, joinery)
      }
  })
  F.box(0, v + 0.008, 0.368, w, deep + 0.016, 0.026, joinery)
  F.box(0, front + 0.004, 0.35, w, 0.012, 0.012, joinery)
  F.padded(0, v + 0.004, SEAT - 0.039, w - 0.03, deep - 0.012, 0.082, velvet, 0, 0.12)
  F.sheet(20, 8, (i, j) => [(i - 0.5) * (w - 0.075), v + 0.004 + (j - 0.5) * (deep - 0.05), SEAT + 0.001 + 0.007 * (1 - (2 * i - 1) ** 6) * (1 - (2 * j - 1) ** 4)], velvet, () => [0, 0, 1])
  for (const z of [SEAT - 0.012, SEAT - 0.068]) F.cord([[-w / 2 + 0.05, front - 0.004, z], [w / 2 - 0.05, front - 0.004, z]], 0.0045, shade(velvet, 0.86), 6)
  for (const s of sides) {
    cushion(F, s * (w / 2 - 0.27), wall + 0.15, SEAT - 0.008, 0.46, creamVelvet, s * -0.3, 0.3)
    cushion(F, s * (w / 2 - 0.52), wall + 0.22, SEAT - 0.008, 0.38, s < 0 ? leafPrint : greenLeafPrint, s * -0.18, 0.34)
  }
}
function endWall(x, turn, daylight) {
  const F = at(x, CENTER, turn)
  const half = (SOUTH - NORTH) / 2
  // One finely divided face of paint, so the light falls evenly across it.
  const paint = (u0, u1, z0, z1, col = hallField, v = 0.1925) => F.sheet(Math.ceil((u1 - u0) / 0.09), Math.ceil((z1 - z0) / 0.09), (i, j) => [u0 + (u1 - u0) * i, v, z0 + (z1 - z0) * j], col, () => [0, 1, 0])
  if (daylight) {
    // The wall is cut away for a real window, set back inside it.
    // The wall is the beige of the side panels. The casing, wainscot and seat are white.
    for (const s of sides) {
      F.box((s * (half + 0.88)) / 2, 0.09, 1.72, half - 0.88, 0.2, 3.44, hallField)
      paint(...(s < 0 ? [-half, -0.9] : [0.9, half]), 0.9, 3.06)
      F.box(s * 0.913, 0.2, 1.76, 0.066, 0.024, 2.6, joinery)
      F.box(s * 0.953, 0.206, 1.785, 0.02, 0.036, 2.65, joinery)
    }
    F.box(0, 0.2, 3.095, 1.9, 0.024, 0.07, joinery)
    F.box(0, 0.206, 3.14, 1.926, 0.036, 0.02, joinery)
    F.box(0, 0.212, 3.158, 1.97, 0.052, 0.018, joinery)
    F.box(0, 0.09, (SEAT - 0.04) / 2, 1.76, 0.2, SEAT - 0.04, joinery)
    F.box(0, 0.09, 3.25, 1.76, 0.2, 0.38, hallField)
    paint(-half, half, 3.06, 3.44)
  } else {
    // The side walls' millwork carries on above the cushions: a row of low panels, the chair
    // rail, then one wide panel for the mirror between two slim ones.
    F.box(0, 0.09, 1.72, SOUTH - NORTH, 0.2, 3.44, joinery)
    F.box(0, 0.2, 0.67, SOUTH - NORTH, 0.02, 0.52, joinery)
    paint(-half, half, 0.43, 0.93, joinery, 0.2115)
    paint(-half, half, 0.93, 3.44, joinery)
    const each = (2 * half - 0.12) / 3
    for (const i of [-1, 0, 1]) ring(F, i * each - each / 2 + 0.04, i * each + each / 2 - 0.04, 0.525, 0.85, 0.21, FRAME, joinery)
    hallRail(F, -half, half, 0.19)
    F.sheet(60, 82, (i, j) => [(i - 0.5) * 1.5, 0.1955, 1.13 + 2.06 * j], hallField, () => [0, 1, 0])
    ring(F, -0.8, 0.8, 1.1, 3.22, 0.19, FRAMEWIDE, joinery)
    for (const s of sides) ring(F, s * 1.0125 - 0.1225, s * 1.0125 + 0.1225, 1.1, 3.22, 0.19, FRAME, joinery)
  }
  if (daylight) for (const s of sides) {
    const [p, q] = s < 0 ? [-half, -0.95] : [0.95, half]
    wainscot(F, p, q, 0.19)
    hallRail(F, p, q, 0.19)
  }
  const W = at(x - Math.sin(turn) * 0.19, CENTER, turn)
  if (daylight) sashWindow(F, 0, 1.76, { sill: SEAT, head: 3.06, glass: 0.086, face: 0.19, daylight, linen: material('858b70', 6) })
  else gardenArch(W, material('f5f5f0', 21), { half: 0.54, base: 1.36, spring: 2.32, rise: 0.54, rows: 3, bars: 1 })
  if (daylight) W.light(0, 0.95, 1.9, 2.9, 5.5, 1)
  else W.light(0, 1.1, 1.7, 0.8, 4)
  windowSeat(F, SOUTH - NORTH, 0.19)
}

export function gallery({ daylight }) {
  times(10, (i) => {
    const x = i < 9 ? BAY * (i + 0.5) : 50.4
    // One long runner passes the Salon doorway without a break.
    // The first and last stop short of the window seats.
    if (!i) runner(at(3.03, CENTER), 0, 0, 3.84, 1.42)
    else if (i < 8) rug(x)
    else if (i === 8) runner(at(47.38, CENTER), 0, 0, 7.46, 1.42)
    drum(x)
    if (!i) return
    // Shallow beams mark each bay without narrowing the walk.
    const F = at(BAY * i, CENTER)
    F.box(0, 0, 3.8, 0.3, SOUTH - NORTH, 0.2, white)
    F.box(0, 0, 3.725, 0.2, SOUTH - NORTH, 0.07, white)
  })
  ;[4.4, 10.2, 21.6, 33.35, 42.6, 49.9].forEach(console_)
  for (const x of [7.03, 18.95, 27, 33.35]) bench(x)
  bench(46.25, 1.9)
  const north = at(27, NORTH)
  for (const x of [13.4, 19.2, 32]) twinSconce(north, x - 27)
  const south = at(27, SOUTH, pi)
  plate(at(27, NORTH - 0.08), (POWDER[0] + POWDER[1]) / 2 - 27, 'Powder Room')
  for (const x of [4.6, 9.4, 39.2, 50]) twinSconce(south, 27 - x)
  for (const x of [2.2, 7.03, 18.95, 27]) stack(south, 27 - x, 0.002, { z: 1.4 })
  // Across from the Salon doorway: a broad landscape above a bench, between sconces.
  feature(south, 'art', 27 - 46.25, 0.02, 2.14, 1.5, 3.1)
  south.box(27 - 46.25, 0.022, 2.295, 1.98, 0.03, 1.47, material('ffffff', 10))
  for (const [k, t, d, col] of [[0, 0.03, 0.05, brass], [0.028, 0.036, 0.07, shade(brass, 0.82)], [0.056, 0.024, 0.055, brass]])
    for (const s of sides) {
      south.box(27 - 46.25 + s * (0.99 + k), d / 2, 2.295, t, d, 1.47 + 2 * k + t, col)
      south.box(27 - 46.25, d / 2, 2.295 + s * (0.735 + k), 1.98 + 2 * k, d, t, col)
    }
  for (const s of sides) hallSconce(south, 27 - 46.25 + s * 1.36, 0.002)
  south.light(27 - 46.25, 0.8, 2.7, 0.7, 2.4)
  endWall(0.075, -pi / 2, daylight)
  // The Scullery passes behind the other end, so it has a mirror above its seat, not a window.
  endWall(52.125, pi / 2, null)
}
