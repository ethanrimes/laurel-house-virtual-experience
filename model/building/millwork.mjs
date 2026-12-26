import { shade, material, pi, repaint } from './mesh.mjs'
import { at, times, sides, smooth, hydrangeas, branches } from '../rooms/boutique.mjs'

// Traditional estate millwork for every room guests see: a layered
// wainscot, slim framed wall panels above it and a deep coved crown.
// Walls are recorded while the rooms are drawn and trimmed at the very end, once every
// picture, sconce and window is known. Each picture then hangs inside its own wide panel
// and each sconce on a slim one.
const runs = [],
  crowns = [],
  covers = [],
  feats = []
export const problems = []
const firstPlan = (y) => (y > 8.9 && y < 33.4 ? 8.9 + (y - 8.9) / 0.964 : y)
let placed = false
export function finalPositions(draw) {
  placed = true
  draw()
  placed = false
}
// kind: art (keeps a wide panel to itself), stile (a sconce on a slim panel), gap (no upper
// panel), cap (glass above, so the panels stop below it).
export function feature(F, kind, u, v, w, z0, z1, extra = {}) {
  const [x, y] = F.spot(u, v)
  feats.push({ kind, x, y: placed ? firstPlan(y) : y, turn: F.turn, w, z0, z1, ...extra })
}
export const hung = (x, y, w, z0, z1) => feats.push({ kind: 'art', x, y: placed ? firstPlan(y) : y, turn: null, w, z0, z1 })
export const cover = (F, a, b) => covers.push({ F, a: Math.min(a, b), b: Math.max(a, b) })
export function run(F, a, b, face, col, opts = {}) {
  runs.push({ F, a: Math.min(a, b), b: Math.max(a, b), face, col, ...opts })
}
export function crown(F, a, b, face, col, opts = {}) {
  crowns.push({ F, a: Math.min(a, b), b: Math.max(a, b), face, col, ...opts })
}

// Taupe walls carry white trim: base, chair rail, crown and the coves above.
const whiteTrim = material('f0eee4', 16),
  greenDamask = material('f5f2eb', 14),
  softDamask = material('f6f1e6', 30)
// The green above the white wainscot in every treatment suite.
const suiteGreen = material('b2bc9a', 6)
const inSuite = (x, y) => x < 15.4 && ((y > 22.32 && y < 27.3) || (y > 28.98 && y < 33.88))
export { softDamask, suiteGreen }
// The Salon's wallpaper: a small sage floral on ivory.
export const salonPaper = material('f5eddf', 44)
// The Nail Salon's walls: painted sage all over, in tall picture-frame panels from baseboard to crown.
export const nailSage = material('a1ab98', 6)
// The restrooms: walls painted the green of the glass dots in their floor tile.
export const powderPaper = material('6f7c55', 6)
export const joinery = whiteTrim
export const taupe = material('ddd1c0', 6)
const warm = new Set([taupe, material('c9c5bb', 6), material('f3ebdc', 6), material('f8f4ec', 6), material('dccfbb', 6), material('e0d1b6', 6), material('e8ddc9', 6), material('e8dbc6', 16), salonPaper, powderPaper, suiteGreen])
export const trimOf = (col) => (warm.has(col) ? whiteTrim : col)
const same = (r, s) => Math.cos(r - s) > 0.9
// Plan position measured in another wall's own frame.
function local(F, x, y) {
  const [dx, dy] = [x - F.origin[0], y - F.origin[1]],
    [c, s] = [Math.cos(F.turn), Math.sin(F.turn)]
  return [dx * c + dy * s, dy * c - dx * s]
}
// Hallways: white wainscot below the chair rail, and plain painted wall above it.
const inHall = (x, y) => (y > 7.2 && y < 8.9) || (y > 33.9 && y < 35.6) || (x > 15.4 && x < 17.3 && y > 8.9 && y < 33.9) || (x > 0 && x < 15.4 && y > 27.2 && y < 29.1)
function byHall(r, a, b) {
  const at = (u) => inHall(...r.F.spot(u, r.face + 0.3)),
    out = []
  let from = a,
    now = at(a + 0.01)
  for (let u = a + 0.05; u < b; u += 0.05)
    if (at(u) !== now) {
      if (u - from > 0.02) out.push([from, u, now])
      from = u
      now = !now
    }
  out.push([from, b, now])
  return out
}
// Walls with white panelling above the chair rail, painted once everything is drawn.
const whitened = []
function exposed(r) {
  if (r.own) return [[r.a, r.b]]
  let left = [[r.a, r.b]]
  for (const k of covers) {
    if (!same(k.F.turn, r.F.turn)) continue
    const [p, d] = local(r.F, ...k.F.spot(k.a, 0)),
      [q] = local(r.F, ...k.F.spot(k.b, 0))
    if (Math.abs(d) > 0.06) continue
    const [lo, hi] = [Math.min(p, q), Math.max(p, q)]
    left = left.flatMap(([a, b]) => (hi <= a || lo >= b ? [[a, b]] : [[a, lo], [hi, b]].filter(([m, n]) => n - m > 0.02)))
  }
  return left
}
// A profile of [height, projection] pairs swept along a wall.
function sweep(F, a, b, z, face, profile, col) {
  const n = Math.max(1, Math.ceil((b - a) / 0.34))
  for (const [u, s] of [[a, -1], [b, 1]])
    for (let k = 1; k < profile.length; k++) {
      const [h0, d0] = profile[k - 1],
        [h1, d1] = profile[k]
      if (h1 - h0 > 0.001) F.sheet(1, 1, (i, j) => [u, face + (d0 + (d1 - d0) * j) * i, z + h0 + (h1 - h0) * j], col, () => [s, 0, 0])
    }
  for (let k = 1; k < profile.length; k++) {
    const [h0, d0] = profile[k - 1],
      [h1, d1] = profile[k]
    F.sheet(n, 1, (i, j) => [a + (b - a) * i, face + d0 + (d1 - d0) * j, z + h0 + (h1 - h0) * j], col, () => [0, h1 - h0, d0 - d1])
  }
}
// Four mitred mouldings around a rectangle. Pairs are [inset, projection].
export function ring(F, u0, u1, z0, z1, face, profile, col) {
  const w = u1 - u0,
    h = z1 - z0
  for (let k = 1; k < profile.length; k++) {
    const [t0, d0] = profile[k - 1],
      [t1, d1] = profile[k]
    for (const s of sides) {
      const point = (level) => (i, j) => {
        const t = t0 + (t1 - t0) * j,
          d = face + d0 + (d1 - d0) * j
        return level
          ? [u0 + t + (w - 2 * t) * i, d, s < 0 ? z0 + t : z1 - t]
          : [s < 0 ? u0 + t : u1 - t, d, z0 + t + (h - 2 * t) * i]
      }
      F.sheet(Math.ceil(w / 0.34), 1, point(true), col, () => [0, t1 - t0, s * (d1 - d0)])
      F.sheet(Math.ceil(h / 0.34), 1, point(false), col, () => [s * (d1 - d0), t1 - t0, 0])
    }
  }
}
const BASE = [[0, 0.036], [0.024, 0.036], [0.036, 0.022], [0.2, 0.022], [0.206, 0.031], [0.224, 0.031], [0.24, 0.018], [0.256, 0.014], [0.268, 0]]
// Every frame has two raised ribs with a groove between them.
export const FRAME = [[0, 0], [0, 0.013], [0.007, 0.02], [0.016, 0.02], [0.021, 0.009], [0.029, 0.009], [0.034, 0.02], [0.043, 0.02], [0.048, 0.008], [0.056, 0]]
const CROWN = [[-0.31, -0.02], [-0.31, 0.013], [-0.298, 0.021], [-0.28, 0.021], [-0.272, 0.033], [-0.254, 0.035], [-0.245, 0.047], [-0.205, 0.055], [-0.155, 0.078], [-0.105, 0.12], [-0.07, 0.168], [-0.058, 0.186], [-0.022, 0.19], [-0.022, 0]]
// The bolder moulding around the wide panels.
export const FRAMEWIDE = [[0, 0], [0, 0.014], [0.009, 0.023], [0.022, 0.023], [0.028, 0.01], [0.038, 0.01], [0.044, 0.026], [0.057, 0.026], [0.063, 0.014], [0.074, 0.012], [0.082, 0.004]]
// Inside a slim panel, a fine raised line whose corners step inward.
function notched(F, u0, u1, z0, z1, face, col, cut = 0.032) {
  if (u1 - u0 < 3 * cut || z1 - z0 < 3 * cut) return
  const n = cut,
    path = [[u0 + n, z0], [u1 - n, z0], [u1 - n, z0 + n], [u1, z0 + n], [u1, z1 - n], [u1 - n, z1 - n], [u1 - n, z1], [u0 + n, z1], [u0 + n, z1 - n], [u0, z1 - n], [u0, z0 + n], [u0 + n, z0 + n]],
    out = path.map(([u, z], i) => {
      const [p, q] = path[(i + 1) % 12]
      return [Math.sign(q - z), -Math.sign(p - u)]
    }),
    edge = (i, t) => {
      const [a, b] = [out[(i + 11) % 12], out[i % 12]]
      return [path[i % 12][0] + t * (a[0] + b[0]), path[i % 12][1] + t * (a[1] + b[1])]
    }
  times(12, (i) => {
    const long = Math.max(1, Math.ceil(Math.hypot(path[(i + 1) % 12][0] - path[i][0], path[(i + 1) % 12][1] - path[i][1]) / 0.5))
    for (const s of sides)
      F.sheet(long, 1, (k, j) => {
        const t = s * 0.0055 * (1 - j),
          [a, b] = [edge(i, t), edge(i + 1, t)]
        return [a[0] + (b[0] - a[0]) * k, face + 0.0085 * j, a[1] + (b[1] - a[1]) * k]
      }, col, () => [s * out[i][0] * 0.0085, 0.0055, s * out[i][1] * 0.0085])
  })
}
// Panelling above the chair rail, after the hallway reference: wide panels lined in color,
// each picture centred in its own, with a slim white panel behind every sconce.
const BETWEEN = 0.1,
  SLIM = 0.4
function layout(a, b, list, name) {
  const panels = [],
    gaps = list.filter((f) => f.kind === 'gap')
  let free = [[a + 0.1, b - 0.1]]
  for (const f of gaps) {
    const [lo, hi] = [f.u - f.w / 2 - 0.05, f.u + f.w / 2 + 0.05]
    free = free.flatMap(([m, n]) => (hi <= m || lo >= n ? [[m, n]] : [[m, lo], [hi, n]]))
  }
  const fill = (lo, hi) => {
    const len = hi - lo
    if (len < 0.24) return
    if (len < 0.72) return void panels.push([lo, hi, false])
    const pair = SLIM + 2 * BETWEEN,
      k = Math.max(1, Math.round((len + pair) / (1.4 + pair))),
      w = (len - (k - 1) * pair) / k
    times(k, (i) => {
      const p = lo + i * (w + pair)
      panels.push([p, p + w, true])
      if (i + 1 < k) panels.push([p + w + BETWEEN, p + w + BETWEEN + SLIM, false])
    })
  }
  for (const [m, n] of free) {
    if (n - m < 0.2) continue
    const items = []
    for (const f of list.filter((f) => f.kind === 'art' || f.kind === 'stile').sort((p, q) => p.u - q.u)) {
      if (f.u < m || f.u > n) continue
      const art = f.kind === 'art',
        half = art ? f.w / 2 : 0.09,
        last = items.at(-1)
      if (art && last?.art && f.u - half - last.hi < 0.3) last.hi = Math.max(last.hi, f.u + half)
      else items.push({ art, lo: f.u - half, hi: f.u + half })
    }
    // Clear space on each side of an item, shared with its neighbour.
    const want = 0.13
    items.forEach((t, i) => {
      const side = (o, d) => {
        if (!o) return d
        const s = d - BETWEEN
        return t.art === o.art ? s / 2 : t.art ? s - Math.min(want, s / 2) : Math.min(want, s / 2)
      }
      t.l = side(items[i - 1], t.lo - (items[i - 1]?.hi ?? m))
      t.r = side(items[i + 1], (items[i + 1]?.lo ?? n) - t.hi)
    })
    let from = m
    items.forEach((t, i) => {
      const room = Math.min(t.l, t.r)
      if (t.art && room < 0.02) problems.push(`${name}: a picture ${(t.hi - t.lo).toFixed(2)} wide at ${((t.lo + t.hi) / 2).toFixed(2)} has ${room.toFixed(2)} clear`)
      // Take in the whole bay unless another panel would fit beside the picture.
      const ext = t.art ? (Math.max(t.l, t.r) - Math.min(room, 0.3) - BETWEEN > 0.24 ? Math.min(room, 0.3) : room) : Math.min(room, want),
        [p, q] = [t.lo - ext, t.hi + ext]
      fill(from, p - BETWEEN)
      if (ext > 0.01) panels.push([p, q, t.art])
      from = q + BETWEEN
      if (i + 1 === items.length) fill(from, n)
    })
    if (!items.length) fill(m, n)
  }
  return { panels, gaps }
}
function lined(F, a, b, face, col, recesses, top) {
  // The facing itself, cut away behind each niche so that it is truly recessed.
  const slab = (u0, u1, z0, z1) => u1 - u0 > 0.002 && z1 - z0 > 0.002 && F.box((u0 + u1) / 2, (face + 0.08) / 2, (z0 + z1) / 2, u1 - u0, face - 0.08, z1 - z0, col)
  let from = a
  for (const r of recesses.sort((p, q) => p.u - q.u)) {
    const { u, half, base, spring, rise } = r
    slab(from, u - half, 0, top)
    slab(u - half, u + half, 0, base)
    const over = (i) => spring + rise * Math.sqrt(Math.max(0, 1 - (Math.min(1, Math.max(0, i)) * 2 - 1) ** 2))
    F.sheet(40, 4, (i, j) => [u + (i * 2 - 1) * half, face, over(i) + (top - over(i)) * j], col, () => [0, 1, 0])
    from = u + half
  }
  slab(from, b, 0, top)
}
// The layered wainscot of the whole house, after the staircase reference: a tall
// plain base with a stepped cap, flat panels set back in a stepped moulding, and a
// chair rail built up in three layers. White on taupe walls, one colour in green rooms.
const PANEL = [[0, 0.02], [0, 0.031], [0.007, 0.037], [0.015, 0.037], [0.02, 0.022], [0.027, 0.022], [0.032, 0.031], [0.04, 0.031], [0.045, 0.014], [0.055, 0.004]]
const LAYERBASE = [[0, 0.036], [0.15, 0.036], [0.156, 0.047], [0.173, 0.047], [0.181, 0.036], [0.198, 0.032], [0.206, 0.025], [0.224, 0.02]]
const LAYERRAIL = [[0.903, 0.02], [0.903, 0.029], [0.911, 0.035], [0.921, 0.035], [0.929, 0.026], [0.946, 0.026], [0.954, 0.04], [0.966, 0.046], [0.974, 0.064], [0.994, 0.067], [1.001, 0.06], [1.003, 0.044], [1.003, 0]]
export function wainscot(F, a, b, face, top = 0.925, col = whiteTrim, spans) {
  const plate = (u0, u1, z0, z1, d) => u1 - u0 > 0.004 && F.sheet(Math.max(1, Math.ceil((u1 - u0) / 0.34)), 1, (i, j) => [u0 + (u1 - u0) * i, face + d, z0 + (z1 - z0) * j], col, () => [0, 1, 0])
  const [low, high] = [0.325, top - 0.09],
    gap = 0.11
  let list = spans?.filter(([m, n]) => m >= a - 0.001 && n <= b + 0.001).sort((p, q) => p[0] - q[0])
  if (!list) {
    const [lo, hi] = [a + 0.1, b - 0.1]
    list = hi - lo > 0.16 ? [[lo, hi]] : []
  }
  list = list.flatMap(([m, n]) => {
    const k = Math.max(1, Math.round((n - m + gap) / (spans ? 1.95 : 0.92))),
      w = (n - m - (k - 1) * gap) / k
    return Array.from({ length: k }, (_, i) => [m + i * (w + gap), m + i * (w + gap) + w])
  })
  for (const [u, s] of [[a, -1], [b, 1]]) F.sheet(1, 1, (i, j) => [u, face + 0.02 * i, 0.2 + (top - 0.2) * j], col, () => [s, 0, 0])
  if (!list.length) return void plate(a, b, 0.2, top, 0.02)
  plate(a, b, 0.2, low, 0.02)
  plate(a, b, high, top, 0.02)
  let from = a
  for (const [m, n] of list) {
    plate(from, m, low, high, 0.02)
    ring(F, m, n, low, high, face, PANEL, col)
    plate(m + 0.053, n - 0.053, low + 0.053, high - 0.053, 0.004)
    notched(F, m + 0.098, n - 0.098, low + 0.098, high - 0.098, face + 0.004, col)
    from = n
  }
  plate(from, b, low, high, 0.02)
}
export const hallBase = (F, a, b, face, col = whiteTrim) => sweep(F, a, b, 0, face, LAYERBASE, col)
export const hallRail = (F, a, b, face, col = whiteTrim) => sweep(F, a, b, 0, face, LAYERRAIL, col)
// A row of small dentil blocks beneath the cove of the crown.
function dentils(F, a, b, top, face, col) {
  const n = Math.floor((b - a - 0.03) / 0.07),
    from = (a + b) / 2 - ((n - 1) * 0.07) / 2,
    [z0, z1, d0, d1] = [top - 0.243, top - 0.2, face + 0.046, face + 0.082]
  times(Math.max(0, n), (i) => {
    const [p, q] = [from + i * 0.07 - 0.02, from + i * 0.07 + 0.02]
    F.sheet(1, 1, (i, j) => [p + (q - p) * i, d1, z0 + (z1 - z0) * j], col, () => [0, 1, 0])
    F.sheet(1, 1, (i, j) => [p + (q - p) * i, d0 + (d1 - d0) * j, z0], col, () => [0, 0, -1])
    for (const [u, s] of [[p, -1], [q, 1]]) F.sheet(1, 1, (i, j) => [u, d0 + (d1 - d0) * i, z0 + (z1 - z0) * j], col, () => [s, 0, 0])
  })
}
// In the hallways the crown stands clear of the ceiling and hides a line of warm light.
const LIP = [[-0.022, 0.19], [0.022, 0.19], [0.022, 0.176], [-0.02, 0.176]],
  strip = material('fff0d4', 4)
function hallCove(F, a, b, face) {
  const top = 3.66
  sweep(F, a, b, top, face, CROWN, whiteTrim)
  dentils(F, a, b, top, face, whiteTrim)
  sweep(F, a, b, top, face, LIP, whiteTrim)
  F.box((a + b) / 2, face + 0.09, top - 0.012, b - a, 0.05, 0.012, strip)
  const n = Math.max(1, Math.round((b - a) / 0.6)),
    // Daylight fills the Welcome Gallery, so its hidden light is stronger.
    power = F.spot((a + b) / 2, face)[1] > 32 ? 1.1 : 0.4
  times(n, (i) => F.light(a + ((i + 0.5) * (b - a)) / n, face + 0.1, top + 0.05, power, 1.5))
}
// A concealed door for the staff. The base, chair rail and paneling run straight across it, so only
// two fine joints show. `pull` adds a small flush brass catch. `paint` matches a room whose millwork
// is not white, and `papered` carries the wallpaper over the door in place of the upper frame.
export function hiddenDoor(F, u, face, { w = 1.06, field = roomField, pull = false, head = 3.27, paint = whiteTrim, joint = material('8f8b7e', 6), papered = false } = {}) {
  feature(F, 'gap', u, face, w, 0, head)
  const [a, b] = [u - w / 2 + 0.0025, u + w / 2 - 0.0025]
  F.box(u, face, 1.66, w + 0.004, 0.002, 3.3, joint)
  F.box(u, face + 0.001, 1.66, b - a, 0.003, 3.3, papered ? field : paint)
  hallBase(F, a, b, face, paint)
  hallRail(F, a, b, face, paint)
  wainscot(F, a, b, face, 0.925, paint, [[a + 0.09, b - 0.09]])
  const [m, n] = [a + 0.09, b - 0.09]
  if (!papered) {
    F.sheet(3, 6, (i, j) => [m + 0.03 + (n - m - 0.06) * i, face + 0.0055, 1.13 + (head - 1.16) * j], field, () => [0, 1, 0])
    ring(F, m, n, 1.1, head, face + 0.004, FRAMEWIDE, paint)
  }
  if (pull) F.box(b - 0.045, face + 0.0055, 1.2, 0.022, 0.005, 0.09, material('cbb584', 3))
}
// The paint above the chair rail in every hallway.
export const hallPaint = material('e8ddc9', 6)
// The color inside the wide panels: a warm straw in the hallways, taupe in the rooms.
export const hallField = material('e5dac6', 6)
const roomField = material('dfd3c1', 6),
  suiteField = material('b3bd9b', 6)
export function whitenWalls() {
  // Runs on one wall face join across its doorways, so the wall over each arch is white too.
  const faces = new Map()
  for (const { F, a, b, face, white } of whitened) {
    const [c, s] = [Math.cos(F.turn), Math.sin(F.turn)],
      [x, y] = F.origin,
      along = x * c + y * s,
      depth = y * c - x * s + face,
      key = [c, s, depth].map((k) => (Math.round(k * 50) / 50 + 0).toFixed(2)).join()
    if (!faces.has(key)) faces.set(key, { c, s, depth, spans: [] })
    faces.get(key).spans.push([along + a, along + b, white])
  }
  const areas = []
  for (const f of faces.values()) {
    const spans = f.spans.sort((p, q) => p[0] - q[0])
    spans.forEach(([lo, hi, white], i) => {
      if (!white) return
      const [before, after] = [spans[i - 1], spans[i + 1]],
        reach = (o, gap) => (!o ? 0.3 : gap < 2.8 && o[2] ? gap / 2 + 0.01 : Math.max(0.01, Math.min(0.3, gap / 2 - 0.01)))
      areas.push({ ...f, lo: lo - reach(before, before && lo - before[1]), hi: hi + reach(after, after && after[0] - hi) })
    })
  }
  for (const col of [taupe, hallPaint, suiteGreen, ...new Set(whitened.filter((w) => w.white).map((w) => w.col))])
    repaint(col, whiteTrim, (x, y) =>
      areas.some(({ c, s, depth, lo, hi }) => {
        const [u, d] = [x * c + y * s, y * c - x * s]
        return Math.abs(d - depth - 0.2) < 0.03 && u > lo && u < hi
      }),
    )
}
export const paintHalls = () => {
  repaint(taupe, suiteGreen, inSuite)
  repaint(taupe, hallPaint, inHall)
}
const inFront = (x, y) => y > 35.6 && y < 41.3 && x < 47.3
// One wall in each of these rooms carries the soft sage wallpaper of the front rooms. Rows are
// strips just inside the wall, on the first plan: Wellness Support, the Ritual Suites, the
// Longevity Studio, the Dressing Suite and the Reformer Studio.
const FEATURES = [
  [0, 21.9, 15.4, 22.32],
  [0, 19.2, 15.4, 19.6],
  [0, 16, 0.42, 19.6],
  [0, 9.0, 0.42, 15.95],
  [17.3, 12.75, 40.3, 13.16],
  [0, 6.8, 14, 7.19],
]
const cream = material('f3ebdc', 6)
// Each strip papers only the wall it runs along, not the ends of the walls that meet it. The
// Ritual Suite's paper also turns the corner, around its window.
const onFeature = (x, y, z, up, across) => FEATURES.some(([a, b, c, d]) => x > a && x < c && y > b && y < d && Math.abs(across) > 0.5 === d - b > c - a)
export function paperWalls() {
  // The Concierge and the Boutique share one paper, since each is seen from the other.
  // The Bistro is panelled, not papered.
  repaint(taupe, whiteTrim, (x, y) => y > 35.6 && x > 30)
  repaint(taupe, softDamask, inFront)
  for (const col of [taupe, cream]) repaint(col, softDamask, onFeature)
}
// The Salon's millwork follows the house white unless a color is being tried there.
export const salonMill = material({ green: 'c6ccb9', beige: 'e3d6c0' }[process.env.MILL] ?? 'f0eee4', 16)
export const paintSalon = () =>
  repaint(whiteTrim, salonMill, (x, y, z, up) => x > 40.3 && x < 52.2 && y > 21.5 && y < 33.9 && Math.min(x - 40.3, 52.2 - x, y - 21.5, 33.9 - y) < 0.62 && !(z > 3.7 && up < -0.5) && z < 3.88, true)
// Some window piers run past a cross wall into the next room, so each side carries its own face.
const shared = (x, y) => y < 0.8 && x > 35 && x < 36.6
const skin = (F, a, b, face, col) => F.sheet(Math.ceil((b - a) / 0.3), 9, (i, j) => [a - 0.2 + (b - a + 0.4) * i, face + 0.0025, 0.9 + 2.75 * j], col, () => [0, 1, 0])
// The street wall is finished separately on each side of the glass between the Concierge and the Bistro.
function byGlass(r, [a, b]) {
  const [[p, y], [q]] = [r.F.spot(a, 0), r.F.spot(b, 0)]
  if (y < 41 || (p - 30) * (q - 30) >= 0) return [[a, b]]
  const u = a + ((b - a) * (30 - p)) / (q - p)
  return [[a, u], [u, b]]
}
export function trimWalls() {
  for (const r of runs)
    for (const [a, b, hall] of exposed(r).flatMap((e) => byGlass(r, e)).flatMap(([p, q]) => byHall(r, p, q))) {
      const { F, face, col } = r,
        name = `wall at ${F.origin.map((k) => k.toFixed(1))}`
      const list = feats
        .filter((f) => f.turn === null || same(f.turn, F.turn))
        .map((f) => ({ ...f, spot: local(F, f.x, f.y) }))
        .filter((f) => f.spot[1] > -0.02 && f.spot[1] < (f.kind === 'gap' ? 0.62 : 0.5) && f.spot[0] > a - 0.3 && f.spot[0] < b + 0.3)
        .map((f) => ({ ...f, u: f.spot[0] }))
      if (r.lining) lined(F, a, b, face, col, list.filter((f) => f.recess && f.u > a && f.u < b), r.lining)
      if (r.plain) {
        if (shared(...F.spot((a + b) / 2, 0.6))) skin(F, a, b, face, col)
        whitened.push({ F, a, b, face, col, white: false })
        sweep(F, a, b, 0, face, BASE.slice(0, 4).concat([[0.21, 0]]), trimOf(col))
        continue
      }
      const paint = trimOf(col)
      if (r.sill) {
        hallBase(F, a, b, face, paint)
        wainscot(F, a, b, face, 0.85, paint)
        continue
      }
      const tall = list.filter((f) => f.kind === 'gap' && f.z0 < 0.95)
      let low = [[a, b]]
      for (const f of tall) low = low.flatMap(([m, n], _, __, half = (f.low ?? f.w) / 2) => (f.u + half <= m || f.u - half >= n ? [[m, n]] : [[m, f.u - half], [f.u + half, n]].filter(([p, q]) => q - p > 0.03)))
      const bare = r.bare || b - a < 0.5,
        [cx, cy] = F.spot((a + b) / 2, 0.6),
        papered = col === salonPaper || col === powderPaper || (!r.own && !r.paper && !hall && col === taupe && inFront(cx, cy) && !(cx > 30)) || ((col === taupe || col === cream) && onFeature(...F.spot((a + b) / 2, face + 0.15), 0, 0, Math.sin(F.turn))),
        white = !papered && !r.paper && !r.scene && paint !== col
      whitened.push({ F, a, b, face, col, white })
      if (white && !hall && ((inFront(cx, cy) && [a, b].some((u) => Math.abs(F.spot(u, 0)[0] - 30) < 0.3)) || shared(cx, cy))) skin(F, a, b, face, whiteTrim)
      const { panels, gaps } = bare || papered ? { panels: [], gaps: [] } : layout(a, b, list, name)
      // In the rooms the lower panels line up with the frames above them.
      const below = bare || papered ? undefined : panels.concat(gaps.filter((f) => f.z0 >= 0.95 && f.u - f.w / 2 > a && f.u + f.w / 2 < b).map((f) => [f.u - f.w / 2 + 0.04, f.u + f.w / 2 - 0.04]))
      for (const [m, n] of low) {
        hallBase(F, m, n, face, paint)
        if (r.bare || r.scene || col === nailSage) continue
        hallRail(F, m, n, face, paint)
        wainscot(F, m, n, face, 0.925, paint, below)
      }
      if (r.scene) {
        // A mural runs unbroken from the baseboard to the crown.
        F.sheet(Math.max(2, Math.ceil((b - a) / 0.16)), 20, (i, j) => [a + (b - a) * i, face + 0.004, 0.2 + 3.42 * j], r.scene, () => [0, 1, 0])
        continue
      }
      // Papered from the chair rail to the crown.
      if (bare || papered) continue
      if (col === nailSage) {
        for (const [m, n, wide] of panels) ring(F, m, n, 0.34, 3.27, face, wide ? FRAMEWIDE : FRAME, paint)
        // A low panel sits beneath each window or mirror.
        for (const f of gaps) if (f.z0 >= 0.95 && f.u - f.w / 2 > a - 0.02 && f.u + f.w / 2 < b + 0.02) ring(F, f.u - f.w / 2 + 0.06, f.u + f.w / 2 - 0.06, 0.34, f.z0 - 0.12, face, FRAMEWIDE, paint)
        continue
      }
      // Under the Boutique's transoms the panels stop at a slim rail.
      const low_ = list.some((f) => f.kind === 'cap'),
        head = low_ ? 2.72 : hall ? 3.22 : 3.27,
        // The Rear Gallery is papered inside its panels, so its white millwork frames the pattern.
        inside = inSuite(cx, cy) ? suiteField : cy > 35.6 && cx > 30 ? null : hall && cy < 8.9 && cy > 7.2 ? greenDamask : hall ? hallField : paint === col ? null : roomField
      if (low_) sweep(F, a, b, 2.765, face, [[0, 0], [0, 0.014], [0.012, 0.022], [0.026, 0.022], [0.036, 0.01], [0.04, 0]], paint)
      for (const [m, n, wide] of panels) {
        const paper = r.paper && softDamask
        if (typeof r.paper === 'function') r.paper(F, m + 0.03, n - 0.03, 1.15, 3.24, face)
        else if (paper) F.sheet(Math.ceil((n - m) / 0.34), 6, (i, j) => [m + 0.03 + (n - m - 0.06) * i, face + 0.004, 1.15 + 2.09 * j], paper, () => [0, 1, 0])
        else if (wide && inside) F.sheet(Math.ceil((n - m) / 0.34), 6, (i, j) => [m + 0.03 + (n - m - 0.06) * i, face + 0.005, 1.13 + (head - 1.16) * j], inside, () => [0, 1, 0])
        ring(F, m, n, 1.1, head, face, wide ? FRAMEWIDE : FRAME, paint)
        if (!wide) notched(F, m + 0.094, n - 0.094, 1.194, head - 0.094, face + 0.0025, paint)
      }
    }
  for (const r of crowns)
    for (const [a, b, hall] of exposed(r).flatMap(([p, q]) => byHall(r, p, q))) {
      if (hall && !r.plain) {
        hallCove(r.F, a, b, r.face)
        continue
      }
      sweep(r.F, a, b, r.top ?? 3.9, r.face, r.plain ? CROWN.slice(6) : CROWN, trimOf(r.col))
      if (!r.plain) dentils(r.F, a, b, r.top ?? 3.9, r.face, trimOf(r.col))
    }
}

// ---- Hall runners ----
const weave = material('eee6d4', 28),
  border = material('959d80', 6),
  piping = material('cbb584', 6)
// A flat-woven runner: small sage herringbone, a green border and one fine gold line.
export function runner(F, u, v, w, d) {
  F.box(u, v, 0.006, w, d, 0.012, border)
  F.box(u, v, 0.0066, w - 0.2, d - 0.2, 0.0125, piping)
  F.box(u, v, 0.0072, w - 0.224, d - 0.224, 0.0129, weave)
}

// ---- Niches ----
const porcelain = material('f7f5ee', 29),
  gilt = material('cbb584', 3)
// A lidded ginger jar in white porcelain, hand painted with green branches.
export function gingerJar(F, u, v, z, k = 1, lid = true, tall = 1) {
  const body = smooth([[0.066, 0], [0.07, 0.012], [0.078, 0.05], [0.112, 0.14], [0.126, 0.205], [0.112, 0.265], [0.07, 0.298], [0.056, 0.305], [0.056, 0.33]], 3)
  F.lathe(u, v, z, [[0, 0.002], [0.064, 0.002], ...body].map(([r, h]) => [r * k, h * k * tall]), porcelain, 24)
  if (!lid) return z + 0.32 * k * tall
  z += 0.33 * k * (tall - 1)
  F.lathe(u, v, z + 0.322 * k, smooth([[0.066, 0], [0.071, 0.012], [0.069, 0.03], [0.05, 0.058], [0.018, 0.072], [0.01, 0.078]], 2).map(([r, h]) => [r * k, h * k]), porcelain, 24)
  F.ball(u, v, z + 0.412 * k, 0.017 * k, 0.017 * k, 0.017 * k, porcelain, 12)
  return z + 0.43 * k
}
