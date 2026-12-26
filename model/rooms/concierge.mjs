import { material, shade, letterQuads, pi } from '../building/mesh.mjs'
import { at, times, sides, hydrangeas, branches, books } from './boutique.mjs'
import { twinSconce } from './bistro.mjs'
import fs from 'node:fs'

const mark = JSON.parse(fs.readFileSync(new URL('../artwork/logo.json', import.meta.url)))
// The Laurel House logo as a thin overlay: gold initials, bow and rules, ivory laurel and letters.
export function logo(F, u, v, z, high) {
  const k = high / mark.h
  for (const [list, col] of [[mark.gold, material('d9b25f')], [mark.leaf, material('fbf7ea')]])
    for (const [y0, y1, a0, b0, a1, b1] of list)
      F.sheet(1, 1, (i, j) => {
        const [a, b] = [a0 + (a1 - a0) * j, b0 + (b1 - b0) * j]
        return [u + (a + (b - a) * i - mark.w / 2) * k, v, z + (mark.h / 2 - y0 - (y1 - y0) * j) * k]
      }, col, () => [0, 1, 0])
}

// The Concierge and the glass walls it shares with the Boutique and the Bistro.
// All three rooms use the same white windows, green joinery, white marble,
// brass and hydrangeas, because they are always seen together.
const white = material('f0eee4', 16),
  marble = material('ffffff', 23),
  clear = material('ffffff', 22),
  sash = material('7b5d40', 3),
  paint = material('7c806a', 6),
  brass = material('cbb584', 3),
  agedBrass = material('a58c60', 3),
  limestone = material('ebe5da', 1),
  engraved = material('4f4434'),
  chisel = material('fbf4e6'),
  ivory = material('f5f2eb', 6),
  jute = material('d5d5cf', 6),
  sage = material('bdc3ab', 6),
  walnut = material('80644a', 2),
  leather = material('6f5439', 6),
  glow = material('fff0d4', 4)
const CEILING = 3.88

// Raised letters or engraving on any face. toward: 1 faces the room, -1 the far side.
function letters(F, text, u, v, z, cap, col, toward = 1) {
  for (const q of letterQuads(text, cap))
    F.sheet(1, 1, (i, j) => {
      const [a, b] = [q[0], q[2]]
      return [u + toward * (a[0] + (b[0] - a[0]) * i), v, z + a[1] + (b[1] - a[1]) * j]
    }, col, () => [0, toward, 0])
}
// One glazed leaf or fixed light between a and b, divided into even panes.
const ROWS = 6
export function glazed(F, a, b, cols, { frame = sash, slim = frame === sash, base = 0.012, top = CEILING, stile = slim ? 0.028 : 0.045, rail = slim ? 0.045 : 0.13, depth = 0.06, v = 0, along = true, glass = clear, rows = ROWS } = {}) {
  const put = (p, q, z, w, d, h, c) => (along ? F.box(p, q, z, w, d, h, c) : F.box(q, p, z, d, w, h, c))
  const w = b - a,
    mid = (a + b) / 2,
    head = slim ? 0.035 : 0.07,
    fine = slim ? 0.018 : 0.024,
    low = base + rail,
    high = top - head,
    height = top - base
  for (const s of sides) put(mid + (s * (w - stile)) / 2, v, base + height / 2, stile, depth, height, frame)
  put(mid, v, base + rail / 2, w, depth, rail, frame)
  put(mid, v, top - head / 2, w, depth, head, frame)
  for (let i = 1; i < cols; i++) put(a + stile + ((w - 2 * stile) * i) / cols, v, (low + high) / 2, fine, 0.04, high - low, frame)
  for (let i = 1; i < rows; i++) put(mid, v, low + ((high - low) * i) / rows, w - stile, 0.04, fine, frame)
  F.sheet(Math.ceil(w / 0.4), 9, (i, j) => {
    const p = a + 0.02 + (w - 0.04) * i,
      z = low + (high - low) * j
    return along ? [p, v, z] : [v, p, z]
  }, glass, () => (along ? [0, 1, 0] : [1, 0, 0]))
}
export function pull(F, u, v, z = 1.12, tall = 0.62) {
  F.tube(u, v, z, 0.0125, tall, brass, 0.0125, 14)
  for (const s of sides) F.ball(u, v, z + (s * tall) / 2, 0.0145, 0.0145, 0.0145, brass, 10)
}
// Floor-to-ceiling glass between the Concierge and a public room. The pair of
// doors stands open by day and closes the room off outside its hours.
export function glassWall(x, turn, name, flat = false) {
  const F = at(x, 38.45, turn),
    end = 2.55,
    door = 1
  for (const s of sides) {
    F.box(s * 2.663, 0, CEILING / 2, 0.226, 0.17, CEILING, white)
    F.solid(s * 2.663, 0, 0.226, 0.17)
    const from = s < 0 ? -end : door,
      to = s < 0 ? -door : end
    glazed(F, from, to, 3, { frame: white })
    F.box(s * door, 0, CEILING / 2, 0.075, 0.1, CEILING, white)
    F.solid((s * (end + door)) / 2, 0, end - door, 0.1)
    if (flat) {
      // Door leaf, swung all the way back against the fixed glass, clear of the seating.
      const [p, q] = s < 0 ? [-door - 0.98, -door - 0.04] : [door + 0.04, door + 0.98],
        v = 0.135,
        grip = s * (door + 0.925)
      glazed(F, p, q, 2, { v, top: CEILING - 0.05, depth: 0.045, frame: white })
      F.solid((p + q) / 2, 0.12, 0.94, 0.12)
      for (const t of sides) {
        pull(F, grip, v + t * 0.062)
        for (const k of sides) F.box(grip, v + t * 0.035, 1.12 + k * 0.24, 0.012, 0.055, 0.012, brass)
      }
      for (const z of [0.25, 1.35, 2.5, 3.6]) F.tube(s * (door + 0.02), 0.085, z, 0.011, 0.11, brass, 0.011, 10)
      continue
    }
    // Door leaf, folded back at a right angle into the room.
    glazed(F, 0.045, 0.985, 2, { v: s * (door - 0.055), along: false, top: CEILING - 0.05, depth: 0.045, frame: white })
    F.solid(s * (door - 0.055), 0.52, 0.06, 0.94)
    for (const t of sides) {
      pull(F, s * (door - 0.055) + t * 0.062, 0.93)
      for (const k of sides) F.box(s * (door - 0.055) + t * 0.035, 0.93, 1.12 + k * 0.24, 0.055, 0.012, 0.012, brass)
    }
    for (const z of [0.25, 1.35, 2.5, 3.6]) F.tube(s * (door - 0.04), 0.04, z, 0.011, 0.11, brass, 0.011, 10)
  }
  F.box(0, 0, CEILING - 0.025, 2 * door, 0.1, 0.05, white)
  F.box(0, 0, 0.004, 2 * door, 0.1, 0.008, agedBrass)
  letters(F, name, 1.775, -0.036, 1.655, 0.094, brass, -1)
}
// The street entrance: an arched pair of bronze doors between side lights, all under one arch.
export function frontDoor(x, daylight) {
  const F = at(x, 41.3, pi),
    half = 1.25,
    spring = 2.2,
    v = 0.17,
    face = 0.31,
    arch = (u, r = half) => spring + Math.sqrt(Math.max(0, r * r - u * u)),
    round = (n, r, f, col, normal) => F.sheet(n, 1, (i, j) => { const q = i * pi; return f(-Math.cos(q), Math.sin(q), j, r) }, col, normal)
  for (const s of sides) {
    F.box(s * (half + 0.11), 0.17, CEILING / 2, 0.22, 0.34, CEILING, white)
    F.box(s * (half + 0.11), 0.18, 0.15, 0.24, 0.36, 0.3, white)
    // A stepped capital where the arch springs.
    F.box(s * (half + 0.11), 0.18, spring - 0.03, 0.24, 0.37, 0.06, white)
    F.box(s * (half + 0.11), 0.18, spring - 0.075, 0.23, 0.355, 0.03, white)
  }
  // The wall above the arch, its underside, and a moulding that follows the curve.
  F.sheet(64, 6, (i, j) => { const u = -Math.cos(i * pi) * half; return [u, face, arch(u) + (CEILING - arch(u)) * j] }, white, () => [0, 1, 0])
  F.sheet(64, 2, (i, j) => { const q = i * pi; return [-Math.cos(q) * half, 0.1 + (face - 0.1) * j, spring + Math.sin(q) * half] }, white, (i) => [Math.cos(i * pi), 0, -Math.sin(i * pi)])
  for (const [r0, r1, d] of [[half, half + 0.13, 0.358], [half + 0.035, half + 0.115, 0.368], [half + 0.09, half + 0.115, 0.378]]) {
    F.sheet(64, 1, (i, j) => { const q = i * pi, r = r0 + (r1 - r0) * j; return [-Math.cos(q) * r, d, spring + Math.sin(q) * r] }, white, () => [0, 1, 0])
    for (const [r, s] of [[r0, -1], [r1, 1]]) F.sheet(64, 1, (i, j) => { const q = i * pi; return [-Math.cos(q) * r, face + (d - face) * j, spring + Math.sin(q) * r] }, white, (i) => [-Math.cos(i * pi) * s, 0, Math.sin(i * pi) * s])
  }
  F.box(0, 0.35, spring + half + 0.075, 0.17, 0.09, 0.23, white)
  // Bronze: upright bars run up into the arch, and level bars stop at it.
  const R = half - 0.02,
    upright = (u, w, d, z0 = 0.012) => F.box(u, v, (z0 + arch(u, R)) / 2, w, d, arch(u, R) - z0, sash),
    reach = (z) => (z <= spring ? R : Math.sqrt(Math.max(0, R * R - (z - spring) ** 2))),
    level = (z, h, d) => F.box(0, v, z, 2 * reach(z), d, h, sash)
  for (const s of sides) {
    upright(s * (half - 0.018), 0.036, 0.09)
    upright(s * 0.94, 0.05, 0.075)
    upright(s * 0.022, 0.036, 0.075)
    upright(s * 0.49, 0.018, 0.04)
    pull(F, s * 0.036, v + 0.085, 1.14, 0.95)
    for (const k of sides) F.box(s * 0.036, v + 0.06, 1.14 + k * 0.38, 0.012, 0.05, 0.012, brass)
  }
  F.cord(Array.from({ length: 65 }, (_, i) => { const q = (i / 64) * pi; return [-Math.cos(q) * R, v, spring + Math.sin(q) * R] }), 0.028, sash, 10)
  F.box(0, v, 0.12, 2 * R, 0.07, 0.216, sash)
  for (let i = 1; i < 7; i++) level(0.23 + i * 0.4925, 0.018, 0.04)
  F.sheet(16, 12, (i, j) => { const u = (i * 2 - 1) * R; return [u, v, 0.23 + (arch(u, R) - 0.23) * j] }, daylight, () => [0, 1, 0])
  F.box(0, 0.09, spring / 2, 2 * half, 0.02, spring, sash)
  F.box(0, v + 0.03, 0.006, 2 * half, 0.16, 0.012, agedBrass)
  // Coir mat let into the oak floor.
  F.box(0, 0.78, 0.004, 1.9, 0.8, 0.008, agedBrass)
  F.box(0, 0.78, 0.007, 1.86, 0.76, 0.008, material('9c937f', 6))
  F.light(0, 0.6, 2.3, 6.4, 6.8)
}
// Founding members, cut into a limestone wall beside the entrance.
function foundingWall() {
  const F = at(24.86, 41.225, pi),
    w = 1.24,
    top = 3.44,
    face = 0.205
  F.box(0, face / 2, top / 2, w, face, top, limestone)
  F.solid(0, face / 2, w, face)
  for (const [inset, col, lift] of [[0.075, engraved, 0.002], [0.081, chisel, 0.002]]) {
    for (const s of sides) {
      F.box(s * (w / 2 - inset), face, 1.79, 0.005, 2 * lift, 2.9, col)
      F.box(0, face, 1.79 + s * (1.45 + 0.075 - inset), w - 2 * inset, 2 * lift, 0.005, col)
    }
  }
  const cut = (text, z, cap) => {
    letters(F, text, 0.0015, face + 0.002, z - 0.002, cap, chisel)
    letters(F, text, 0, face + 0.004, z, cap, engraved)
  }
  cut('The Founding Circle', 2.86, 0.072)
  ;['ELEANOR WHITFIELD', 'JANE HARROW', 'VICTORIA CRESSWELL', 'THERESA RIDLEY', 'ISABELLE MONROE', 'CHARLOTTE EVERETT', 'CLAIRE LANGFORD', 'HELEN MARSH', 'NATASHA ELLISON', 'WILLA BROOKE', 'OLIVIA PEMBERLEY', 'EDITH KINGSLEY', 'AMELIA FAIRFAX', 'HAZEL WENTWORTH', 'JULIET CARLYLE', 'LILIAN BEAUFORT'].forEach((name, i) =>
    cut(name, 2.6 - i * 0.124, 0.037),
  )
  // A slim brass picture light washes the lettering.
  F.cord([[0, face, 3.33], [0, face + 0.1, 3.36], [0, face + 0.17, 3.31]], 0.008, brass, 8)
  F.box(0, face + 0.17, 3.29, 0.62, 0.045, 0.035, brass)
  F.box(0, face + 0.165, 3.27, 0.56, 0.02, 0.008, glow)
  for (const s of [-0.22, 0.22]) F.light(s, face + 0.34, 3.2, 0.1, 1.6)
}
// Reception desk with rounded ends, raised panels, a brass plinth and a marble top.
export { paint as deskPaint }
export function estateDesk(F, L, r) {
  const arc = pi * r,
    S = 2 * arc + 4 * L
  // Walks around the outline from the back left corner. Returns point and outward normal.
  const edge = (s) => {
    if (s < arc) return [-L, 0, -Math.sin(s / r), -Math.cos(s / r)]
    if (s < arc + 2 * L) return [-L + (s - arc), 0, 0, 1]
    if (s < 2 * arc + 2 * L) return [L, 0, Math.sin((s - arc - 2 * L) / r), Math.cos((s - arc - 2 * L) / r)]
    return [L - (s - 2 * arc - 2 * L), 0, 0, -1]
  }
  const point = (s, off, z) => {
    const [u, v, a, b] = edge(Math.min(Math.max(s, 0), S - 1e-6))
    return [u + a * (r + off), v + b * (r + off), z]
  }
  const out = (s) => {
    const [, , a, b] = edge(Math.min(Math.max(s, 0), S - 1e-6))
    return [a, b, 0]
  }
  const strip = (s0, s1, [o0, z0], [o1, z1], col) => {
    const n = Math.max(1, Math.ceil((s1 - s0) / 0.06)),
      flat = Math.abs(z1 - z0) < 1e-6
    const s = (i) => s0 + (s1 - s0) * i
    F.sheet(n, flat ? 1 : Math.ceil(Math.abs(z1 - z0) / 0.25), (i, j) => point(s(i), o0 + (o1 - o0) * j, z0 + (z1 - z0) * j), col, (i) => {
      const k = out(s(i))
      return flat ? [0, 0, o1 < o0 ? 1 : -1] : [k[0], k[1], o1 < o0 ? 0.3 : o1 > o0 ? -0.3 : 0]
    })
  }
  const run = (profile, col, s0 = 0, s1 = S) => {
    for (let k = 1; k < profile.length; k++) strip(s0, s1, profile[k - 1], profile[k], col)
  }
  run([[0.018, 0.0], [0.018, 0.145], [0.006, 0.152], [-0.03, 0.152]], brass)
  run([[0, 0.15], [0, 0.985]], paint)
  run([[0, 0.17], [0.014, 0.17], [0.014, 0.2], [0, 0.212]], shade(paint, 1.05))
  run([[0, 0.9], [0.012, 0.912], [0.016, 0.932], [0.028, 0.944], [0.032, 0.968], [0.01, 0.985]], shade(paint, 1.05))
  run([[0.02, 0.985], [0.05, 0.985], [0.056, 0.992], [0.056, 1.016], [0.048, 1.026], [0.034, 1.03]], marble)
  F.sheet(Math.ceil(S / 0.08), 4, (i, j) => {
    const p = point(i * S, 0.037, 1.03),
      u = Math.max(-L, Math.min(L, p[0]))
    return [p[0] + (u - p[0]) * j, p[1] * (1 - j), 1.03]
  }, marble, () => [0, 0, 1])
  // Raised mouldings: a panel on each curve and three along the front.
  const panel = (s0, s1) => {
    const [z0, z1] = [0.27, 0.85],
      bead = shade(paint, 1.14)
    const bar = (a, b, c, d) => run([[0, c], [0.016, c + 0.005], [0.016, d - 0.005], [0, d]], bead, a, b)
    bar(s0, s1, z0, z0 + 0.026)
    bar(s0, s1, z1 - 0.026, z1)
    bar(s0, s0 + 0.026, z0, z1)
    bar(s1 - 0.026, s1, z0, z1)
    bar(s0 + 0.045, s1 - 0.045, z0 + 0.045, z0 + 0.053)
    bar(s0 + 0.045, s1 - 0.045, z1 - 0.053, z1 - 0.045)
    bar(s0 + 0.045, s0 + 0.053, z0 + 0.045, z1 - 0.045)
    bar(s1 - 0.053, s1 - 0.045, z0 + 0.045, z1 - 0.045)
  }
  panel(0.2, arc - 0.05)
  if (L > 1) {
    panel(arc + 0.05, arc + 0.62)
    panel(arc + 0.7, arc + 2 * L - 0.7)
    panel(arc + 2 * L - 0.62, arc + 2 * L - 0.05)
  } else panel(arc + 0.03, arc + 2 * L - 0.03)
  panel(arc + 2 * L + 0.05, 2 * arc + 2 * L - 0.2)
  F.solid(0, 0, 2 * (L + r), 2 * r)
}
function desk(cx, cy) {
  const F = at(cx, cy),
    r = 0.43
  estateDesk(F, 1.22, r)
  logo(F, 0, r + 0.005, 0.56, 0.44)

  const z = 1.03
  for (const s of sides) {
    const u = s * 1.27
    F.lathe(u, 0.02, z, [[0.095, 0], [0.095, 0.014], [0.07, 0.026], [0.03, 0.034], [0.022, 0.05], [0.022, 0.4], [0.03, 0.405], [0.03, 0.42], [0.008, 0.43], [0.008, 0.7]], brass, 28)
    F.lathe(u, 0.02, z + 0.42, [[0.215, 0], [0.085, 0.22], [0, 0.221]], glow, 36)
    F.ball(u, 0.02, z + 0.66, 0.017, 0.017, 0.022, brass, 10)
    F.light(u, 0.02, z + 0.44, 0.8, 2.4)
  }
  hydrangeas(F, -0.72, 0, z, 0.92, 10, { tones: ['f7f4ea', 'f3f2e2', 'eef0dc', 'fbf9f1'] })
  branches(F, -0.76, -0.05, z + 0.2, 0.78, false)
  // Brass name plate, leather blotter, pencil cup and a membership register.
  F.box(-0.1, 0.18, z + 0.052, 0.27, 0.014, 0.104, brass, 0, 0)
  F.box(-0.1, 0.165, z + 0.004, 0.27, 0.06, 0.008, brass)
  letters(F, 'concierge', -0.1, 0.1885, z + 0.052, 0.03, material('3c3323'))
  F.box(0.42, 0.02, z + 0.004, 0.6, 0.4, 0.008, leather)
  F.box(0.42, 0.02, z + 0.009, 0.55, 0.35, 0.004, ivory)
  F.box(0.42, 0.226, z + 0.008, 0.6, 0.012, 0.016, brass)
  F.lathe(0.88, 0.12, z, [[0.036, 0], [0.038, 0.1], [0.034, 0.1], [0.034, 0.02], [0, 0.02]], brass, 22)
  times(6, (i) => {
    const a = i * 1.05
    F.cord([[0.88 + 0.01 * Math.cos(a), 0.12 + 0.01 * Math.sin(a), z + 0.02], [0.88 + 0.036 * Math.cos(a), 0.12 + 0.036 * Math.sin(a), z + 0.165 + (i % 3) * 0.012]], 0.0035, agedBrass, 6)
  })
}
// The way into the members' rooms: a painted door to the ceiling on each side of the desk,
// with divided lights above a moulded panel and warm brass hardware. The doors are drawn
// closed, and visitors to the tour walk straight through them.
export function membersDoor(x, hinge, curtained = false) {
  const F = at(x, 35.6),
    half = 0.5,
    top = 3.88
  for (const s of sides) {
    F.box(s * 0.487, 0, top / 2, 0.026, 0.21, top, white)
    F.box(s * 0.462, -0.045, top / 2, 0.026, 0.03, top, white)
    for (const t of sides) {
      F.box(s * 0.555, t * 0.088, top / 2, 0.11, 0.026, top, white)
      F.box(s * 0.599, t * 0.106, top / 2, 0.026, 0.02, top, white)
      F.box(s * 0.514, t * 0.104, top / 2, 0.022, 0.014, top, white)
      F.box(s * 0.556, t * 0.1, 0.16, 0.124, 0.05, 0.32, white)
      F.box(s * 0.556, t * 0.1, 0.335, 0.116, 0.042, 0.03, white)
    }
  }
  F.box(0, 0, top - 0.02, 2 * half, 0.21, 0.04, white)
  F.box(0, 0, 0.004, 2 * half, 0.15, 0.008, agedBrass)
  // The leaf.
  const w = 0.94,
    d = 0.05,
    [lo, hi] = [0.012, top - 0.045],
    stile = 0.105,
    [kick, mid0, mid1, head] = [0.26, 0.86, 0.985, hi - 0.115],
    inner = w - 2 * stile
  for (const s of sides) F.box((s * (w - stile)) / 2, 0, (lo + hi) / 2, stile, d, hi - lo, white)
  for (const [a, b] of [[lo, kick], [mid0, mid1], [head, hi]]) F.box(0, 0, (a + b) / 2, inner, d, b - a, white)
  F.box(0, 0, (kick + mid0) / 2, inner, 0.022, mid0 - kick, white)
  for (const t of sides) {
    const bead = white
    // The face of the panel stops at the bead, so its edges are not lit from inside the frame.
    F.sheet(8, 6, (i, j) => [(i - 0.5) * (inner - 0.06), t * 0.0125, kick + 0.03 + (mid0 - kick - 0.06) * j], white, () => [0, t, 0])
    for (const s of sides) {
      F.box(s * (inner / 2 - 0.013), t * 0.018, (kick + mid0) / 2, 0.026, 0.016, mid0 - kick, bead)
      F.box(0, t * 0.018, (s < 0 ? kick + 0.013 : mid0 - 0.013), inner, 0.016, 0.026, bead)
    }
  }
  const rows = 6
  F.box(0, 0, (mid1 + head) / 2, 0.026, 0.042, head - mid1, white)
  for (let i = 1; i < rows; i++) F.box(0, 0, mid1 + ((head - mid1) * i) / rows, inner, 0.042, 0.026, white)
  F.sheet(3, 9, (i, j) => [(i - 0.5) * inner, 0, mid1 + (head - mid1) * j], clear, () => [0, 1, 0])
  // Behind the glass, a gathered linen panel on a brass rod at top and bottom keeps the hall private.
  if (curtained) {
    const [lo, hi] = [mid1, head]
    for (const t of sides)
      F.sheet(120, 1, (i, j) => [(i - 0.5) * (inner - 0.01), 0.0095 + t * 0.0012 + 0.005 * Math.sin(i * 40 * pi), lo + (hi - lo) * j], material('f1eadb', 6), (i) => {
        const slope = 0.005 * 40 * pi * Math.cos(i * 40 * pi) / (inner - 0.01),
          k = t / Math.hypot(slope, 1)
        return [-slope * k, k, 0]
      })
    for (const z of [lo + 0.025, hi - 0.025]) F.box(0, 0.0165, z, inner, 0.005, 0.008, brass)
  }
  // Lever on a long backplate, ball-tipped hinges and a kick plate, all in brass.
  const lever = -hinge * (w / 2 - 0.052)
  for (const t of sides) {
    F.box(lever, t * 0.029, 1.08, 0.05, 0.008, 0.3, brass)
    F.lathe(lever, t * 0.03, 1.115, [[0.001, -0.02], [0.02, -0.018], [0.02, 0.018], [0.001, 0.02]], brass, 16)
    F.cord([[lever, t * 0.03, 1.115], [lever, t * 0.075, 1.115], [lever + hinge * 0.02, t * 0.083, 1.115], [lever + hinge * 0.125, t * 0.083, 1.118]], 0.0095, brass, 12)
    F.ball(lever + hinge * 0.128, t * 0.083, 1.118, 0.012, 0.012, 0.012, brass, 10)
    F.ball(lever, t * 0.033, 1.0, 0.011, 0.005, 0.011, brass, 12)
    F.box(0, t * 0.0275, 0.135, w - 0.07, 0.005, 0.19, brass)
  }
  for (const z of [0.32, 1.45, 2.55, 3.6]) {
    F.tube(hinge * (w / 2 + 0.003), 0.032, z, 0.011, 0.12, brass, 0.011, 12)
    for (const t of sides) F.ball(hinge * (w / 2 + 0.003), 0.032, z + t * 0.068, 0.011, 0.011, 0.011, brass, 10)
  }
}
function clerkChair(x, y) {
  const F = at(x, y)
  F.solid(0, 0, 0.6, 0.56)
  F.lathe(0, 0, 0, [[0.27, 0.0], [0.27, 0.02], [0.05, 0.06], [0.035, 0.1], [0.035, 0.42]], brass, 28)
  F.padded(0, 0.02, 0.5, 0.56, 0.52, 0.15, ivory, 0, 0.35)
  F.padded(0, -0.23, 0.87, 0.58, 0.12, 0.62, ivory, 0, 0.32)
  for (const s of sides) F.padded(s * 0.29, -0.02, 0.66, 0.08, 0.46, 0.2, ivory, 0, 0.4)
}

export function concierge({ art, tree, daylight }) {
  glassWall(24, pi / 2, 'The Boutique')
  glassWall(30, -pi / 2, 'The Bistro', true)
  frontDoor(27, daylight)
  foundingWall()
  // Everything is centred between the Boutique and the Bistro.
  desk(27, 37.4)
  clerkChair(27.36, 36.45)
  art(27, 35.77)
  const wall = at(27, 35.675)
  for (const s of sides) {
    twinSconce(wall, s * 1.29, 1.98)
    membersDoor(27 + s * 2.13, s)
  }
  tree(29.3, 40.62, 0.78)
  // Pale wool rug with the sage and brass border used in the other two rooms.
  const F = at(27, 39.25)
  F.box(0, 0, 0.007, 3.7, 1.75, 0.012, jute)
  for (const s of sides) {
    F.box(s * 1.76, 0, 0.016, 0.05, 1.61, 0.008, sage)
    F.box(0, s * 0.785, 0.016, 3.57, 0.05, 0.008, sage)
    F.box(s * 1.69, 0, 0.016, 0.014, 1.47, 0.008, brass)
    F.box(0, s * 0.715, 0.016, 3.39, 0.014, 0.008, brass)
  }
}
