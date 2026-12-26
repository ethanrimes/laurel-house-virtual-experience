import { material, shade, pi } from './mesh.mjs'
import { times, sides } from '../rooms/boutique.mjs'
import { feature } from './millwork.mjs'

// Layered light for the rooms inside the house. None of them touch an outside wall,
// so they have no windows. Coves lift the ceiling, lit arches and picture lights give
// each wall a focus, and lanterns and candles keep the lowest layer warm.
const glow = material('ffe9c4', 4),
  ember = material('ffd9a0', 4),
  brass = material('cbb584', 3),
  agedBrass = material('a58c60', 3),
  polished = material('f3dca0', 55),
  wax = material('fffaf0'),
  clear = material('ffffff', 22)

// A shallow arched niche with a hidden line of light around its inside edge.
export function haloArch(F, u, v, { half = 0.6, base = 0.9, spring = 2, rise = half, fill, trim, ring = 0.085, proud = 0.1, sill = true, power = 0.9, quiet = false }) {
  if (!quiet) feature(F, 'gap', u, v, 2 * (half + ring), base, spring + rise)
  const edge = (i, g) => {
    if (i < 0.15) return [-half - g, base + ((spring - base) * i) / 0.15]
    if (i > 0.85) return [half + g, base + ((spring - base) * (1 - i)) / 0.15]
    const a = pi * (1 - (i - 0.15) / 0.7)
    return [(half + g) * Math.cos(a), spring + (rise + g) * Math.sin(a)]
  }
  const mid = (base + spring) / 2,
    n = half > 1 ? 80 : 52
  F.sheet(Math.ceil(half * 14), Math.ceil((spring - base) / 0.08), (i, j) => [u + (i - 0.5) * 2 * half, v + 0.012, base + (spring - base) * j], fill, () => [0, 1, 0])
  F.sheet(n / 2, Math.ceil(half * 14), (i, j) => [u + Math.cos(i * pi) * half * j, v + 0.012, spring + Math.sin(i * pi) * rise * j], fill, () => [0, 1, 0])
  const strip = (point, col, outward) => F.sheet(n, 1, (i, j) => point(Math.min(1, Math.max(0, i)), j), col, outward)
  const at = (i, g, d) => {
    const [x, z] = edge(i, g)
    return [u + x, v + d, z]
  }
  strip((i, j) => at(i, j * ring, proud), trim, () => [0, 1, 0])
  strip((i, j) => at(i, 0, j * proud), trim, (i, j, p) => [u - p[0], 0, mid - p[2]])
  strip((i, j) => at(i, ring, j * proud), trim, (i, j, p) => [p[0] - u, 0, p[2] - mid])
  strip((i, j) => at(i, -0.004 - j * 0.016, 0.02), ember, () => [0, 1, 0])
  if (sill) F.box(u, v + proud / 2 + 0.03, base - 0.025, 2 * (half + ring) + 0.05, proud + 0.06, 0.05, trim)
  F.light(u, v + proud + 0.1, spring + rise * 0.5, power, 2.2)
  for (const s of sides) F.light(u + s * half * 0.62, v + proud + 0.08, base + 0.3, power * 0.45, 1.5)
}
// A soft wash of light up over the crown.
export function cove(F, a, b, face, col, { z = 3.31, power = 0.5 } = {}) {
  const w = b - a,
    n = Math.max(1, Math.round(w / 1.25))
  times(n, (i) => F.light(a + ((i + 0.5) * w) / n, face + 0.42, z - 0.05, power * 0.9, 2.3))
}
// A slim brass picture light over a frame.
export function pictureLight(F, u, v, z, w = 0.3) {
  F.cord([[u, v, z], [u, v + 0.09, z + 0.05], [u, v + 0.16, z + 0.03]], 0.006, brass, 8)
  F.cord([[u - w / 2, v + 0.165, z + 0.022], [u + w / 2, v + 0.165, z + 0.022]], 0.013, brass, 10)
  F.box(u, v + 0.16, z + 0.009, w - 0.03, 0.012, 0.004, glow)
  F.light(u, v + 0.24, z - 0.02, 0.36, 1.35)
}
// A line of light under a bench, step or cabinet.
export function underglow(F, u, v, z, w, { along = false, power = 0.24, radius = 1.1 } = {}) {
  F.box(u, v, z, along ? 0.016 : w, along ? w : 0.016, 0.014, ember)
  const n = Math.max(1, Math.round(w / 0.7))
  times(n, (i) => {
    const q = -w / 2 + ((i + 0.5) * w) / n
    F.light(u + (along ? 0 : q), v + (along ? q : 0.09), z - 0.02, power, radius)
  })
}
// A glazed brass lantern with a pillar candle.
// Rounded posts and rails and a curved roof, so the brass catches the light from every side.
export function lantern(F, u, v, z = 0, k = 1, blocks = false, metal = polished) {
  const w = 0.27 * k,
    h = 0.44 * k,
    r = 0.0095 * k
  if (blocks) F.solid(u, v, w, w)
  F.box(u, v, z + 0.012 * k, w + 0.012 * k, w + 0.012 * k, 0.022 * k, metal)
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => [u + (s * w) / 2, v + (t * w) / 2])
  corners.forEach(([x, y], i) => {
    const [a, b] = corners[(i + 1) % 4]
    F.cord([[x, y, z + 0.012 * k], [x, y, z + h]], r, metal, 12)
    for (const [q, thick] of [[z + 0.02 * k, 1.5], [z + h, 1.5]]) {
      F.cord([[x, y, q], [a, b, q]], r * thick, metal, 12)
      F.ball(x, y, q, r * thick * 1.12, r * thick * 1.12, r * thick * 1.12, metal, 12)
    }
  })
  const wide = (j) => (w / 2 + r) * (1 - 0.72 * Math.sin((j * pi) / 2)),
    lean = (j) => pi * (0.44 - 0.3 * j)
  for (const s of sides) {
    const roof = (i, j) => [(i - 0.5) * 2 * wide(j), s * wide(j), z + h + 0.008 * k + 0.085 * k * (1 - Math.cos((j * pi) / 2))]
    F.sheet(1, 10, (i, j) => { const [a, b, q] = roof(i, j); return [u + a, v + b, q] }, metal, (i, j) => [0, s * Math.cos(lean(j)), Math.sin(lean(j))])
    F.sheet(1, 10, (i, j) => { const [a, b, q] = roof(i, j); return [u + b, v + a, q] }, metal, (i, j) => [s * Math.cos(lean(j)), 0, Math.sin(lean(j))])
  }
  F.lathe(u, v, z + h + 0.085 * k, [[0.052 * k, 0], [0.056 * k, 0.008 * k], [0.044 * k, 0.018 * k], [0.018 * k, 0.024 * k], [0, 0.026 * k]], metal, 20)
  for (const s of sides) {
    F.sheet(1, 1, (i, j) => [u + (i - 0.5) * w, v + (s * w) / 2, z + 0.03 * k + (h - 0.05 * k) * j], clear, () => [0, s, 0])
    F.sheet(1, 1, (i, j) => [u + (s * w) / 2, v + (i - 0.5) * w, z + 0.03 * k + (h - 0.05 * k) * j], clear, () => [s, 0, 0])
  }
  F.cord([0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [u + Math.cos((i / 8) * pi) * 0.062 * k, v, z + h + 0.09 * k + Math.sin((i / 8) * pi) * 0.085 * k]), 0.0065 * k, metal, 10)
  F.lathe(u, v, z + 0.024 * k, [[0.05 * k, 0], [0.052 * k, 0.17 * k], [0.044 * k, 0.176 * k], [0, 0.168 * k]], material('ffe7bd', 4), 20)
  F.lathe(u, v, z + 0.2 * k, [[0.003, 0], [0.011 * k, 0.014 * k], [0.008 * k, 0.034 * k], [0, 0.065 * k]], material('fff4d8', 4), 8)
  F.light(u, v, z + h * 0.72, 0.62 * k, 1.9)
}
export const candleGlow = (F, u, v, z, power = 0.22) => F.light(u, v, z, power, 1.1)
export { glow, ember, wax, polished }
