import { material, shade, reseed } from '../building/mesh.mjs'
import { at, times, sides, vary, smooth, folded, plate, bowl } from './boutique.mjs'
import { teapot, teacup } from './bistro.mjs'
import { front } from './suites.mjs'
import { feature } from '../building/millwork.mjs'
import { sashWindow } from './tearoom.mjs'

// The Scullery: the working side of the house. Cleared plates arrive at the Bistro end
// and move along through scraping, washing and drying to the warm, clean side near the
// Library. Everything a sleeve or a cart can touch is taupe, oak or steel, not white.
const pi = Math.PI,
  sage = material('6e755d', 6),
  dado = material('bfb09a', 6),
  glaze = [material('cdbfa9', 29), material('c7b8a1', 29), material('d2c5b0', 29)].map((_, i) => material(['cdbfa9', 'c5b69f', 'd3c6b2'][i])),
  top = material('e4dccd', 15),
  oak = material('dcc6a4', 2),
  steel = material('d2d0ca', 3),
  brushed = material('b9b6af', 3),
  well = material('8f8c86', 3),
  brass = material('cbb584', 3),
  bronze = material('5e4b36', 3),
  porcelain = material('fbf8f1'),
  clear = material('ffffff', 22),
  cool = material('fbf6e8', 4),
  glow = material('ffd9a0', 4),
  ember = material('f2a659', 4),
  linen = material('f4ecdf', 6),
  olive = material('5d6447', 6),
  wicker = material('b89a70', 31),
  leaf = material('6f805c', 6)
const WIDE = 4.12,
  FRONT = 0.62,
  TOP = 0.9

function pull(F, u, z, w = 0.2, v = FRONT + 0.05) {
  F.cord([[u - w / 2, v, z], [u + w / 2, v, z]], 0.007, brass, 8)
  for (const s of sides) F.cord([[u + s * w * 0.4, v, z], [u + s * w * 0.4, v - 0.045, z]], 0.005, brass, 6)
}
export function cupboard(F, u, w) {
  front(F, u, 0.46, w - 0.008, 0.66, FRONT, sage, { pull: '' })
  pull(F, u, 0.72)
}
export function drawers(F, u, w) {
  for (const [z, h] of [[0.7, 0.18], [0.5, 0.2], [0.265, 0.25]]) {
    front(F, u, z, w - 0.008, h, FRONT, sage, { pull: '' })
    pull(F, u, z + 0.02)
  }
}
// Undercounter dishwasher: brushed door, bar handle, a small green light and a program strip.
function dishwasher(F, u, w) {
  F.box(u, FRONT + 0.012, 0.43, w - 0.014, 0.03, 0.6, steel)
  F.box(u, FRONT + 0.014, 0.785, w - 0.014, 0.03, 0.09, brushed)
  F.cord([[u - w * 0.4, FRONT + 0.07, 0.69], [u + w * 0.4, FRONT + 0.07, 0.69]], 0.0125, steel, 12)
  for (const s of sides) F.cord([[u + s * w * 0.36, FRONT + 0.07, 0.69], [u + s * w * 0.36, FRONT + 0.02, 0.69]], 0.008, steel, 8)
  F.box(u + w * 0.3, FRONT + 0.031, 0.785, 0.05, 0.003, 0.018, material('9fd39a', 4))
  times(4, (i) => F.ball(u - w * 0.3 + i * 0.045, FRONT + 0.03, 0.785, 0.009, 0.004, 0.009, well, 10))
}
// Glass-door mini fridge with milk, cream, juices and sparkling water inside.
export function fridge(F, u, w) {
  for (const s of sides) F.box(u + s * (w / 2 - 0.028), FRONT + 0.012, 0.47, 0.045, 0.035, 0.7, steel)
  for (const z of [0.143, 0.8]) F.box(u, FRONT + 0.012, z, w - 0.014, 0.035, 0.05, steel)
  F.box(u, 0.1, 0.47, w - 0.08, 0.02, 0.62, porcelain)
  for (const z of [0.17, 0.37, 0.58]) F.box(u, 0.34, z, w - 0.09, 0.46, 0.008, brushed)
  for (const s of sides) F.box(u + s * (w / 2 - 0.056), FRONT - 0.03, 0.47, 0.008, 0.008, 0.58, cool)
  const kinds = [[0.031, 0.17, 'fbf8f1'], [0.029, 0.16, 'dfe7da'], [0.029, 0.17, 'e6b25e'], [0.03, 0.15, 'c96f52']]
  times(3, (j) =>
    times(6, (i) => {
      const [r, h, c] = kinds[(i + j * 2) % 4]
      F.lathe(u - w * 0.36 + (i * w * 0.72) / 5, 0.47, [0.174, 0.374, 0.584][j], [[r, 0], [r, h * 0.62], [r * 0.45, h * 0.82], [r * 0.45, h], [0, h]], material(c), 14)
    }),
  )
  F.box(u, FRONT + 0.018, 0.47, w - 0.1, 0.006, 0.61, clear)
  F.cord([[u + w / 2 - 0.028, FRONT + 0.06, 0.3], [u + w / 2 - 0.028, FRONT + 0.06, 0.66]], 0.01, steel, 10)
  F.light(u, 0.42, 0.6, 0.24, 0.6)
}
// Two warming drawers, the upper one ajar on a stack of plates.
export function warmer(F, u, w) {
  for (const [z, h, out] of [[0.66, 0.29, 0.14], [0.325, 0.36, 0]]) {
    F.box(u, FRONT + 0.012 + out, z, w - 0.014, 0.03, h - 0.012, steel)
    F.cord([[u - w * 0.38, FRONT + 0.065 + out, z + h * 0.28], [u + w * 0.38, FRONT + 0.065 + out, z + h * 0.28]], 0.011, brass, 10)
    F.ball(u + w * 0.36, FRONT + 0.03 + out, z - h * 0.25, 0.018, 0.012, 0.018, brass, 12)
    F.box(u - w * 0.36, FRONT + 0.029 + out, z - h * 0.25, 0.05, 0.003, 0.012, ember)
  }
  F.box(u, FRONT + 0.07, 0.6, w - 0.06, 0.12, 0.01, brushed)
  for (const s of sides) plates(F, u + s * 0.15, FRONT + 0.03, 0.607, 5, 0.105)
}
// Tip-out bins: scraps and recycling.
export function bins(F, u, w) {
  cupboard(F, u, w)
  F.box(u, FRONT + 0.022, 0.5, 0.16, 0.006, 0.05, brass)
}
function plates(F, u, v, z, n, r = 0.13) {
  times(n, (i) => F.lathe(u + vary(-0.003, 0.003), v, z + i * 0.0125, plate(r), porcelain, 18))
  F.lathe(u, v, z + n * 0.0125 + 0.011, [[r * 0.985, 0], [r * 1.0, 0.002]], brass, 18)
}
const tumbler = (F, u, v, z) => {
  F.lathe(u, v, z, [[0.034, 0], [0.036, 0.004], [0.028, 0.095], [0.026, 0.1], [0, 0.1]], clear, 12)
  F.lathe(u, v, z, [[0.0345, 0], [0.037, 0.003], [0.0365, 0.006]], porcelain, 12)
}
export function shelf(F, z, from = -WIDE / 2, to = WIDE / 2, d = 0.34) {
  F.box((from + to) / 2, 0.08 + d / 2, z, to - from, d, 0.042, oak)
  F.box((from + to) / 2, 0.085 + d, z, to - from, 0.008, 0.042, brass)
  const n = Math.max(2, Math.round((to - from) / 1.3) + 1)
  times(n, (i) => {
    const u = from + 0.12 + (i * (to - from - 0.24)) / (n - 1)
    F.cord([[u, 0.09, z - 0.2], [u, 0.1, z - 0.09], [u, 0.2, z - 0.03], [u, 0.34, z - 0.026]], 0.009, brass, 8)
  })
}
// Counter, cupboards and glazed taupe tile for one stretch of the wall.
const run = (y, units, options) => fitted(at(53.925, y, pi / 2), units, options)
export function fitted(F, units, { sink, wide = WIDE, pass } = {}) {
  const w = wide / units.length
  F.solid(0, 0.33, wide, 0.68)
  F.box(0, 0.3, 0.06, wide - 0.02, 0.5, 0.12, bronze)
  units.forEach((unit, i) => {
    const u = (i - (units.length - 1) / 2) * w
    if (unit !== fridge) F.box(u, 0.33, 0.46, w - 0.002, FRONT - 0.09, 0.7, unit === dishwasher || unit === warmer ? brushed : shade(sage, 0.96))
    unit(F, u, w)
  })
  const v = [0.02, 0.665]
  if (sink === undefined) F.box(0, (v[0] + v[1]) / 2, 0.862, wide, v[1] - v[0], 0.07, top)
  else {
    // The stone is cut round one deep double sink.
    const [a, b] = [sink - 0.48, sink + 0.48]
    F.box((a - wide / 2) / 2, (v[0] + v[1]) / 2, 0.862, a + wide / 2, v[1] - v[0], 0.07, top)
    F.box((b + wide / 2) / 2, (v[0] + v[1]) / 2, 0.862, wide / 2 - b, v[1] - v[0], 0.07, top)
    F.box(sink, 0.09, 0.862, 0.96, 0.14, 0.07, top)
    F.box(sink, 0.62, 0.862, 0.96, 0.09, 0.07, top)
    F.box(sink, 0.367, 0.58, 0.96, 0.42, 0.02, brushed)
    for (const s of sides) {
      F.box(sink + s * 0.47, 0.367, 0.72, 0.02, 0.42, 0.28, steel)
      F.box(sink, 0.367 + s * 0.205, 0.72, 0.94, 0.02, 0.28, steel)
      F.lathe(sink + s * 0.24, 0.367, 0.591, [[0.045, 0], [0.045, 0.004], [0.02, 0.002], [0, 0.002]], well, 18)
    }
    F.box(sink, 0.367, 0.71, 0.03, 0.4, 0.26, steel)
  }
  // Wipeable glazed tile from the counter to the first shelf, capped in brass.
  const [across, up] = [Math.round((28 * wide) / WIDE), 9]
  // `pass` is an opening [from, to, bottom] that the tile stops around.
  if (pass) {
    F.box(0, 0.084, (0.895 + pass[2]) / 2, wide, 0.012, pass[2] - 0.895, shade(dado, 0.86))
    for (const [a, b] of [[-wide / 2, pass[0]], [pass[1], wide / 2]]) F.box((a + b) / 2, 0.084, (pass[2] + 1.585) / 2, b - a, 0.012, 1.585 - pass[2], shade(dado, 0.86))
  } else F.box(0, 0.084, 1.24, wide, 0.012, 0.69, shade(dado, 0.86))
  times(up, (j) =>
    times(across, (i) => {
      const tw = wide / across,
        th = 0.69 / up
      const tone = shade(glaze[(i * 7 + j * 5) % 3], vary(0.96, 1.03)),
        [a, b] = [(i - across / 2) * tw + 0.0025, (i + 1 - across / 2) * tw - 0.0025],
        z = 0.895 + (j + 0.5) * th
      for (const [m, n] of pass && z > pass[2] ? [[a, Math.min(b, pass[0])], [Math.max(a, pass[1]), b]] : [[a, b]])
        if (n - m > 0.004) F.box((m + n) / 2, 0.092, z, n - m, 0.012, th - 0.005, tone)
    }),
  )
  F.box(0, 0.094, 1.592, wide, 0.022, 0.014, brass)
  return F
}
const under = (F, z, power = 0.6) => {
  F.box(0, 0.36, z - 0.026, WIDE - 0.1, 0.02, 0.012, glow)
  for (const u of [-1.4, -0.47, 0.47, 1.4]) F.light(u, 0.4, z - 0.1, power, 1.5)
}
export function basket(F, u, v, z, w, d, h, fill) {
  F.box(u, v, z + h / 2, w, d, h, wicker)
  F.box(u, v, z + h, w + 0.02, d + 0.02, 0.025, shade(wicker, 0.9))
  if (fill) folded(F, u, v, z + h + 0.01, 2, { w: w * 0.8, d: d * 0.8, cols: [linen, leaf] })
}
// Pre-rinse tap: a brass column with a coiled hose and a spray head on a hook.
export function sprayTap(F, u, v = 0.1) {
  F.cord([[u, v, TOP], [u, v, 1.5]], 0.013, brass, 12)
  const coil = []
  times(150, (i) => {
    const t = i / 149,
      a = t * 2 * pi * 24,
      lift = 1.5 + 0.13 * Math.sin(t * pi),
      z = t < 0.5 ? lift : lift - (t - 0.5) * 0.62
    coil.push([u + Math.cos(a) * 0.017, v + 0.27 * Math.min(1, t * 1.7) + Math.sin(a) * 0.017 * 0.6, z])
  })
  F.cord(coil, 0.0045, brass, 5)
  F.lathe(u, v + 0.27, 1.07, [[0.026, 0], [0.03, 0.01], [0.022, 0.05], [0.014, 0.12]], brass, 18)
  F.cord([[u, v, 1.08], [u, v + 0.14, 1.09], [u, v + 0.22, 1.05]], 0.011, brass, 10)
  for (const s of sides) F.cord([[u, v, 0.965], [u + s * 0.09, v + 0.01, 0.965]], 0.009, brass, 8)
}
// Wire rack of plates standing on edge.
function dishRack(F, u, v, z, n = 9, soiled = false) {
  F.box(u, v, z + 0.012, 0.5, 0.42, 0.022, shade(dado, 0.9))
  for (const s of sides) {
    F.box(u + s * 0.245, v, z + 0.055, 0.014, 0.42, 0.07, shade(dado, 0.9))
    F.box(u, v + s * 0.205, z + 0.055, 0.5, 0.014, 0.07, shade(dado, 0.9))
  }
  times(n, (i) => {
    const q = u - 0.2 + (i * 0.4) / (n - 1)
    F.ball(q, v, z + 0.14, 0.007, 0.115, 0.115, porcelain, 22)
    F.ball(q + 0.003, v, z + 0.14, 0.0065, 0.075, 0.075, shade(porcelain, soiled ? 0.86 : 0.95), 18)
  })
}
// Pass-through dishwasher: a steel cabinet with its hood lifted over a rack of plates.
function hoodWasher(F, u) {
  const [w, v] = [0.74, 0.36]
  for (const s of sides) for (const t of sides) F.box(u + s * (w / 2 - 0.02), v + t * 0.25, 1.22, 0.035, 0.035, 0.64, brushed)
  F.box(u, v, 0.915, w, 0.58, 0.03, steel)
  F.box(u, v, 1.72, w, 0.58, 0.44, steel)
  F.box(u, v, 1.497, w - 0.05, 0.53, 0.012, well)
  F.box(u, v + 0.293, 1.86, w - 0.08, 0.006, 0.09, brushed)
  F.box(u + 0.2, v + 0.298, 1.86, 0.12, 0.004, 0.04, material('9fd39a', 4))
  times(3, (i) => F.ball(u - 0.24 + i * 0.07, v + 0.3, 1.86, 0.014, 0.008, 0.014, well, 12))
  F.cord([[u - w / 2 - 0.025, v - 0.1, 1.55], [u - w / 2 - 0.025, v + 0.36, 1.46], [u + w / 2 + 0.025, v + 0.36, 1.46], [u + w / 2 + 0.025, v - 0.1, 1.55]], 0.013, steel, 10)
  dishRack(F, u, v, 0.93, 10)
  F.light(u, v, 1.42, 0.4, 0.8)
}
function busTub(F, u, v, z) {
  F.box(u, v, z + 0.012, 0.44, 0.34, 0.02, shade(dado, 0.86))
  for (const s of sides) {
    F.box(u + s * 0.215, v, z + 0.075, 0.016, 0.34, 0.14, shade(dado, 0.86))
    F.box(u, v + s * 0.165, z + 0.075, 0.44, 0.016, 0.14, shade(dado, 0.86))
  }
  plates(F, u - 0.08, v, z + 0.024, 5, 0.11)
  times(3, (i) => teacup(F, u + 0.13, v - 0.1 + i * 0.1, z + 0.03 + (i % 2) * 0.012, i))
  F.box(u - 0.07, v, z + 0.108, 0.17, 0.02, 0.004, brass, 0.4)
}
function warmingTray(F, u, lid) {
  F.box(u, 0.38, TOP + 0.04, 0.62, 0.4, 0.05, steel)
  F.box(u, 0.38, TOP + 0.067, 0.56, 0.35, 0.006, porcelain)
  F.box(u, 0.583, TOP + 0.03, 0.4, 0.004, 0.01, ember)
  F.ball(u + 0.26, 0.585, TOP + 0.038, 0.017, 0.012, 0.017, brass, 12)
  for (const s of sides) F.cord([[u + s * 0.31, 0.3, TOP + 0.05], [u + s * 0.35, 0.33, TOP + 0.065], [u + s * 0.35, 0.43, TOP + 0.065], [u + s * 0.31, 0.46, TOP + 0.05]], 0.008, brass, 8)
  if (lid) {
    F.lathe(u, 0.38, TOP + 0.071, smooth([[0.162, 0], [0.16, 0.03], [0.142, 0.085], [0.09, 0.128], [0.02, 0.143], [0, 0.143]], 4), steel, 20)
    F.ball(u, 0.38, TOP + 0.232, 0.018, 0.018, 0.02, brass, 14)
  } else {
    F.lathe(u, 0.38, TOP + 0.071, plate(0.15), porcelain, 20)
    times(9, (i) => {
      const a = (i / 8) * 2 * pi
      F.ball(u + (i < 8 ? Math.cos(a) * 0.09 : 0), 0.38 + (i < 8 ? Math.sin(a) * 0.09 : 0), TOP + 0.108, 0.032, 0.032, 0.024, material(i % 2 ? 'd9ab6c' : 'e2ba7f', 6), 10)
    })
  }
}
// Brass warming lamp on a drop cord.
function heatLamp(F, u) {
  F.cord([[u, 0.42, 1.63], [u, 0.42, 1.5]], 0.005, brass, 6)
  F.lathe(u, 0.42, 1.36, smooth([[0.085, 0], [0.08, 0.03], [0.04, 0.1], [0.02, 0.14]], 3), brass, 20)
  F.ball(u, 0.42, 1.375, 0.036, 0.036, 0.03, ember, 14)
  F.light(u, 0.42, 1.3, 0.55, 1)
}
function tier(F, u, v, z) {
  for (const [h, r] of [[0.02, 0.135], [0.17, 0.11], [0.31, 0.085]]) {
    F.lathe(u, v, z + h, plate(r), porcelain, 20)
    F.lathe(u, v, z + h + 0.012, [[r * 0.98, 0], [r, 0.003]], brass, 20)
  }
  F.cord([[u, v, z], [u, v, z + 0.4]], 0.005, brass, 8)
  F.cord(Array.from({ length: 13 }, (_, i) => [u + Math.sin((i / 6) * pi) * 0.025, v, z + 0.425 - Math.cos((i / 6) * pi) * 0.025]), 0.004, brass, 6)
}
function caddy(F, u, v, z, c) {
  F.lathe(u, v, z, [[0.05, 0], [0.052, 0.004], [0.052, 0.13], [0.04, 0.14], [0.04, 0.165], [0, 0.166]], c, 22)
  F.box(u, v + 0.052, z + 0.07, 0.055, 0.004, 0.04, linen)
}
// Rolling trolley in oak and brass with rubber-tired wheels.
function trolley(y, dress) {
  const F = at(53.6, y, pi / 2)
  F.solid(0, 0, 0.9, 0.52)
  for (const s of sides)
    for (const t of sides) {
      F.cord([[s * 0.41, t * 0.22, 0.09], [s * 0.41, t * 0.22, 0.96]], 0.012, brass, 10)
      F.ball(s * 0.41, t * 0.22, 0.05, 0.05, 0.018, 0.05, bronze, 14)
    }
  for (const z of [0.22, 0.86]) F.box(0, 0, z, 0.84, 0.48, 0.03, oak)
  for (const s of sides) F.cord([[s * 0.41, -0.22, 0.96], [s * 0.46, -0.1, 0.985], [s * 0.46, 0.1, 0.985], [s * 0.41, 0.22, 0.96]], 0.012, brass, 10)
  dress(F)
}

function clearing() {
  // Cleared plates land here: scrape, rinse, and through the machine.
  const F = run(31.05, [cupboard, dishwasher, bins, bins, dishwasher, cupboard], { sink: -0.35 })
  busTub(F, 1.72, 0.36, TOP)
  busTub(F, 1.2, 0.36, TOP)
  plates(F, 0.62, 0.42, TOP, 9)
  plates(F, 0.34, 0.24, TOP, 6, 0.1)
  sprayTap(F, -0.35)
  hoodWasher(F, -1.4)
  shelf(F, 1.64, -0.95)
  shelf(F, 2.06, -0.95)
  F.box(0.55, 0.36, 1.614, 2.9, 0.02, 0.012, glow)
  for (const u of [-0.5, 0.5, 1.5]) F.light(u, 0.4, 1.54, 0.6, 1.5)
  times(3, (i) => dishRack(F, -0.55 + i * 0.56, 0.28, 1.661, 7))
  times(2, (i) => basket(F, 1.2 + i * 0.5, 0.27, 1.661, 0.42, 0.28, 0.2, true))
  times(5, (i) => basket(F, -0.6 + i * 0.6, 0.27, 2.081, 0.48, 0.28, 0.22, i % 2 === 0))
}
function washing() {
  // Glass and fine china: washed a second time, then left to dry.
  const F = run(24.49, [drawers, dishwasher, cupboard, cupboard, dishwasher, drawers], { sink: 0.35 })
  F.cord([[0.35, 0.09, TOP], [0.35, 0.09, 1.2], [0.35, 0.14, 1.29], [0.35, 0.24, 1.32], [0.35, 0.33, 1.28], [0.35, 0.35, 1.19]], 0.013, brass, 12)
  for (const s of sides) F.cord([[0.35 + s * 0.13, 0.09, TOP], [0.35 + s * 0.13, 0.09, 0.97], [0.35 + s * 0.13, 0.16, 0.985]], 0.009, brass, 8)
  F.box(-0.75, 0.36, TOP + 0.006, 0.95, 0.44, 0.012, linen)
  times(24, (i) => tumbler(F, -1.13 + (i % 8) * 0.108, 0.24 + Math.floor(i / 8) * 0.12, TOP + 0.012))
  dishRack(F, 1.2, 0.36, TOP, 10)
  folded(F, 1.75, 0.36, TOP, 5, { w: 0.4, d: 0.3, cols: [linen, leaf] })
  folded(F, -1.68, 0.36, TOP, 4, { w: 0.4, d: 0.3, cols: [linen] })
  for (const z of [1.64, 2.06]) shelf(F, z)
  under(F, 1.64)
  times(36, (i) => tumbler(F, -1.9 + (i % 18) * 0.105, 0.2 + Math.floor(i / 18) * 0.13, 1.661))
  times(6, (i) => plates(F, 0.25 + i * 0.32, 0.26, 1.661, 6 + (i % 3) * 2, i % 2 ? 0.1 : 0.135))
  times(9, (i) => (i % 2 ? times(4, (j) => F.lathe(-1.75 + i * 0.44, 0.26, 2.081 + j * 0.03, bowl(0.11, 0.06), porcelain, 20)) : plates(F, -1.75 + i * 0.44, 0.26, 2.081, 9, 0.135)))
}
function holding() {
  // Clean side: food held warm, drinks held cold, close to the Library door.
  const F = run(17.68, [fridge, fridge, warmer, warmer, drawers, fridge])
  for (const [i, u] of [-0.35, 0.4, 1.15].entries()) {
    warmingTray(F, u, i !== 1)
    heatLamp(F, u)
  }
  F.lathe(-1.68, 0.36, TOP, smooth([[0.13, 0], [0.14, 0.02], [0.12, 0.06], [0.13, 0.3], [0.1, 0.36], [0.03, 0.4], [0, 0.4]], 4), steel, 20)
  F.cord([[-1.68, 0.49, TOP + 0.09], [-1.68, 0.56, TOP + 0.09], [-1.68, 0.565, TOP + 0.06]], 0.01, brass, 8)
  F.ball(-1.68, 0.36, TOP + 0.415, 0.017, 0.017, 0.02, brass, 12)
  times(6, (i) => teacup(F, -1.35 + (i % 3) * 0.14, 0.28 + Math.floor(i / 3) * 0.16, TOP, i))
  plates(F, 1.76, 0.36, TOP, 8)
  for (const z of [1.64, 2.06]) shelf(F, z)
  under(F, 1.64, 0.45)
  times(5, (i) => {
    const u = -1.6 + i * 0.8
    F.lathe(u, 0.27, 1.661, smooth([[0.14, 0], [0.138, 0.03], [0.12, 0.075], [0.07, 0.115], [0, 0.126]], 4), i % 2 ? steel : porcelain, 20)
    F.ball(u, 0.27, 1.803, 0.015, 0.015, 0.018, brass, 12)
    plates(F, u + 0.4 > 1.95 ? -1.95 : u + 0.4, 0.26, 1.661, 5, 0.1)
  })
  times(4, (i) => basket(F, -1.55 + i * 1.03, 0.27, 2.081, 0.6, 0.28, 0.2, i % 2 === 1))
}
function teaStock() {
  // Afternoon tea in reserve: pots, cups, stands and caddies behind glass.
  const F = run(11.47, [drawers, cupboard, drawers, cupboard, drawers, cupboard])
  for (const s of sides) F.box(s * (WIDE / 2 - 0.02), 0.27, 2.12, 0.04, 0.38, 1.04, sage)
  F.box(0, 0.095, 2.12, WIDE, 0.012, 1.04, shade(dado, 1.04))
  F.box(0, 0.28, 2.66, WIDE + 0.05, 0.42, 0.06, sage)
  F.box(0, 0.27, 1.6, WIDE, 0.38, 0.035, sage)
  for (const z of [1.94, 2.29]) F.box(0, 0.26, z, WIDE - 0.08, 0.32, 0.02, oak)
  for (const z of [1.93, 2.28, 2.625]) F.box(0, 0.41, z - 0.012, WIDE - 0.1, 0.012, 0.008, glow)
  for (const u of [-1.5, -0.5, 0.5, 1.5]) for (const z of [1.84, 2.5]) F.light(u, 0.42, z, 0.28, 0.9)
  under(F, 1.6)
  times(6, (i) => {
    const w = (WIDE - 0.08) / 6,
      u = (i - 2.5) * w
    for (const s of sides) F.box(u + s * (w / 2 - 0.02), 0.465, 2.12, 0.036, 0.02, 1.0, sage)
    for (const z of [1.64, 2.6]) F.box(u, 0.465, z, w - 0.01, 0.02, 0.05, sage)
    F.box(u, 0.463, 2.12, w - 0.07, 0.004, 0.92, clear)
    F.ball(u + (i % 2 ? -1 : 1) * (w / 2 - 0.02), 0.487, 2.0, 0.012, 0.014, 0.012, brass, 12)
  })
  times(12, (i) => teapot(F, -1.78 + i * 0.324, 0.26, 1.622, 0.3))
  times(26, (i) => times(3, (j) => teacup(F, -1.88 + (i % 13) * 0.313, 0.2 + Math.floor(i / 13) * 0.14, 1.95 + j * 0.055, i)))
  times(14, (i) => caddy(F, -1.85 + i * 0.285, 0.26, 2.3, [olive, linen, material('a9b394', 6), brass][i % 4]))
  // Two trays laid and ready to carry, with stands waiting beside them.
  for (const u of [-1.3, 0.25]) {
    F.box(u, 0.36, TOP + 0.012, 0.66, 0.42, 0.02, oak)
    for (const s of sides) F.cord([[u + s * 0.33, 0.27, TOP + 0.02], [u + s * 0.36, 0.3, TOP + 0.06], [u + s * 0.36, 0.42, TOP + 0.06], [u + s * 0.33, 0.45, TOP + 0.02]], 0.008, brass, 8)
    teapot(F, u - 0.13, 0.32, TOP + 0.024, 0.3)
    for (const s of [0, 1]) teacup(F, u + 0.1 + s * 0.13, 0.42 - s * 0.14, TOP + 0.024, s)
    F.box(u - 0.2, 0.49, TOP + 0.027, 0.16, 0.08, 0.008, linen)
  }
  for (const u of [-0.72, -0.42, 0.85, 1.15]) tier(F, u, 0.34, TOP)
  basket(F, 1.7, 0.35, TOP, 0.42, 0.34, 0.16, true)
}

export function scullery(daylight) {
  reseed(77120931)
  // It opens straight into the Bistro's back kitchen. Seen from here, the two doors into the Library
  // and the Salon are plain painted leaves. On the other side they vanish into the paneling.
  for (const y of [20.3, 32.2]) {
    const B = at(52.2, y, -pi / 2),
      paint = material('f0eee4', 16)
    B.box(0, 0.05, 1.94, 1.06, 0.05, 3.86, paint)
    for (const [z, h] of [[0.62, 0.8], [2.1, 1.7]])
      for (const s of sides) {
        B.box(s * 0.39, 0.08, z, 0.022, 0.012, h, paint)
        B.box(0, 0.08, z + s * (h / 2), 0.78, 0.012, 0.022, paint)
      }
    B.cord([[0.46, 0.08, 1.08], [0.46, 0.12, 1.1], [0.46, 0.12, 1.26], [0.46, 0.08, 1.28]], 0.007, brass, 8)
  }
  // White windows with roman shades over the trolleys, on the outside wall.
  for (const y of [14.6, 21.1, 27.77]) {
    const W = at(53.925, y, pi / 2)
    feature(W, 'gap', 0, 0, 1.3, 1.1, 2.75)
    for (const s of sides) W.box(s * 0.525, 0.02, 1.9, 0.05, 0.04, 1.46, material('f0eee4', 16))
    W.box(0, 0.02, 2.655, 1.1, 0.04, 0.05, material('f0eee4', 16))
    sashWindow(W, 0, 1, { sill: 1.22, head: 2.63, glass: 0.004, face: 0.042, daylight, linen: material('e2d9c4', 6) })
    W.light(0, 0.6, 1.9, 2.6, 4.6, 1)
  }
  clearing()
  washing()
  holding()
  teaStock()
  trolley(27.77, (F) => {
    busTub(F, -0.2, 0, 0.876)
    plates(F, 0.24, 0, 0.876, 6, 0.11)
    basket(F, 0, 0, 0.236, 0.7, 0.4, 0.3, true)
  })
  trolley(21.1, (F) => {
    folded(F, -0.2, 0, 0.876, 4, { w: 0.36, d: 0.34, cols: [linen, leaf] })
    plates(F, 0.2, 0, 0.876, 8)
    times(3, (i) => plates(F, -0.26 + i * 0.26, 0, 0.236, 6, 0.11))
  })
  trolley(14.6, (F) => {
    tier(F, -0.24, 0, 0.876)
    teapot(F, 0.08, -0.04, 0.876, 0.3)
    for (const s of sides) teacup(F, 0.27, s * 0.12, 0.876, s)
    basket(F, 0, 0, 0.236, 0.6, 0.36, 0.2, true)
  })
}
