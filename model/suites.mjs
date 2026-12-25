import { paneRows } from './windows.mjs'
import { material, shade, padded, pi } from './mesh.mjs'
import { at, times, sides, vary, smooth, hydrangeas, branches, folded, candle, flacon } from './boutique.mjs'
import { glassVase, cushion } from './bistro.mjs'
import { clad, jar, FACE } from './parlors.mjs'
import { haloArch, cove, pictureLight, underglow, lantern } from './layers.mjs'
import { stack, print } from './hall.mjs'
import { run as panelled, cover, crown, feature, runner, wallNiche, softDamask, suiteGreen } from './millwork.mjs'

// The treatment suites and the two ritual rooms, dressed from their design images:
// oak or taupe joinery, white marble, linen bedding, garden light and hydrangeas.
const oak = material('a58d72', 24),
  // Built-ins in the treatment suites are a warmer, darker wood than the floor.
  builtIn = material('a58d72', 2),
  taupe = material('c3b39c', 6),
  feature_ = suiteGreen,
  // Curtains in the ivory and green herringbone tweed of the Salon chairs.
  tweed = material('f6f0e3', 42),
  plaster = material('f1ece3', 15),
  marble = material('ffffff', 23),
  travertine = material('e2d6c2', 1),
  white = material('f0eee4', 16),
  gloss = material('f7f5f0'),
  brass = material('cbb584', 3),
  agedBrass = material('a58c60', 3),
  sash = material('1e1d1c', 3),
  steel = material('c9ccca', 3),
  linen = material('f6f0e4', 6),
  sheet = material('fcf9f2', 6),
  boucle = material('f3ece0', 6),
  leather = material('eee3d2', 6),
  olive = material('5d6447', 6),
  sage = material('a3ab8c', 6),
  greenHide = material('575c3a', 6),
  cream = material('f3ebdc', 6),
  gold = material('e0c893', 3),
  glazed = material('6b8a62', 26),
  jute = material('d3c3a8', 6),
  dark = material('8f8570'),
  walnut = material('80644a', 2),
  mirror = material('f5f5f0', 21),
  damask = material('f5f2eb', 14),
  clear = material('ffffff', 22),
  water = material('edf3f2'),
  shadeGlow = material('fbe8c8', 4),
  glow = material('fff0d4', 4)
const creamTones = ['f8f5e8', 'efeedd', 'fcfaf2', 'e9ecd6']
const TOP = 3.62

// ---- Soft furnishings ----
// Walks around a rounded rectangle and gives a point with its outward normal.
function outline(w, d, r) {
  const a = w / 2 - r,
    b = d / 2 - r,
    q = (r * pi) / 2,
    runs = [2 * a, q, 2 * b, q, 2 * a, q, 2 * b, q],
    S = runs.reduce((m, n) => m + n)
  const spot = (s) => {
    s = ((s % S) + S) % S
    let k = 0
    while (k < 7 && s > runs[k]) s -= runs[k++]
    if (k === 0) return [-a + s, -b - r, 0, -1]
    if (k === 2) return [a + r, -b + s, 1, 0]
    if (k === 4) return [a - s, b + r, 0, 1]
    if (k === 6) return [-a - r, b - s, -1, 0]
    const t = s / r + ((k - 3) / 2) * (pi / 2) + 0,
      c = [[a, -b], [a, b], [-a, b], [-a, -b]][(k - 1) / 2]
    return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t), Math.cos(t), Math.sin(t)]
  }
  return { S, spot }
}
// Cloth or upholstery over a block: a rounded top edge and sides that hang in soft folds.
function cloth(F, cu, cv, w, d, z0, z1, col, { r = 0.08, edge = 0.05, flare = 0, folds = 0, waves = 26, crown = 0, step = 0.05 } = {}) {
  const { S, spot } = outline(w, d, r),
    straight = z1 - edge - z0,
    L = straight + (edge * pi) / 2,
    n = Math.ceil(S / step)
  F.sheet(n, folds ? 12 : 7, (i, j) => {
    const [x, y, nx, ny] = spot(i * S),
      l = j * L
    let off, z
    if (l < straight) {
      const t = 1 - l / straight
      off = flare * t ** 1.3 + folds * t ** 0.7 * (Math.sin(2 * pi * waves * i) + 0.45 * Math.sin(2 * pi * (waves * 1.5 + 1) * i + 1))
      z = z0 + l
    } else {
      const f = (l - straight) / edge
      off = -edge * (1 - Math.cos(f))
      z = z1 - edge + edge * Math.sin(f)
    }
    return [cu + x + nx * off, cv + y + ny * off, z]
  }, col, (i, j) => {
    const [, , nx, ny] = spot(i * S)
    return [nx, ny, j > 0.9 ? 1 : 0.05]
  })
  const m = Math.min(w, d) / 2,
    clamp = (v, k) => Math.max(-k, Math.min(k, v))
  F.sheet(n, 5, (i, j) => {
    const [x, y, nx, ny] = spot(i * S),
      px = x - nx * edge,
      py = y - ny * edge
    return [cu + px + (clamp(px, w / 2 - m) - px) * j, cv + py + (clamp(py, d / 2 - m) - py) * j, z1 + crown * (1 - (1 - j) ** 2)]
  }, col, () => [0, 0, 1])
}
// A throw or folded sheet lying across the bed, dropping down both sides.
function across(F, cu, v0, v1, { half, top, edge = 0.05, crown = 0.015, lift = 0.012, drop = 0.35, col, ripple = 0.008, fringe = false, slant = 0 }) {
  const h = half + lift,
    flat = h - edge,
    arc = (edge * pi) / 2,
    P = flat + arc + drop
  const spot = (p, v, k = 1) => {
    const a = Math.abs(p),
      s = Math.sign(p) || 1,
      up = lift * k - lift,
      w = v + slant * (p / P)
    if (a < flat) return [cu + p, w, top + lift + up + crown * (1 - (a / flat) ** 2)]
    const f = (a - flat) / edge
    if (a < flat + arc) return [cu + s * (flat + (edge + up) * Math.sin(f)), w, top + lift - edge + (edge + up) * Math.cos(f)]
    const t = (a - flat - arc) / drop
    return [cu + s * (h + up + 0.03 * t + ripple * t * (Math.sin(v * 46) + 0.6 * Math.sin(v * 71 + s))), w, top + lift - edge - t * drop]
  }
  const way = (i) => {
    const p = (i * 2 - 1) * P
    return Math.abs(p) < flat ? [0, 0, 1] : [Math.sign(p), 0, 0.25]
  }
  const n = 52
  F.sheet(n, Math.ceil((v1 - v0) / 0.03), (i, j) => spot((i * 2 - 1) * P, v0 + (v1 - v0) * j), col, way)
  for (const [v, s] of [[v0, -1], [v1, 1]]) F.sheet(n, 1, (i, j) => spot((i * 2 - 1) * P, v, j), shade(col, 0.94), () => [0, s, 0])
  if (fringe)
    times(Math.round((v1 - v0) / 0.017), (i) => {
      const v = v0 + 0.008 + i * 0.017
      for (const s of sides) {
        const p = spot(s * P * 0.999, v)
        F.cord([p, [p[0] + s * 0.004, p[1] + vary(-0.004, 0.004), p[2] - 0.045], [p[0] + s * vary(-0.006, 0.01), p[1] + vary(-0.008, 0.008), p[2] - vary(0.078, 0.095)]], 0.0055, shade(col, vary(0.88, 1.08)), 5, 0.6)
      }
    })
}
function bed(F, cu, head, throwCol) {
  const L = 2.02,
    c = head + L / 2
  F.solid(cu, c, 0.86, L)
  cloth(F, cu, c, 0.8, L, 0.03, 0.69, linen, { r: 0.07, folds: 0.013, flare: 0.03, waves: 34 })
  cloth(F, cu, c + 0.27, 0.84, L - 0.5, 0.31, 0.72, linen, { r: 0.1, edge: 0.06, folds: 0.007, flare: 0.022, waves: 15, crown: 0.02 })
  const over = { half: 0.42, top: 0.72, edge: 0.06, crown: 0.02 }
  across(F, cu, head + 0.5, head + 0.83, { ...over, lift: 0.006, drop: 0.31, col: sheet, ripple: 0.006 })
  across(F, cu, head + 1.12, head + 1.58, { ...over, lift: 0.009, drop: 0.36, col: throwCol, ripple: 0.008, fringe: true, slant: 0.05 })
  F.padded(cu, head + 0.25, 0.775, 0.66, 0.42, 0.18, sheet, 0, 0.42)
}
function curtain(F, u0, u1, v, col = linen, top = 3.2) {
  const w = u1 - u0,
    n = Math.max(3, Math.round(w / 0.085))
  F.sheet(n * 7, 9, (i, j) => {
    const a = 2 * pi * n * i
    return [u0 + w * i + 0.01 * Math.sin(a * 0.5 + 1), v + (0.028 + 0.014 * (1 - j)) * Math.sin(a) + 0.008 * Math.sin(a * 0.37), 0.012 + (top - 0.012) * j]
  }, col, () => [0, 1, 0])
  times(n, (i) => F.lathe(u0 + ((i + 0.25) * w) / n, v, top - 0.006, [[0.017, 0], [0.017, 0.012]], agedBrass, 12))
}

// ---- Joinery ----
// A plain lining over the white room wall, with quiet raised panels if wanted.
function lining(F, a, b, face, col, { panels = 0 } = {}) {
  const mid = (a + b) / 2,
    w = b - a
  F.box(mid, (face + 0.08) / 2, TOP / 2, w, face - 0.08, TOP, col)
  if (!panels) return
  F.box(mid, face + 0.008, 0.08, w, 0.02, 0.16, col)
  F.box(mid, face + 0.01, 0.98, w, 0.024, 0.045, col)
  const each = w / panels
  times(panels, (i) => {
    const u = a + (i + 0.5) * each,
      half = each / 2 - 0.09
    for (const [z0, z1] of [[0.26, 0.86], [1.12, 3.28]]) {
      for (const s of sides) F.box(u + s * half, face + 0.007, (z0 + z1) / 2, 0.026, 0.016, z1 - z0, col)
      for (const z of [z0, z1]) F.box(u, face + 0.007, z, half * 2 + 0.026, 0.016, 0.026, col)
    }
  })
}
function bar(F, u, v, z, w, tall = false) {
  if (tall) F.cord([[u, v + 0.028, z - w / 2], [u, v + 0.028, z + w / 2]], 0.0055, brass, 8)
  else F.cord([[u - w / 2, v + 0.028, z], [u + w / 2, v + 0.028, z]], 0.0055, brass, 8)
  for (const s of sides) F.box(u + (tall ? 0 : (s * w) / 2.6), v + 0.014, z + (tall ? (s * w) / 2.6 : 0), 0.009, 0.028, 0.009, brass)
}
// One door or drawer front. Shaker frames for oak, plain slabs for the taupe rooms.
function front(F, u, z, w, h, v, col, { flat = false, pull = 'bar', reed = false } = {}) {
  w -= 0.006
  h -= 0.006
  if (flat) F.box(u, v + 0.005, z, w, 0.01, h, col)
  else {
    const k = 0.058
    const [pw, ph] = [w - 2 * k, h - 2 * k]
    if (reed) {
      // Upright half-round reeds in place of the flat panel.
      const n = Math.round(pw / 0.026)
      F.sheet(n * 4, 5, (i, j) => [u + (i - 0.5) * pw, v + 0.005 + 0.011 * Math.sqrt(Math.abs(Math.sin(pi * n * i))), z + (j - 0.5) * ph], col, () => [0, 1, 0])
    } else F.sheet(Math.max(6, Math.ceil(pw / 0.05)), Math.max(6, Math.ceil(ph / 0.08)), (i, j) => [u + (i - 0.5) * pw, v + 0.012, z + (j - 0.5) * ph], col, () => [0, 1, 0])
    for (const s of sides) {
      F.box(u + s * (w / 2 - k / 2), v + 0.012, z, k, 0.022, h, shade(col, 1.03))
      F.box(u, v + 0.012, z + s * (h / 2 - k / 2), w - 2 * k, 0.022, k, shade(col, 1.03))
    }
  }
  const f = v + (flat ? 0.01 : 0.023)
  if (pull === 'bar') bar(F, u, f, z + h / 2 - (flat ? 0.07 : 0.029), Math.min(0.2, w * 0.4))
  if (pull === 'left' || pull === 'right') bar(F, u + (pull === 'left' ? -1 : 1) * (w / 2 - 0.03), f, z, 0.32, true)
  if (Array.isArray(pull)) F.ball(u + pull[0] * (w / 2 - 0.03), f + 0.018, z + pull[1] * (h / 2 - 0.09), 0.018, 0.018, 0.018, brass, 10)
}
// A long, solid brass pull on two posts, with ball ends.
export function grandPull(F, u, v, z, len = 0.34, r = 0.0115) {
  F.cord([[u, v + 0.045, z - len / 2], [u, v + 0.045, z + len / 2]], r, brass, 12)
  for (const s of sides) {
    F.ball(u, v + 0.045, z + (s * len) / 2, r * 1.5, r * 1.5, r * 1.5, brass, 12)
    F.cord([[u, v, z + s * (len / 2 - 0.045)], [u, v + 0.045, z + s * (len / 2 - 0.045)]], r * 0.8, brass, 10)
    F.ball(u, v + 0.003, z + s * (len / 2 - 0.045), r * 1.8, 0.005, r * 1.8, brass, 12)
  }
}
function tap(F, u, v, z) {
  F.lathe(u, v, z, [[0.026, 0], [0.026, 0.008], [0.017, 0.012], [0.017, 0.09], [0.012, 0.096]], brass, 18)
  const pts = [[u, v, z + 0.09], [u, v, z + 0.24]]
  times(11, (i) => {
    const a = pi - (i / 10) * pi * 1.02
    pts.push([u, v + 0.075 + 0.075 * Math.cos(a), z + 0.25 + 0.075 * Math.sin(a)])
  })
  pts.push([u, v + 0.15, z + 0.2])
  F.cord(pts, 0.0115, brass, 12)
  F.cord([[u + 0.015, v, z + 0.055], [u + 0.06, v, z + 0.055]], 0.009, brass, 10)
  F.cord([[u + 0.055, v, z + 0.05], [u + 0.062, v, z + 0.115]], 0.005, brass, 8)
}
// Counter with a marble top, an undermount basin and a splash behind it.
function counter(F, u, a, b, v0, depth, col, flat) {
  const mid = (a + b) / 2,
    w = b - a,
    f = v0 + depth,
    basin = (a + b) / 2 - 0.05
  F.solid(u(mid), v0 + depth / 2, w, depth)
  F.box(u(mid), v0 + depth / 2 - 0.03, 0.05, w, depth - 0.06, 0.1, shade(col, 0.72))
  F.box(u(mid), v0 + depth / 2, 0.42, w, depth, 0.64, col)
  F.box(u(mid), f - 0.01, 0.79, w, 0.02, 0.14, col)
  for (const q of [a + 0.01, b - 0.01]) F.box(u(q), v0 + depth / 2, 0.79, 0.02, depth, 0.14, col)
  const cut = [a, a + 0.72, b - 0.8, b]
  for (const k of [0, 2]) {
    const c = (cut[k] + cut[k + 1]) / 2,
      width = cut[k + 1] - cut[k]
    for (const [z, h] of k ? [[0.76, 0.18], [0.53, 0.28], [0.25, 0.28]] : [[0.76, 0.18], [0.39, 0.56]]) front(F, u(c), z, width, h, f, col, { flat })
  }
  const c = (cut[1] + cut[2]) / 2,
    width = cut[2] - cut[1]
  front(F, u(c), 0.76, width, 0.18, f, col, { flat, pull: '' })
  for (const s of sides) front(F, u(c) + (s * width) / 4, 0.39, width / 2, 0.56, f, col, { flat, pull: [-s, 1] })
  // The marble is laid in four pieces around the basin.
  const hole = [0.27, 0.17],
    hv = v0 + depth / 2 + 0.03,
    zt = 0.878,
    out = f + 0.025
  const slab = (q0, q1, p0, p1) => F.box(u((q0 + q1) / 2), (p0 + p1) / 2, zt, q1 - q0, p1 - p0, 0.036, marble)
  slab(a - 0.01, basin - hole[0], v0, out)
  slab(basin + hole[0], b + 0.02, v0, out)
  slab(basin - hole[0], basin + hole[0], v0, hv - hole[1])
  slab(basin - hole[0], basin + hole[0], hv + hole[1], out)
  F.box(u(basin), hv, 0.752, 0.56, 0.36, 0.012, gloss)
  for (const s of sides) {
    F.box(u(basin) + s * 0.275, hv, 0.808, 0.012, 0.36, 0.112, gloss)
    F.box(u(basin), hv + s * 0.175, 0.808, 0.56, 0.012, 0.112, gloss)
  }
  F.lathe(u(basin), hv, 0.758, [[0.022, 0], [0.02, 0.003], [0, 0.003]], brass, 14)
  F.box(u(mid), v0 + 0.011, 0.95, w + 0.03, 0.022, 0.11, marble)
  tap(F, u(basin), v0 + 0.075, 0.896)
  return basin
}
function archMirror(F, u, v, { half = 0.33, base = 1.14, spring = 1.98 } = {}) {
  feature(F, 'gap', u, v, 2 * half + 0.04, base, spring + half)
  F.sheet(4, 5, (i, j) => [u + (i - 0.5) * 2 * half, v + 0.024, base + (spring - base) * j], mirror, () => [0, 1, 0])
  F.sheet(28, 1, (i, j) => [u + Math.cos(i * pi) * half * j, v + 0.024, spring + Math.sin(i * pi) * half * j], mirror, () => [0, 1, 0])
  const pts = [[u - half, v + 0.02, base], [u - half, v + 0.02, spring - 0.2]]
  times(29, (i) => pts.push([u - Math.cos((i / 28) * pi) * half, v + 0.02, spring + Math.sin((i / 28) * pi) * half]))
  pts.push([u + half, v + 0.02, spring - 0.2], [u + half, v + 0.02, base], [u, v + 0.02, base], [u - half, v + 0.02, base])
  F.cord(pts, 0.014, brass, 8)
}
function drumSconce(F, u, v, z = 1.72, power = 0.8) {
  feature(F, 'stile', u, v, 0.1, z - 0.2, z + 0.3)
  F.ball(u, v + 0.008, z, 0.052, 0.012, 0.052, agedBrass, 20)
  F.cord([[u, v, z], [u, v + 0.115, z]], 0.009, brass, 10)
  F.cord([[u, v + 0.115, z - 0.17], [u, v + 0.115, z + 0.11]], 0.0095, brass, 10)
  F.ball(u, v + 0.115, z - 0.17, 0.012, 0.012, 0.012, brass, 10)
  F.lathe(u, v + 0.115, z + 0.1, [[0.082, 0], [0.076, 0.17]], shadeGlow, 30)
  F.lathe(u, v + 0.115, z + 0.1, [[0.083, 0], [0.083, 0.006]], agedBrass, 30)
  F.light(u, v + 0.2, z + 0.2, power, 2.3)
}
// A grand two-arm wall light: a tall shaped brass plate with finials, swept arms and wide pleated shades.
export function grandSconce(F, u, v, z = 1.9, power = 1.1) {
  feature(F, 'stile', u, v, 0.14, z - 0.34, z + 0.4)
  F.padded(u, v + 0.012, z, 0.115, 0.026, 0.5, brass, 0, 0.55)
  F.padded(u, v + 0.03, z, 0.07, 0.024, 0.4, agedBrass, 0, 0.55)
  for (const s of sides) {
    F.lathe(u, v + 0.03, z + (s > 0 ? 0.24 : -0.31), [[0.012, 0], [0.024, 0.02], [0.014, 0.04], [0.008, 0.06], [0, 0.07]], brass, 16)
    // Each arm dips, then climbs to its shade.
    F.cord([[u, v + 0.045, z - 0.1], [u + s * 0.05, v + 0.1, z - 0.165], [u + s * 0.125, v + 0.14, z - 0.165], [u + s * 0.17, v + 0.15, z - 0.1], [u + s * 0.172, v + 0.15, z - 0.02]], 0.0095, brass, 10)
    F.lathe(u + s * 0.172, v + 0.15, z - 0.03, [[0.012, 0], [0.036, 0.012], [0.038, 0.02], [0.014, 0.026], [0.014, 0.1]], brass, 20)
    F.sheet(96, 1, (i, j) => {
      const t = i * 2 * pi,
        r = (0.118 - 0.042 * j) * (1 + 0.022 * Math.cos(t * 24))
      return [u + s * 0.172 + Math.cos(t) * r, v + 0.15 + Math.sin(t) * r, z + 0.06 + 0.2 * j]
    }, shadeGlow, (i) => [Math.cos(i * 2 * pi), Math.sin(i * 2 * pi), 0])
    for (const [r, h] of [[0.119, 0.058], [0.078, 0.258]]) F.lathe(u + s * 0.172, v + 0.15, z + h, [[r, 0], [r + 0.002, 0.004], [r, 0.008]], brass, 32)
  }
  F.light(u, v + 0.24, z + 0.2, power, 2.5)
}
// Black divided-light window onto the garden, with linen curtains on a brass rod.
function gardenWindow(F, daylight, u, half, v, { base = 0.72, top = 2.98, drapes = linen, gather = 0.42, power = 3.4 } = {}) {
  feature(F, 'gap', u, v, 2 * (half + (drapes ? gather + 0.12 : 0.04)), 0, top, { low: 2 * half + 0.14 })
  // The wainscot carries on beneath the sill as one white panel.
  const [apron, wide0] = [base - 0.068, 2 * half + 0.15]
  F.box(u, v - 0.012, apron / 2, wide0, 0.05, apron, white)
  F.box(u, v + 0.02, 0.1, wide0, 0.03, 0.2, white)
  F.box(u, v + 0.017, 0.206, wide0, 0.02, 0.014, white)
  for (const s of sides) {
    F.box(u, v + 0.017, (0.27 + apron - 0.06) / 2 + (s * (apron - 0.33)) / 2, 2 * half - 0.14, 0.014, 0.016, white)
    F.box(u + s * (half - 0.07), v + 0.017, (0.27 + apron - 0.06) / 2, 0.016, 0.014, apron - 0.33, white)
  }
  F.sheet(8, 8, (i, j) => [u + (i - 0.5) * 2 * half, v + 0.006, base + (top - base) * j], daylight, () => [0, 1, 0])
  const mid = (base + top) / 2,
    h = top - base
  for (const s of sides) {
    F.box(u + s * half, v + 0.02, mid, 0.03, 0.05, h + 0.03, sash)
    F.box(u, v + 0.02, mid + (s * h) / 2, 2 * half, 0.05, 0.03, sash)
    // White casing around the slim black frame.
    F.box(u + s * (half + 0.045), v + 0.03, mid + 0.03, 0.06, 0.07, h + 0.12, white)
    if (s > 0) F.box(u, v + 0.03, top + 0.045, 2 * half + 0.03, 0.07, 0.06, white)
  }
  // Upright panes with fine mullions, and slender paired stiles where two leaves meet.
  const wide = half > 0.6,
    count = paneRows(h, wide ? half / 2 : half)
  if (wide) {
    for (const s of sides) {
      F.box(u + s * 0.0125, v + 0.018, mid, 0.021, 0.045, h, sash)
      F.box(u + (s * (half + 0.02)) / 2, v + 0.014, mid, 0.018, 0.024, h, sash)
    }
    F.box(u, v + 0.01, mid, 0.006, 0.02, h, sash)
  } else F.box(u, v + 0.014, mid, 0.018, 0.024, h, sash)
  for (let i = 1; i < count; i++) F.box(u, v + 0.013, base + (h * i) / count, 2 * half, 0.024, 0.018, sash)
  F.box(u, v + 0.045, base - 0.05, 2 * half + (drapes ? -0.12 : 0.16), 0.09, 0.035, white)
  F.light(u, v + 0.75, 1.95, power, 5.2)
  if (!drapes) return
  F.cord([[u - half - gather - 0.06, v + 0.13, 3.235], [u + half + gather + 0.06, v + 0.13, 3.235]], 0.013, brass, 10)
  for (const s of sides) {
    F.ball(u + s * (half + gather + 0.07), v + 0.13, 3.235, 0.024, 0.024, 0.024, brass, 12)
    F.box(u + s * (half + gather - 0.03), v + 0.065, 3.235, 0.014, 0.13, 0.014, brass)
    const [a, b] = [half - 0.09, half + gather]
    curtain(F, s < 0 ? u - b : u + a, s < 0 ? u - a : u + b, v + 0.13, drapes)
  }
}

// ---- Loose pieces ----
function tubChair(x, y, turn, pillow = olive) {
  const F = at(x, y, turn)
  F.solid(0, 0, 0.74, 0.72)
  F.lathe(0, 0.0, 0, [[0.23, 0], [0.25, 0.07]], walnut, 28)
  F.lathe(0, 0.035, 0, smooth([[0.26, 0.06], [0.315, 0.1], [0.325, 0.22], [0.32, 0.36], [0.29, 0.415], [0.2, 0.43], [0, 0.435]], 4), boucle, 36)
  const reach = 2.02,
    curve = (q, k) => Math.sign(q) * Math.abs(q) ** k
  F.sheet(44, 18, (i, j) => {
    const q = Math.max(-1, Math.min(1, i * 2 - 1)),
      a = q * reach,
      end = Math.sqrt(Math.max(0, 1 - Math.abs(q) ** 16)),
      high = 0.765 - 0.17 * Math.abs(q) ** 2.2,
      t = j * 2 * pi,
      rad = 0.325 + 0.075 * end * curve(Math.cos(t), 0.75),
      z = (high + 0.07) / 2 + ((high - 0.07) / 2) * (0.86 + 0.14 * end) * curve(Math.sin(t), 0.5)
    return [Math.sin(a) * rad, -Math.cos(a) * rad + 0.01, z]
  }, boucle, (i, j) => {
    const a = (i * 2 - 1) * reach,
      t = j * 2 * pi
    return [Math.sin(a) * Math.cos(t), -Math.cos(a) * Math.cos(t), Math.sin(t)]
  })
  if (pillow) cushion(F, 0.05, -0.12, 0.4, 0.38, pillow, 0.12, 0.32)
}
function sideTable(F, u, v, flowers = true) {
  F.solid(u, v, 0.42, 0.42)
  F.lathe(u, v, 0, [[0.17, 0], [0.17, 0.014], [0, 0.014]], agedBrass, 36)
  for (const [r, way] of [[0.16, 1], [0.148, -1]])
    F.sheet(24, 3, (i, j) => {
      const a = pi * 0.95 + i * pi * 1.1
      return [u + Math.cos(a) * r, v + Math.sin(a) * r, 0.014 + 0.52 * j]
    }, agedBrass, (i) => {
      const a = pi * 0.95 + i * pi * 1.1
      return [Math.cos(a) * way, Math.sin(a) * way, 0]
    })
  F.lathe(u, v, 0.532, [[0.2, 0], [0.215, 0.006], [0.215, 0.018], [0.208, 0.024], [0, 0.024]], marble, 40)
  if (flowers) glassVase(F, u - 0.03, v - 0.04, 0.556, 0.68, 6)
  votive(F, u + 0.1, v + 0.1, 0.556)
}
function votive(F, u, v, z, k = 1) {
  F.lathe(u, v, z, [[0, 0.004], [0.03 * k, 0.004], [0.03 * k, 0.045 * k], [0, 0.045 * k]], material('fffaf0'), 18)
  F.lathe(u, v, z + 0.045 * k, [[0.002, 0], [0.0065, 0.009], [0.005, 0.02], [0, 0.034]], glow, 8)
  F.lathe(u, v, z, [[0.036 * k, 0], [0.038 * k, 0.004], [0.038 * k, 0.09 * k]], clear, 22)
  F.lathe(u, v, z + 0.089 * k, [[0.038 * k, 0], [0.036 * k, 0.002]], gloss, 22)
}
function caster(F, u, v) {
  F.ball(u, v, 0.032, 0.013, 0.03, 0.03, dark, 12)
  F.tube(u, v, 0.075, 0.009, 0.04, steel, 0.009, 10)
}
function screenHead(F, u, v, z, w, h) {
  const t = 0.3
  F.box(u, v, z, w, 0.03, h, gloss, 0, t)
  F.box(u, v + 0.0155 * Math.cos(t), z + 0.0155 * Math.sin(t), w - 0.05, 0.004, h - 0.06, material('343b40'), 0, t)
}
function wand(F, u, v, z, k = 1) {
  F.lathe(u, v, z, [[0.008, -0.09], [0.013, -0.08], [0.015, 0], [0.019, 0.03], [0.02, 0.05], [0.012, 0.062], [0, 0.064]].map(([r, h]) => [r * k, h * k]), gloss, 16)
  F.lathe(u, v, z - 0.03 * k, [[0.0165 * k, 0], [0.0165 * k, 0.008]], brass, 16)
}
// Slim white trolley for facials, with a small touch screen.
function trolley(x, y, turn) {
  const F = at(x, y, turn)
  F.solid(0, 0, 0.5, 0.42)
  for (const s of sides)
    for (const t of sides) {
      F.cord([[s * 0.21, t * 0.16, 0.09], [s * 0.21, t * 0.16, 0.86]], 0.011, gloss, 10)
      caster(F, s * 0.2, t * 0.15)
    }
  for (const s of sides) F.cord([[s * 0.21, -0.16, 0.86], [s * 0.21, -0.12, 0.905], [s * 0.21, 0.12, 0.905], [s * 0.21, 0.16, 0.86]], 0.011, gloss, 10)
  for (const z of [0.52, 0.8]) F.box(0, 0, z, 0.43, 0.34, 0.022, gloss)
  F.padded(0, 0, 0.29, 0.42, 0.34, 0.36, gloss, 0, 0.12)
  F.box(0, 0.172, 0.3, 0.37, 0.004, 0.003, material('b9bab6'))
  for (const z of [0.21, 0.39]) F.box(0, 0.178, z, 0.1, 0.012, 0.01, steel)
  F.padded(0, -0.02, 0.86, 0.32, 0.25, 0.09, gloss, 0, 0.16)
  screenHead(F, 0, -0.03, 1.01, 0.32, 0.22)
  flacon(F, -0.12, 0.02, 0.531, 0)
  flacon(F, -0.02, 0.03, 0.531, 1)
  F.lathe(0.1, 0.03, 0.531, [[0.035, 0], [0.036, 0.04], [0.034, 0.05], [0, 0.05]], gloss, 20)
  times(2, (i) => {
    const v = 0.05 + i * 0.07
    F.box(0.235, v, 0.86, 0.05, 0.045, 0.02, gloss)
    wand(F, 0.25, v, 0.92)
    F.cord([[0.25, v, 0.83], [0.255, v, 0.6], [0.27, v + 0.01, 0.34], [0.262, v - 0.02, 0.22], [0.235, v - 0.04, 0.3], [0.21, v - 0.05, 0.48]], 0.006, gloss, 8)
  })
}
// Full-size device for the advanced aesthetics suites.
function device(x, y, turn) {
  const F = at(x, y, turn)
  F.solid(0, 0, 0.56, 0.5)
  for (const s of sides) for (const t of sides) caster(F, s * 0.16, t * 0.17)
  F.padded(0, 0, 0.5, 0.44, 0.48, 0.84, gloss, 0, 0.16)
  F.box(0, 0.235, 0.62, 0.3, 0.012, 0.003, material('b9bab6'))
  F.ball(0, 0.238, 0.7, 0.02, 0.006, 0.02, steel, 14)
  F.padded(0, -0.02, 0.92, 0.32, 0.34, 0.06, gloss, 0, 0.3)
  F.tube(0, -0.02, 0.99, 0.03, 0.12, gloss, 0.026, 16)
  screenHead(F, 0, 0, 1.2, 0.4, 0.31)
  F.padded(0.25, 0.06, 0.82, 0.08, 0.12, 0.07, gloss, 0, 0.3)
  wand(F, 0.27, 0.06, 1, 1.9)
  F.cord([[0.27, 0.06, 0.83], [0.285, 0.07, 0.6], [0.31, 0.08, 0.3], [0.29, 0.06, 0.12], [0.255, 0.02, 0.2], [0.24, -0.04, 0.5], [0.22, -0.08, 0.74]], 0.013, material('a9adae'), 10)
}
function stool(F, u, v, seat = sage) {
  F.solid(u, v, 0.36, 0.36)
  times(5, (i) => {
    const a = (i * 2 * pi) / 5
    F.cord([[u, v, 0.1], [u + Math.cos(a) * 0.19, v + Math.sin(a) * 0.19, 0.07]], 0.012, agedBrass, 8)
    F.ball(u + Math.cos(a) * 0.19, v + Math.sin(a) * 0.19, 0.028, 0.024, 0.024, 0.028, dark, 10)
  })
  F.tube(u, v, 0.28, 0.018, 0.36, agedBrass, 0.018, 14)
  F.lathe(u, v, 0.45, smooth([[0.14, 0], [0.178, 0.02], [0.182, 0.05], [0.165, 0.078], [0.1, 0.086], [0, 0.088]], 4), seat, 32)
}
function rug(F, u, v, w, d) {
  const n = Math.round(d / 0.026)
  F.box(u, v, 0.006, w, d, 0.012, jute)
  times(n, (i) => F.box(u, v - d / 2 + ((i + 0.5) * d) / n, 0.0095, w - 0.006, d / n - 0.004, 0.013, shade(jute, vary(0.95, 1.03))))
}
function picture(F, u, v, z, w, h) {
  if (w > 0.4) feature(F, 'art', u, v, w + 0.02, z - h / 2, z + h / 2)
  F.box(u, v + 0.012, z, w, 0.024, h, material('faf6ec'))
  for (const s of sides) {
    F.box(u + (s * w) / 2, v + 0.016, z, 0.022, 0.036, h + 0.022, brass)
    F.box(u, v + 0.016, z + (s * h) / 2, w, 0.036, 0.022, brass)
  }
  pictureLight(F, u, v + 0.03, z + h / 2 + 0.07, w * 0.55)
  // A pressed fern or olive branch, drawn leaf by leaf.
  const fern = Math.sin(u * 37 + w) > 0,
    k = h * 0.74,
    f = v + 0.027,
    stem = (t) => [u + 0.05 * k * Math.sin(t * 2.2 - 0.6), z - k / 2 + k * t],
    pairs = fern ? 15 : 9
  const leaf = (t, s, len, wide, up) => {
    const [a, b] = stem(t),
      [c, d] = [Math.cos(up) * s, Math.sin(up)]
    F.sheet(7, 2, (i, j) => {
      const q = Math.min(1, Math.max(0, i)),
        side = (j - 0.5) * wide * Math.sin(pi * q ** 0.8) ** 0.8,
        droop = -0.12 * len * i * i
      return [a + c * len * i - d * side, f, b + d * len * i + c * side + droop]
    }, material(['5f7355', '6f8262', '54684d'][Math.floor(t * 31) % 3]), () => [0, 1, 0])
  }
  F.cord([0, 0.2, 0.4, 0.6, 0.8, 0.97].map((t) => [stem(t)[0], f - 0.001, stem(t)[1]]), 0.0022, material('7b6a4c'), 5, 0.5)
  times(pairs, (i) => {
    const t = 0.14 + (0.8 * i) / pairs,
      len = k * (fern ? 0.3 * Math.sin(pi * (0.22 + 0.72 * (1 - t))) : 0.2 * (1.1 - 0.5 * t))
    for (const s of sides) leaf(t + s * 0.012, s, len, fern ? k * 0.045 : len * 0.42, fern ? 0.35 : 0.75)
  })
  leaf(0.95, 1, k * 0.09, k * 0.04, 1.45)
}
function woodTray(F, u, v, z, w, d) {
  F.box(u, v, z + 0.006, w, d, 0.012, oak)
  for (const s of sides) {
    F.box(u, v + (s * d) / 2, z + 0.02, w, 0.01, 0.04, oak)
    F.box(u + (s * w) / 2, v, z + 0.02, 0.01, d, 0.04, oak)
  }
  return z + 0.012
}
function downlight(F, u, v, power = 3) {
  F.tube(u, v, 3.862, 0.07, 0.016, white, 0.07, 24)
  F.tube(u, v, 3.85, 0.05, 0.01, glow, 0.05, 20)
  F.light(u, v, 3.4, power, 5)
}

// ---- The seven treatment rooms ----
// back is the wall behind the head of the bed, dir points from it to the door,
// and c says which side carries the cabinets.
function suite({ x, back, dir, half, c, aesthetic, art, daylight }) {
  const base = dir > 0 ? 0 : pi,
    R = at(x, back, base),
    world = (u, v) => [x + dir * u, back + dir * v],
    depth = 4.8,
    face = aesthetic ? 0.34 : 0.17,
    deep = aesthetic ? 0.48 : 0.56,
    col = aesthetic ? material('f0eee4', 16) : builtIn
  // Cabinet wall, measured from the back corner towards the door.
  const W = at(...world(c * half, 0), base + (c * pi) / 2),
    q = (d) => c * d
  const side = at(...world(-c * half, 0), base - (c * pi) / 2),
    p = (d) => -c * d
  // A tall cabinet closes each end of the wall, with the counter between them.
  const tall = [0.17, 1.0],
    far = [3.83, 4.55],
    run = [1.01, 3.82]
  const span = (F, map, a, b, ...rest) => lining(F, Math.min(map(a), map(b)), Math.max(map(a), map(b)), ...rest)

  const estate = (F, map, a, b, paint = feature_) => {
    panelled(F, map(a), map(b), 0.17, paint, { own: true, lining: TOP })
    cover(F, map(a), map(b))
    crown(F, map(a), map(b), 0.17, paint, { own: true })
  }
  // Green on every wall, above the white wainscot of the hallways.
  estate(R, (u) => u, -half + 0.08, half - 0.08)
  // Only the two westmost suites touch an outside wall, so only they have a window.
  const outer = Math.min(world(-c * half, 0)[0], world(c * half, 0)[0]) < 0.1
  estate(side, p, 0.1, depth)
  cover(W, q(0.08), q(depth))
  crown(W, q(0.1), q(depth), face, feature_, { own: true })
  if (!aesthetic) span(W, q, 0.1, depth, face, feature_)
  else {
    // Lit shelves let into a thicker wall on either side of the mirror.
    const holes = [[1.14, 1.92], [2.82, 3.68]],
      [z0, z1] = [1.16, 3.14]
    const piece = (a, b, lo, hi) => W.box(q((a + b) / 2), (face + 0.08) / 2, (lo + hi) / 2, b - a, face - 0.08, hi - lo, feature_)
    piece(0.1, depth, 0, z0)
    piece(0.1, depth, z1, TOP)
    piece(0.1, holes[0][0], z0, z1)
    piece(holes[0][1], holes[1][0], z0, z1)
    piece(holes[1][1], depth, z0, z1)
    holes.forEach(([a, b], k) => {
      const m = q((a + b) / 2),
        w = b - a
      W.box(m, 0.095, (z0 + z1) / 2, w, 0.03, z1 - z0, softDamask)
      W.box(m, 0.2, z1 - 0.012, w - 0.06, 0.03, 0.012, glow)
      W.light(m, 0.28, z1 - 0.14, 0.42, 1.3)
      W.light(m, 0.3, z0 + 0.7, 0.3, 1.1)
      times(4, (i) => {
        const z = z0 + i * 0.495
        W.box(m, 0.22, z + 0.01, w, 0.24, 0.022, builtIn)
        const top = z + 0.022
        if ((i + k) % 3 === 0) {
          flacon(W, m - 0.17, 0.22, top, 0)
          flacon(W, m - 0.06, 0.23, top, 1)
          flacon(W, m + 0.05, 0.22, top, 0)
          candle(W, m + 0.18, 0.22, top, 0.045, 0.1, { lit: true })
        } else if ((i + k) % 3 === 1) {
          folded(W, m - 0.1, 0.22, top, 4, { w: 0.24, d: 0.2, cols: [sheet, linen] })
          flacon(W, m + 0.13, 0.22, top, 3)
          flacon(W, m + 0.21, 0.21, top, 2)
        } else {
          candle(W, m - 0.15, 0.22, top, 0.05, 0.13, { lit: true })
          hydrangeas(W, m + 0.08, 0.215, top, 0.36, 4, { tones: creamTones })
        }
      })
    })
  }
  // Wardrobes to the ceiling at both ends, with the working counter between.
  const f = face + deep
  for (const [a, b] of [tall, far]) {
    const wide = b - a,
      m = q((a + b) / 2)
    W.solid(m, face + deep / 2, wide, deep)
    W.box(m, face + deep / 2, TOP / 2, wide, deep, TOP, col)
    W.box(m, f + 0.002, 0.05, wide, 0.006, 0.1, shade(col, 0.8))
    for (const s of sides) {
      front(W, m + (s * wide) / 4, 1.86, wide / 2, 1.92, f, col, { flat: aesthetic, pull: s < 0 ? 'right' : 'left' })
      front(W, m + (s * wide) / 4, 3.13, wide / 2, 0.6, f, col, { flat: aesthetic, pull: '' })
    }
    front(W, m, 0.5, wide, 0.78, f, col, { flat: aesthetic })
  }
  const basin = counter(W, q, run[0], run[1], face, deep, col, aesthetic),
    z = 0.896
  // Wallpaper behind the open shelves, from the backsplash to the crown.
  if (!aesthetic) {
    const [a, b] = [q(run[0]), q(run[1])].sort((m, n) => m - n)
    W.sheet(18, 18, (i, j) => [a + (b - a) * i, face + 0.003, 0.95 + 2.72 * j], softDamask, () => [0, 1, 0])
  }
  // The mirror fills two thirds of the height from the counter to the ceiling, clear of the backsplash.
  archMirror(W, q(basin), face, { half: 0.4, base: 1.15, spring: 2.74 })
  pictureLight(W, q(basin), face + 0.03, 3.28, 0.4)
  if (!aesthetic)
    for (const [a, b] of [[run[0] + 0.02, basin - 0.48], [basin + 0.48, run[1] - 0.02]]) {
      // Open wood shelves, each lit from beneath. The top one sits one shelf space below the
      // top of the mirror, so the display and the mirror finish level.
      const m = q((a + b) / 2),
        w = b - a
      times(4, (i) => {
        const h = 1.38 + i * 0.44,
          top = h + 0.0175,
          k = i + (a > basin ? 1 : 0)
        W.box(m, face + 0.12, h, w, 0.24, 0.035, builtIn)
        W.box(m, face + 0.03, h - 0.024, w - 0.08, 0.016, 0.012, glow)
        for (const s of sides) {
          W.light(m + s * w * 0.27, face + 0.15, h - 0.1, 0.3, 1.2)
          W.box(m + s * (w / 2 - 0.1), face + 0.09, h - 0.05, 0.014, 0.18, 0.014, brass)
          W.box(m + s * (w / 2 - 0.1), face + 0.008, h - 0.09, 0.014, 0.014, 0.09, brass)
        }
        if (k % 4 === 0) {
          folded(W, m - w * 0.22, face + 0.13, top, 4, { w: 0.28, d: 0.2, cols: [sheet, linen] })
          for (const s of [0, 1, 2]) flacon(W, m + w * 0.12 + s * 0.085, face + 0.12, top, s % 2)
        } else if (k % 4 === 1) {
          hydrangeas(W, m + w * 0.2, face + 0.12, top, 0.4, 5, { tones: creamTones })
          candle(W, m - w * 0.12, face + 0.12, top, 0.045, 0.12, { lit: true })
          candle(W, m - w * 0.28, face + 0.13, top, 0.045, 0.08, { lit: true })
        } else if (k % 4 === 2) {
          jar(W, m - w * 0.22, face + 0.12, top, 0.9)
          folded(W, m + w * 0.16, face + 0.13, top, 3, { w: 0.28, d: 0.2, cols: [sheet, sheet, linen] })
        } else {
          for (const s of [0, 1, 2]) flacon(W, m - w * 0.3 + s * 0.09, face + 0.12, top, 3 - s)
          jar(W, m + w * 0.22, face + 0.12, top, 0.8, linen)
        }
      })
    }
  // Counter dressing.
  if (aesthetic) {
    const t = woodTray(W, q(1.52), face + 0.2, z, 0.5, 0.2)
    times(3, (i) => flacon(W, q(1.52) - 0.17 + i * 0.1, face + 0.2, t, i === 1 ? 1 : 0))
    votive(W, q(1.52) + 0.17, face + 0.2, t, 1.1)
  } else {
    W.box(q(1.86), face + 0.2, z + 0.009, 0.26, 0.13, 0.018, marble)
    for (const s of sides) flacon(W, q(1.86) + s * 0.055, face + 0.2, z + 0.018, 0)
    votive(W, q(1.6), face + 0.3, z, 1.15)
    folded(W, q(1.36), face + 0.28, z, 3, { w: 0.3, d: 0.22, cols: [sheet, linen] })
  }
  glassVase(W, q(3.3), face + 0.25, z, 0.92, 9)
  if (aesthetic) branches(W, q(3.3), face + 0.25, z + 0.2, 0.5, false)

  const room = half > 2.2,
    centre = -c * (room ? 0.42 : 0.33)
  rug(R, centre, 2.75, room ? 2.6 : 1.75, 2.6)
  bed(R, centre, 1.42, aesthetic ? sage : olive)
  if (aesthetic) {
    // Landscape above the head of the bed, as in the image.
    art(14 - (dir < 0 ? 2 : 0), back + dir * 0.205, 2.3)
    const at0 = dir * (14 - (dir < 0 ? 2 : 0) - x)
    pictureLight(R, at0, 0.24, 3.12, 0.9)
    drumSconce(R, at0 + c * 1.27 * (Math.abs(at0 + c * 1.27) < half - 0.8 ? 1 : -1), 0.17, 1.8)
    device(...world(c * (room ? 1.1 : 0.62), 0.9), base - c * 0.25)
  } else {
    const w = room ? 0.98 : 0.7
    // Two botanical prints over the bed, each with its own light.
    for (const s of sides) picture(R, centre + s * w * 0.53, 0.17, 2.0, w * 0.76, w * 1.16)
    for (const s of sides) drumSconce(R, centre + s * (w + 0.33), 0.17, 1.8)
    trolley(...world(c * (room ? 1.12 : 0.74), 0.88), base - c * 0.2)
  }
  tubChair(...world(-c * (room ? 1.72 : 1.27), 0.98), base + c * -0.42, aesthetic ? sage : olive)
  sideTable(R, -c * (room ? 1.1 : 0.72), 0.62, !aesthetic)
  stool(R, -c * (room ? 1.45 : 1.18), 2.5)
  if (outer) gardenWindow(side, daylight, p(2.75), 0.92, 0.17, { gather: 0.44, drapes: tweed })
  else {
    for (const d of room ? [2.485, 4.03] : [2.485]) picture(side, p(d), 0.17, 2.12, 0.54, 0.84)
    drumSconce(side, p(3.257), 0.17, 1.8)
    cove(side, Math.min(p(0.2), p(depth - 0.1)), Math.max(p(0.2), p(depth - 0.1)), 0.17, feature_, { z: 3.37 })
  }
  // Cove light over the bed, a line of light at the cabinet toe, and quiet downlights.
  cove(R, c > 0 ? -half + 0.2 : -half + face + deep + 0.05, c > 0 ? half - face - deep - 0.05 : half - 0.2, 0.17, feature_, { z: 3.37 })
  underglow(W, q((run[0] + run[1]) / 2), face + deep + 0.004, 0.05, 2.5, { power: 0.2 })
  downlight(R, centre, 1.7, 1.2)
  downlight(R, centre, 3.6, 1.1)
}

// ---- Vichy room ----
// Large pale stone slabs with fine light joints, for the ritual and recovery rooms.
function slabs(x0, x1, y0, y1, n, m) {
  const F = at(0, 0),
    [w, d] = [(x1 - x0) / n, (y1 - y0) / m]
  F.box((x0 + x1) / 2, (y0 + y1) / 2, 0.004, x1 - x0, y1 - y0, 0.008, material('e6e1d6', 17))
  times(n, (i) => times(m, (j) => F.box(x0 + (i + 0.5) * w, y0 + (j + 0.5) * d, 0.007, w - 0.005, d - 0.005, 0.008, shade(material('fdfcf9', 17), vary(0.985, 1)))))
}
function vichy() {
  const F = at(11.55, 16),
    f = 0.5,
    half = 1.45,
    ledge = 0.975,
    spring = 1.72,
    rise = 0.78,
    wide = 2.35
  clad('south', 16, 7.78, 15.32, [], cream)
  clad('north', 19.6, 7.78, 15.32, [], cream)
  clad('west', 7.7, 16.08, 19.52, [[17.9, 1.5]], cream)
  clad('east', 15.4, 16.08, 19.52, [[17.9, 1.5]], cream)
  // Built-in oak towel cabinetry around the green tiled arch.
  F.solid(0, 0.3, wide * 2, 0.4)
  F.box(0, 0.3, 0.05, wide * 2 - 0.02, 0.34, 0.1, shade(oak, 0.72))
  F.box(0, (0.17 + f) / 2, 3.03, wide * 2, f - 0.17, 0.74, oak)
  F.box(0, (0.17 + f) / 2 + 0.01, 3.42, wide * 2 + 0.04, f - 0.13, 0.04, shade(oak, 1.03))
  times(6, (n) => front(F, -wide + ((n + 0.5) * wide * 2) / 6, 3.03, (wide * 2) / 6, 0.68, f, oak, { pull: '' }))
  times(6, (n) => bar(F, -wide + ((n + 0.5) * wide * 2) / 6, f + 0.023, 2.75, 0.2))
  for (const s of sides) {
    const c = s * 1.95
    F.box(c, (0.17 + f) / 2, 0.76, 0.8, f - 0.17, 1.32, oak)
    front(F, c, 0.76, 0.8, 1.3, f, oak, { pull: s < 0 ? 'right' : 'left' })
    F.box(c, 0.19, 2.04, 0.8, 0.02, 1.24, shade(oak, 0.86))
    for (const t of sides) F.box(c + t * 0.38, (0.17 + f) / 2, 2.04, 0.04, f - 0.17, 1.24, oak)
    times(3, (n) => {
      const z = 1.43 + n * 0.41
      F.box(c, (0.17 + f) / 2, z, 0.76, f - 0.18, 0.03, oak)
      folded(F, c, 0.35, z + 0.015, 4, { w: 0.5, d: 0.25, cols: [sheet, linen] })
      F.box(c, f - 0.03, z + 0.388, 0.68, 0.014, 0.01, glow)
      F.light(c, f + 0.1, z + 0.32, 0.22, 1)
    })
  }
  // Drawers under a pale stone ledge.
  F.box(0, (0.17 + f) / 2, 0.52, 3.1, f - 0.17, 0.84, oak)
  times(4, (n) => front(F, -1.55 + (n + 0.5) * 0.775, 0.52, 0.775, 0.8, f, oak))
  F.box(0, (0.17 + f) / 2 + 0.015, 0.955, 3.1, f - 0.14, 0.036, plaster)
  const crown = (u) => spring + rise * Math.sqrt(Math.max(0, 1 - (u / half) ** 2)),
    along = (i) => -half * Math.cos(Math.max(0, Math.min(1, i)) * pi)
  for (const s of sides) F.box(s * 1.506, (0.17 + f) / 2, 1.82, 0.1, f - 0.17, 1.7, oak)
  F.sheet(48, 3, (i, j) => [along(i), f, crown(along(i)) + (2.67 - crown(along(i))) * j], oak, () => [0, 1, 0])
  F.sheet(10, 5, (i, j) => [(i - 0.5) * 2 * half, 0.185, ledge + (spring - ledge) * j], glazed, () => [0, 1, 0])
  F.sheet(40, 6, (i, j) => [Math.cos(i * pi) * half * j, 0.185, spring + Math.sin(i * pi) * rise * j], glazed, () => [0, 1, 0])
  const edge = (i, g, v) => {
    if (i < 0.15) return [-half - g, v, ledge + ((spring - ledge) * i) / 0.15]
    if (i > 0.85) return [half + g, v, ledge + ((spring - ledge) * (1 - i)) / 0.15]
    const a = pi * (1 - (i - 0.15) / 0.7)
    return [(half + g) * Math.cos(a), v, spring + (rise + g) * Math.sin(a)]
  }
  const clip = (i) => Math.max(0, Math.min(1, i))
  F.sheet(72, 2, (i, j) => edge(clip(i), 0, 0.185 + (f + 0.022 - 0.185) * j), white, (i, j, p) => [-p[0], 0, 1.7 - p[2]])
  F.sheet(72, 1, (i, j) => edge(clip(i), 0.075 * j, f + 0.022), white, () => [0, 1, 0])
  F.sheet(72, 1, (i, j) => edge(clip(i), 0.075, f + 0.022 * j), white, (i, j, p) => [p[0], 0, p[2] - 1.7])
  F.light(0, 0.62, 2.3, 0.9, 2.4)
  for (const s of sides) F.light(s * 0.85, 0.6, 1.5, 0.45, 1.7)
  // White urn of greenery, pump bottles on a brass tray, and a candle.
  F.lathe(-0.78, 0.33, ledge, smooth([[0.06, 0], [0.12, 0.06], [0.135, 0.13], [0.1, 0.2], [0.06, 0.235], [0.075, 0.26], [0.062, 0.262], [0.045, 0.23], [0, 0.2]], 4), plaster, 30)
  branches(F, -0.78, 0.35, ledge + 0.17, 0.62, false)
  F.lathe(0.62, 0.33, ledge, [[0, 0.004], [0.15, 0.004], [0.158, 0.014], [0.15, 0.015], [0.14, 0.009], [0, 0.009]], gold, 32)
  for (const s of sides) flacon(F, 0.62 + s * 0.055, 0.33, ledge + 0.01, 0)
  candle(F, 1.05, 0.33, ledge, 0.045, 0.1, { lit: true })
  // Heated wet table on brass pedestals.
  const v = 1.42
  F.solid(0, v, 2.1, 0.8)
  cloth(F, 0, v, 2.12, 0.8, 0.62, 0.785, greenHide, { r: 0.13, edge: 0.065, step: 0.05 })
  F.box(0, v, 0.6, 1.94, 0.64, 0.06, gold)
  for (const s of sides) {
    F.box(s * 0.74, v, 0.32, 0.26, 0.5, 0.52, gold)
    for (const t of sides) F.lathe(s * 0.74 + t * 0.09, v + 0.19, 0, [[0.034, 0], [0.034, 0.014], [0.013, 0.022], [0.013, 0.06]], gold, 16)
  }
  F.box(0, v, 0.17, 1.24, 0.08, 0.07, gold)
  // Rain bar: one column, one long curve, six heads.
  const col = 1.36
  F.solid(col, v, 0.22, 0.22)
  F.lathe(col, v, 0, [[0.13, 0], [0.13, 0.02], [0.06, 0.028], [0.058, 1.18], [0.046, 1.185], [0.04, 1.19]], gold, 32)
  const path = [[col, v, 1.18], [col, v, 1.62]]
  times(10, (i) => {
    const a = ((i + 1) / 10) * (pi / 2)
    path.push([col - 0.3 * (1 - Math.cos(a)), v, 1.62 + 0.3 * Math.sin(a)])
  })
  path.push([0, v, 1.92], [-1.1, v, 1.92])
  times(5, (i) => {
    const a = ((i + 1) / 5) * 0.8
    path.push([-1.1 - 0.2 * Math.sin(a), v, 1.92 - 0.2 * (1 - Math.cos(a))])
  })
  F.cord(path, 0.033, gold, 16)
  for (const h of [0.98, 1.1]) F.cord([[col, v + 0.05, h], [col, v + 0.105, h]], 0.024, gold, 16)
  F.cord([[col, v + 0.1, 0.98], [col, v + 0.1, 0.91]], 0.006, gold, 8)
  times(6, (i) => {
    const u = -0.9 + i * 0.36
    F.lathe(u, v, 1.79, [[0, 0], [0.042, 0], [0.046, 0.006], [0.046, 0.032], [0.022, 0.038], [0.022, 0.1]], gold, 22)
    times(30, (k) => {
      const a = k * 2.4,
        r = 0.038 * Math.sqrt(k / 30)
      F.cord([[u + Math.cos(a) * r, v + Math.sin(a) * r, 1.79], [u + Math.cos(a) * r * 1.5, v + Math.sin(a) * r * 1.5, 1.3], [u + Math.cos(a) * r * 2.1, v + Math.sin(a) * r * 2.1, 0.784]], 0.0017, water, 4)
    })
    times(16, () => {
      const a = vary(0, 2 * pi),
        d = 0.09 * vary(0, 1) ** 0.5
      F.ball(u + Math.cos(a) * d, v + Math.sin(a) * d, 0.785, vary(0.006, 0.022), vary(0.006, 0.022), vary(0.004, 0.012), water, 5)
    })
  })
  F.box(0, 2.0, 0.009, 1.3, 0.09, 0.006, agedBrass)
  times(42, (i) => F.box(-0.63 + i * 0.0307, 2, 0.0115, 0.012, 0.066, 0.006, dark))
  F.cord([[1.0, v + 0.25, 0.6], [1.08, v + 0.22, 0.42], [1.2, v + 0.14, 0.4], [1.31, v + 0.06, 0.56], [1.33, v + 0.05, 0.72]], 0.011, agedBrass, 8)
  // Cream armchair with an olive pillow, and a hibiscus drink on a brass table.
  tubChair(14.62, 16.66, 0.55)
  F.solid(2.62, 1.18, 0.26, 0.26)
  F.lathe(2.62, 1.18, 0, [[0.13, 0], [0.13, 0.012], ...smooth([[0.05, 0.03], [0.018, 0.07], [0.016, 0.2], [0.03, 0.26], [0.016, 0.32], [0.014, 0.46], [0.04, 0.535]]), [0.17, 0.55], [0.17, 0.566], [0, 0.566]], gold, 30)
  F.lathe(2.62, 1.18, 0.568, [[0, 0.004], [0.034, 0.004], [0.036, 0.085], [0, 0.085]], material('a51f35'), 22)
  F.lathe(2.62, 1.18, 0.568, [[0.036, 0], [0.04, 0.115], [0.038, 0.115]], clear, 22)
  // A tall stone urn on the other side.
  F.solid(-3.05, 0.66, 0.46, 0.46)
  jar(F, -3.05, 0.66, 0, 2.7)
  branches(F, -3.05, 0.66, 0.5, 1.35, false)
  for (const s of sides) drumSconce(F, s * 3.05, FACE + 0.03, 1.9)
  // White panelled doors with long brass pulls, and an upholstered bench.
  const far = at(11.55, 19.6, pi)
  far.box(1.9, 0.2, 1.36, 1.42, 0.06, 2.72, white)
  for (const s of sides) {
    front(far, 1.9 + s * 0.31, 1.86, 0.62, 1.5, 0.23, white, { pull: '' })
    front(far, 1.9 + s * 0.31, 0.62, 0.62, 0.92, 0.23, white, { pull: '' })
    far.cord([[1.9 + s * 0.05, 0.3, 0.95], [1.9 + s * 0.05, 0.3, 1.5]], 0.011, gold, 10)
    for (const z of [1.0, 1.45]) far.cord([[1.9 + s * 0.05, 0.25, z], [1.9 + s * 0.05, 0.3, z]], 0.008, gold, 8)
  }
  far.box(1.9, 0.22, 2.74, 1.5, 0.12, 0.07, white)
  const B = at(12.75, 19.19, pi)
  B.solid(0, 0, 1.3, 0.42)
  for (const s of sides) for (const t of sides) B.box(s * 0.58, t * 0.16, 0.2, 0.03, 0.03, 0.4, gold)
  B.box(0, 0, 0.39, 1.22, 0.36, 0.03, gold)
  B.padded(0, 0, 0.45, 1.28, 0.42, 0.11, boucle, 0, 0.2)
  folded(B, 0.36, 0, 0.505, 2, { w: 0.42, d: 0.28, cols: [sheet, linen] })
  for (const u of [-0.8, -1.6]) picture(far, u, FACE + 0.03, 1.95, 0.6, 0.82)
  for (const u of [-0.15, -2.25]) drumSconce(far, u, FACE + 0.03, 1.85)
  cove(far, -3.55, 3.55, FACE, cream, { z: 3.37 })
  F.light(0, 2.3, 0.95, 0.55, 2.4)
  F.light(0, 1.9, 2.7, 1.2, 3.2)
  for (const u of [-1.9, 1.9]) downlight(F, u, 1.9, 1.1)
}

// ---- Japanese head spa ----
function blossom(F, u, v, z, k = 1) {
  times(7, (i) => {
    const a = i * 2.4,
      reach = vary(0.16, 0.42) * k,
      rise = vary(0.4, 0.78) * k,
      bend = vary(-0.05, 0.05)
    const point = (t) => [u + Math.cos(a) * reach * t ** 1.4 + bend * Math.sin(t * 7), v + Math.sin(a) * reach * 0.5 * t ** 1.4, z + rise * t]
    F.cord(times5.map(point), 0.0048 * k, walnut, 5, 0.4)
    times(9, (j) => {
      const s = point(0.35 + j * 0.075),
        w = [s[0] + vary(-0.035, 0.035), s[1] + vary(-0.03, 0.03), s[2] + vary(-0.01, 0.035)]
      F.cord([s, w], 0.002, walnut, 4)
      times(5, (m) => {
        const b = (m * 2 * pi) / 5
        F.ball(w[0] + Math.cos(b) * 0.013, w[1] + Math.sin(b) * 0.009, w[2] + Math.sin(b) * 0.012, 0.0125, 0.009, 0.0125, material('fdf6ee'), 6)
      })
    })
  })
}
const times5 = [0, 0.2, 0.4, 0.6, 0.8, 1]
function headSpa(daylight) {
  const F = at(3.85, 16)
  slabs(0.08, 15.32, 16.08, 19.52, 12, 3)
  clad('south', 16, 0.08, 7.62, [], cream)
  clad('north', 19.6, 0.08, 7.62, [], cream)
  clad('west', 0, 16.08, 19.52, [], cream)
  clad('east', 7.7, 16.08, 19.52, [[17.9, 1.5]], cream)
  const far = at(3.85, 19.6, pi)
  for (const u of [-0.98, 0.98]) picture(far, u, FACE + 0.03, 1.95, 0.56, 0.76)
  const west = at(0, 17.8, -pi / 2)
  gardenWindow(west, daylight, -0.1, 0.86, FACE + 0.055, { drapes: material('8f9a7c', 6), gather: 0.42 })
  // Backlit oak screen.
  const s0 = -2.5,
    w = 1.25
  F.box(s0, 0.19, 1.95, w, 0.03, 3.0, material('f6dfb8', 6))
  for (const s of sides) {
    F.box(s0 + (s * w) / 2, 0.25, TOP / 2, 0.085, 0.16, TOP, oak)
    F.box(s0, 0.25, s < 0 ? 0.42 : 3.4, w, 0.16, s < 0 ? 0.84 : 0.09, oak)
  }
  times(15, (i) => F.box(s0 - 0.525 + i * 0.075, 0.28, 2.1, 0.026, 0.04, 2.54, oak))
  for (const z of [1.02, 1.14, 2.86, 2.98]) F.box(s0, 0.265, z, w - 0.08, 0.03, 0.026, oak)
  F.light(s0, 0.42, 2, 0.5, 2)
  // Low oak cabinets with a travertine top.
  const a = -1.82,
    b = 1.9,
    mid = (a + b) / 2
  F.solid(mid, 0.42, b - a, 0.5)
  F.box(mid, 0.42, 0.45, b - a, 0.5, 0.78, oak)
  F.box(mid, 0.39, 0.04, b - a, 0.44, 0.08, shade(oak, 0.7))
  times(6, (i) => front(F, a + ((i + 0.5) * (b - a)) / 6, 0.46, (b - a) / 6, 0.74, 0.67, oak, { pull: [i % 2 ? -1 : 1, 1] }))
  F.box(mid, 0.43, 0.865, b - a + 0.03, 0.55, 0.05, travertine)
  F.box(mid, 0.185, 0.95, b - a + 0.03, 0.03, 0.12, travertine)
  const z = 0.89
  const t = woodTray(F, -1.3, 0.42, z, 0.5, 0.3)
  folded(F, -1.3, 0.42, t, 3, { w: 0.4, d: 0.24, cols: [sheet, linen] })
  F.lathe(-0.45, 0.42, z, smooth([[0.07, 0], [0.14, 0.09], [0.15, 0.17], [0.11, 0.25], [0.065, 0.285], [0.08, 0.31], [0.066, 0.312], [0.05, 0.28], [0, 0.25]], 4), travertine, 32)
  blossom(F, -0.45, 0.42, z + 0.27, 1.15)
  F.lathe(0.0, 0.46, z, [[0.035, 0], [0.055, 0.03], [0.058, 0.07], [0.05, 0.095], [0.045, 0.09], [0, 0.05]], brass, 26)
  const g = woodTray(F, 0.85, 0.42, z, 0.46, 0.22)
  times(4, (i) => flacon(F, 0.85 - 0.16 + i * 0.105, 0.42, g, [0, 1, 0, 3][i]))
  folded(F, 1.5, 0.42, z, 4, { w: 0.36, d: 0.26, cols: [sheet, linen] })
  drumSconce(F, -3.35, FACE + 0.03, 1.85)
  drumSconce(F, 0.35, FACE + 0.03, 1.85)
  // Reclining station: v runs from the basin to the foot.
  const G = at(3.05, 18.02, -pi / 2)
  rug(at(3.4, 18.02), 0, 0, 3.5, 1.9)
  G.solid(0, -1.02, 0.78, 0.66)
  G.solid(0, 0.35, 0.78, 2.1)
  cloth(G, 0, 0.3, 0.6, 1.5, 0.03, 0.44, leather, { r: 0.12, edge: 0.02 })
  cloth(G, 0, 0.62, 0.76, 1.42, 0.44, 0.61, leather, { r: 0.13, edge: 0.07 })
  for (const v of [0.2, 0.85]) G.box(0, v, 0.6115, 0.62, 0.004, 0.002, shade(leather, 0.8))
  const lean = (v, zc, d, h, wide, tilt, col = leather, power = 0.24) => padded(3.05 + v, 18.02, zc, wide, d, h, col, pi / 2, power, tilt)
  lean(-0.38, 0.655, 0.82, 0.17, 0.74, 0.24)
  lean(-0.6, 0.79, 0.24, 0.1, 0.5, 0.24, shade(leather, 1.03), 0.4)
  across(G, 0, 0.55, 1.05, { half: 0.38, top: 0.61, edge: 0.07, crown: 0, lift: 0.014, drop: 0.34, col: sage, fringe: true, slant: 0.05 })
  const h = -1.02
  G.lathe(0, h, 0, [[0.31, 0], [0.31, 0.07]], brass, 40)
  G.lathe(0, h, 0.07, [[0.3, 0], [0.3, 0.66], [0.28, 0.68]], leather, 40)
  G.lathe(0, h, 0.74, smooth([[0.29, 0], [0.35, 0.05], [0.38, 0.16], [0.39, 0.235], [0.375, 0.25], [0.35, 0.235], [0.31, 0.12], [0.2, 0.05], [0, 0.04]], 4), gloss, 48, 1, 0.86)
  G.padded(0, h + 0.31, 1.0, 0.3, 0.1, 0.07, dark, 0, 0.5)
  const halo = []
  times(33, (i) => {
    const a = (i / 32) * pi
    halo.push([Math.cos(a) * 0.4, h - 0.02, 0.97 + Math.sin(a) * 0.42])
  })
  G.cord([[0.4, h - 0.02, 0.86], ...halo, [-0.4, h - 0.02, 0.86]], 0.021, brass, 14)
  for (const s of sides) G.padded(s * 0.4, h - 0.02, 0.88, 0.06, 0.09, 0.13, brass, 0, 0.4)
  times(26, (i) => {
    const u = -0.2 + i * 0.016,
      top = 0.95 + 0.42 * Math.sqrt(1 - (u / 0.4) ** 2)
    for (const s of sides) G.cord([[u, h - 0.02 + s * 0.008, top], [u * 1.02, h - 0.02 + s * 0.012, 1.1], [u * 1.03, h - 0.02 + s * 0.016, 0.83]], 0.0015, water, 4)
  })
  G.cord([[0.24, h - 0.2, 0.97], [0.24, h - 0.2, 1.06], [0.2, h - 0.17, 1.1], [0.14, h - 0.12, 1.08]], 0.014, steel, 12)
  for (const u of [0.31, 0.13]) G.lathe(u, h - 0.24, 0.95, [[0.016, 0], [0.016, 0.06], [0.021, 0.064], [0.018, 0.08], [0, 0.08]], steel, 16)
  stool(F, -2.45, 2.02)
  tubChair(7.0, 19.0, pi * 0.8, material('8f9a7c', 6))
  F.light(-0.8, 2, 2.6, 1, 3)
  cove(F, -1.8, 3.6, FACE, cream, { z: 3.37 })
  cove(far, -3.6, 3.6, FACE, cream, { z: 3.37 })
  downlight(F, 0.8, 2, 1.2)
  downlight(F, 2.9, 2, 1.1)
}

export { counter, outline, cloth, across, curtain, lining, front, bar, tap, archMirror, drumSconce, gardenWindow, tubChair, sideTable, votive, rug, picture, woodTray, downlight, trolley, slabs }

export function suites({ art, daylight }) {
  times(4, (i) => suite({ x: (i + 0.5) * 3.85, back: 22.3, dir: 1, half: 1.925, c: [1, -1, 1, -1][i], aesthetic: i === 3, art, daylight }))
  times(3, (i) => suite({ x: ((i + 0.5) * 15.4) / 3, back: 33.9, dir: -1, half: 15.4 / 6, c: [-1, 1, -1][i], aesthetic: i === 2, art, daylight }))
  const hall = at(0, 28.14)
  times(4, (i) => downlight(hall, (i + 0.5) * 3.85, 0, 1.7))
  // The quiet passage between the suites: sconces, and flowers at the far end.
  const wall = at(0, 27.24)
  for (const x of [3.85, 7.7, 11.55]) stack(wall, x, 0.077)
  const facing = at(0, 29.04, pi)
  ;[5.13, 10.27].forEach((x, i) => wallNiche(facing, -x, i + 1, haloArch, { back: 0.079, face: 0.075, trim: white }))
  runner(at(0, 0), 7.9, 28.14, 14.4, 1.05)
  const end = at(0, 28.14, -pi / 2)
  end.solid(0, 0.3, 0.9, 0.32)
  end.box(0, 0.3, 0.83, 0.92, 0.34, 0.03, marble)
  end.box(0, 0.3, 0.75, 0.84, 0.28, 0.12, oak)
  for (const s of sides) for (const t of sides) end.box(s * 0.4, 0.3 + t * 0.12, 0.35, 0.035, 0.035, 0.7, oak)
  glassVase(end, 0, 0.3, 0.845, 0.95, 10)
  print(end, 0, 0.09, 2.35, 0.86, 0.56, 1)
  headSpa(daylight)
  vichy()
}
