import { material, shade, pi } from './mesh.mjs'
import { at, times, sides, vary, smooth } from './boutique.mjs'
import { front, grandPull } from './suites.mjs'
import { print } from './hall.mjs'
import { herbPot, fruitJar, breadBasket, plates, bowls, jug, boards } from './bistro.mjs'

// The Bistro kitchen: an ivory range with brass trim under a plaster hood, house green
// cabinets topped in marble, a built-in refrigerator wall and a butcher block island.
const green = material('3c4a2c', 19),
  marble = material('ffffff', 23),
  ivory = material('f3ecdc', 16),
  plaster = material('f4f0e6', 16),
  porcelain = material('f8f5ee'),
  brass = material('cbb584', 3),
  steel = material('d2d0ca', 3),
  brushed = material('b9b6af', 3),
  copper = material('c08a62', 3),
  castIron = material('55524d', 3),
  smoked = material('4a433a', 3),
  oak = material('ab9478', 2),
  block = material('c8b494', 2),
  toe = material('5d5748'),
  glow = material('fff0d4', 4)
const WALL = 0.6

function base(F, u, w, kind) {
  const high = kind === 'sink' ? 0.56 : 0.79
  F.box(u, 0.3, 0.105 + high / 2, w, 0.58, high, green)
  F.box(u, 0.27, 0.055, w, 0.5, 0.11, toe)
  if (kind === 'drawers') {
    for (const [z, h] of [[0.785, 0.19], [0.55, 0.26], [0.26, 0.3]]) {
      front(F, u, z, w - 0.02, h, WALL - 0.01, green, { pull: '' })
      bar(F, u, z + (h > 0.2 ? 0.03 : 0), w * 0.36)
    }
  } else
    for (const s of sides) {
      front(F, u + (s * w) / 4, 0.12 + (high - 0.03) / 2, w / 2 - 0.012, high - 0.03, WALL - 0.01, green, { pull: '' })
      grandPull(F, u + s * 0.045, WALL + 0.012, high - 0.09, 0.2, 0.007)
    }
}
function bar(F, u, z, w, v = WALL + 0.012) {
  F.cord([[u - w / 2, v + 0.04, z], [u + w / 2, v + 0.04, z]], 0.008, brass, 10)
  for (const s of sides) F.cord([[u + s * w * 0.42, v, z], [u + s * w * 0.42, v + 0.04, z]], 0.006, brass, 8)
}
function shelf(F, u, z, w) {
  F.box(u, 0.15, z - 0.02, w, 0.3, 0.04, oak)
  F.box(u, 0.27, z - 0.043, w - 0.1, 0.012, 0.006, glow)
  for (const q of [-0.42, 0, 0.42]) F.cord([[u + q * w, 0.012, z - 0.2], [u + q * w, 0.03, z - 0.1], [u + q * w, 0.13, z - 0.05], [u + q * w, 0.26, z - 0.046]], 0.008, brass, 8)
  for (const q of [-0.3, 0.3]) F.light(u + q * w, 0.3, z - 0.1, 0.26, 1.2)
}
// A copper pan hung by its handle, its round base towards the room.
function hungPan(F, u, v, top, r) {
  const z = top - 0.2 - r
  const turned = (list) => {
    for (let k = 1; k < list.length; k++) {
      const [[r0, d0], [r1, d1]] = [list[k - 1], list[k]]
      F.sheet(28, 1, (i, j) => {
        const a = i * 2 * pi,
          q = r0 + (r1 - r0) * j
        return [u + Math.cos(a) * q, v + d0 + (d1 - d0) * j, z + Math.sin(a) * q]
      }, copper, (i) => [Math.cos(i * 2 * pi) * (r1 === r0 ? 1 : 0.1), r1 === r0 ? 0 : 1, Math.sin(i * 2 * pi) * (r1 === r0 ? 1 : 0.1)])
    }
  }
  turned([[0, 0.055], [r * 0.95, 0.055], [r, 0.05]])
  turned([[r, 0.05], [r, 0]])
  F.cord([[u, v + 0.012, z + r - 0.01], [u, v + 0.02, z + r + 0.06], [u, v + 0.012, top - 0.025]], 0.008, brass, 8)
  F.cord([[u, v + 0.012, top - 0.03], [u, v + 0.03, top - 0.012], [u, v, top + 0.012], [u, v - 0.014, top]], 0.003, brass, 6)
}
function pot(F, u, v, z, r, h, col, { lid = true, long = false } = {}) {
  F.lathe(u, v, z, [[0, 0], [r * 0.95, 0], [r, 0.008], [r, h], [r + 0.005, h + 0.004], [r - 0.004, h + 0.005]], col, 32)
  if (lid) {
    F.lathe(u, v, z + h + 0.004, smooth([[r + 0.003, 0], [r * 0.9, 0.012], [r * 0.4, 0.028], [0, 0.031]], 2), col, 32)
    F.lathe(u, v, z + h + 0.034, [[0.007, 0], [0.007, 0.014], [0.019, 0.02], [0.016, 0.031], [0, 0.033]], brass, 16)
  } else F.lathe(u, v, z + h * 0.7, [[r - 0.005, 0], [0, 0.0005]], material('a65a2e'), 24)
  if (long) return F.cord([[u + r, v, z + h * 0.8], [u + r + 0.07, v + 0.015, z + h * 0.9], [u + r + 0.21, v + 0.04, z + h * 1.02]], 0.009, brass, 8)
  for (const s of sides) F.cord([[u + s * r, v - 0.045, z + h * 0.8], [u + s * (r + 0.035), v - 0.036, z + h * 0.82], [u + s * (r + 0.035), v + 0.036, z + h * 0.82], [u + s * r, v + 0.045, z + h * 0.8]], 0.006, brass, 8)
}
function range(F) {
  const W = 1.5
  F.box(0, 0.33, 0.5, W, 0.64, 0.76, ivory)
  F.box(0, 0.3, 0.06, W - 0.06, 0.54, 0.12, toe)
  for (const s of sides) F.lathe(s * (W / 2 - 0.06), 0.6, 0, [[0.026, 0], [0.032, 0.015], [0.02, 0.05], [0.03, 0.11], [0.034, 0.125]], brass, 18)
  // Control panel with turned brass knobs.
  F.box(0, 0.665, 0.815, W, 0.03, 0.125, ivory)
  F.box(0, 0.683, 0.749, W, 0.008, 0.012, brass)
  times(8, (i) => {
    const u = (i - 3.5) * 0.17
    F.cord([[u, 0.68, 0.82], [u, 0.688, 0.82]], 0.031, brass, 20)
    F.ball(u, 0.688, 0.82, 0.031, 0.004, 0.031, brass, 18)
    F.cord([[u, 0.688, 0.82], [u, 0.722, 0.82]], 0.019, brass, 18)
    F.ball(u, 0.722, 0.82, 0.019, 0.005, 0.019, brass, 16)
    F.box(u, 0.727, 0.832, 0.004, 0.003, 0.012, castIron)
  })
  // Two ovens with small smoked windows, over a pair of storage drawers.
  for (const s of sides) {
    const u = (s * W) / 4,
      w = W / 2 - 0.03
    F.box(u, 0.662, 0.505, w, 0.03, 0.43, ivory)
    F.box(u, 0.678, 0.47, 0.4, 0.004, 0.18, smoked)
    for (const t of sides) {
      F.box(u + t * 0.207, 0.681, 0.47, 0.014, 0.012, 0.208, brass)
      F.box(u, 0.681, 0.47 + t * 0.097, 0.42, 0.012, 0.014, brass)
      F.cord([[u + t * 0.27, 0.676, 0.665], [u + t * 0.27, 0.735, 0.665]], 0.008, brass, 10)
      F.ball(u + t * 0.315, 0.735, 0.665, 0.017, 0.017, 0.017, brass, 14)
    }
    F.cord([[u - 0.315, 0.735, 0.665], [u + 0.315, 0.735, 0.665]], 0.012, brass, 14)
    F.box(u, 0.662, 0.205, w, 0.03, 0.13, ivory)
    F.ball(u, 0.694, 0.205, 0.016, 0.016, 0.016, brass, 14)
  }
  // Steel cooktop, brass burners and cast grates.
  F.box(0, 0.345, 0.9, W + 0.01, 0.69, 0.03, steel)
  F.box(0, 0.69, 0.9, W + 0.012, 0.008, 0.032, brass)
  F.box(0, 0.03, 0.985, W, 0.02, 0.14, steel)
  for (const q of [-1, 0, 1]) {
    const u = q * 0.49
    for (const v of [0.2, 0.5]) {
      F.lathe(u, v, 0.915, [[0.075, 0], [0.072, 0.004], [0.052, 0.006], [0.05, 0.02], [0.036, 0.026]], brass, 24)
      F.lathe(u, v, 0.94, [[0.038, 0], [0.036, 0.006], [0, 0.008]], castIron, 20)
      for (const t of sides) {
        F.box(u + t * 0.13, v, 0.957, 0.15, 0.013, 0.018, castIron)
        F.box(u, v + t * 0.095, 0.957, 0.013, 0.09, 0.018, castIron)
      }
    }
    for (const t of sides) {
      F.box(u + t * 0.215, 0.35, 0.951, 0.016, 0.61, 0.03, castIron)
      F.box(u, 0.35 + t * 0.297, 0.951, 0.43, 0.016, 0.03, castIron)
      for (const v of [0.05, 0.65]) F.box(u + t * 0.215, v, 0.925, 0.018, 0.018, 0.03, castIron)
    }
    F.box(u, 0.35, 0.955, 0.43, 0.013, 0.022, castIron)
  }
  const z = 0.968
  pot(F, -0.49, 0.22, z, 0.135, 0.19, steel)
  pot(F, 0.49, 0.22, z, 0.13, 0.12, material('5b6a42', 19))
  pot(F, 0, 0.5, z, 0.095, 0.095, copper, { lid: false, long: true })
}
// A plaster hood that sweeps up from an oak beam to the ceiling.
function hood(F) {
  const low = 1.99,
    size = (z) => {
      const t = Math.min(1, Math.max(0, (z - low) / 1.05)),
        k = (1 - t) ** 2.1
      return [1.02 + 0.84 * k, 0.4 + 0.3 * k]
    }
  const rise = (j) => low + (3.9 - low) * Math.min(1, Math.max(0, j)) ** 1.25
  F.sheet(10, 18, (i, j) => { const z = rise(j), [w, d] = size(z); return [(i - 0.5) * w, d, z] }, plaster, () => [0, 1, 0.2])
  for (const s of sides) F.sheet(5, 18, (i, j) => { const z = rise(j), [w, d] = size(z); return [(s * w) / 2, i * d, z] }, plaster, () => [s, 0, 0.2])
  F.box(0, 0.365, low - 0.065, 1.94, 0.73, 0.13, oak)
  F.box(0, 0.372, low + 0.006, 1.9, 0.72, 0.02, plaster)
  F.box(0, 0.733, low - 0.115, 1.94, 0.008, 0.012, brass)
  F.box(0, 0.36, low - 0.133, 1.5, 0.5, 0.008, brushed)
  for (const s of sides) {
    F.lathe(s * 0.4, 0.38, low - 0.143, [[0, 0], [0.04, 0], [0.045, 0.006]], glow, 18)
    F.light(s * 0.42, 0.42, low - 0.3, 1.1, 1.9)
  }
  F.light(0, 1, 2.6, 0.3, 2.2)
}
function sink(F, u, w) {
  base(F, u, w, 'sink')
  // Apron-front fireclay sink with a brass bridge tap.
  const [half, a, b, z0, z1] = [w / 2 - 0.04, 0.17, 0.655, 0.68, 0.93]
  F.padded(u, b - 0.02, (z0 + z1) / 2, 2 * half, 0.045, z1 - z0, porcelain, 0, 0.1)
  F.box(u, a, (z0 + z1) / 2, 2 * half, 0.03, z1 - z0, porcelain)
  for (const s of sides) F.box(u + s * (half - 0.015), (a + b) / 2, (z0 + z1) / 2, 0.03, b - a, z1 - z0, porcelain)
  F.box(u, (a + b) / 2, 0.72, 2 * half, b - a, 0.02, porcelain)
  F.lathe(u, 0.4, 0.731, [[0.034, 0], [0.03, 0.003], [0, 0.001]], brass, 18)
  for (const s of sides) {
    F.lathe(u + s * 0.1, 0.09, 0.94, [[0.026, 0], [0.022, 0.012], [0.013, 0.02], [0.013, 0.1], [0.02, 0.106], [0.018, 0.125], [0, 0.128]], brass, 18)
    F.cord([[u + s * 0.1, 0.09, 1.05], [u + s * 0.16, 0.12, 1.066]], 0.006, brass, 8)
  }
  F.cord([[u - 0.1, 0.09, 1.0], [u + 0.1, 0.09, 1.0]], 0.01, brass, 10)
  F.cord([[0, 0, 1.0], [0, 0, 1.2], [0, 0.03, 1.27], [0, 0.09, 1.3], [0, 0.15, 1.27], [0, 0.18, 1.2], [0, 0.18, 1.15]].map(([x, y, z]) => [u + x, 0.09 + y, z]), 0.011, brass, 12)
}
function cookingWall() {
  const F = at(50.66, 41.18, pi),
    [from, to] = [0.76, 3.25],
    w = (to - from) / 3
  F.solid(0, 0.34, 2 * to, 0.68)
  range(F)
  hood(F)
  for (const s of sides) {
    const u = (k) => s * (from + (k + 0.5) * w)
    base(F, u(0), w, 'drawers')
    if (s < 0) sink(F, u(1), w)
    else base(F, u(1), w, 'doors')
    base(F, u(2), w, 'drawers')
    if (s < 0) {
      // Marble cut round the sink.
      for (const k of [0, 2]) F.box(u(k), 0.33, 0.918, w + 0.075, 0.66, 0.036, marble)
      F.box(u(1), 0.078, 0.918, w - 0.075, 0.156, 0.036, marble)
    } else F.box(s * (from + to) / 2, 0.33, 0.918, to - from + 0.01, 0.66, 0.036, marble)
    const mid = s * 2.15
    F.box((s * (0.97 + to)) / 2, 0.012, 1.24, to - 0.97, 0.024, 0.61, marble)
    shelf(F, mid, 1.58, 1.9)
    shelf(F, mid, 2.06, 1.9)
  }
  F.box(0, 0.012, 1.4, 1.96, 0.024, 0.93, marble)
  // Pans on a brass rail, to the right of the range.
  F.cord([[-2.95, 0.1, 1.475], [-1.35, 0.1, 1.475]], 0.008, brass, 10)
  for (const u of [-2.93, -1.37]) F.cord([[u, 0.02, 1.475], [u, 0.1, 1.475]], 0.007, brass, 8)
  ;[[-1.5, 0.095], [-2.72, 0.105], [-1.78, 0.085], [-2.42, 0.09]].forEach(([u, r]) => hungPan(F, u, 0.075, 1.475, r))
  // Everyday dishes on the shelves.
  plates(F, 1.45, 0.16, 1.58, 12, 0.135)
  plates(F, 1.78, 0.16, 1.58, 8, 0.105)
  bowls(F, 2.12, 0.16, 1.58, 5, 0.1)
  bowls(F, 2.4, 0.16, 1.58, 4, 0.085)
  jug(F, 2.8, 0.16, 1.58, 0.95)
  boards(F, 1.5, 2.06)
  fruitJar(F, 1.98, 0.16, 2.06, 'lemon', 1.15)
  fruitJar(F, 2.24, 0.16, 2.06, 'pear', 1.15)
  herbPot(F, 2.62, 0.17, 2.06, 1, 1.2)
  bowls(F, -1.5, 0.16, 1.58, 4, 0.125)
  jug(F, -1.86, 0.16, 1.58, 0.8)
  plates(F, -2.3, 0.16, 1.58, 10, 0.12)
  herbPot(F, -2.72, 0.17, 1.58, 0, 1.1)
  pot(F, -1.5, 0.16, 2.06, 0.125, 0.16, copper)
  breadBasket(F, -2.05, 0.17, 2.06)
  fruitJar(F, -2.62, 0.16, 2.06, 'apricot', 1.15)
  // On the counter: oils and salt by the range, herbs by the sink.
  F.lathe(1.0, 0.16, 0.936, [[0, 0], [0.036, 0], [0.038, 0.01], [0.038, 0.15], [0.014, 0.2], [0.014, 0.25], [0, 0.25]], material('8b8a45', 3), 20)
  F.lathe(1.12, 0.2, 0.936, [[0, 0], [0.03, 0], [0.032, 0.01], [0.032, 0.13], [0.012, 0.17], [0.012, 0.21], [0, 0.21]], material('a9793c', 3), 20)
  F.lathe(1.27, 0.17, 0.936, [[0, 0], [0.05, 0], [0.055, 0.06], [0.05, 0.066], [0, 0.05]], porcelain, 22)
  herbPot(F, -3.0, 0.2, 0.936, 3, 1.15)
  mixer(F, 2.75, 0.33, 0.936)
}
// A stand mixer in ivory with a steel bowl.
function mixer(F, u, v, z) {
  F.padded(u, v + 0.02, z + 0.02, 0.2, 0.34, 0.04, ivory, 0, 0.45)
  F.padded(u, v - 0.1, z + 0.15, 0.1, 0.09, 0.26, ivory, 0, 0.6)
  F.padded(u, v + 0.03, z + 0.315, 0.125, 0.36, 0.115, ivory, 0, 0.75)
  F.lathe(u, v + 0.09, z + 0.04, smooth([[0.045, 0], [0.05, 0.01], [0.09, 0.05], [0.108, 0.13], [0.112, 0.145]], 3), steel, 30)
  F.cord([[u, v + 0.09, z + 0.12], [u, v + 0.09, z + 0.27]], 0.012, steel, 10)
  F.cord([[u - 0.0635, v - 0.1, z + 0.315], [u - 0.0635, v + 0.17, z + 0.315]], 0.004, steel, 6)
  F.ball(u, v + 0.21, z + 0.315, 0.026, 0.008, 0.026, steel, 14)
  F.ball(u + 0.068, v - 0.03, z + 0.3, 0.014, 0.014, 0.014, brass, 12)
}
// Refrigerator between tall pantry cupboards, with a run of cupboards above.
function coldWall() {
  const E = at(53.92, 39.05, pi / 2),
    W = 1.06,
    side = 0.56,
    all = W + 2 * side
  E.solid(0, 0.34, all, 0.7)
  E.box(0, 0.31, 1.45, all, 0.62, 2.68, green)
  E.box(0, 0.3, 0.055, all, 0.56, 0.11, toe)
  E.box(0, 0.32, 1.12, W, 0.64, 2.02, brushed)
  for (const s of sides) {
    E.padded(s * (W / 4), 0.66, 1.05, W / 2 - 0.01, 0.055, 1.82, steel, 0, 0.04)
    E.cord([[s * 0.055, 0.745, 0.68], [s * 0.055, 0.745, 1.66]], 0.0155, steel, 14)
    for (const z of [0.76, 1.58]) {
      E.cord([[s * 0.055, 0.685, z], [s * 0.055, 0.745, z]], 0.011, steel, 10)
      E.ball(s * 0.055, 0.745, z < 1 ? 0.68 : 1.66, 0.0165, 0.0165, 0.012, brass, 12)
    }
    const u = s * (W / 2 + side / 2)
    front(E, u, 0.5, side - 0.02, 0.76, 0.62, green, { pull: '' })
    front(E, u, 1.52, side - 0.02, 1.24, 0.62, green, { pull: '' })
    grandPull(E, u - s * 0.215, 0.643, 1.2, 0.34, 0.01)
    grandPull(E, u - s * 0.215, 0.643, 0.7, 0.22, 0.01)
  }
  times(5, (i) => E.box(0, 0.67, 1.99 + i * 0.026, W - 0.04, 0.02, 0.013, steel))
  times(4, (i) => {
    const u = ((i - 1.5) * all) / 4
    front(E, u, 2.47, all / 4 - 0.012, 0.54, 0.62, green, { pull: '' })
    E.ball(u + (i % 2 ? -1 : 1) * 0.2, 0.665, 2.26, 0.014, 0.014, 0.014, brass, 12)
  })
  for (const [z, d, t] of [[2.8, 0.02, 0.03], [2.835, 0.045, 0.04], [2.875, 0.075, 0.04]]) E.box(0, 0.32 + d / 2, z, all + 2 * d, 0.64 + d, t, green)
}
const ripe = material('a83a2c', 50),
  stalk = material('5f7a3c')
function tomato(F, u, v, z, r = 0.036, col = ripe) {
  F.ball(u, v, z + r * 0.85, r, r, r * 0.86, col, 16)
  times(5, (i) => F.blade(u, v, z + r * 1.68, r * 0.7, r * 0.22, i * 1.257 + u * 9, 0.05, stalk))
  F.cord([[u, v, z + r * 1.62], [u + 0.003, v, z + r * 1.98]], 0.0022, stalk, 5)
}
function carrot(F, u, v, z, turn, len = 0.17) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)]
  F.cord([0, 0.06, 0.3, 0.6, 1].map((t) => [u + c * len * t, v + s * len * t, z + 0.014 - 0.006 * t]), 0.0145, material('cf7a35'), 10, 0.18)
  F.ball(u, v, z + 0.014, 0.0145, 0.0145, 0.0145, material('cf7a35'), 10)
  times(6, (i) => {
    const a = turn + pi + vary(-0.45, 0.45),
      l = vary(0.07, 0.12)
    F.cord([[u, v, z + 0.015], [u + Math.cos(a) * l * 0.5, v + Math.sin(a) * l * 0.5, z + 0.03], [u + Math.cos(a) * l, v + Math.sin(a) * l, z + 0.014]], 0.0016, stalk, 4)
    F.blade(u + Math.cos(a) * l * 0.5, v + Math.sin(a) * l * 0.5, z + 0.024, 0.06, 0.022, a, 0.05, shade(stalk, vary(0.8, 1.15)))
  })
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
function island() {
  const F = at(50.66, 38.52),
    [L, D] = [2.1, 0.94]
  F.solid(0, 0, L, D)
  // End-grain top on turned oak legs, with drawers in the green apron.
  F.box(0, 0, 0.9, L, D, 0.075, block)
  F.box(0, 0, 0.735, L - 0.14, D - 0.12, 0.255, green)
  for (const s of sides) {
    const G = at(...F.spot(0, 0), s > 0 ? 0 : pi)
    times(3, (i) => {
      const u = (i - 1) * 0.61
      front(G, u, 0.735, 0.59, 0.21, D / 2 - 0.06, green, { pull: '' })
      bar(G, u, 0.735, 0.2, D / 2 - 0.038)
    })
    for (const t of sides) {
      F.box(s * (L / 2 - 0.09), t * (D / 2 - 0.09), 0.735, 0.11, 0.11, 0.256, green)
      F.lathe(s * (L / 2 - 0.09), t * (D / 2 - 0.09), 0, smooth([[0.03, 0], [0.042, 0.03], [0.034, 0.075], [0.05, 0.1], [0.05, 0.2], [0.034, 0.23], [0.04, 0.3], [0.05, 0.42], [0.036, 0.52], [0.052, 0.56], [0.052, 0.608]], 2), green, 20)
    }
  }
  times(7, (i) => F.box(0, (i - 3) * 0.112, 0.17, L - 0.16, 0.092, 0.026, block))
  breadBasket(F, -0.55, 0.05, 0.184)
  pot(F, 0.1, 0, 0.184, 0.15, 0.2, copper)
  pot(F, 0.56, 0.02, 0.184, 0.13, 0.15, steel)
  // Work in progress: a board of vegetables, two loaves and a bowl of lemons.
  const z = 0.9375
  F.padded(-0.42, 0.1, z + 0.016, 0.56, 0.36, 0.032, oak, 0, 0.12)
  const on = z + 0.032
  ;[[-0.62, 0.2, 0.038], [-0.54, 0.22, 0.035], [-0.59, 0.13, 0.036], [-0.51, 0.145, 0.033]].forEach(([u, v, r]) => tomato(F, u, v, on, r))
  times(4, (i) => carrot(F, -0.36 + i * 0.012, 0.22 - i * 0.036, on, -0.12 + i * 0.05))
  F.box(-0.36, 0.0, on + 0.008, 0.2, 0.034, 0.002, steel, 0.12)
  F.box(-0.515, -0.0185, on + 0.009, 0.115, 0.024, 0.016, material('6b5038', 2), 0.12)
  F.padded(0.32, 0.12, z + 0.012, 0.42, 0.28, 0.024, block, 0, 0.12)
  loaf(F, 0.32, 0.17, z + 0.024, 0, 0.32)
  loaf(F, 0.3, 0.05, z + 0.024, 0, 0.27)
  F.lathe(0.78, 0.08, z, smooth([[0.05, 0], [0.056, 0.008], [0.12, 0.05], [0.142, 0.085], [0.136, 0.085], [0.11, 0.05], [0, 0.02]], 2), porcelain, 32)
  times(9, (i) => {
    const a = i * 2.4,
      r = i < 6 ? 0.075 : 0.032
    F.ball(0.78 + Math.cos(a) * r, 0.08 + Math.sin(a) * r, z + (i < 6 ? 0.07 : 0.115), 0.039, 0.031, 0.031, material('d4b356', 50), 14)
  })
  herbPot(F, 0.02, -0.2, z, 0, 1.1)
  F.light(0, 0, 1.9, 0.6, 2.2)
}
// Along the inside wall: more cupboards, a marble top and one long shelf.
function serviceWall() {
  const F = at(50.6, 35.67),
    w = 0.8
  F.solid(0, 0.33, 4 * w, 0.68)
  ;['doors', 'drawers', 'drawers', 'doors'].forEach((kind, i) => base(F, (i - 1.5) * w, w, kind))
  F.box(0, 0.33, 0.918, 4 * w + 0.04, 0.66, 0.036, marble)
  F.box(0, 0.022, 1.24, 4 * w + 0.04, 0.024, 0.61, marble)
  for (const z of [1.58, 2.06]) shelf(F, 0, z, 3)
  plates(F, -1.2, 0.17, 1.58, 14, 0.135)
  plates(F, -0.86, 0.17, 1.58, 14, 0.135)
  bowls(F, -0.5, 0.17, 1.58, 5, 0.115)
  bowls(F, -0.22, 0.17, 1.58, 5, 0.115)
  jug(F, 0.16, 0.17, 1.58, 0.9)
  jug(F, 0.44, 0.17, 1.58, 0.75)
  fruitJar(F, 0.86, 0.17, 1.58, 'lime', 1.15)
  fruitJar(F, 1.14, 0.17, 1.58, 'orange', 1.15)
  breadBasket(F, -1.1, 0.17, 2.06)
  herbPot(F, -0.6, 0.17, 2.06, 3, 1.2)
  pot(F, -0.2, 0.17, 2.06, 0.13, 0.13, copper)
  pot(F, 0.24, 0.17, 2.06, 0.11, 0.17, steel)
  boards(F, 0.75, 2.06)
  herbPot(F, 1.24, 0.17, 2.06, 1, 1.15)
  plates(F, 1.2, 0.34, 0.936, 12, 0.14)
  plates(F, 0.85, 0.34, 0.936, 9, 0.11)
  F.padded(-0.95, 0.35, 0.95, 0.52, 0.34, 0.028, block, 0, 0.12)
  loaf(F, -0.95, 0.36, 0.964, 0, 0.34)
}
// Framed landscapes on the two open walls.
function pictures() {
  const W = at(47.43, 39.0, -pi / 2),
    E = at(53.91, 36.85, pi / 2)
  for (const s of sides) print(W, s * 0.52, 0.004, 1.72, 0.84, 0.6, s > 0 ? 1 : 2)
  print(E, 0, 0.004, 1.42, 0.8, 0.54, 3)
  print(E, 0, 0.004, 2.04, 0.8, 0.54, 0)
}
export function kitchen() {
  pictures()
  cookingWall()
  coldWall()
  serviceWall()
  island()
}
