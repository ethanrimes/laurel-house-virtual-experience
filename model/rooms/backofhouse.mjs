import { material, shade, reseed, letterQuads } from '../building/mesh.mjs'
import { recessed } from '../building/coffers.mjs'
import { leaf } from './restrooms.mjs'
import { at, times, sides, vary, folded, weave } from './boutique.mjs'
import { front } from './suites.mjs'

// Back of House: receiving at an outside loading door, an industrial laundry, open
// shelves of folded linens and robes, a folding table, and four screened workstations
// for the heads of department. Hard-wearing, light and easy to wipe down.
const pi = Math.PI,
  bronze = material('69553a', 3),
  iron = material('1e1d1c', 3),
  steel = material('d2d0ca', 3),
  brushed = material('b9b6af', 3),
  dark = material('5a554d'),
  well = material('6d6a63'),
  oak = material('e2caa6', 2),
  joinery = material('f4eee2', 6),
  sage = material('8b9378', 6),
  green = material('6e755d', 6),
  linen = material('f4ecdf', 6),
  sheet = material('fcf9f2', 6),
  taupe = material('d2c4b0', 6),
  brass = material('cbb584', 3),
  screen = material('e2e0d4', 4),
  glow = material('ffe2b4', 4),
  paper = material('fbf8f1'),
  silver = material('c6c8c8'),
  glass = material('ffffff', 22),
  card = material('c9a878', 6),
  rubber = material('6b665c'),
  porthole = material('7d8f90', 3),
  camel = material('b8946a', 6)

// Washer-extractor: a stainless cabinet with one large porthole.
function washer(F, u) {
  const [w, d, h] = [1.02, 1.0, 1.62]
  F.solid(u, 0.12 + d / 2, w, d)
  F.box(u, 0.12 + d / 2, 0.07, w - 0.06, d - 0.06, 0.14, dark)
  F.box(u, 0.12 + d / 2, 0.14 + (h - 0.14) / 2, w, d, h - 0.14, steel)
  const v = 0.12 + d
  F.box(u, v + 0.006, 1.47, w - 0.04, 0.012, 0.24, brushed)
  F.box(u + 0.24, v + 0.016, 1.47, 0.3, 0.008, 0.13, screen)
  times(4, (i) => F.ball(u - 0.36 + i * 0.09, v + 0.018, 1.47, 0.022, 0.012, 0.022, dark, 14))
  F.box(u, v + 0.006, 0.27, w - 0.1, 0.012, 0.2, brushed)
  drum(F, u, v, 0.85, 0.35)
}
// Round door: steel ring, rubber seal, glass, and laundry turning behind it.
function drum(F, u, v, z, r) {
  const circle = (q, k = 40) => Array.from({ length: k + 1 }, (_, i) => [u + Math.cos((i / k) * 2 * pi) * q, 0, z + Math.sin((i / k) * 2 * pi) * q])
  const at_ = (list, out) => list.map(([a, , c]) => [a, v + out, c])
  F.sheet(40, 3, (i, j) => [u + Math.cos(i * 2 * pi) * r * j, v + 0.012, z + Math.sin(i * 2 * pi) * r * j], well, () => [0, 1, 0])
  times(7, (i) => F.ball(u + Math.cos(i * 2.4) * r * 0.42, v + 0.012, z - r * 0.32 + Math.sin(i * 2.4) * r * 0.26, r * 0.34, 0.03, r * 0.22, i % 3 ? sheet : linen, 14))
  F.cord(at_(circle(r), 0.03), 0.042, steel, 12)
  F.cord(at_(circle(r - 0.055), 0.045), 0.016, rubber, 10)
  F.sheet(40, 4, (i, j) => [u + Math.cos(i * 2 * pi) * (r - 0.06) * j, v + 0.05 + 0.03 * (1 - j * j), z + Math.sin(i * 2 * pi) * (r - 0.06) * j], glass, () => [0, 1, 0])
  F.box(u - r - 0.045, v + 0.055, z, 0.05, 0.07, 0.17, brushed)
  F.cord([[u + r + 0.02, v + 0.06, z + 0.09], [u + r + 0.05, v + 0.095, z], [u + r + 0.02, v + 0.06, z - 0.09]], 0.012, brushed, 8)
}
// Two tumble dryers stacked in one tall cabinet, vented through the ceiling.
function dryer(F, u) {
  const [w, d, h] = [0.98, 1.0, 2.3]
  F.solid(u, 0.12 + d / 2, w, d)
  F.box(u, 0.12 + d / 2, 0.05, w - 0.06, d - 0.06, 0.1, dark)
  F.box(u, 0.12 + d / 2, 0.1 + (h - 0.1) / 2, w, d, h - 0.1, steel)
  const v = 0.12 + d
  for (const z of [0.66, 1.72]) {
    drum(F, u, v, z, 0.33)
    F.box(u, v + 0.006, z + 0.48, w - 0.04, 0.012, 0.13, brushed)
    F.box(u + 0.26, v + 0.016, z + 0.48, 0.24, 0.008, 0.08, screen)
    F.ball(u - 0.32, v + 0.018, z + 0.48, 0.024, 0.014, 0.024, dark, 14)
  }
  F.box(u, v + 0.004, 1.2, w, 0.008, 0.012, dark)
  F.lathe(u, 0.5, h, [[0.13, 0], [0.13, 3.88 - h]], brushed, 24)
  for (const z of [2.6, 3.1, 3.6]) F.lathe(u, 0.5, z, [[0.131, 0], [0.139, 0.012], [0.131, 0.024]], brushed, 24)
}
// Open shelving on bronze uprights. Each bay carries one kind of linen.
function shelving(F, lo, hi, kinds) {
  const bays = kinds.length,
    w = (hi - lo) / bays,
    d = 0.52,
    v = 0.1 + d / 2
  F.solid((lo + hi) / 2, v, hi - lo, d + 0.04)
  times(bays + 1, (i) => {
    for (const s of sides) F.box(lo + i * w, v + s * (d / 2 - 0.02), 1.3, 0.035, 0.035, 2.6, bronze)
    for (const z of [0.3, 1.5, 2.55]) F.box(lo + i * w, v, z, 0.022, d - 0.05, 0.022, bronze)
  })
  const levels = [0.2, 0.72, 1.24, 1.76, 2.28]
  for (const z of levels) {
    F.box((lo + hi) / 2, v, z, hi - lo + 0.03, d, 0.04, oak)
    if (z > 0.3) {
      F.box((lo + hi) / 2, v + d / 2 - 0.04, z - 0.026, hi - lo - 0.08, 0.018, 0.01, glow)
      times(bays, (i) => F.light(lo + (i + 0.5) * w, v + 0.12, z - 0.1, 0.26, 1.05))
    }
  }
  kinds.forEach((kind, i) => {
    const c = lo + (i + 0.5) * w
    levels.forEach((z, r) => {
      const y = z + 0.02
      if (kind === 'robes') {
        // Robes folded square, each tied with its own belt.
        for (const s of sides) {
          const n = r === 4 ? 2 : 4,
            u = c + s * w * 0.235
          times(n, (k) => {
            F.padded(u, v, y + 0.05 + k * 0.1, w * 0.41, 0.38, 0.1, k % 2 ? linen : sheet, 0.012 * Math.sin(k * 3), 0.24)
            F.box(u, v + 0.193, y + 0.05 + k * 0.1, 0.05, 0.008, 0.088, sage)
            F.box(u + 0.03, v + 0.2, y + 0.042 + k * 0.1, 0.05, 0.008, 0.02, sage, 0.3)
          })
        }
      } else if (kind === 'baskets') {
        for (const s of sides) weave(F, c + s * w * 0.24, v, y, w * 0.4, 0.38, 0.26, { col: material('d9c097', 6), rows: 7 })
        for (const s of sides) folded(F, c + s * w * 0.24, v, y + 0.2, 2, { w: w * 0.33, d: 0.3, cols: [linen, sage] })
      } else {
        const [n, count, cols] = { towels: [3, r === 4 ? 3 : 6, [sheet, linen]], sheets: [2, r === 4 ? 4 : 6, [linen, sheet, taupe]], blankets: [2, r === 4 ? 2 : 4, [sage, taupe]] }[kind]
        times(n, (k) => folded(F, c + (k - (n - 1) / 2) * (w / n) * 0.96, v, y, count, { w: (w / n) * 0.84, d: 0.4, cols }))
      }
    })
    F.box(c, v + d / 2 + 0.004, 0.72, 0.2, 0.008, 0.032, brass)
  })
}
// Standing-height folding table with a padded linen top and shelves below.
function foldingTable(x, y, turn = 0) {
  const F = at(x, y, turn),
    [w, d] = [3, 1.15]
  F.solid(0, 0, w, d)
  F.box(0, 0, 0.9, w, d, 0.05, oak)
  F.box(0, 0, 0.932, w - 0.16, d - 0.16, 0.016, sheet)
  for (const s of sides) for (const t of sides) F.box(s * (w / 2 - 0.05), t * (d / 2 - 0.05), 0.44, 0.07, 0.07, 0.88, bronze)
  F.box(0, 0, 0.22, w - 0.08, d - 0.08, 0.035, oak)
  times(4, (i) => weave(F, -1.08 + i * 0.72, 0, 0.24, 0.58, 0.78, 0.36, { col: material('d9c097', 6), rows: 8 }))
  folded(F, -1.15, 0.2, 0.94, 6, { w: 0.42, d: 0.34, cols: [sheet, linen] })
  folded(F, -0.65, 0.22, 0.94, 4, { w: 0.42, d: 0.34, cols: [sheet, linen] })
  folded(F, -1.1, -0.26, 0.94, 3, { w: 0.42, d: 0.34, cols: [sage, linen] })
  // One sheet half folded.
  F.sheet(18, 12, (i, j) => [0.02 + i * 0.8, -0.36 + j * 0.72, 0.948 + 0.006 * Math.sin(i * 9) * Math.sin(j * 7)], linen, () => [0, 0, 1])
  F.sheet(18, 12, (i, j) => [0.02 + i * 0.42, -0.34 + j * 0.69, 0.962 + 0.022 * Math.sin(i * pi) + 0.004 * Math.sin(j * 11)], sheet, () => [0, 0, 1])
  times(2, (k) => F.padded(1.17, -0.18 + k * 0.4, 0.99, 0.42, 0.34, 0.1, sheet, 0.04 * k, 0.24))
  for (const s of sides) F.light(s * 0.8, 0, 2.4, 1.5, 3.2)
}
// Canvas laundry cart on casters.
function hamper(x, y, turn = 0) {
  const F = at(x, y, turn)
  F.solid(0, 0, 0.9, 0.62)
  F.box(0, 0, 0.5, 0.84, 0.56, 0.6, linen)
  for (const s of sides) {
    F.box(s * 0.425, 0, 0.8, 0.025, 0.6, 0.03, bronze)
    F.box(0, s * 0.285, 0.8, 0.87, 0.025, 0.03, bronze)
    for (const t of sides) {
      F.box(s * 0.42, t * 0.28, 0.45, 0.022, 0.022, 0.7, bronze)
      F.ball(s * 0.38, t * 0.24, 0.055, 0.055, 0.02, 0.055, rubber, 14)
    }
  }
  F.box(0, 0, 0.17, 0.86, 0.58, 0.03, bronze)
  times(7, (i) => F.ball(-0.26 + (i % 4) * 0.17, i > 3 ? 0.1 : -0.1, 0.81 + vary(0, 0.04), 0.17, 0.15, 0.09, i % 3 ? sheet : sage, 12))
}
// Sectional loading door in the outside wall, with a glazed row and a steel dock plate.
function dockDoor(x, daylight) {
  const F = at(x, 0),
    [w, h, face] = [2.7, 3.0, 0.085]
  for (const s of sides) F.box(s * (w / 2 + 0.07), face + 0.02, h / 2 + 0.03, 0.14, 0.09, h + 0.06, iron)
  F.box(0, face + 0.02, h + 0.08, w + 0.28, 0.09, 0.16, iron)
  const sections = 5,
    q = h / sections
  times(sections, (i) => {
    const z = (i + 0.5) * q
    F.box(0, face, z, w, 0.05, q - 0.012, joinery)
    times(4, (k) => {
      const u = (k - 1.5) * (w / 4)
      if (i === 2 || i === 3) {
        // Divided light, as in the house windows.
        F.box(u, face + 0.028, z, w / 4 - 0.1, 0.01, q - 0.13, daylight)
        for (const s of sides) {
          F.box(u + s * (w / 8 - 0.05), face + 0.036, z, 0.024, 0.026, q - 0.11, iron)
          F.box(u, face + 0.036, z + s * (q / 2 - 0.065), w / 4 - 0.08, 0.026, 0.024, iron)
        }
        F.box(u, face + 0.036, z, 0.016, 0.02, q - 0.13, iron)
      } else front(F, u, z, w / 4 - 0.06, q - 0.09, face + 0.02, joinery, { pull: '' })
    })
  })
  // Side tracks, a lifting handle, bumpers and the leveling plate.
  for (const s of sides) {
    F.cord([[s * (w / 2 + 0.03), face + 0.1, 0.02], [s * (w / 2 + 0.03), face + 0.1, 3.0], [s * (w / 2 + 0.03), face + 0.22, 3.3], [s * (w / 2 + 0.03), 1.7, 3.42]], 0.018, brushed, 8, 1)
    F.box(s * (w / 2 + 0.07), face + 0.1, 0.35, 0.12, 0.07, 0.5, rubber)
  }
  F.lathe(0, face + 0.24, 3.36, [[0.03, -0.01], [0.03, 0.01]], brushed, 12)
  F.cord([[-w / 2 - 0.05, face + 0.2, 3.4], [w / 2 + 0.05, face + 0.2, 3.4]], 0.024, brushed, 10)
  F.cord([[-0.12, face + 0.05, 0.42], [-0.1, face + 0.1, 0.42], [0.1, face + 0.1, 0.42], [0.12, face + 0.05, 0.42]], 0.011, bronze, 8)
  F.box(0, 1.02, 0.006, 2.1, 1.6, 0.012, steel)
  for (const s of sides) F.box(s * 1.08, 1.02, 0.007, 0.05, 1.6, 0.014, material('c9b36a'))
  F.light(0, 0.7, 2, 3.4, 4.6, 1)
  F.solid(0, 0.1, w, 0.2)
}
// Flatbed trolley with this morning's deliveries.
function flatbed(x, y, turn) {
  const F = at(x, y, turn)
  F.solid(0, 0, 1.2, 0.7)
  F.box(0, 0, 0.2, 1.2, 0.7, 0.05, oak)
  for (const s of sides) for (const t of sides) F.ball(s * 0.48, t * 0.26, 0.09, 0.09, 0.028, 0.09, rubber, 16)
  F.cord([[-0.6, -0.3, 0.2], [-0.64, -0.3, 0.95], [-0.64, 0.3, 0.95], [-0.6, 0.3, 0.2]], 0.017, bronze, 10)
  for (const [u, v, z, w, d, h] of [[-0.22, 0, 0.225, 0.62, 0.52, 0.4], [0.33, 0.04, 0.225, 0.42, 0.44, 0.32], [-0.2, 0.02, 0.625, 0.46, 0.4, 0.28]]) {
    F.box(u, v, z + h / 2, w, d, h, shade(card, vary(0.94, 1.05)))
    F.box(u, v, z + h + 0.001, 0.055, d, 0.003, linen)
    F.box(u, v + d / 2 + 0.002, z + h * 0.7, 0.12, 0.003, 0.08, paper)
  }
}

// ---- Workstations ----
function taskChair(F, u, v, dir) {
  F.solid(u, v, 0.56, 0.56)
  times(5, (i) => {
    const a = (i / 5) * 2 * pi
    F.cord([[u, v, 0.12], [u + Math.cos(a) * 0.29, v + Math.sin(a) * 0.29, 0.075]], 0.017, bronze, 8)
    F.ball(u + Math.cos(a) * 0.29, v + Math.sin(a) * 0.29, 0.034, 0.034, 0.022, 0.034, rubber, 10)
  })
  F.cord([[u, v, 0.1], [u, v, 0.43]], 0.026, bronze, 12)
  F.padded(u, v, 0.48, 0.5, 0.48, 0.1, taupe, 0, 0.3)
  F.padded(u, v + dir * 0.245, 0.84, 0.46, 0.08, 0.52, taupe, 0, 0.32)
  F.cord([[u, v + dir * 0.12, 0.43], [u, v + dir * 0.29, 0.5], [u, v + dir * 0.295, 0.78]], 0.02, bronze, 8)
  for (const s of sides) {
    F.cord([[u + s * 0.24, v + dir * 0.06, 0.45], [u + s * 0.285, v + dir * 0.06, 0.66]], 0.013, bronze, 8)
    F.padded(u + s * 0.285, v, 0.675, 0.07, 0.27, 0.035, bronze, 0, 0.3)
  }
}
// Four stations back to back, each inside its own upholstered screens.
function stations(x, y) {
  const F = at(x, y),
    [w, d, tall] = [1.78, 0.8, 1.5]
  F.solid(0, 0, 2 * w + 0.08, 0.1)
  const panel = (u, v, len, along) => {
    const [a, b] = along ? [len, 0.05] : [0.05, len]
    F.box(u, v, 0.08, a, b, 0.16, oak)
    F.box(u, v, 0.16 + (tall - 0.2) / 2, a - (along ? 0.02 : 0), b - (along ? 0 : 0.02), tall - 0.2, sage)
    F.box(u, v, tall - 0.02, a + 0.012, b + 0.012, 0.04, oak)
  }
  panel(0, 0, 2 * w + 0.1, true)
  for (const u of [-w - 0.025, 0, w + 0.025]) {
    panel(u, 0.78, 1.5, false)
    panel(u, -0.78, 1.5, false)
    for (const s of sides) F.solid(u, s * 0.78, 0.08, 1.5)
  }
  for (const s of sides)
    for (const t of sides) {
      const u = (s * w) / 2 + s * 0.012,
        k = (v) => t * v
      F.solid(u, k(0.42), w - 0.06, 0.78)
      F.box(u, k(0.04 + d / 2), 0.735, w - 0.08, d, 0.035, oak)
      F.box(u, k(0.05 + d - 0.012), 0.735, w - 0.08, 0.012, 0.036, brass)
      // A drawer pedestal at the outer side and a slim shelf on the screen.
      const p = u + s * (w / 2 - 0.27)
      F.box(p, k(0.42), 0.36, 0.42, 0.62, 0.66, joinery)
      times(3, (i) => {
        F.box(p, k(0.735), 0.15 + i * 0.215, 0.4, 0.012, 0.2, joinery)
        F.box(p, k(0.75), 0.2 + i * 0.215, 0.13, 0.014, 0.014, brass)
      })
      F.box(u, k(0.14), 1.2, w - 0.12, 0.2, 0.024, oak)
      F.box(u, k(0.2), 1.184, w - 0.2, 0.014, 0.008, glow)
      F.light(u, k(0.3), 1.12, 0.6, 1.4)
      times(7, (i) => F.box(u - s * 0.6 + i * 0.05, k(0.13), 1.325, 0.04, 0.16, 0.22, [linen, green, taupe, joinery][i % 4]))
      F.lathe(u + s * 0.55, k(0.13), 1.212, [[0.05, 0], [0.062, 0.09], [0.055, 0.1], [0, 0.09]], paper, 18)
      times(9, (i) => F.blade(u + s * 0.55 + Math.cos(i * 2.4) * 0.05, k(0.13) + Math.sin(i * 2.4) * 0.04, 1.35 + (i % 3) * 0.02, 0.13, 0.03, i * 2.4, 0.9, material('6f8258')))
      // Screen in a silver case, keyboard, papers and a lamp.
      F.box(u, k(0.24), 0.757, 0.24, 0.16, 0.012, silver)
      F.box(u, k(0.2), 0.86, 0.05, 0.03, 0.2, silver)
      F.box(u, k(0.225), 1.0, 0.58, 0.028, 0.34, silver)
      F.box(u, k(0.2405), 1.005, 0.55, 0.004, 0.305, screen)
      times(5, (i) => F.box(u - 0.05 * (i % 2), k(0.2435), 1.1 - i * 0.045, 0.4 - 0.06 * (i % 3), 0.002, 0.012, i % 2 ? material('b8bdb0') : material('8f9a84')))
      F.box(u, k(0.52), 0.76, 0.4, 0.13, 0.014, silver)
      F.box(u - s * 0.48, k(0.48), 0.757, 0.22, 0.3, 0.006, paper, 0.1)
      F.box(u - s * 0.47, k(0.47), 0.762, 0.2, 0.28, 0.005, paper, -0.05)
      taskChair(F, u - s * 0.08, k(1.12), t)
    }
}
// Lockers for the team, shared by the day. Each is 15 in wide, 18 in deep and 36 in high, a
// standard size that takes a winter coat on a hook with a backpack beneath it, two high.
const LOCKER = { wide: 0.381, high: 0.914, deep: 0.46, base: 0.1 }
function staffLockers(F, lo, n, open = -1) {
  const { wide, high, deep, base } = LOCKER,
    back = 0.1,
    f = back + deep,
    long = n * wide,
    mid = lo + long / 2,
    top = base + 2 * high,
    shell = shade(green, 0.8),
    door = (u, z) => {
      F.box(u, f + 0.008, z, wide - 0.008, 0.018, high - 0.008, green)
      F.box(u, f + 0.019, z + high / 2 - 0.09, 0.085, 0.005, 0.036, brass)
      F.box(u - wide / 2 + 0.04, f + 0.028, z, 0.016, 0.022, 0.13, brass)
      for (const k of [0, 1, 2]) F.box(u, f + 0.0175, z - high / 2 + 0.09 + k * 0.028, 0.16, 0.003, 0.008, shell)
    }
  F.solid(mid, back + deep / 2, long + 0.04, deep)
  F.box(mid, back + (deep - 0.05) / 2, base / 2, long, deep - 0.05, base, bronze)
  F.box(mid, back + (deep + 0.03) / 2, top + 0.022, long + 0.07, deep + 0.03, 0.044, green)
  const body = (a, b, z0, z1) => b > a && F.box((a + b) / 2, back + deep / 2, (z0 + z1) / 2, b - a, deep, z1 - z0, shell)
  if (open < 0) body(lo - 0.018, lo + long + 0.018, base, top)
  else {
    // One upper locker stands open, to show how a coat and a backpack fit.
    const a = lo + open * wide,
      b = a + wide,
      u = (a + b) / 2,
      z = base + high
    body(lo - 0.018, a, base, top)
    body(b, lo + long + 0.018, base, top)
    body(a, b, base, z)
    for (const t of [a + 0.005, b - 0.005]) F.box(t, back + deep / 2, z + high / 2, 0.01, deep, high, taupe)
    F.box(u, back + 0.006, z + high / 2, wide, 0.012, high, taupe)
    F.box(u, back + deep / 2, z + 0.008, wide, deep, 0.016, taupe)
    F.box(u, back + deep / 2, top - 0.008, wide, deep, 0.016, taupe)
    F.cord([[u, back + 0.2, top - 0.016], [u, back + 0.2, top - 0.06], [u, back + 0.225, top - 0.075], [u, back + 0.24, top - 0.055]], 0.006, brass, 8)
    // The coat: narrow at the collar, full at the hem, folded softly down its length.
    const coat = (t) => [0.055 + 0.105 * Math.max(0, Math.min(1, t * 6)) ** 0.6 + 0.008 * t, 0.035 + 0.05 * Math.max(0, Math.min(1, t * 4))]
    F.sheet(44, 26, (p, t) => {
      const c = p * 2 * pi,
        [w, d] = coat(t),
        fold = 1 + 0.07 * t * Math.sin(c * 7 + 1.3 * t)
      return [u + Math.cos(c) * w * fold, back + 0.135 + Math.sin(c) * d * fold, top - 0.07 - t * 0.74]
    }, camel, (p) => [Math.cos(p * 2 * pi), Math.sin(p * 2 * pi), 0.1])
    F.box(u, back + 0.224, top - 0.46, 0.006, 0.004, 0.6, shade(camel, 0.7))
    // The backpack, standing in front of it.
    F.padded(u, back + 0.32, z + 0.2, 0.28, 0.16, 0.38, sage, 0, 0.3)
    F.padded(u, back + 0.405, z + 0.13, 0.21, 0.06, 0.19, shade(sage, 0.88), 0, 0.3)
    F.box(u, back + 0.436, z + 0.2, 0.12, 0.004, 0.008, brass)
    F.cord([[u - 0.04, back + 0.31, z + 0.375], [u - 0.03, back + 0.31, z + 0.425], [u + 0.03, back + 0.31, z + 0.425], [u + 0.04, back + 0.31, z + 0.375]], 0.008, shade(sage, 0.7), 8)
    // Its door, swung wide on the far side.
    F.box(b - 0.01, f + wide / 2, z + high / 2, 0.018, wide - 0.008, high - 0.008, green)
    F.box(b - 0.026, f + wide - 0.04, z + high / 2, 0.022, 0.016, 0.13, brass)
    F.light(u, f + 0.25, top - 0.1, 0.35, 0.7)
  }
  times(n, (i) => {
    for (const k of [0, 1]) if (i !== open || !k) door(lo + (i + 0.5) * wide, base + (k + 0.5) * high)
  })
}

// Built-in cupboards for files and supplies.
function cupboards(F, lo, hi, n) {
  const w = (hi - lo) / n,
    mid = (lo + hi) / 2
  F.solid(mid, 0.33, hi - lo, 0.54)
  F.box(mid, 0.33, 1.2, hi - lo, 0.5, 2.3, green)
  F.box(mid, 0.35, 2.4, hi - lo + 0.05, 0.58, 0.1, green)
  times(n, (i) => {
    const u = lo + (i + 0.5) * w
    front(F, u, 1.55, w - 0.006, 1.5, 0.58, green, { pull: i % 2 ? 'left' : 'right' })
    front(F, u, 0.44, w - 0.006, 0.64, 0.58, green)
  })
}

// The cleaning closet, beside the staff restroom so the two share a plumbing wall: a floor sink
// for mops, a tool rail, shelves, a locking cabinet for chemicals and a housekeeping cart.
export const CLEAN = { x0: 50, x1: 51.86, y0: 5.05, y1: 7.2, door: 50.72 }
function sprayer(F, u, v, z, col) {
  F.lathe(u, v, z, [[0, 0], [0.036, 0.002], [0.036, 0.13], [0.014, 0.165], [0.014, 0.19]], col, 14)
  F.box(u, v + 0.014, z + 0.205, 0.024, 0.075, 0.03, sheet)
  F.box(u, v + 0.03, z + 0.172, 0.012, 0.01, 0.045, sheet)
}
function cleaning() {
  const { x0, x1, y0, y1, door } = CLEAN,
    N = at(0, y1, pi),
    E = at(x1, 0, pi / 2)
  leaf(x0 + 0.17, y0 + 0.12, 0.93, pi / 2)
  // Floor sink in the corner, with a wall tap and a hose.
  const s = -51.45
  N.solid(s, 0.4, 0.62, 0.6)
  N.box(s, 0.4, 0.05, 0.62, 0.6, 0.1, joinery)
  for (const t of sides) {
    N.box(s + t * 0.285, 0.4, 0.17, 0.05, 0.6, 0.18, joinery)
    N.box(s, 0.4 + t * 0.275, 0.17, 0.52, 0.05, 0.18, joinery)
  }
  N.lathe(s, 0.4, 0.101, [[0, 0.004], [0.045, 0.004], [0.05, 0]], brushed, 18)
  N.box(s, 0.103, 0.72, 0.62, 0.006, 0.9, steel)
  N.box(s, 0.12, 0.98, 0.24, 0.03, 0.06, brushed)
  for (const t of sides) N.ball(s + t * 0.09, 0.155, 0.98, 0.026, 0.022, 0.026, brushed, 12)
  N.cord([[s, 0.13, 0.98], [s, 0.24, 1.0], [s, 0.27, 0.97], [s, 0.27, 0.9]], 0.013, brushed, 10)
  N.cord(Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [s + 0.1 - 0.1 * Math.cos(t * pi), 0.27 - 0.14 * t, 0.9 - 0.38 * Math.sin(t * pi)] }), 0.011, sage, 8)
  // Oak shelves, with a locking steel cabinet above them.
  const c = -50.58,
    w = 0.94
  N.solid(c, 0.29, w, 0.4)
  for (const t of sides) N.box(c + t * (w / 2 - 0.0125), 0.29, 0.62, 0.025, 0.38, 1.24, bronze)
  for (const z of [0.12, 0.5, 0.88, 1.24]) N.box(c, 0.29, z, w + 0.02, 0.4, 0.03, oak)
  for (const t of sides) {
    N.lathe(c + t * 0.21, 0.29, 0.135, [[0, 0], [0.12, 0], [0.15, 0.27], [0.142, 0.27], [0.115, 0.02]], t > 0 ? sage : joinery, 24)
    folded(N, c + t * 0.24, 0.29, 0.515, 5, { w: 0.34, d: 0.3, cols: t > 0 ? [sage, linen] : [sheet, taupe] })
  }
  times(6, (i) => N.lathe(c - 0.36 + (i % 3) * 0.13, 0.22 + 0.14 * (i > 2), 0.895, [[0.018, 0], [0.055, 0], [0.055, 0.24], [0.018, 0.24]], paper, 16))
  times(3, (i) => sprayer(N, c + 0.12 + i * 0.12, 0.33, 0.895, [sage, linen, taupe][i]))
  N.box(c, 0.27, 1.72, w, 0.34, 0.66, brushed)
  for (const t of sides) {
    N.box(c + (t * w) / 4, 0.446, 1.72, w / 2 - 0.012, 0.014, 0.63, steel)
    N.box(c + t * 0.05, 0.463, 1.72, 0.014, 0.022, 0.16, brass)
  }
  N.ball(c + 0.1, 0.456, 1.86, 0.014, 0.008, 0.014, brass, 12)
  // Mops, brooms and a dustpan hang from a rail.
  E.box(5.95, 0.115, 1.72, 1.1, 0.03, 0.06, oak)
  ;[5.52, 5.8, 6.1, 6.38].forEach((u, i) => {
    E.box(u, 0.145, 1.72, 0.05, 0.05, 0.04, brass)
    E.cord([[u, 0.165, 1.86], [u, 0.165, i === 3 ? 1.32 : 0.98]], 0.012, oak, 8)
    if (i === 3) E.box(u, 0.16, 1.2, 0.24, 0.05, 0.26, sage)
    else if (i % 2) {
      E.box(u, 0.165, 0.965, 0.28, 0.045, 0.035, oak)
      times(9, (k) => E.box(u + (k - 4) * 0.03, 0.165, 0.895, 0.026, 0.036, 0.105, taupe))
    }
    else times(7, (k) => E.cord([[u + (k - 3) * 0.012, 0.165, 1.0], [u + (k - 3) * 0.03, 0.17, 0.86], [u + (k - 3) * 0.026, 0.165, 0.72 + (k % 2) * 0.03]], 0.014, sheet, 6))
  })
  // The housekeeping cart, parked beneath them.
  const u = 5.68
  E.solid(u, 0.36, 0.8, 0.44)
  for (const z of [0.18, 0.62]) E.box(u, 0.36, z, 0.8, 0.44, 0.03, oak)
  for (const t of sides) for (const k of sides) {
    E.box(u + t * 0.385, 0.36 + k * 0.205, 0.42, 0.022, 0.022, 0.6, bronze)
    E.ball(u + t * 0.35, 0.36 + k * 0.18, 0.05, 0.05, 0.02, 0.05, rubber, 12)
  }
  folded(E, u - 0.2, 0.36, 0.2, 3, { w: 0.34, d: 0.32, cols: [sheet, linen] })
  E.box(u + 0.2, 0.36, 0.33, 0.3, 0.34, 0.26, linen)
  recessed([x0 + 0.2, x1 - 0.2, y0 + 0.2, y1 - 0.2], 1, 2, 0.4, 3.876)
  // Its name beside the door, to match the staff restroom.
  const P = at(door + 0.9, y0 - 0.082, pi)
  P.box(0, 0.008, 1.53, 0.34, 0.014, 0.1, brass)
  P.box(0, 0.014, 1.53, 0.324, 0.012, 0.084, material('4c5a3e', 3))
  P.print(0, 0.0215, 1.53, 1, letterQuads('Cleaning', 0.034), sheet)
}

// Three connected rooms: offices, laundry, then linens and receiving at the far end,
// so noise and deliveries stay away from the desks.
export function backOfHouse({ daylight }) {
  reseed(90214417)
  const N = at(0, 7.2, pi)
  // Sixty lockers: twenty-six beside the entrance and thirty-four in receiving, near the staff restroom.
  staffLockers(at(35.7, 0, -pi / 2), -5.31, 13, 2)
  staffLockers(at(47.1, 0, -pi / 2), -3.75, 9)
  staffLockers(at(54, 0, pi / 2), 1.3, 8)
  stations(39.4, 2.35)
  cupboards(at(38.7, 0, pi / 2), 5.12, 6.6, 3)
  washer(N, -42.92)
  washer(N, -44.02)
  dryer(N, -45.11)
  dryer(N, -46.16)
  // Clean linen is kept beside the folding table, away from coats and deliveries.
  foldingTable(44.6, 1.95, pi / 2)
  shelving(at(42.14, 0, -pi / 2), -3.15, -0.1, ['blankets', 'robes', 'towels'])
  shelving(at(47.1, 0, pi / 2), 0.45, 3.75, ['towels', 'sheets'])
  hamper(44.6, 5.3)
  hamper(49.3, 3.1, pi / 2)
  dockDoor(51.4, daylight)
  flatbed(49.0, 1.7, 1.35)
  shelving(N, -49.85, -47.45, ['robes', 'robes', 'sheets'])
  cleaning()
}
