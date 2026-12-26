import { material, pi } from '../building/mesh.mjs'
import { times, sides } from './boutique.mjs'
import { feature } from '../building/millwork.mjs'

// Hallway dressing: brass sconces with white shades, and hunt country prints in wide
// white mats, hung in stacked pairs above the chair rail.
const brass = material('b89a5e', 3),
  shadeWhite = material('fdf3e0', 4),
  wood = material('6f5236', 2),
  gilt = material('cbb584', 3),
  mat = material('faf7ee'),
  porcelain = material('f8f6f0')
// Shades in the dark green of the runner's border, lined in white so the lamp still glows.
const greenShade = material('6c7552', 6)
export function hallSconce(F, u, v, z = 1.86, power = 0.7, green = false) {
  feature(F, 'stile', u, v, 0.1, z - 0.1, z + 0.4)
  F.box(u, v + 0.006, z, 0.115, 0.012, 0.115, brass)
  F.box(u, v + 0.016, z, 0.085, 0.012, 0.085, brass)
  F.ball(u, v + 0.034, z, 0.02, 0.022, 0.02, brass, 14)
  F.cord([[u, v + 0.03, z], [u, v + 0.085, z + 0.012], [u, v + 0.115, z + 0.05], [u, v + 0.118, z + 0.1], [u, v + 0.118, z + 0.2]], 0.0085, brass, 12)
  F.ball(u, v + 0.118, z + 0.17, 0.02, 0.02, 0.01, brass, 12)
  F.lathe(u, v + 0.118, z + 0.19, [[0.104, 0], [0.07, 0.185]], green ? greenShade : shadeWhite, 32)
  if (green) {
    F.lathe(u, v + 0.118, z + 0.19, [[0.069, 0.18], [0, 0.18]], shadeWhite, 24)
    for (const [r, h] of [[0.1035, 0.002], [0.07, 0.184]]) F.lathe(u, v + 0.118, z + 0.19 + h, [[r, -0.003], [r + 0.0022, 0], [r, 0.003]], gilt, 32)
    // Light falls out of the open top and bottom.
    F.light(u, v + 0.12, z + 0.5, power * 0.55, 1.5)
    F.light(u, v + 0.12, z + 0.08, power * 0.55, 1.5)
  }
  F.lathe(u, v + 0.118, z + 0.19, [[0, 0.012], [0.1, 0.012]], shadeWhite, 24)
  F.light(u, v + 0.22, z + 0.28, power, 2.4)
}
// One engraving of the Virginia hills: ridges, oaks and a paddock fence.
const sky = material('e6decb'),
  far = material('c2beaa'),
  near = material('a3a488'),
  field = material('c9c2a4'),
  tree = material('6f7557'),
  rail = material('f3eddf'),
  ink = material('5a5544')
export function print(F, u, v, z, w = 0.72, h = 0.47, kind = 0) {
  F.box(u, v + 0.01, z, w, 0.02, h, mat)
  for (const s of sides) {
    F.box(u + (s * w) / 2, v + 0.015, z, 0.022, 0.03, h + 0.022, wood)
    F.box(u, v + 0.015, z + (s * h) / 2, w - 0.02, 0.03, 0.022, wood)
    F.box(u + s * (w / 2 - 0.013), v + 0.012, z, 0.005, 0.024, h - 0.022, gilt)
    F.box(u, v + 0.012, z + s * (h / 2 - 0.013), w - 0.03, 0.024, 0.005, gilt)
  }
  const [iw, ih] = [w * 0.6, h * 0.5],
    f = v + 0.02,
    low = z - ih / 2,
    out = () => [0, 1, 0]
  F.box(u, f + 0.0005, z, iw + 0.022, 0.001, ih + 0.022, ink)
  F.box(u, f + 0.001, z, iw + 0.014, 0.002, ih + 0.014, mat)
  const band = (d, a, b, col) => F.sheet(28, 1, (i, j) => [u + (i - 0.5) * iw, f + d, low + a + (b(Math.min(1, Math.max(0, i))) - a) * j], col, out)
  const wave = (base, size, k) => (i) => ih * (base + size * Math.sin(i * 5.1 + kind * 2.3 + k) + size * 0.45 * Math.sin(i * 11.7 + kind + k * 3))
  band(0.003, 0, () => ih, sky)
  band(0.004, 0, wave(0.52, 0.09, 0.4), far)
  band(0.005, 0, wave(0.38, 0.06, 2.1), near)
  band(0.006, 0, wave(0.24, 0.025, 4), field)
  // A few oaks, one large and the others smaller with distance.
  for (const [p, s] of [[0.2 + 0.5 * (kind % 2), 1], [0.42 + 0.4 * (kind % 2), 0.45], [0.86 - 0.7 * (kind % 2), 0.55], [0.6 - 0.2 * (kind % 2), 0.32]]) {
    const x = u + (p - 0.5) * iw,
      g = low + ih * (0.2 + 0.1 * (1 - s))
    F.box(x, f + 0.007, g + 0.03 * s, 0.006 * Math.max(0.5, s), 0.002, 0.07 * s, ink)
    for (const [a, b, r] of [[0, 0.085, 0.036], [-0.032, 0.07, 0.026], [0.032, 0.073, 0.027], [0.012, 0.108, 0.024]]) F.ball(x + a * s, f + 0.007, g + b * s, r * s, 0.003, r * 0.8 * s, tree, 12)
  }
  times(9, (i) => F.box(u + ((i + 0.5) / 9 - 0.5) * iw, f + 0.0095, low + ih * 0.13, 0.003, 0.002, 0.024, rail))
  for (const k of [0.1, 0.155]) F.box(u, f + 0.0095, low + ih * k, iw, 0.002, 0.003, rail)
}
// One large framed landscape in a white mat, between a pair of green shaded sconces.
const oils = material('ffffff', 10)
// A brighter mount than the small prints have, because the frame shades it.
const mount = material('fffdf6')
export function largeArt(F, u, v, { z = 1.98, w = 1.02, h = 1.38, reach = 1, lamps = sides } = {}) {
  feature(F, 'art', u, v, w + 0.05, z - h / 2, z + h / 2)
  F.box(u, v + 0.012, z, w, 0.024, h, mount)
  for (const s of sides) {
    F.box(u + (s * w) / 2, v + 0.022, z, 0.046, 0.044, h + 0.046, wood)
    F.box(u, v + 0.022, z + (s * h) / 2, w - 0.04, 0.044, 0.046, wood)
    F.box(u + s * (w / 2 - 0.028), v + 0.016, z, 0.01, 0.032, h - 0.046, gilt)
    F.box(u, v + 0.016, z + s * (h / 2 - 0.028), w - 0.06, 0.032, 0.01, gilt)
  }
  // The painting is 80 by 110 cm; surface.glsl knows its size.
  F.box(u, v + 0.0245, z, 0.818, 0.002, 1.118, gilt)
  F.box(u, v + 0.026, z, 0.8, 0.003, 1.1, oils)
  for (const s of lamps) hallSconce(F, u + s * reach, v, 1.86, 0.7, true)
}
// Two prints, one above the other, between a pair of sconces.
let hung = 0
export function stack(F, u, v, { z = 1.3, reach = 0.82, lamps = true, w = 0.72, h = 0.47 } = {}) {
  feature(F, 'art', u, v, w + 0.02, z, z + 2 * h + 0.06)
  const k = hung++
  print(F, u, v, z + h / 2, w, h, k)
  print(F, u, v, z + h * 1.5 + 0.06, w, h, k + 1)
  if (lamps) for (const s of sides) hallSconce(F, u + s * reach, v)
}
export function porcelainLamp(F, u, v, z) {
  F.lathe(u, v, z, [[0.07, 0], [0.07, 0.022], [0.05, 0.026]], brass, 24)
  F.lathe(u, v, z + 0.024, [[0.05, 0], [0.085, 0.04], [0.096, 0.085], [0.08, 0.135], [0.042, 0.18], [0.026, 0.225], [0.024, 0.275]], porcelain, 32)
  F.lathe(u, v, z + 0.297, [[0.026, 0], [0.026, 0.01], [0.008, 0.012], [0.008, 0.05]], brass, 16)
  F.lathe(u, v, z + 0.31, [[0.165, 0], [0.118, 0.225], [0, 0.226]], shadeWhite, 36)
  F.light(u, v + 0.02, z + 0.38, 0.8, 2.4)
}
