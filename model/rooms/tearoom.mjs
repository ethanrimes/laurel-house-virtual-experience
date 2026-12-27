import { material, shade, pi } from '../building/mesh.mjs'
import { at, times, sides } from './boutique.mjs'
import { cushion } from './bistro.mjs'

// The Bistro's seating and windows: tub chairs with sweeping arms, a channel-back bench with two
// layers of cushion, and white divided-light windows under soft roman shades.
const brass = material('cbb584', 3),
  darkWood = material('5b4232', 6),
  nail = material('cdb67f', 6),
  white = material('f0eee4', 16),
  stone = material('f8f6f0', 23)
export const greenVelvet = material('687150', 59),
  creamVelvet = material('efe7d6', 59),
  leafPrint = material('f4ecdb', 58),
  greenLeafPrint = material('646d4d', 60)
const unit = (t) => Math.min(1, Math.max(0, t)),
  ease = (t) => t * t * (3 - 2 * t)
// A smooth line through a short list of points.
const flowing = (p, n = 5) => {
  const out = []
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]]
    times(n, (k) => {
      const t = k / n
      out.push(b.map((_, m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3)))
    })
  }
  return [...out, p.at(-1)]
}
// A small domed upholstery nail, lying on a surface that faces o.
const tack = (F, p, o, along) => F.sheet(7, 1, (i, j) => {
  const a = i * 2 * pi, [c, d] = [Math.cos(a) * 0.0046 * j, Math.sin(a) * 0.0046 * j]
  return [p[0] + along[0] * c + o[0] * 0.003 * (1 - j), p[1] + along[1] * c + o[1] * 0.003 * (1 - j), p[2] + d]
}, nail, (i, j) => { const a = i * 2 * pi; return [o[0] + along[0] * Math.cos(a) * 0.7 * j, o[1] + along[1] * Math.cos(a) * 0.7 * j, Math.sin(a) * 0.7 * j + 0.001] })
// A square tapering leg along a short line of [u, v, z, width].
const leg = (F, p, wood) => {
  const line = flowing(p, 3), n = line.length - 1, k = (j) => line[Math.round(unit(j) * n)]
  for (const s of sides) {
    F.sheet(1, n, (i, j) => { const [u, v, z, w] = k(j); return [u + (s * w) / 2, v + (unit(i) - 0.5) * w, z] }, wood, () => [s, 0, 0])
    F.sheet(1, n, (i, j) => { const [u, v, z, w] = k(j); return [u + (unit(i) - 0.5) * w, v + (s * w) / 2, z] }, wood, () => [0, s, 0])
  }
}
export function tubChair(x, y, turn, { inside, outside = inside, seat = inside, roll = inside, wood = darkWood }) {
  const F = at(x, y, turn),
    R = 0.3,
    bend = (R * pi) / 2,
    hand = 0.175,
    long = bend + hand + 0.05,
    low = 0.275,
    thick = 0.043,
    [foot, wrist, sweep] = [0.29, 0.57, 0.15]
  F.solid(0, 0, 0.62, 0.62)
  // The front of each arm drops from the hand and curves forward into the leg.
  const front = (z) => hand + sweep - sweep * Math.sqrt(Math.max(0, 1 - unit((wrist - z) / (wrist - foot)) ** 2)),
    lean = (z) => (0.05 * (z - low)) / 0.55,
    // The back wraps round into the arms in one line, high behind and sweeping down to the hands.
    path = (q, z) => {
      const t = Math.min(1, Math.abs(q)) * long,
        s = Math.sign(q) || 1,
        a = Math.min(t, bend) / R
      return t < bend
        ? [s * Math.sin(a) * R, -0.05 - Math.cos(a) * R, s * Math.sin(a), -Math.cos(a)]
        : [s * R, -0.05 + ((t - bend) / (long - bend)) * (front(z) + 0.05), s, 0]
    },
    top = (q) => 0.88 - 0.245 * ease(unit((Math.abs(q) - 0.27) / 0.47)),
    on = (q, z, d) => { const [u, v, a, b] = path(q, z); return [u + a * (d + lean(z)), v + b * (d + lean(z)), z] },
    out = (q, k) => { const [, , a, b] = path(q, 1); return [a * k, b * k, 0] },
    turnOf = (i) => Math.max(-1, Math.min(1, i * 2 - 1))
  F.sheet(40, 10, (i, j) => { const q = turnOf(i); return on(q, low + (top(q) - thick - low) * unit(j), thick) }, outside, (i) => out(turnOf(i), 1))
  F.sheet(40, 8, (i, j) => { const q = turnOf(i); return on(q, 0.36 + (top(q) - thick - 0.36) * unit(j), -thick) }, inside, (i) => out(turnOf(i), -1))
  // A full roll of the same fabric runs over the back and right along both arms.
  F.sheet(40, 8, (i, j) => { const q = turnOf(i), a = unit(j) * pi; return on(q, top(q) - thick + Math.sin(a) * thick, Math.cos(a) * (thick + 0.007)) }, roll, (i, j) => { const o = out(turnOf(i), Math.cos(unit(j) * pi)); return [o[0], o[1], Math.sin(unit(j) * pi) + 0.01] })
  // The seat: an upholstered rail and a plump cushion that comes forward between the arms.
  F.padded(0, 0.025, 0.335, 0.575, 0.575, 0.125, outside, 0, 0.14)
  F.padded(0, 0.07, 0.452, 0.512, 0.6, 0.155, seat, 0, 0.24)
  for (const s of sides) {
    const at0 = (z) => s * (R + lean(z)),
      end = top(1) - thick
    // The hand of the arm is closed in fabric, with nothing showing above it.
    F.sheet(10, 3, (i, j) => { const a = i * pi, k = unit(j); const z = end + Math.sin(a) * thick * k; return [at0(z) + Math.cos(a) * (thick + 0.007) * k, hand - 0.001 + 0.013 * (1 - k * k), z] }, roll, (i, j) => [Math.cos(i * pi) * j * 0.6, 1, Math.sin(i * pi) * j * 0.6])
    // A slim dark facing down the front of the arm, beneath the fabric.
    const n = 10,
      line = Array.from({ length: n + 1 }, (_, i) => {
        if (!i) return [hand, end + 0.001, 1, 0, 0.006]
        const a = ((i - 1) / (n - 1)) * (pi / 2), [c, d] = [Math.cos(a) * (wrist - foot), Math.sin(a) * sweep], l = Math.hypot(c, d)
        return [hand + sweep - sweep * Math.cos(a), wrist - (wrist - foot) * Math.sin(a), c / l, d / l, 0.006 + 0.014 * (a / (pi / 2))]
      }),
      k = (j) => line[Math.round(unit(j) * n)],
      // Below the cushion it narrows on the inside to meet the leg.
      wide = (j) => 2 * (thick + 0.003) - 0.042 * ease(unit((j - 0.45) / 0.5))
    F.sheet(1, n, (i, j) => { const [v, z, a, b, d] = k(j); return [at0(z) + s * (thick + 0.003 - unit(i) * wide(j)), v + a * d, z + b * d] }, wood, (i, j) => [0, k(j)[2], k(j)[3]])
    for (const t of sides) F.sheet(1, n, (i, j) => { const [v, z, a, b, d] = k(j), e = d - unit(i) * (d + 0.018); return [at0(z) + s * (thick + 0.003 - (t > 0 ? 0 : wide(j))), v + a * e, z + b * e] }, wood, () => [s * t, 0, 0])
    leg(F, [[s * 0.3215, 0.315, 0.318, 0.052], [s * 0.3225, 0.319, 0.2, 0.045], [s * 0.3235, 0.328, 0.09, 0.037], [s * 0.3245, 0.348, 0, 0.03]], wood)
    leg(F, [[s * 0.2, -0.24, 0.3, 0.042], [s * 0.21, -0.262, 0.17, 0.038], [s * 0.235, -0.33, 0, 0.03]], wood)
    times(28, (i) => {
      const g = 0.4 + (i / 28) * (n - 0.7), m = Math.floor(g),
        [v, z, a, b] = line[m].map((p, c) => p + (line[m + 1][c] - p) * (g - m))
      tack(F, [at0(z) + s * (thick + 0.001), v - a * 0.026, z - b * 0.026], [s, 0, 0], [0, 1, 0])
    })
  }
  // Close-set brass nails, under the roll and along the lower edge.
  const row = (n, z) => times(n, (i) => {
    const q = ((i + 0.5) / n) * 2 - 1, o = out(q, 1)
    tack(F, on(q * 0.985, z(q), thick + 0.001), o, [-o[1], o[0], 0])
  })
  row(110, (q) => top(q) - thick - 0.009)
  row(88, () => low + 0.012)
}
// A counter stool in the same family: dark legs, a brass foot ring and a wrapped back.
export function tubStool(x, y, turn, { inside, outside, seat, roll = inside, wood = darkWood, h = 0.7 }) {
  const F = at(x, y, turn)
  F.solid(0, 0, 0.42, 0.4)
  for (const s of sides) for (const t of sides) F.cord([[s * 0.14, t * 0.13, h - 0.07], [s * 0.165, t * 0.155, h / 2], [s * 0.195, t * 0.185, 0]], 0.0165, wood, 8, 0.8)
  F.cord(Array.from({ length: 21 }, (_, i) => { const a = (i / 10) * pi; return [0.225 * Math.cos(a), 0.215 * Math.sin(a), 0.24] }), 0.009, brass, 8)
  F.padded(0, 0.005, h - 0.055, 0.385, 0.385, 0.06, outside, 0, 0.4)
  F.padded(0, 0.016, h + 0.005, 0.4, 0.4, 0.1, seat, 0, 0.42)
  const reach = 1.8,
    thick = 0.027,
    top = (q) => h + 0.33 - 0.17 * ease(unit((Math.abs(q) - 0.3) / 0.6)),
    on = (q, z, d) => { const a = q * reach, r = 0.212 + 0.05 * (z - h) / 0.3 + d; return [Math.sin(a) * r, -Math.cos(a) * r, z] },
    out = (i, k) => [Math.sin((i * 2 - 1) * reach) * k, -Math.cos((i * 2 - 1) * reach) * k, 0],
    turnOf = (i) => unit(i) * 2 - 1
  F.sheet(28, 5, (i, j) => { const q = turnOf(i); return on(q, h - 0.075 + (top(q) - thick - h + 0.075) * unit(j), thick) }, outside, (i) => out(i, 1))
  F.sheet(28, 4, (i, j) => { const q = turnOf(i); return on(q, h + (top(q) - thick - h) * unit(j), -thick) }, inside, (i) => out(i, -1))
  F.sheet(28, 6, (i, j) => { const q = turnOf(i), a = unit(j) * pi; return on(q, top(q) - thick + Math.sin(a) * thick, Math.cos(a) * (thick + 0.004)) }, roll, (i, j) => { const o = out(i, Math.cos(unit(j) * pi)); return [o[0], o[1], Math.sin(unit(j) * pi) + 0.01] })
  for (const s of sides) F.cord(flowing([on(s, top(1) - thick, 0), on(s, h + 0.1, 0), on(s, h - 0.07, 0)], 4), 0.027, outside, 8)
  times(37, (i) => { const q = (i - 18) / 18.5; F.ball(...on(q, top(q) - thick - 0.004, thick + 0.002), 0.0048, 0.0048, 0.0048, nail, 6) })
}
// The bench: upright channels rolling over the top, and two deep layers of cushion. Lifted to
// counter height it stands on a panelled base with a brass foot rail.
export function bench(F, from, to, pillows, velvet = greenVelvet, lift = 0) {
  const w = to - from,
    mid = (from + to) / 2
  F.solid(mid, 0.33, w, 0.7)
  // Upholstered all the way down to the floor.
  F.box(mid, 0.315, 0.06 + lift / 2, w - 0.01, 0.61, 0.12 + lift, shade(velvet, 0.94))
  if (lift) {
    F.cord([[from + 0.04, 0.735, 0.2], [to - 0.04, 0.735, 0.2]], 0.013, brass, 10)
    const posts = Math.round(w / 1.15)
    times(posts + 1, (i) => { const u = from + 0.12 + (i * (w - 0.24)) / posts; F.cord([[u, 0.6, 0.2], [u, 0.735, 0.2]], 0.008, brass, 8) })
  }
  // First layer of cushion.
  F.padded(mid, 0.335, 0.195 + lift, w, 0.65, 0.25, velvet, 0, 0.1)
  // Second layer: loose, plump cushions with a piped edge.
  const seats = Math.round(w / 1.3),
    each = w / seats
  times(seats, (i) => {
    const u = from + (i + 0.5) * each
    F.padded(u, 0.41, 0.405 + lift, each - 0.008, 0.55, 0.185, velvet, 0, 0.24)
  })
  const n = Math.round(w / 0.165),
    one = w / n,
    line = flowing([[0.235, 0.44], [0.2, 0.7], [0.165, 0.93], [0.115, 1.035], [0.055, 1.04], [0.012, 0.98]].map(([v, z]) => [v, lift ? 0.44 + lift + (z - 0.44) * 0.8 : z]), 4),
    along = (t) => { const k = unit(t) * (line.length - 1), a = Math.min(line.length - 2, Math.floor(k)); return line[a].map((p, m) => p + (line[a + 1][m] - p) * (k - a)) }
  times(n, (i) =>
    F.sheet(lift ? 6 : 8, lift ? 11 : 14, (a, b) => {
      const x = unit(a) * 2 - 1,
        [v, z] = along(b),
        [v2, z2] = along(b + 0.03),
        [v1, z1] = along(b - 0.03),
        l = Math.hypot(v2 - v1, z2 - z1) || 1,
        puff = 0.026 * Math.sqrt(Math.max(0, 1 - x * x)) - 0.012
      return [from + (i + 0.5 + x / 2) * one, v + ((z2 - z1) / l) * puff, z - ((v2 - v1) / l) * puff]
    }, velvet, (a, b) => [0, 1 - unit(b), unit(b) + 0.05]),
  )
  for (const s of sides) {
    const u = s < 0 ? from + 0.001 : to - 0.001
    F.sheet(16, 1, (i, j) => { const [v, z] = along(i); return [u, v * unit(j), 0.42 + lift + (z - 0.42 - lift) * (0.2 + 0.8 * unit(j))] }, velvet, () => [s, 0, 0])
    F.box(u - s * 0.02, 0.11, 0.56 + lift * 0.8, 0.04, 0.22, 0.5, velvet)
  }
  F.box(mid, 0.03, 0.62 + lift / 2, w - 0.01, 0.05, 0.72 - lift * 0.1, shade(velvet, 0.8))
  for (const [u, k] of pillows) {
    if (k === 4) {
      // A group of three: two large ones, and a small one in front.
      cushion(F, u - 0.24, 0.32, 0.49 + lift, 0.45, greenLeafPrint, 0.1, 0.3)
      cushion(F, u + 0.24, 0.32, 0.49 + lift, 0.45, creamVelvet, -0.1, 0.3)
      cushion(F, u + 0.01, 0.43, 0.49 + lift, 0.34, leafPrint, 0.04, 0.36)
      continue
    }
    cushion(F, u, 0.32, 0.49 + lift, 0.44, k % 2 ? greenLeafPrint : creamVelvet, 0.12, 0.3)
    if (k > 1) cushion(F, u + 0.29, 0.38, 0.49 + lift, 0.38, k > 2 ? greenLeafPrint : leafPrint, -0.16, 0.34)
  }
}
// A white divided-light window set back into the wall, with a soft roman shade in the opening.
export function shadedWindow(x, y, width, { deep, sill, daylight, field, linen, turn = pi }) {
  const W = at(x, y, turn),
    r = width / 2,
    head = 3.24,
    face = 0.0775
  for (const s of sides) W.sheet(1, 12, (i, j) => [s * (r - 0.003 + 0.015 * i), face, sill - 0.04 + (3.74 - sill) * j], field, () => [0, 1, 0])
  W.sheet(10, 3, (i, j) => [(i - 0.5) * (width - 0.004), face, head + (3.7 - head) * j], field, () => [0, 1, 0])
  sashWindow(W, 0, width, { sill, head, glass: 0.032 - deep, face, daylight, linen })
}
// The window itself, in any opening: returns, two white sashes, a stone sill and the shade.
// glass and face are the depths of the panes and of the wall around the opening.
export function sashWindow(G, at0, width, { sill, head, glass, face, daylight, linen, fixed = false }) {
  const W = {
      box: (u, v, z, w, d, t, c) => G.box(at0 + u, v, z, w, d, t, c),
      sheet: (a, b, f, c, n) => G.sheet(a, b, (i, j) => { const [u, v, z] = f(i, j); return [at0 + u, v, z] }, c, n),
    },
    r = width / 2,
    h = head - sill,
    mid = (sill + head) / 2,
    // Where the wall is thin the frame is slimmer, so it still sits inside the opening.
    k = Math.min(1, Math.max(0.4, (face - glass) / 0.16)),
    rows = Math.max(3, Math.round((h - 0.21) / 0.48))
  W.sheet(6, 8, (i, j) => [(i - 0.5) * width, glass, sill + h * j], daylight, () => [0, 1, 0])
  for (const s of sides) W.sheet(3, 8, (i, j) => [s * (r - 0.003), glass + (face - glass) * i, sill - 0.04 + (h + 0.04) * j], white, () => [-s, 0, 0])
  W.sheet(10, 3, (i, j) => [(i - 0.5) * width, glass + (face - glass) * j, head], white, () => [0, 0, -1])
  // Two sashes in a white frame, divided into upright panes.
  const put = (u, z, w, t, v, d) => W.box(u, glass + (v - glass) * k, z, w, d * k, t, white)
  for (const s of sides) put(s * (r - 0.03), mid, 0.06, h, glass + 0.045, 0.09)
  for (const z of [sill + 0.035, head - 0.03]) put(0, z, width - 0.1, 0.07, glass + 0.045, 0.09)
  put(0, mid, 0.085, h - 0.1, glass + 0.05, 0.1)
  const pane = r - 0.06 - 0.0425
  for (const s of sides) {
    const c = s * (0.0425 + pane / 2)
    for (const t of sides) put(c + t * (pane / 2 - 0.02), mid, 0.04, h - 0.13, glass + 0.036, 0.06)
    for (const z of [sill + 0.09, head - 0.08]) put(c, z, pane - 0.06, 0.04, glass + 0.036, 0.06)
    if (r > 0.62) put(c, mid, 0.02, h - 0.2, glass + 0.026, 0.036)
    times(rows - 1, (i) => put(c, sill + 0.11 + ((i + 1) * (h - 0.21)) / rows, pane - 0.08, 0.02, glass + 0.026, 0.034))
    // A small brass latch on each sash that opens.
    if (!fixed) W.box(s * 0.062, glass + 0.075 * k, sill + 0.86, 0.014, 0.018, 0.1, brass)
  }
  W.box(0, (glass + face + 0.0225) / 2, sill - 0.03, width - 0.004, face + 0.0225 - glass, 0.06, stone)
  if (!linen) return
  // The shade: a flat length of linen, then four soft folds stacked at the bottom.
  const v0 = Math.max(face - 0.0775, glass + 0.1 * k + 0.012),
    wide = width - 0.03
  W.box(0, v0 - 0.02, head - 0.025, wide, 0.04, 0.05, linen)
  W.sheet(8, 4, (i, j) => [(i - 0.5) * wide, v0 + 0.006, head - 0.4 * j], linen, () => [0, 1, 0])
  times(4, (k) => {
    const z = head - 0.25 - k * 0.075
    W.sheet(24, 8, (i, j) => {
      const t = unit(j),
        soft = 0.006 * Math.sin(unit(i) * pi)
      return [(i - 0.5) * wide, v0 + 0.008 + k * 0.004 + 0.034 * Math.sin(pi * t ** 1.35), z - 0.13 * t - soft]
    }, linen, () => [0, 1, 0])
  })
  for (const s of sides) W.box(s * (wide / 2 - 0.004), v0 + 0.012, head - 0.4, 0.008, 0.03, 0.34, shade(linen, 0.9))
}
