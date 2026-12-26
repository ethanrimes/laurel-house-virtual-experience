import { material, shade, box, padded, light, solid, letterQuads, pi } from '../building/mesh.mjs'
import { recessed } from '../building/coffers.mjs'
import { at, times, sides, vary, smooth, branches, folded, books, weave } from './boutique.mjs'
import { glassVase, cushion, gardenArch } from './bistro.mjs'
import { outline, cloth, across, front, grandPull, drumSconce, gardenWindow, votive, rug, picture, downlight, slabs } from './suites.mjs'
import { clad, drum, oliveTree, cageLantern, jar, ivy, FACE } from './parlors.mjs'
import { haloArch, cove, pictureLight, underglow, glow, ember } from '../building/layers.mjs'
import { feature } from '../building/millwork.mjs'

// The Reformer, Movement and Longevity studios, dressed from their design images:
// rock maple, olive leather, oak shelves lit from below, brass and trees by the glass.
const cream = material('f3ebdc', 6),
  joinery = material('f0eee4', 16),
  maple = material('f0d9b4', 2),
  oak = material('f5e9d5', 33),
  oakFlat = material('dcc6a4', 2),
  // The front rooms' wallpaper, behind the open shelves.
  paper = material('f6f1e6', 30),
  walnut = material('8a6a4c', 2),
  hide = material('6a7050', 6),
  matGreen = material('6f7a58', 6),
  linen = material('f4ecdf', 6),
  sheet = material('fcf9f2', 6),
  sage = material('a3ab8c', 6),
  velvet = material('565d40', 6),
  cork = material('c99f72', 6),
  stone = material('f1ece3', 15),
  plaster = material('f4f0e9', 15),
  marble = material('ffffff', 23),
  white = material('f0eee4', 16),
  shell = material('f7f3ea'),
  black = material('6d7557', 6),
  iron = material('a58c60', 3),
  steel = material('d2d4d1', 3),
  brass = material('cbb584', 3),
  agedBrass = material('a58c60', 3),
  mirror = material('f5f5f0', 21),
  clear = material('ffffff', 22),
  rope = material('cbbd9f'),
  mist = material('e4e9e4'),
  honed = material('ead9bf', 1),
  roomGreen = material('a3ab8c', 6),
  crimson = material('c23a3c', 4),
  red = material('d2524a', 4),
  lamp = material('ffe0da', 4),
  daylight = material('fff7dc', 7)
const ruby = (F, u, v, z, power, radius) => F.light(u, v, z, power, radius, -1)

// ---- Shelves and what stands on them ----
function matRoll(F, u, v, z, len = 0.6, r = 0.062) {
  const T = 2 * pi
  F.sheet(22, 1, (i, j) => [u + (j - 0.5) * len, v + Math.cos(i * T) * r, z + r + Math.sin(i * T) * r], matGreen, (i) => [0, Math.cos(i * T), Math.sin(i * T)])
  for (const s of sides) F.sheet(22, 1, (i, j) => [u + (s * len) / 2, v + Math.cos(i * T) * r * j, z + r + Math.sin(i * T) * r * j], shade(matGreen, 0.72), () => [s, 0, 0])
}
function dumbbell(F, u, v, z, k = 1, col = matGreen) {
  const r = 0.043 * k
  F.cord([[u, v - 0.05 * k, z + r], [u, v + 0.05 * k, z + r]], 0.013 * k, col === brass ? agedBrass : col, 8)
  for (const s of sides) {
    F.cord([[u, v + s * 0.045 * k, z + r], [u, v + s * 0.1 * k, z + r]], r, col, 6)
    F.sheet(6, 1, (i, j) => [u + Math.cos(i * 2 * pi) * r * j, v + s * 0.1 * k, z + r + Math.sin(i * 2 * pi) * r * j], shade(col, 1.12), () => [0, s, 0])
  }
}
function kettlebell(F, u, v, z, k = 1) {
  F.ball(u, v, z + 0.075 * k, 0.082 * k, 0.082 * k, 0.076 * k, brass, 14)
  F.cord([0, 1, 2, 3, 4, 5, 6].map((i) => [u + Math.cos((i / 6) * pi) * 0.056 * k, v, z + 0.125 * k + Math.sin((i / 6) * pi) * 0.085 * k]), 0.012 * k, agedBrass, 8)
}
function blocks(F, u, v, z, n) {
  times(n, (i) => F.padded(u + (i % 2) * 0.235, v, z + 0.04 + Math.floor(i / 2) * 0.08, 0.225, 0.14, 0.078, cork, 0, 0.08))
}
const props = {
  // Rows for the stretching nook, set out as in its image.
  floorwork: (F, c, w, v, z) => {
    times(5, (i) => F.padded(c - w / 2 + 0.17 + (i < 3 ? i * 0.225 : 0.11 + (i - 3) * 0.225), v, z + 0.055 + (i < 3 ? 0 : 0.112), 0.215, 0.16, 0.108, cork, 0, 0.07))
    for (const [a, b] of [[-0.062, 0], [0.064, 0], [0, 1]]) matRoll(F, c + w / 2 - 0.36, v + a, z + b * 0.108, 0.6, 0.064)
  },
  free: (F, c, w, v, z) => {
    times(3, (i) => dumbbell(F, c - w / 2 + 0.16 + i * 0.19, v, z, 1.35, brass))
    times(2, (i) => F.ball(c + w / 2 - 0.42 + i * 0.27, v, z + 0.128, 0.128, 0.128, 0.128, honed, 24))
  },
  boxes: (F, c, w, v, z) => {
    times(2, (i) => F.box(c + w / 2 - 0.4, v, z + 0.05 + i * 0.092, 0.36 - i * 0.02, 0.22, 0.086, linen))
    F.box(c + w / 2 - 0.12, v, z + 0.05, 0.16, 0.22, 0.086, shade(linen, 0.94))
    F.lathe(c - w * 0.28, v, z, [[0.05, 0], [0.075, 0.03], [0.08, 0.09], [0.06, 0.13], [0, 0.12]], honed, 24)
  },
  trailing: (F, c, w, v, z) => {
    ivy(F, c - w * 0.2, v, z, 2.3)
    books(F, c + w * 0.26, v, z, 2, { w: 0.26, cols: [linen, sheet] })
  },
  mats: (F, c, w, v, z) => [[-1, 0], [0, 0], [-0.5, 1]].forEach(([a, b]) => matRoll(F, c + (w > 1 ? 0 : 0) + a * 0.02 + 0.01, v + (a + 0.5) * 0.128, z + b * 0.112, Math.min(0.62, w * 0.6), 0.063)),
  weights: (F, c, w, v, z) => times(Math.floor(w / 0.12), (i) => dumbbell(F, c - w / 2 + 0.07 + i * 0.12, v, z, 1)),
  chrome: (F, c, w, v, z) => times(Math.floor(w / 0.125), (i) => dumbbell(F, c - w / 2 + 0.075 + i * 0.125, v, z, 1.05, brass)),
  bells: (F, c, w, v, z) => times(Math.floor(w / 0.24), (i) => kettlebell(F, c - w / 2 + 0.14 + i * 0.24, v, z, 1)),
  blocks: (F, c, w, v, z) => {
    blocks(F, c - w / 2 + 0.16, v, z, 6)
    F.lathe(c + w / 2 - 0.18, v, z, smooth([[0.05, 0], [0.09, 0.06], [0.1, 0.13], [0.07, 0.2], [0.05, 0.22], [0.06, 0.24], [0, 0.2]], 3), stone, 24)
  },
  towels: (F, c, w, v, z) => times(Math.max(1, Math.floor(w / 0.42)), (i, n) => folded(F, c - w / 2 + 0.24 + i * 0.4, v, z, 3, { w: 0.34, d: 0.26, cols: [sheet, linen] })),
  balls: (F, c, w, v, z) => [-0.2, 0.05].forEach((d, i) => F.ball(c + w * d, v, z + 0.105 - i * 0.02, 0.105 - i * 0.02, 0.105 - i * 0.02, 0.105 - i * 0.02, stone, 18)),
  ivy: (F, c, w, v, z) => {
    ivy(F, c - w * 0.2, v, z, 1.7)
    books(F, c + w * 0.24, v, z, 2, { w: 0.24, cols: [linen, sage] })
  },
  urn: (F, c, w, v, z) => {
    jar(F, c - w * 0.12, v, z, 1.05)
    branches(F, c - w * 0.12, v, z + 0.2, 0.42, false)
  },
}
// Arched white nook, papered at the back: cupboards below, open shelves above, each lit from beneath.
function nook(F, u, half, rows, { spring = 2.2, depth = 0.34, col = joinery, fill = paper, grand = false } = {}) {
  const base = 0.86,
    top = spring + half * 0.8,
    v0 = FACE + 0.04,
    w = 2 * half
  haloArch(F, u, v0, { half, base, spring, rise: half * 0.8, fill, trim: col, ring: 0.1, proud: depth, sill: false, power: 0.9 })
  F.solid(u, v0 + depth / 2 + 0.03, w + 0.24, depth + 0.06)
  F.box(u, v0 + depth / 2 + 0.02, base / 2, w + 0.2, depth + 0.04, base, col)
  F.box(u, v0 + depth / 2 + 0.03, base - 0.015, w + 0.26, depth + 0.1, 0.04, col)
  times(4, (i) => front(F, u - half * 1.1 + ((i + 0.5) * w * 1.1) / 4, 0.45, (w * 1.1) / 4, 0.72, v0 + depth + 0.04, col, { pull: grand ? '' : [i % 2 ? -1 : 1, 1], reed: grand }))
  if (grand) for (const s of sides) for (const t of sides) grandPull(F, u + s * half * 0.55 + t * 0.03, v0 + depth + 0.064, 0.5, 0.36, 0.0125)
  const step = (top - base - 0.18) / rows.length
  rows.forEach((name, r) => {
    const z = base + 0.005 + r * step,
      reach = z + 0.02 < spring ? half : half * Math.sqrt(Math.max(0, 1 - ((z + 0.02 - spring) / (half * 0.8)) ** 2))
    if (r) {
      F.box(u, v0 + depth / 2 - 0.02, z - 0.02, 2 * reach, depth - 0.05, 0.035, col)
      F.box(u, v0 + 0.05, z - 0.042, 2 * reach - 0.06, 0.014, 0.01, ember)
      times(2, (i) => F.light(u + (i - 0.5) * reach, v0 + 0.13, z - 0.1, 0.24, 0.95))
    }
    props[name](F, u, 2 * reach - 0.14, v0 + depth / 2, z + (r ? 0 : 0.005))
  })
}
// A wall of built-in cabinetry: cupboards along the floor, tall panelled doors, and
// arched shelves cut into the joinery, all carried up to a crown at the ceiling.
// `open` is the end that stops short of a window and needs a finished side.
function builtIn(F, lo, hi, bays, { half = 0.92, spring = 2.12, open = 0 } = {}) {
  const [back, face, foot, deck, high] = [0.115, 0.5, 0.56, 0.9, 3.395],
    mid = (lo + hi) / 2,
    len = hi - lo,
    rise = half * 0.86,
    ring = 0.1
  feature(F, 'gap', mid, 0.075, len, 0, 3.5)
  F.solid(mid, foot / 2, len, foot + 0.04)
  // Base cupboards on a recessed plinth, under one oak top.
  F.box(mid, 0.27, 0.06, len, 0.5, 0.12, shade(joinery, 0.9))
  F.box(mid, foot / 2, 0.49, len, foot - 0.02, 0.76, joinery)
  const doors = 2 * Math.round(len / 0.92),
    w = (len - 0.06) / doors
  times(doors, (i) => front(F, lo + 0.03 + (i + 0.5) * w, 0.49, w - 0.006, 0.7, foot - 0.01, joinery, { pull: [i % 2 ? -1 : 1, 1] }))
  F.box(mid, 0.305, deck - 0.022, len + 0.02, 0.61, 0.044, oakFlat)
  // The upper face, solid between the arches and cut to the curve above them.
  const edges = [lo, ...bays.flatMap(([c]) => [c - half, c + half]), hi]
  for (let i = 0; i < edges.length; i += 2) {
    const [a, b] = [edges[i], edges[i + 1]],
      c = (a + b) / 2,
      clear = b - a - (i ? ring : 0) - (i < edges.length - 2 ? ring : 0),
      m = c + ((i ? ring : 0) - (i < edges.length - 2 ? ring : 0)) / 2
    F.box(c, (back + face) / 2, (deck + high) / 2, b - a, face - back, high - deck, joinery)
    const leaves = clear > 0.75 ? 2 : 1,
      lw = (clear - 0.06) / leaves
    times(leaves, (k) => {
      const u = m + (k - (leaves - 1) / 2) * lw
      front(F, u, 2.03, lw - 0.006, 2.1, face, joinery, { pull: '' })
      const s = leaves === 2 ? (k ? -1 : 1) : i ? -1 : 1
      F.cord([[u + s * (lw / 2 - 0.045), face + 0.055, 1.42], [u + s * (lw / 2 - 0.045), face + 0.055, 1.62]], 0.007, brass, 8)
      for (const z of [1.44, 1.6]) F.cord([[u + s * (lw / 2 - 0.045), face + 0.055, z], [u + s * (lw / 2 - 0.045), face + 0.01, z]], 0.005, brass, 6)
    })
  }
  for (const [c, rows] of bays) {
    const arch = (q) => spring + rise * Math.sqrt(Math.max(0, 1 - q * q))
    F.sheet(48, 7, (i, j) => {
      const q = -Math.cos(Math.min(1, Math.max(0, i)) * pi)
      return [c + q * half, face, arch(q) + (high - arch(q)) * j]
    }, joinery, () => [0, 1, 0])
    haloArch(F, c, back, { half, base: deck, spring, rise, fill: oak, trim: joinery, ring, proud: face - back + 0.028, sill: false, power: 0.9, quiet: true })
    // Keystone and imposts.
    F.box(c, face + 0.03, spring + rise + 0.055, 0.1, 0.07, 0.19, joinery)
    for (const s of sides) F.box(c + s * (half + ring / 2), face + 0.025, spring, ring + 0.04, 0.065, 0.045, joinery)
    const step = (spring + rise - deck - 0.18) / rows.length,
      depth = face - back
    rows.forEach((name, r) => {
      const z = deck + r * step,
        reach = z + 0.02 < spring ? half : half * Math.sqrt(Math.max(0, 1 - ((z + 0.02 - spring) / rise) ** 2))
      if (r) {
        F.box(c, back + depth / 2 - 0.01, z - 0.02, 2 * reach, depth - 0.04, 0.035, oakFlat)
        F.box(c, back + 0.05, z - 0.042, 2 * reach - 0.06, 0.014, 0.01, ember)
        times(2, (i) => F.light(c + (i - 0.5) * reach, back + 0.14, z - 0.1, 0.26, 0.95))
      }
      props[name](F, c, 2 * reach - 0.14, back + depth / 2, z + 0.003)
    })
  }
  // Frieze bead and a full crown, stepped out in thin courses and returned at an open end.
  const lip = (z, h, out) => F.box(mid + (open * out) / 2, (face + out) / 2, z, len + (open ? out : 0), face + out, h, joinery)
  lip(3.4, 0.022, 0.018)
  lip(3.425, 0.012, 0.028)
  times(14, (i) => {
    const t = i / 13
    lip(3.545 + (i + 0.5) * 0.0195, 0.0198, 0.045 + 0.15 * (0.5 - 0.5 * Math.cos(t * pi)))
  })
  lip(3.86, 0.08, 0.21)
  lip(3.485, 0.12, 0.022)
}
function basketTree(x, y, k = 1.25) {
  const F = at(x, y)
  F.solid(0, 0, 0.52, 0.52)
  weave(F, 0, 0, 0, 0.44, 0.44, 0.44, { flare: 1.12, col: material('d9c097', 6), rows: 12 })
  oliveTree(F, 0, 0, k, { pot: false, base: 0.36 })
}
// A framed run of mirror with a maple barre.
function mirrorRun(F, a, b, bays, bar = true) {
  const w = b - a,
    mid = (a + b) / 2
  feature(F, 'gap', mid, FACE, w + 0.04, 1, 3.24)
  F.box(mid, FACE + 0.02, 1.78, w, 0.03, 2.9, mirror)
  times(bays + 1, (i) => F.box(a + (i * w) / bays, FACE + 0.045, 1.78, 0.032, 0.03, 2.94, brass))
  for (const z of [0.33, 3.23]) F.box(mid, FACE + 0.045, z, w, 0.03, 0.035, brass)
  if (!bar) return
  F.cord([[a + 0.05, FACE + 0.27, 1.06], [mid, FACE + 0.27, 1.06], [b - 0.05, FACE + 0.27, 1.06]], 0.026, maple, 14)
  times(bays + 1, (i) => {
    const u = Math.min(b - 0.2, Math.max(a + 0.2, a + (i * w) / bays))
    F.cord([[u, FACE + 0.05, 0.93], [u, FACE + 0.16, 0.92], [u, FACE + 0.25, 0.98], [u, FACE + 0.27, 1.04]], 0.011, brass, 8)
    F.ball(u, FACE + 0.05, 0.93, 0.03, 0.014, 0.05, brass, 10)
  })
}

// ---- The Reformer Studio ----
function reformer(x, y, towel) {
  const F = at(x, y),
    L = 2.34,
    W = 0.68
  F.solid(0, 0, 0.74, L)
  for (const s of sides) {
    F.box((s * W) / 2, 0, 0.345, 0.045, L, 0.17, maple)
    F.box(s * (W / 2 - 0.045), 0, 0.41, 0.03, L - 0.1, 0.025, steel)
    F.box(0, s * (L / 2 - 0.022), 0.345, W - 0.04, 0.045, 0.17, maple)
    for (const t of sides) F.box(s * (W / 2 - 0.035), t * (L / 2 - 0.09), 0.13, 0.11, 0.13, 0.26, maple)
    // Riser posts, pulleys, ropes and loops.
    const u = s * 0.29
    F.cord([[u, -1.07, 0.4], [u, -1.07, 0.86]], 0.017, iron, 10)
    F.cord([[u, -1.07, 0.86], [u, -1.07, 0.93]], 0.022, walnut, 10)
    F.lathe(u - s * 0.03, -1.05, 0.8, [[0, 0], [0.03, 0], [0.03, 0.02], [0, 0.02]], black, 14)
    F.cord([[u - s * 0.03, -1.03, 0.81], [u - s * 0.05, -0.5, 0.62], [s * 0.17, -0.22, 0.6]], 0.0048, rope, 5)
    F.cord(Array.from({ length: 15 }, (_, i) => {
      const a = (i / 14) * 2 * pi
      return [s * 0.165 + Math.sin(a) * 0.05 * (1 - 0.5 * Math.cos(a)), -0.1 - Math.cos(a) * 0.12, 0.533 + 0.07 * Math.max(0, Math.cos(a)) ** 3]
    }), 0.009, linen, 6)
    // Shoulder rests.
    F.padded(s * 0.155, -0.31, 0.585, 0.12, 0.075, 0.17, hide, 0, 0.35)
    F.box(s * 0.155, -0.355, 0.53, 0.05, 0.02, 0.12, black)
    // Foot bar.
    F.cord([[s * 0.33, 0.98, 0.42], [s * 0.33, 0.86, 0.66], [s * 0.31, 0.8, 0.79], [s * 0.25, 0.79, 0.82]], 0.016, iron, 10)
  }
  F.cord([[-0.25, 0.79, 0.82], [0, 0.79, 0.82], [0.25, 0.79, 0.82]], 0.026, black, 12)
  F.box(0, 1.03, 0.44, W - 0.05, 0.2, 0.028, maple)
  // Carriage, headrest and springs.
  F.box(0, 0.03, 0.435, 0.55, 1.12, 0.03, maple)
  F.padded(0, 0.12, 0.482, 0.57, 0.86, 0.068, hide, 0, 0.12)
  F.padded(0, -0.47, 0.49, 0.26, 0.27, 0.06, hide, 0, 0.2)
  times(5, (i) => F.cord([[-0.18 + i * 0.09, 0.56, 0.385], [-0.18 + i * 0.09, 0.98, 0.385]], 0.011, steel, 6))
  F.box(0, 0.97, 0.385, 0.5, 0.03, 0.03, iron)
  if (towel) {
    const h = W / 2 + 0.03
    F.sheet(4, 12, (i, j) => {
      const a = (j - 0.45) * 0.75
      return [h - 0.028 + (a > 0 ? 0.032 : -0.03) + 0.004 * Math.sin(i * 9), 0.42 + i * 0.3, 0.444 - Math.abs(a)]
    }, sheet, (i, j) => [j > 0.45 ? 1 : -1, 0, 0])
    F.box(h - 0.026, 0.57, 0.446, 0.066, 0.3, 0.012, sheet)
  }
}
function reformerStudio() {
  times(2, (r) => times(6, (i) => reformer(1.27 + i * 2.28, 1.92 + r * 3.05, (i + r) % 2 === 0)))
  // Real windows on the outside wall, with roman shades.
  const W = at(0, 0, -pi / 2)
  for (const y of [2.05, 5.15]) gardenWindow(W, daylight, -y, 0.92, { base: 0.42, top: 3, face: 0.078, flat: true, shade: material('e2d9c4', 6) })
  // A tall framed mirror and towel shelves on the end wall.
  const E = at(14, 0, pi / 2)
  mirrorRun(E, 0.85, 3.2, 3, false)
  E.light(2.05, 0.73, 2.6, 0.8, 2.6)
  builtIn(E, 3.95, 7.12, [[5.535, ['towels', 'balls', 'towels', 'ivy']]], { open: -1 })
  drumSconce(E, 3.56, 0.13, 1.85)
  // Brass lanterns down the middle, among the recessed lights.
  const C = at(0, 0)
  for (const x of [1.75, 5.25, 8.75, 12.25]) cageLantern(C, x, 3.6, 2.72, 0.7)
  // Trees in woven baskets between the windows.
  for (const x of [3.65, 6.95, 10.25]) basketTree(x, 0.5, 1.35)
  const G = at(0, 7.2, pi)
  for (const x of [2.2, 3.05, 10.95, 11.8]) picture(G, -x, 0.13, 1.98, 0.6, 0.82)
  for (const x of [1.4, 3.85, 10.15, 12.6]) drumSconce(G, -x, 0.13, 1.85)
}

// ---- The Movement Studios ----
function movementStudios() {
  for (const [a, b] of [[14, 25.7], [25.7, 35.7]]) {
    const G = at(0, 7.2, pi)
    mirrorRun(G, -(b - 0.3), -(a + 2.62), 5)
    const E = at(b, 0, pi / 2)
    // Operable mirrored wall between the two rooms, shown closed.
    if (b === 25.7) mirrorRun(E, 0.45, 6.92, 5)
    else {
      builtIn(E, 0.6, 7.12, [[2.28, ['weights', 'weights', 'blocks', 'mats', 'ivy']], [5.44, ['blocks', 'mats', 'weights', 'towels', 'urn']]], { open: -1 })
    }
    if (a === 14) {
      const W = at(a, 0, -pi / 2)
      builtIn(W, -7.12, -0.6, [[-5.44, ['balls', 'weights', 'mats', 'blocks', 'urn']], [-2.28, ['weights', 'weights', 'blocks', 'mats', 'ivy']]], { open: 1 })
    } else {
      const W = at(a, 0, -pi / 2)
      for (const y of [1.35, 3.6, 5.85]) {
        picture(W, -y, 0.13, 1.98, 0.62, 0.86)
        for (const s of sides) drumSconce(W, -y + s * 0.75, 0.13, 1.85)
      }
    }
    const n = 3
    times(n, (i) => drum(at(0, 0), a + ((i + 0.5) * (b - a)) / n, 3.6, 3.12, 0.55, 0.26, 2.6))
    for (const x of b === 25.7 ? [17.85, 21.55] : [29.17, 32.32]) basketTree(x, 0.52, 1.35)
  }
  // Studio B is set for class. Studio A is left clear to show the floor.
  const F = at(0, 0)
  for (const y of [2.3, 4.75])
    times(4, (i) => {
      const x = 28.0 + i * 1.95
      F.box(x, y, 0.012, 0.66, 1.8, 0.012, matGreen)
      F.box(x, y - 0.89, 0.013, 0.66, 0.02, 0.014, shade(matGreen, 0.8))
      blocks(F, x - 0.12, y - 1.08, 0, 2)
      dumbbell(F, x + 0.46, y + 0.4, 0, 1.1)
      dumbbell(F, x + 0.46, y + 0.66, 0, 1.1)
    })
}

// ---- The Longevity Studio ----
// Cable tower on a tall walnut board.
function tower(F, u) {
  F.solid(u, 0.32, 0.62, 0.34)
  F.lathe(u, 0.34, 0, [[0.3, 0], [0.3, 0.018], [0, 0.02]], black, 36)
  F.padded(u, 0.25, 1.17, 0.42, 0.075, 2.26, walnut, 0, 0.08)
  F.box(u, 0.3, 1.2, 0.045, 0.03, 2.12, steel)
  for (const s of sides) F.box(u + s * 0.035, 0.305, 1.2, 0.01, 0.03, 2.12, shade(steel, 0.8))
  F.box(u, 0.31, 2.33, 0.11, 0.1, 0.1, black)
  F.cord([[u - 0.3, 0.42, 2.42], [u, 0.42, 2.42], [u + 0.3, 0.42, 2.42]], 0.018, walnut, 12)
  F.cord([[u, 0.31, 2.36], [u, 0.42, 2.42]], 0.012, steel, 8)
  F.box(u, 0.335, 1.58, 0.1, 0.05, 0.13, steel)
  for (const s of sides) {
    F.lathe(u + s * 0.09, 0.34, 1.53, [[0, 0], [0.045, 0], [0.045, 0.02], [0, 0.02]], steel, 20)
    F.cord([[u + s * 0.09, 0.37, 1.53], [u + s * 0.1, 0.39, 1.36]], 0.004, rope, 5)
    F.cord([[u + s * 0.05, 0.39, 1.31], [u + s * 0.15, 0.39, 1.31]], 0.014, walnut, 8)
  }
  F.box(u, 0.33, 0.52, 0.09, 0.05, 0.62, black)
}
function waterRower(x, y, turn) {
  const F = at(x, y, turn)
  F.solid(0, 0, 2.1, 0.54)
  for (const s of sides) {
    F.box(0.12, s * 0.15, 0.3, 1.86, 0.045, 0.1, walnut)
    F.box(0.95, s * 0.2, 0.17, 0.07, 0.06, 0.34, walnut)
    F.box(-0.86, s * 0.25, 0.22, 0.3, 0.045, 0.4, walnut)
  }
  F.box(1.02, 0, 0.05, 0.08, 0.5, 0.06, walnut)
  F.box(-0.86, 0, 0.06, 0.34, 0.54, 0.05, walnut)
  F.lathe(-0.72, 0, 0.15, [[0, 0], [0.27, 0], [0.275, 0.02], [0.275, 0.17], [0.27, 0.19], [0.05, 0.19]], clear, 36)
  F.lathe(-0.72, 0, 0.16, [[0.26, 0], [0.26, 0.09], [0, 0.09]], material('a9c8c6'), 32)
  F.box(-0.42, 0, 0.5, 0.05, 0.24, 0.62, walnut)
  F.box(-0.4, 0, 0.88, 0.04, 0.22, 0.17, black)
  F.box(-0.377, 0, 0.88, 0.006, 0.17, 0.11, material('3d4a48'))
  for (const s of sides) F.box(-0.2, s * 0.11, 0.42, 0.24, 0.12, 0.03, black, 0, 0)
  F.padded(0.42, 0, 0.42, 0.24, 0.32, 0.07, hide, 0, 0.3)
  F.cord([[-0.36, -0.22, 0.66], [-0.36, 0, 0.66], [-0.36, 0.22, 0.66]], 0.016, walnut, 10)
}
function powerPlate(F, u, v) {
  F.solid(u, v, 0.86, 0.96)
  F.padded(u, v + 0.05, 0.12, 0.84, 0.86, 0.2, shell, 0, 0.1)
  F.padded(u, v + 0.12, 0.232, 0.72, 0.58, 0.05, black, 0, 0.1)
  F.padded(u, v - 0.34, 0.78, 0.26, 0.17, 1.2, shell, 0, 0.12)
  for (const s of sides) F.cord([[u + s * 0.1, v - 0.3, 1.18], [u + s * 0.32, v - 0.26, 1.2], [u + s * 0.38, v - 0.05, 1.12], [u + s * 0.38, v + 0.1, 1.06]], 0.02, black, 10)
  F.padded(u, v - 0.3, 1.47, 0.34, 0.06, 0.26, black, 0, 0.12)
  F.box(u, v - 0.265, 1.47, 0.27, 0.006, 0.18, material('41504c'))
}
function stretchTable(x, y) {
  const F = at(x, y, -pi / 2),
    v = 0
  rug(at(x, y), 0, 0, 3.1, 2)
  F.solid(0, 0, 0.9, 2.1)
  cloth(F, 0, v, 0.86, 2.02, 0.44, 0.63, linen, { r: 0.1, edge: 0.07 })
  F.box(0, 0, 0.41, 0.84, 2, 0.06, oakFlat)
  for (const s of sides) {
    for (const t of sides) F.box(s * 0.36, t * 0.9, 0.2, 0.09, 0.09, 0.4, oakFlat)
    F.box(0, s * 0.9, 0.05, 0.7, 0.07, 0.07, oakFlat)
  }
  F.sheet(26, 1, (i, j) => [(j - 0.5) * 0.7, -0.78 + Math.cos(i * 2 * pi) * 0.1, 0.72 + Math.sin(i * 2 * pi) * 0.1], sheet, (i) => [0, Math.cos(i * 2 * pi), Math.sin(i * 2 * pi)])
  for (const s of sides) F.sheet(26, 2, (i, j) => [s * (0.35 + 0.015 * (1 - j * j)), -0.78 + Math.cos(i * 2 * pi) * 0.1 * j, 0.72 + Math.sin(i * 2 * pi) * 0.1 * j], sheet, () => [s, 0, 0])
  across(F, 0, 0.2, 0.8, { half: 0.43, top: 0.63, edge: 0.07, crown: 0, lift: 0.014, drop: 0.4, col: sage, fringe: true, slant: 0.05 })
}
const laurel = material('3c4a2c', 19),
  softWhite = material('f0eee4', 16),
  ivoryInk = material('fbf3df', 4)
// A green built-in with an arched, moulded opening over reeded shaker doors.
function archCabinet(F, u, w, set) {
  const [back, face, deck, top] = [FACE + 0.02, 0.5, 0.84, 3.36],
    half = w / 2 - 0.115,
    spring = 2.42,
    rise = 0.5,
    arch = (t) => [-half * Math.cos(t * pi), spring + rise * Math.sin(t * pi)]
  F.solid(u, 0.26, w, 0.52)
  F.box(u, (back + face - 0.03) / 2, 0.05, w - 0.02, face - back - 0.03, 0.1, laurel)
  F.box(u, (back + face) / 2, 0.45, w, face - back, 0.72, laurel)
  F.box(u, (back + face) / 2 + 0.012, deck - 0.018, w + 0.03, face - back + 0.03, 0.036, laurel)
  for (const s of sides) {
    front(F, u + (s * (w - 0.04)) / 4, 0.455, (w - 0.04) / 2, 0.67, face, laurel, { pull: '', reed: true })
    grandPull(F, u + s * 0.034, face + 0.024, 0.52, 0.42, 0.0135)
    // Sides, and the front stiles beside the opening.
    F.box(u + s * (w / 2 - 0.02), (back + face) / 2, (deck + top) / 2, 0.04, face - back, top - deck, laurel)
    F.box(u + s * (w / 2 - 0.0575), face - 0.012, (deck + top) / 2, 0.115, 0.03, top - deck, laurel)
    F.box(u + s * (w / 2 - 0.0575), face + 0.008, 0.93, 0.13, 0.03, 0.15, laurel)
    F.box(u + s * (w / 2 - 0.0575), face + 0.01, spring - 0.01, 0.135, 0.036, 0.05, laurel)
    F.box(u + s * (w / 2 - 0.0575), face + 0.006, (1.0 + spring) / 2, 0.055, 0.014, spring - 1.16, laurel)
  }
  // The back stands clear of the chair rail on the wall behind it.
  F.box(u, back + 0.04, (deck + top) / 2, w - 0.06, 0.08, top - deck, shade(laurel, 1.12))
  // The wall of the cabinet above the arch, the curved reveal, and two mouldings round it.
  F.sheet(44, 5, (i, j) => { const [x, h] = arch(Math.min(1, Math.max(0, i))); return [u + x, face + 0.003, h + (top - h) * j] }, laurel, () => [0, 1, 0])
  F.sheet(44, 2, (i, j) => { const [x, h] = arch(Math.min(1, Math.max(0, i))); return [u + x, face - 0.09 + 0.093 * j, h] }, laurel, (i, j, q) => [u - q[0], 0, spring - q[2] - 0.01])
  for (const [g, r] of [[0.022, 0.011], [0.062, 0.016]]) F.cord(Array.from({ length: 41 }, (_, k) => { const a = (k / 40) * pi; return [u - (half + g) * Math.cos(a), face + 0.006, spring + (rise + g) * Math.sin(a)] }), r, laurel, 8)
  F.box(u, face + 0.016, spring + rise + 0.045, 0.085, 0.045, 0.17, laurel)
  for (const [q, d, t] of [[top - 0.02, 0.02, 0.05], [top + 0.03, 0.045, 0.05], [top + 0.075, 0.075, 0.04]]) F.box(u, (back + face + d) / 2, q, w + 2 * d - 0.02, face - back + d, t, laurel)
  set.forEach((name, r) => {
    const z = deck + r * 0.5
    if (r) F.box(u, (back + face) / 2 - 0.045, z - 0.016, w - 0.07, face - back - 0.09, 0.034, laurel)
    F.box(u, back + 0.1, z + 0.455, w - 0.12, 0.014, 0.01, ember)
    for (const s of sides) F.light(u + s * 0.32, back + 0.2, z + 0.4, 0.5, 1.15)
    props[name](F, u, w - 0.3, 0.29, z + 0.002)
  })
  F.light(u, face + 0.5, 2.7, 0.35, 1.8)
}
// A private treatment room: a pair of white panelled doors standing open, with a brass name plate outside.
function privateDoors(x, y, name, plate, folded = false) {
  const [W, H] = [0.72, 2.44]
  // A stone saddle where the oak meets the tile.
  at(x, y).box(0, 0, 0.006, 1.5, 0.2, 0.014, material('ece6da', 17))
  for (const s of sides) {
    // One leaf of the float room's pair lies back against the wall, clear of the bed.
    const flat = folded && s < 0,
      G = at(x + s * (flat ? 0.76 : 0.725), y + (flat ? 0.14 : 0.1), flat ? pi - 0.03 : Math.atan2(0.985, s * 0.17))
    G.solid(W / 2, 0, W, 0.05)
    G.box(W / 2, 0, 0.012 + (H - 0.012) / 2, W, 0.044, H - 0.012, softWhite)
    for (const t of sides) {
      // Three raised panels on each face: a small one at the top, a tall one, and one below the lock rail.
      for (const [a, b] of [[0.2, 0.9], [1.08, 1.92], [2.04, 2.32]]) {
        const [p, q] = [0.12, 0.6]
        for (const [k, w, d] of [[0, 0.022, 0.012], [0.022, 0.012, 0.006]]) {
          for (const u of [p + k + w / 2, q - k - w / 2]) G.box(u, t * (0.022 + d / 2), (a + b) / 2, w, d, b - a - 2 * k, softWhite)
          for (const z of [a + k + w / 2, b - k - w / 2]) G.box((p + q) / 2, t * (0.022 + d / 2), z, q - p - 2 * k, d, w, softWhite)
        }
        G.box((p + q) / 2, t * 0.0255, (a + b) / 2, q - p - 0.13, 0.007, b - a - 0.13, softWhite)
      }
      G.box(W - 0.06, t * 0.027, 0.99, 0.055, 0.01, 0.28, brass)
      G.cord([[W - 0.06, t * 0.03, 1.03], [W - 0.06, t * 0.08, 1.03], [W - 0.085, t * 0.088, 1.03], [W - 0.2, t * 0.088, 1.032]], 0.0115, brass, 12)
    }
    for (const h of [0.35, 1.25, 2.1]) G.lathe(0, 0, h, [[0.014, 0], [0.014, 0.13]], brass, 12)
  }
  const [D, u] = plate
  feature(D, 'stile', u, FACE, 0.34, 1.42, 1.64)
  D.box(u, FACE + 0.02, 1.53, 0.3, 0.014, 0.14, brass)
  D.box(u, FACE + 0.026, 1.53, 0.28, 0.012, 0.12, laurel)
  D.print(u, FACE + 0.0335, 1.54, 1, letterQuads(name, 0.034), ivoryInk)
  D.print(u, FACE + 0.0335, 1.494, 1, letterQuads('Private', 0.018), ivoryInk)
}
function redLightBed(F) {
  // Local frame: u along the bed, v out from the back wall.
  F.solid(0, 0.78, 2.4, 1.06)
  cloth(F, 0, 0.78, 2.36, 1.04, 0.03, 0.55, shell, { r: 0.16, edge: 0.07, step: 0.04 })
  F.box(0, 0.78, 0.02, 2.1, 0.8, 0.04, black)
  F.box(0, 0.8, 0.548, 2.06, 0.74, 0.016, crimson)
  // The canopy opens like a shell: hinged at the back, curling forward over the bed.
  const mid = [1.02, 0.7],
    half = (j) => 1.16 - 0.13 * Math.max(0, (j - 0.7) / 0.3) ** 2.2
  const curve = (t, r) => [mid[0] - 0.78 * Math.cos(-0.05 + t * 1.5) * r, mid[1] + 0.92 * Math.sin(-0.05 + t * 1.5) * r],
    away = (i, j, p) => [0, p[1] - mid[0], p[2] - mid[1]],
    toward = (i, j, p) => [0, mid[0] - p[1], mid[1] - p[2]]
  const skin = (r, inset, col, facing) => F.sheet(12, 24, (i, j) => {
    const [v, z] = curve(j, r)
    return [(i - 0.5) * 2 * (half(j) - inset), v, z]
  }, col, facing)
  skin(1.13, 0, shell, away)
  skin(1, 0.07, crimson, toward)
  for (const s of sides) {
    // Closed ends, a soft inner rim and a rolled edge.
    F.sheet(1, 24, (i, j) => [s * half(j), ...curve(j, 1 + 0.13 * i)], shell, () => [s, 0, 0])
    F.sheet(1, 24, (i, j) => [s * (half(j) - 0.07 * i), ...curve(j, 0.998)], shell, toward)
    F.cord(Array.from({ length: 25 }, (_, k) => [s * (half(k / 24) - 0.012), ...curve(k / 24, 1.065)]), 0.056, shell, 12)
    F.cord([[s * 0.98, 0.36, 0.5], [s * 0.98, 0.28, 0.72]], 0.028, steel, 10)
  }
  const [lv, lz] = curve(1, 1.065)
  F.cord([[-half(1), lv, lz], [0, lv, lz], [half(1), lv, lz]], 0.058, shell, 14)
  F.padded(0, lv + 0.05, lz + 0.02, 0.34, 0.03, 0.035, black, 0, 0.3)
  // Rows of small round lamps in three panels.
  const lampAt = (u) => Math.abs(Math.abs(u) - 0.36) > 0.03
  times(45, (i) => {
    const u = -1.012 + i * 0.046
    if (!lampAt(u)) return
    times(12, (j) => {
      const t = 0.09 + j * 0.076,
        [v, z] = curve(t, 0.99)
      if (Math.abs(u) < half(t) - 0.1) F.ball(u, v, z, 0.0095, 0.0095, 0.0095, lamp, 4)
    })
    times(7, (j) => F.ball(u, 0.5 + j * 0.1, 0.558, 0.009, 0.009, 0.006, lamp, 4))
  })
  for (const u of [-0.36, 0.36]) {
    F.sheet(1, 24, (i, j) => [u + (i - 0.5) * 0.035, ...curve(j, 0.985)], shell, toward)
    F.box(u, 0.8, 0.558, 0.035, 0.74, 0.012, shell)
  }
  // A white towel folded over the front edge.
  across(F, 0.62, 0.95, 1.31, { half: 0.24, top: 0.565, edge: 0.05, crown: 0, lift: 0.012, drop: 0.02, col: sheet })
  F.box(0.62, 1.318, 0.44, 0.46, 0.018, 0.26, sheet)
  for (const u of [-0.8, 0, 0.8]) ruby(F, u, 1.15, 0.95, 1.2, 2.8)
  ruby(F, 0, 1.9, 1.3, 0.9, 2.8)
}
function dryFloat(x, y) {
  const F = at(x, y)
  F.solid(0, 0, 2.5, 1.2)
  cloth(F, 0, 0, 2.46, 1.18, 0.03, 0.6, shell, { r: 0.34, edge: 0.02, step: 0.03 })
  F.box(0, 0, 0.015, 2.0, 0.8, 0.03, black)
  // A smooth raised rim around the warm, dry membrane.
  const outer = outline(2.46, 1.18, 0.34),
    inner = outline(2.06, 0.82, 0.26),
    n = 120,
    spot = (e, i) => e.spot(Math.min(0.99999, Math.max(0, i)) * e.S)
  const ring = (a, b, za, zb, facing) => F.sheet(n, 1, (i, j) => {
    const p = spot(a, i),
      q = spot(b, i)
    return [p[0] + (q[0] - p[0]) * j, p[1] + (q[1] - p[1]) * j, za + (zb - za) * j]
  }, shell, facing)
  const out = (i, j, p) => [p[0] * 0.5, p[1] * 2, 0]
  const lip = outline(2.4, 1.12, 0.32),
    well = outline(2.1, 0.86, 0.28)
  ring(outer, outer, 0.585, 0.64, out)
  ring(outer, lip, 0.64, 0.668, (i, j, p) => [p[0] * 0.5, p[1], 0.6])
  ring(lip, well, 0.668, 0.668, () => [0, 0, 1])
  ring(well, inner, 0.668, 0.6, (i, j, p) => [-p[0] * 0.5, -p[1], 0.4])
  F.sheet(72, 28, (i, j) => {
    const a = i * 2 - 1,
      b = j * 2 - 1,
      inside = Math.max(0, 1 - Math.abs(a) ** 8) * Math.max(0, 1 - Math.abs(b) ** 6)
    return [a * 1.045, b * 0.425, 0.612 + inside * (0.014 + 0.011 * Math.sin(a * 17 + b * 2.6 + 0.8 * Math.sin(a * 5)) + 0.005 * Math.sin(a * 31 - b * 4))]
  }, mist, () => [0, 0, 1])
  // Lamps under the rim warm the membrane in soft pools.
  times(5, (i) => F.light(-0.78 + i * 0.39, 0.36, 0.7, 0.34, 0.5))
  F.padded(1.12, 0.12, 0.674, 0.12, 0.26, 0.012, black, 0, 0.16)
  for (const v of [0.05, 0.12, 0.19]) F.ball(1.12, v, 0.681, 0.011, 0.011, 0.002, material('cfe0ea', 4), 12)
  F.light(0, -0.4, 1.4, 0.7, 2.2)
}
// Adjustable training bench: cream pads on a walnut beam with steel legs.
function trainingBench(x, y, turn) {
  const F = at(x, y, turn)
  F.solid(0, 0, 1.4, 0.5)
  F.box(0, 0, 0.27, 1.24, 0.09, 0.08, walnut)
  F.padded(0.42, 0, 0.45, 0.42, 0.34, 0.085, linen, 0, 0.2)
  for (let i = 0; i < 2; i++) F.padded(-0.02 - i * 0.36, 0, 0.45, 0.35, 0.34, 0.085, linen, 0, 0.16)
  for (const u of [-0.42, 0.42]) F.cord([[u * 0.8, 0, 0.29], [u, 0, 0.42]], 0.02, steel, 10)
  for (const s of sides) {
    F.cord([[s * 0.6, -0.23, 0.035], [s * 0.6, 0, 0.035], [s * 0.6, 0.23, 0.035]], 0.024, steel, 12)
    F.cord([[s * 0.6, 0, 0.04], [s * 0.56, 0, 0.27]], 0.026, walnut, 10)
    for (const t of sides) F.ball(s * 0.6, t * 0.23, 0.035, 0.034, 0.034, 0.034, black, 12)
  }
}
function longevity() {
  const [W, E, S, N, M] = [0, 15.4, 8.9, 16, 12.88]
  const [A] = clad('south', S, W + 0.08, E - 0.08, [[12, 1.5]], softWhite)
  const [B, b] = clad('west', W, S + 0.08, N - 0.08, [], cream)
  const [C, c] = clad('north', N, W + 0.08, 7.58, [], softWhite)
  const [D, d] = clad('north', M, 7.74, E - 0.08, [[9.24, 1.5, 'square'], [12.76, 1.5, 'square']], softWhite)
  const [H, h] = clad('east', E, S + 0.08, M - 0.08, [[12, 1.5]], softWhite)
  const [K, k] = clad('east', 7.66, M + 0.08, N - 0.08, [], softWhite)
  const F = at(0, 0)
  // Cable towers between four green built-ins, each with an arched opening and reeded doors.
  for (const [i, u] of [0.95, 3.4, 5.9, 8.4].entries())
    archCabinet(A, u, 1.42, [['chrome', 'chrome', 'bells', 'urn'], ['bells', 'chrome', 'balls', 'ivy'], ['chrome', 'chrome', 'bells', 'urn'], ['mats', 'bells', 'towels', 'ivy']][i])
  // Two private rooms, each entered through its own pair of doors.
  privateDoors(9.24, M, 'Red Light', [D, d(8.05)])
  privateDoors(12.76, M, 'Dry Float', [D, d(13.95)], true)
  for (const u of [2.17, 4.65, 7.15]) {
    tower(A, u)
    A.light(u, 0.75, 3.1, 0.8, 2.6)
  }
  waterRower(4.3, 11.35, 0)
  trainingBench(7.6, 11.35, 0)
  powerPlate(D, d(11), 0.72)
  // Vitality assessment: body composition scale and a movement scan screen.
  const T = at(10, 9.48)
  T.solid(0, 0, 0.56, 0.6)
  T.padded(0, 0.05, 0.045, 0.52, 0.5, 0.08, shell, 0, 0.1)
  for (const s of sides) T.padded(s * 0.11, 0.07, 0.088, 0.13, 0.3, 0.012, steel, 0, 0.3)
  T.cord([[0, -0.2, 0.05], [0, -0.2, 1.05]], 0.022, steel, 12)
  T.padded(0, -0.17, 1.12, 0.34, 0.05, 0.2, shell, 0, 0.12)
  T.box(0, -0.143, 1.13, 0.24, 0.005, 0.12, material('3d4a48'))
  H.box(h(10.1), FACE + 0.03, 1.75, 0.98, 0.04, 0.6, black)
  H.box(h(10.1), FACE + 0.053, 1.75, 0.93, 0.004, 0.55, material('46534f'))
  pictureLight(H, h(10.1), FACE + 0.03, 2.2, 0.5)
  // Stretching beside the outside wall, where the windows are real.
  for (const y of [10.75, 14.35]) gardenWindow(B, daylight, b(y), 0.86, { base: 0.5, top: 3, shade: material('3c4a2c', 6) })
  stretchTable(3.55, 13.75)
  nook(C, c(3.7), 1, ['floorwork', 'free', 'boxes', 'trailing'], { spring: 2.24, col: laurel, fill: laurel, grand: true })
  for (const x of [2.1, 5.3]) drumSconce(C, c(x), FACE, 1.85)
  picture(C, c(6.3), FACE + 0.03, 1.95, 0.66, 0.9)
  const M2 = k(14.44)
  // A large framed landscape under its own light, inside one wide wall panel.
  feature(K, 'art', M2, FACE, 2.2, 1.5, 3.12)
  K.box(M2, FACE + 0.05, 2.3, 2, 0.06, 1.5, material('ffffff', 10))
  for (const s of sides) {
    K.box(M2 + s * 1.03, FACE + 0.07, 2.3, 0.07, 0.1, 1.62, brass)
    K.box(M2, FACE + 0.07, 2.3 + s * 0.78, 2.13, 0.1, 0.07, brass)
  }
  pictureLight(K, M2, FACE + 0.12, 3.14, 0.9)
  oliveTree(at(0, 0), 0.62, 15.35, 1.45)
  oliveTree(at(0, 0), 14.75, 9.5, 1.35)
  const Q = at(7.05, 13.4)
  weave(Q, 0, 0, 0, 0.44, 0.44, 0.42, { col: material('d3b47f', 6), rows: 10 })
  Q.solid(0, 0, 0.44, 0.44)
  for (const s of sides) Q.cord([[s * 0.06, 0, 0.08], [s * 0.1, s * 0.03, 0.62]], 0.06, matGreen, 16)
  for (const [x, y] of [[2.6, 11.2], [6.4, 11.2], [10, 11.2], [13.6, 10.6], [2.4, 14.6], [5.6, 14.6]]) F.light(x, y, 3.4, 2.2, 5)
  cove(H, h(S) + 0.3, h(M) - 0.3, FACE, cream, { z: 3.37 })
  cove(D, d(E) + 0.3, d(7.74) - 0.2, FACE, cream, { z: 3.37 })

  // The red-light room.
  const R = at(9.26, N, pi)
  // Paneled in one soft green from floor to ceiling.
  clad('north', N, 7.74, 10.78, [], roomGreen)
  clad('south', M, 7.74, 10.78, [[9.24, 1.5, 'square']], roomGreen)
  clad('west', 7.66, 12.96, 15.92, [], roomGreen)
  clad('east', 10.86, 12.96, 15.92, [], roomGreen)
  slabs(7.76, 10.76, 12.97, 15.9, 3, 3)
  // An oil landscape under its own light, centered above the canopy between two sconces.
  feature(R, 'art', 0, FACE, 1.72, 1.9, 3.1)
  R.box(0, FACE + 0.05, 2.46, 1.5, 0.05, 0.96, material('ffffff', 10))
  for (const s of sides) {
    R.box(s * 0.78, FACE + 0.065, 2.46, 0.07, 0.09, 1.1, brass)
    R.box(0, FACE + 0.065, 2.46 + s * 0.515, 1.63, 0.09, 0.07, brass)
    drumSconce(R, s * 1.2, FACE, 2.1, 0.45)
  }
  pictureLight(R, 0, FACE + 0.1, 3.07, 0.7)
  redLightBed(at(9.26, N - 0.2, pi))
  const V = at(10.86, 14.44, pi / 2)
  for (const s of [1]) {
    R.solid(-1.28, 2.1, 0.36, 0.36)
    R.lathe(-1.28, 2.1, 0, [[0.17, 0], [0.17, 0.488], [0.176, 0.49], [0.176, 0.5], [0, 0.5]], brass, 32)
    glassVase(R, -1.28, 2.1, 0.5, 0.66, 7)
  }
  drumSconce(V, -0.75, 0.17, 1.85, 0.4)
  // Recessed lights in the four corners, kept soft around the bed.
  recessed([7.86, 10.66, 13.08, 15.8], 2, 2, 1, 3.876)
  const Y = at(7.66, 14.44, -pi / 2)
  drumSconce(Y, 0.75, 0.17, 1.85, 0.4)

  // The dry float room.
  clad('north', N, 10.94, 15.32, [], softWhite)
  clad('south', M, 10.94, 15.32, [[12.76, 1.5, 'square']], softWhite)
  clad('west', 10.86, 12.96, 15.92, [], softWhite)
  clad('east', E, 12.96, 15.92, [], softWhite)
  slabs(10.96, 15.3, 12.97, 15.9, 4, 3)
  dryFloat(12.75, 14.44)
  const O = at(13.13, N, pi)
  O.solid(0, 0.4, 3.2, 0.46)
  O.box(0, 0.4, 0.45, 3.2, 0.44, 0.82, laurel)
  times(6, (i) => front(O, -1.6 + ((i + 0.5) * 3.2) / 6, 0.47, 3.2 / 6, 0.74, 0.625, laurel, { pull: '', reed: true }))
  times(6, (i) => grandPull(O, -1.6 + ((i + 0.5) * 3.2) / 6 + (i % 2 ? -1 : 1) * 0.234, 0.649, 0.52, 0.34, 0.0125))
  O.box(0, 0.41, 0.885, 3.26, 0.5, 0.045, marble)
  // A slab of the same marble as the counter runs up the wall, with a brass-framed mirror hung six
  // inches above the counter and a sconce on each side.
  O.box(0, 0.19, 1.135, 3.26, 0.1, 0.455, marble)
  O.box(0, 0.195, 1.37, 3.28, 0.11, 0.018, marble)
  haloArch(O, 0, 0.24, { half: 0.62, base: 1.06, spring: 2.02, rise: 0.62, fill: mirror, trim: brass, ring: 0.035, proud: 0.05, sill: false, power: 0.7 })
  for (const s of sides) {
    drumSconce(O, s * 1.14, FACE, 1.9, 0.6)
    O.light(s * 1.05, 0.75, 1.5, 0.6, 1.5)
  }
  glassVase(O, 0.05, 0.38, 0.908, 0.85, 8)
  O.lathe(-0.95, 0.4, 0.908, smooth([[0.06, 0], [0.12, 0.03], [0.19, 0.09], [0.18, 0.09], [0.1, 0.04], [0, 0.035]], 3), stone, 30)
  votive(O, 0.8, 0.36, 0.908, 1.3)
  votive(O, 0.93, 0.42, 0.908, 1)
  const J = at(E, 14.44, pi / 2)
  J.solid(-0.35, 0.4, 1.4, 0.44)
  J.padded(-0.35, 0.4, 0.2, 1.38, 0.42, 0.36, velvet, 0, 0.09)
  J.padded(-0.35, 0.4, 0.42, 1.42, 0.46, 0.11, velvet, 0, 0.2)
  cushion(J, -0.78, 0.36, 0.47, 0.4, velvet, 0, 0.3)
  drumSconce(J, 0.35, 0.19, 1.85)
  picture(J, -0.4, 0.19, 1.85, 0.56, 0.76)
  J.solid(0.75, 0.42, 0.4, 0.4)
  jar(J, 0.75, 0.42, 0, 2.3)
  branches(J, 0.75, 0.42, 0.44, 1.15, false)
  const L = at(10.86, 14.44, -pi / 2)
  drumSconce(L, 0.7, 0.19, 1.85)
  drumSconce(L, -0.7, 0.19, 1.85)
  recessed([11.06, 15.2, 13.08, 15.8], 4, 2, 0.95, 3.876)
  cove(O, -2, 2, FACE, cream, { z: 3.37, power: 0.4 })
}
export function studios() {
  reformerStudio()
  movementStudios()
  longevity()
}
