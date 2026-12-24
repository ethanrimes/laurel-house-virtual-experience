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
const even = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
const front = even(35.6, 41.3, 4)
export function gatheringCeilings() {
  // Two beams cross above the middle of the desk, where the chandelier hangs.
  coffers(even(24, 30, 4), [35.6, 37.4, 39.35, 41.3])
  coffers(even(0, 24, 13), front, 2.6)
  coffers([30, 31.45, 32.9, 34.25, 35.6, 37, 38.4, 39.9, 41.4, 42.9, 44.4, 45.9, 47.34], front)
  coffers(even(42.1, 54, 8), even(21.5, 33.9, 8))
  coffers(even(42.1, 54, 8), even(11.1, 21.5, 6))
  // The studios, instead of wood beams.
  const rear = even(0, 7.2, 4),
    third = 3.98 / 3
  coffers(even(0, 14, 8), rear)
  coffers(even(14, 25.7, 6), rear)
  coffers(even(25.7, 35.7, 6), rear)
  coffers(even(0, 7.7, 5), [8.9, 8.9 + third, 8.9 + 2 * third, 12.88, 14.44, 16])
  coffers(even(7.7, 15.4, 5), [8.9, 8.9 + third, 8.9 + 2 * third, 12.88])
}
