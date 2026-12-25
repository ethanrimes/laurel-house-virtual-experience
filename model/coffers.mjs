import { material } from './mesh.mjs'
import { at } from './boutique.mjs'

// Coffered ceilings for the gathering rooms: broad flat beams level with the crown, and
// deep square coffers above them, each lined with a built-up crown moulding.
const white = material('f0eee4', 16),
  glow = material('fff0d4', 4),
  FLOOR = 3.885,
  HALF = 0.13,
  EDGE = 0.27
const PROFILE = [[0, 0], [0, 0.034], [0.014, 0.046], [0.03, 0.05], [0.036, 0.062], [0.036, 0.112], [0.05, 0.122], [0.058, 0.142], [0.07, 0.176], [0.092, 0.212], [0.124, 0.24], [0.15, 0.25], [0.156, 0.266], [0.178, 0.272], [0.178, 0.3]]
// xs and ys are the walls and the beam lines between them, in plan order.
// With `spot`, every coffer carries a recessed light strong enough to light the room.
export function coffers(xs, ys, spot = 0) {
  const F = at(0, 0),
    down = () => [0, 0, -1]
  const plate = (a, b, c, d, z) => F.sheet(Math.ceil((b - a) / 0.3), Math.ceil((d - c) / 0.3), (i, j) => [a + (b - a) * i, c + (d - c) * j, z], white, down)
  const spans = (list) => list.slice(1).map((v, i) => [list[i] + (i ? HALF : EDGE), v - (i + 2 < list.length ? HALF : EDGE)])
  const [us, vs] = [spans(xs), spans(ys)],
    [x0, x1, y0, y1] = [xs[0], xs.at(-1), ys[0], ys.at(-1)]
  // Long beams run the full length, and short ones close the gaps between them.
  let from = y0
  for (const [c, d] of vs) {
    plate(x0, x1, from, c, FLOOR)
    let left = x0
    for (const [a, b] of us) {
      plate(left, a, c, d, FLOOR)
      left = b
    }
    plate(left, x1, c, d, FLOOR)
    from = d
  }
  plate(x0, x1, from, y1, FLOOR)
  us.forEach(([a, b], p) =>
    vs.forEach(([c, d], q) => {
      for (let k = 1; k < PROFILE.length; k++) {
        const [t0, h0] = PROFILE[k - 1],
          [t1, h1] = PROFILE[k]
        for (const s of [-1, 1]) {
          const mix = (j) => [t0 + (t1 - t0) * j, FLOOR + h0 + (h1 - h0) * j]
          F.sheet(4, 1, (i, j) => {
            const [t, z] = mix(j)
            return [a + t + (b - a - 2 * t) * i, s < 0 ? c + t : d - t, z]
          }, white, () => [0, -s * (h1 - h0), -(t1 - t0)])
          F.sheet(4, 1, (i, j) => {
            const [t, z] = mix(j)
            return [s < 0 ? a + t : b - t, c + t + (d - c - 2 * t) * i, z]
          }, white, () => [-s * (h1 - h0), 0, -(t1 - t0)])
        }
      }
      const [t, h] = PROFILE.at(-1)
      plate(a + t, b - t, c + t, d - t, FLOOR + h)
      if ((p + q) % 2 && !spot) return
      const [x, y] = [(a + b) / 2, (c + d) / 2]
      F.lathe(x, y, FLOOR + h - 0.008, [[0, 0.002], [0.036, 0.002]], glow, 20)
      F.lathe(x, y, FLOOR + h - 0.012, [[0.036, 0.006], [0.038, 0], [0.056, 0.002], [0.058, 0.012]], white, 24)
      F.light(x, y, FLOOR + 0.13, 0.42, 1.7)
      // Recessed lights shine down, so their glow starts well below the ceiling, away from the walls.
      if (spot && q > 0 && q < vs.length - 1) F.light(x, y, 2.45, spot, 6)
    }),
  )
}
// A tray ceiling: a flat band around the room with small recessed lights, then a raised panel
// inside a built-up crown. A hidden line of light on the lip washes up over the mouldings.
const lit = material('ffd08a', 4),
  // The raised panel and the lower band are beige; the mouldings stay white. Daylight
  // is stronger by the windows, so the band deepens toward them to look even.
  beige = material('f4e6cb', 6),
  band = (t) => material([[0xf0, 0xcb], [0xe5, 0xbe], [0xcf, 0xa6]].map(([p, q]) => Math.round(p + (q - p) * Math.min(1, Math.max(0, (t - 0.2) / 0.6))).toString(16).padStart(2, '0')).join(''), 6)
export const TRAY = 0.46
const LIP = [[-0.13, 0], [-0.13, -0.014], [-0.118, -0.024], [-0.085, -0.024], [-0.078, -0.01], [-0.05, -0.01], [-0.042, -0.03], [-0.008, -0.036], [0, -0.028], [0, 0.05], [-0.1, 0.05]],
  RISE = [[-0.1, 0.14], [-0.088, 0.146], [-0.088, 0.165], [-0.072, 0.175], [-0.066, 0.2], [-0.045, 0.24], [-0.01, 0.275], [0.03, 0.29], [0.036, 0.304], [0.036, 0.33], [0.052, 0.34], [0.06, 0.366], [0.085, 0.4], [0.12, 0.42], [0.128, 0.434], [0.15, 0.44], [0.15, TRAY]],
  INNER = [[0, 0], [0, -0.016], [0.012, -0.026], [0.034, -0.026], [0.042, -0.014], [0.062, -0.014], [0.07, -0.022], [0.082, -0.022], [0.088, 0]]
// A moulding mitred around a rectangle. Its profile runs inwards and upwards.
function mitred(F, [a, b, c, d], P, base, col) {
  for (let k = 1; k < P.length; k++) {
    const [t0, h0] = P[k - 1],
      [t1, h1] = P[k]
    for (const s of [-1, 1]) {
      const mix = (j) => [t0 + (t1 - t0) * j, base + h0 + (h1 - h0) * j]
      F.sheet(Math.ceil((b - a) / 0.4), 1, (i, j) => {
        const [t, z] = mix(j)
        return [a + t + (b - a - 2 * t) * i, s < 0 ? c + t : d - t, z]
      }, col, () => [0, -s * (h1 - h0), -(t1 - t0)])
      F.sheet(Math.ceil((d - c) / 0.4), 1, (i, j) => {
        const [t, z] = mix(j)
        return [s < 0 ? a + t : b - t, c + t + (d - c - 2 * t) * i, z]
      }, col, () => [-s * (h1 - h0), 0, -(t1 - t0)])
    }
  }
}
export function tray([x0, x1, y0, y1], [a, b, c, d], parts, extra = []) {
  const F = at(0, 0),
    down = () => [0, 0, -1],
    plate = (p, q, r, s, z, col = white) => F.sheet(Math.ceil((q - p) / 0.3), Math.ceil((s - r) / 0.3), (i, j) => [p + (q - p) * i, r + (s - r) * j, z], col, down)
  // Laid in narrow strips, so the paint can deepen by degrees toward the windows.
  const strips = (p, q, r, s) => {
    const n = Math.ceil((s - r) / 0.15)
    for (let i = 0; i < n; i++) plate(p, q, r + ((s - r) * i) / n, r + ((s - r) * (i + 1)) / n, FLOOR, band((r + ((s - r) * (i + 0.5)) / n - y0) / (y1 - y0)))
  }
  strips(x0, x1, y0, c - 0.1)
  strips(x0, x1, d + 0.1, y1)
  strips(x0, a - 0.1, c - 0.1, d + 0.1)
  strips(b + 0.1, x1, c - 0.1, d + 0.1)
  mitred(F, [a, b, c, d], LIP, FLOOR, white)
  mitred(F, [a, b, c, d], [[-0.1, 0.05], [-0.1, 0.14]], FLOOR, lit)
  // The mouldings nearest the light take its amber warmth, fading to white by the panel.
  const warmth = ['f7deb4', 'f7dfb8', 'f6e0bc', 'f6e2c1', 'f5e3c5', 'f4e5ca', 'f4e6ce', 'f3e8d2', 'f3e9d5', 'f2ead8', 'f2ebdb', 'f1ecdd', 'f1ecdf', 'f1ede1', 'f0ede3', 'f0eee4']
  for (let k = 1; k < RISE.length; k++) mitred(F, [a, b, c, d], RISE.slice(k - 1, k + 1), FLOOR, material(warmth[k - 1] ?? 'f0eee4', k <= warmth.length ? 0 : 16))
  plate(a + 0.15, b - 0.15, c + 0.15, d - 0.15, FLOOR + TRAY, beige)
  // One moulded frame around each chandelier.
  const w = (b - a - 0.3) / parts
  for (let i = 0; i < parts; i++) mitred(F, [a + 0.15 + i * w + 0.2, a + 0.15 + (i + 1) * w - 0.2, c + 0.42, d - 0.42], INNER, FLOOR + TRAY, white)
  const along = (p, q, step, put) => {
    const n = Math.max(1, Math.round((q - p) / step))
    for (let i = 0; i < n; i++) put(p + ((i + 0.5) * (q - p)) / n)
  }
  for (const [y, s] of [[c, 1], [d, -1]]) along(a, b, 0.5, (x) => F.light(x, y + s * 0.03, FLOOR + 0.16, 0.5, 1.4))
  for (const [x, s] of [[a, 1], [b, -1]]) along(c, d, 0.5, (y) => F.light(x + s * 0.03, y, FLOOR + 0.16, 0.5, 1.4))
  const spots = [...extra]
  const [y2, y3] = [(y0 + 0.27 + c - 0.13) / 2, (y1 - 0.27 + d + 0.13) / 2]
  for (const y of [y2, y3]) along(x0 + 0.27, x1 - 0.27, 1.2, (x) => spots.push([x, y]))
  for (const x of [(x0 + 0.27 + a - 0.13) / 2, (x1 - 0.27 + b + 0.13) / 2]) along(y2, y3, 1.2, (y) => spots.push([x, y]))
  for (const [x, y] of spots) {
    F.lathe(x, y, FLOOR - 0.009, [[0, 0.004], [0.045, 0.004]], glow, 20)
    F.lathe(x, y, FLOOR - 0.011, [[0.045, 0.006], [0.047, 0], [0.067, 0.002], [0.069, 0.011]], white, 24)
    F.light(x, y, 3.3, 0.34, 2.4)
  }
}
// Rows of recessed lights, evenly spaced across a ceiling whose underside is at `z`.
export function recessed([x0, x1, y0, y1], nx, ny, power = 0.55, z = FLOOR) {
  const F = at(0, 0)
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const [x, y] = [x0 + ((i + 0.5) * (x1 - x0)) / nx, y0 + ((j + 0.5) * (y1 - y0)) / ny]
      F.lathe(x, y, z - 0.009, [[0, 0.004], [0.05, 0.004]], glow, 20)
      F.lathe(x, y, z - 0.012, [[0.05, 0.007], [0.052, 0], [0.074, 0.002], [0.077, 0.012]], white, 24)
      F.light(x, y, 3.3, power, 3.6)
    }
}
// A flat painted ceiling with a close grid of recessed lights.
function plain([x0, x1, y0, y1], nx, ny, power = 0.55) {
  const F = at(0, 0)
  F.sheet(Math.ceil((x1 - x0) / 0.3), Math.ceil((y1 - y0) / 0.3), (i, j) => [x0 + (x1 - x0) * i, y0 + (y1 - y0) * j, FLOOR], white, () => [0, 0, -1])
  recessed([x0, x1, y0, y1], nx, ny, power)
}
const even = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
const front = even(35.6, 41.3, 4)
export function gatheringCeilings() {
  // Two beams cross above the middle of the desk, where the chandelier hangs.
  coffers(even(24, 30, 4), [35.6, 37.4, 39.35, 41.3])
  coffers(even(0, 24, 13), front, 2.6)
  // The Bistro has one long tray over its tables. The flat band widens over the counter.
  tray([30, 47.34, 35.6, 41.3], [31.25, 43.55, 36.9, 40], 3, [37.4, 39.5].map((y) => [44.75, y]))
  coffers(even(40.3, 52.2, 8), even(21.5, 33.9, 8))
  coffers(even(40.3, 52.2, 8), even(11.1, 21.5, 6))
  // The studios have plain ceilings and many recessed lights.
  plain([14, 25.7, 0, 7.2], 8, 4, 0.7)
  plain([25.7, 35.7, 0, 7.2], 7, 4, 0.7)
  plain([0, 14, 0, 7.2], 8, 5, 0.85)
  plain([0, 15.4, 8.9, 12.88], 10, 3)
  plain([0, 7.7, 12.88, 16], 5, 2)
}
