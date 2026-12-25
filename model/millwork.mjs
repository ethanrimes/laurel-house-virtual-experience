import { shade, material, pi, repaint } from './mesh.mjs'
import { at, times, sides, smooth, hydrangeas, branches } from './boutique.mjs'

// Traditional estate millwork for every room guests see: a layered
// wainscot, slim framed wall panels above it and a deep coved crown.
// Walls are recorded while the rooms are drawn and trimmed at the very end, once every
// picture, sconce, niche and window is known. Each picture then hangs inside its own
// panel, sconces sit on the stiles, and mouldings stop cleanly beside niches.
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
// kind: art (keeps a panel to itself), stile (a sconce between panels), gap (no upper panel).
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
// The Nail Salon's wallpaper: climbing blush roses and green leaves on ivory, above sage millwork.
export const rosePaper = material('fbf4e8', 51)
export const taupe = material('ddd1c0', 6)
const warm = new Set([taupe, material('c9c5bb', 6), material('f3ebdc', 6), material('f8f4ec', 6), material('dccfbb', 6), material('e0d1b6', 6), material('e8ddc9', 6), material('e8dbc6', 16), salonPaper, suiteGreen])
const sage = material('a3aa97', 6)
export const trimOf = (col) => (warm.has(col) ? whiteTrim : col === rosePaper ? sage : col)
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
function ring(F, u0, u1, z0, z1, face, profile, col) {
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
const FRAME = [[0, 0], [0, 0.012], [0.009, 0.017], [0.015, 0.012], [0.02, 0.009], [0.03, 0.007], [0.036, 0]]
const CROWN = [[-0.31, -0.02], [-0.31, 0.013], [-0.298, 0.021], [-0.28, 0.021], [-0.272, 0.033], [-0.254, 0.035], [-0.245, 0.047], [-0.205, 0.055], [-0.155, 0.078], [-0.105, 0.12], [-0.07, 0.168], [-0.058, 0.186], [-0.022, 0.19], [-0.022, 0]]
const STILE = 0.19
function layout(a, b, list, name) {
  const panels = [],
    gaps = list.filter((f) => f.kind === 'gap'),
    cuts = [...gaps.map((f) => [f.u - f.w / 2 - 0.05, f.u + f.w / 2 + 0.05, f]), ...list.filter((f) => f.kind === 'stile').map((f) => [f.u - STILE / 2, f.u + STILE / 2, null])].sort((p, q) => p[0] - q[0])
  let free = [[a + 0.1, b - 0.1]]
  for (const [lo, hi] of cuts) free = free.flatMap(([m, n]) => (hi <= m || lo >= n ? [[m, n]] : [[m, lo], [hi, n]]))
  for (const [m, n] of free) {
    if (n - m < 0.3) continue
    const arts = list.filter((f) => f.kind === 'art' && f.u > m && f.u < n).sort((p, q) => p.u - q.u)
    const groups = []
    for (const f of arts) {
      const g = [f.u - f.w / 2, f.u + f.w / 2],
        last = groups.at(-1)
      if (last && g[0] - last[1] < 0.4) last[1] = Math.max(last[1], g[1])
      else groups.push(g)
    }
    const fill = (lo, hi) => {
      if (hi - lo < 0.32) return
      const k = Math.max(1, Math.round((hi - lo + STILE) / 1.36)),
        w = (hi - lo - (k - 1) * STILE) / k
      times(k, (i) => panels.push([lo + i * (w + STILE), lo + i * (w + STILE) + w]))
    }
    let from = m
    groups.forEach(([lo, hi], i) => {
      const limit = i + 1 < groups.length ? (hi + groups[i + 1][0]) / 2 - STILE / 2 : n,
        room = Math.min(lo - from, limit - hi)
      if (room < 0.05) problems.push(`${name}: a picture ${(hi - lo).toFixed(2)} wide at ${((lo + hi) / 2).toFixed(2)} has ${room.toFixed(2)} clear`)
      // Keep the picture centred. Take in the whole bay unless another panel would fit beside it.
      const margin = Math.max(lo - from, limit - hi) - 0.16 - STILE > 0.42 ? Math.min(room, 0.2) : room
      const [p, q] = [lo - margin, hi + margin]
      fill(from, p - STILE)
      panels.push([p, q])
      from = q + STILE
      if (i + 1 === groups.length) fill(from, n)
    })
    if (!groups.length) fill(m, n)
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
const PANEL = [[0, 0.02], [0, 0.029], [0.009, 0.033], [0.015, 0.028], [0.019, 0.018], [0.029, 0.016], [0.033, 0.008], [0.038, 0.004]]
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
    const k = Math.max(1, Math.round((n - m + gap) / 0.92)),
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
    plate(m + 0.036, n - 0.036, low + 0.036, high - 0.036, 0.004)
    from = n
  }
  plate(from, b, low, high, 0.02)
}
export const hallBase = (F, a, b, face, col = whiteTrim) => sweep(F, a, b, 0, face, LAYERBASE, col)
export const hallRail = (F, a, b, face, col = whiteTrim) => sweep(F, a, b, 0, face, LAYERRAIL, col)
// In the hallways the crown stands clear of the ceiling and hides a line of warm light.
const LIP = [[-0.022, 0.19], [0.022, 0.19], [0.022, 0.176], [-0.02, 0.176]],
  strip = material('fff0d4', 4)
function hallCove(F, a, b, face) {
  const top = 3.66
  sweep(F, a, b, top, face, CROWN, whiteTrim)
  sweep(F, a, b, top, face, LIP, whiteTrim)
  F.box((a + b) / 2, face + 0.09, top - 0.012, b - a, 0.05, 0.012, strip)
  const n = Math.max(1, Math.round((b - a) / 0.6)),
    // Daylight fills the Welcome Gallery, so its hidden light is stronger.
    power = F.spot((a + b) / 2, face)[1] > 32 ? 1.1 : 0.4
  times(n, (i) => F.light(a + ((i + 0.5) * (b - a)) / n, face + 0.1, top + 0.05, power, 1.5))
}
// The paint above the chair rail in every hallway.
export const hallPaint = material('e8ddc9', 6)
export const paintHalls = () => {
  repaint(taupe, suiteGreen, inSuite)
  repaint(taupe, hallPaint, inHall)
}
const inFront = (x, y) => y > 35.6 && y < 41.3 && x < 47.3,
  inConcierge = (x, y) => inFront(x, y) && x > 24 && x < 30
// One wall in each of these rooms carries the soft sage wallpaper of the front rooms. Rows are
// strips just inside the wall, on the first plan: Wellness Support, the Ritual Suites, the
// Longevity Studio, the Dressing Suite and the Reformer Studio.
const FEATURES = [
  [0, 21.9, 15.4, 22.32],
  [0, 19.2, 15.4, 19.6],
  [0, 9.0, 0.42, 15.95],
  [17.3, 12.75, 40.3, 13.16],
  [0, 6.8, 14, 7.19],
]
const cream = material('f3ebdc', 6)
const onFeature = (x, y) => FEATURES.some(([a, b, c, d]) => x > a && x < c && y > b && y < d)
export function paperWalls() {
  repaint(taupe, greenDamask, inConcierge)
  // In the Bistro the paper is on the wall across from the windows, and the window wall is painted.
  repaint(taupe, hallPaint, (x, y) => inFront(x, y) && x > 30 && y > 38)
  repaint(taupe, softDamask, inFront)
  for (const col of [taupe, cream]) repaint(col, softDamask, onFeature)
}
// The Salon's millwork follows the house white unless a color is being tried there.
export const salonMill = material({ green: 'c6ccb9', beige: 'e3d6c0' }[process.env.MILL] ?? 'f0eee4', 16)
export const paintSalon = () =>
  repaint(whiteTrim, salonMill, (x, y, z, up) => x > 42.1 && x < 54 && y > 21.5 && y < 33.9 && Math.min(x - 42.1, 54 - x, y - 21.5, 33.9 - y) < 0.62 && !(z > 3.7 && up < -0.5) && z < 3.88, true)
export function trimWalls() {
  for (const r of runs)
    for (const [a, b, hall] of exposed(r).flatMap(([p, q]) => byHall(r, p, q))) {
      const { F, face, col } = r,
        name = `wall at ${F.origin.map((k) => k.toFixed(1))}`
      const list = feats
        .filter((f) => f.turn === null || same(f.turn, F.turn))
        .map((f) => ({ ...f, spot: local(F, f.x, f.y) }))
        .filter((f) => f.spot[1] > -0.02 && f.spot[1] < (f.kind === 'gap' ? 0.62 : 0.5) && f.spot[0] > a - 0.3 && f.spot[0] < b + 0.3)
        .map((f) => ({ ...f, u: f.spot[0] }))
      if (r.lining) lined(F, a, b, face, col, list.filter((f) => f.recess && f.u > a && f.u < b), r.lining)
      if (r.plain) {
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
        { panels, gaps } = hall || bare || col === suiteGreen ? { panels: [], gaps: [] } : layout(a, b, list, name)
      // In the rooms the lower panels line up with the frames above them.
      const below = hall || bare || col === suiteGreen ? undefined : panels.concat(gaps.filter((f) => f.z0 >= 0.95 && f.u - f.w / 2 > a && f.u + f.w / 2 < b).map((f) => [f.u - f.w / 2 + 0.04, f.u + f.w / 2 - 0.04]))
      for (const [m, n] of low) {
        hallBase(F, m, n, face, paint)
        if (r.bare || r.scene) continue
        hallRail(F, m, n, face, paint)
        wainscot(F, m, n, face, 0.925, paint, below)
      }
      if (r.scene) {
        // A mural runs unbroken from the baseboard to the crown.
        F.sheet(Math.max(2, Math.ceil((b - a) / 0.16)), 20, (i, j) => [a + (b - a) * i, face + 0.004, 0.2 + 3.42 * j], r.scene, () => [0, 1, 0])
        continue
      }
      // Papered from the chair rail to the crown.
      if (hall || bare || col === salonPaper || col === rosePaper || col === suiteGreen) continue
      for (const [m, n] of panels) {
        const [x, y] = F.spot((m + n) / 2, 0.6),
          paper = r.paper && softDamask
        // The Concierge, Boutique and Bistro are papered from chair rail to crown instead.
        if (!r.own && !r.paper && col === taupe && (inFront(x, y) || inSuite(x, y))) continue
        if ((col === taupe || col === cream) && onFeature(...F.spot((m + n) / 2, face + 0.15))) continue
        if (typeof r.paper === 'function') r.paper(F, m + 0.03, n - 0.03, 1.15, 3.24, face)
        else if (paper) F.sheet(Math.ceil((n - m) / 0.34), 6, (i, j) => [m + 0.03 + (n - m - 0.06) * i, face + 0.004, 1.15 + 2.09 * j], paper, () => [0, 1, 0])
        ring(F, m, n, 1.12, 3.27, face, FRAME, typeof r.paper === 'function' ? whiteTrim : shade(col, 1.03))
      }
    }
  for (const r of crowns)
    for (const [a, b, hall] of exposed(r).flatMap(([p, q]) => byHall(r, p, q))) {
      if (hall && !r.plain) {
        hallCove(r.F, a, b, r.face)
        continue
      }
      sweep(r.F, a, b, r.top ?? 3.9, r.face, r.plain ? CROWN.slice(6) : CROWN, trimOf(r.col))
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
// An arched niche let into the panelling, lit from within, on a moulded sill.
export function wallNiche(F, u, kind, haloArch, { half = 0.43, back = 0.084, face = 0.16, trim, paper, base = 1.06, spring = 2.04 }) {
  const
    rise = half,
    ringed = 0.085,
    deep = back < face ? face - back + 0.07 : 0.19
  feature(F, 'gap', u, face, 2 * (half + ringed) + 0.02, 1, spring + rise + 0.1, back < face ? { recess: true, half: half + 0.02, base: base - 0.01, spring, rise: rise + 0.02 } : {})
  haloArch(F, u, back, { half, base, spring, rise, fill: paper ?? softDamask, trim, ring: ringed, proud: deep, sill: false, power: 0.8, quiet: true })
  const out = back + deep
  // Keystone, imposts and a stepped sill on scrolled brackets.
  F.box(u, out + 0.004, spring + rise + 0.045, 0.085, 0.05, 0.15, trim)
  for (const s of sides) F.box(u + s * (half + ringed / 2), out + 0.004, spring, ringed + 0.03, 0.04, 0.035, trim)
  const reach = out + 0.075
  F.box(u, (back + reach) / 2, base - 0.014, 2 * half + 0.26, reach - back, 0.028, trim)
  F.box(u, (back + reach) / 2 - 0.012, base - 0.04, 2 * half + 0.22, reach - back - 0.024, 0.026, trim)
  if (base < 1.2) for (const s of sides) F.cord([[u + s * (half - 0.04), out - 0.035, base - 0.2], [u + s * (half - 0.04), out - 0.02, base - 0.15], [u + s * (half - 0.04), out + 0.025, base - 0.06]], 0.028, trim, 10)
  // Every jar is narrower than the niche is deep, so it stands fully inside.
  const v = back + 0.012 + Math.min(0.094, (deep - 0.012) / 2)
  if (kind % 3 === 0) {
    // One tall jar between two small ones.
    gingerJar(F, u, v, base, 0.7, true, 1.75)
    for (const s of sides) gingerJar(F, u + s * 0.225, v, base, 0.56, true, 1.1)
  } else if (kind % 3 === 1) {
    gingerJar(F, u, v, base, 0.7, false, 1.35)
    hydrangeas(F, u, v, base + 0.16, 0.6, 7, { vase: false })
  } else {
    gingerJar(F, u - 0.1, v, base, 0.7, false, 1.5)
    branches(F, u - 0.1, v, base + 0.3, 0.42, false)
    gingerJar(F, u + 0.17, v, base, 0.62, true, 1.05)
  }
  F.box(u, back + 0.02, base + 0.006, 2 * half - 0.05, 0.012, 0.01, gilt)
}
