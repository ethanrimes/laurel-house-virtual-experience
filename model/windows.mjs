import { material, pi } from './mesh.mjs'

// Black divided-light windows, one design for the whole house: a black aluminium frame
// about an inch wide, set in a white casing, slender centre stiles and transom, fine
// mullions around upright panes, and an arched head with three radials crossed by a single concentric curve.
export const ironBlack = material('1e1d1c', 3)
const FINE = 0.018,
  casing = material('f0eee4', 16),
  sides = [-1, 1]

// A flat bar w wide along a path, standing from v0 to v1. path and normal take 0 to 1.
function bar(F, path, normal, w, [v0, v1], n, both, col = ironBlack) {
  const off = (i, g) => {
    const [u, z] = path(i),
      [a, b] = normal(i)
    return [u + a * g, z + b * g]
  }
  const face = (v, s) => F.sheet(n, 1, (i, j) => {
    const [u, z] = off(i, (j - 0.5) * w)
    return [u, v, z]
  }, col, () => [0, s, 0])
  face(v1, 1)
  if (both) face(v0, -1)
  for (const s of sides)
    F.sheet(n, 1, (i, j) => {
      const [u, z] = off(i, (s * w) / 2)
      return [u, v0 + (v1 - v0) * j, z]
    }, col, (i) => {
      const [a, b] = normal(i)
      return [s * a, 0, s * b]
    })
}
// Rows that keep every pane a little taller than it is wide.
export const paneRows = (tall, wide) => Math.max(2, Math.round(tall / (wide * 1.12)))
// The sash inside a frame: stiles, rails and mullions between base and head.
export function sashBars(F, half, base, head, { v = [0.04, 0.085], both = false, columns = 4, rail = 0.04, transom = 0.038, rows } = {}) {
  const [v0, v1] = v,
    deep = (a, b) => (both ? [-b, b] : [a, b]),
    put = (u, z, w, h, [a, b]) => F.box(u, (a + b) / 2, z, w, b - a, h, ironBlack),
    low = base + rail,
    high = head - transom / 2,
    mid = (low + high) / 2,
    front = deep(v0, v1),
    slim = v1 - 0.012
  put(0, base + rail / 2, 2 * half, rail, front)
  put(0, head, 2 * half, transom, deep(v0, v1 + 0.008))
  put(0, head, 2 * half, transom * 0.45, deep(v0, v1 + 0.016))
  if (columns === 4) {
    // Two leaves meet at the centre, with a shadow line between them.
    for (const s of sides) put(s * 0.0105, mid, 0.017, high - low, front)
    put(0, mid, 0.006, high - low, deep(v0, v1 - 0.02))
    for (const s of sides) put(s * (half + 0.019) / 2, mid, FINE, high - low, deep(v0, slim))
  } else put(0, mid, FINE, high - low, deep(v0, slim))
  const count = rows ?? paneRows(high - low, columns === 4 ? (half - 0.019) / 2 : half)
  for (let i = 1; i < count; i++) put(0, low + ((high - low) * i) / count, 2 * half, FINE, deep(v0, slim - 0.002))
}
// The bars of an arched head above the transom.
export function fanBars(F, half, spring, rise, { v = [0.04, 0.085], both = false } = {}) {
  const slim = v[1] - 0.012,
    deep = (b) => (both ? [-b, b] : [v[0], b])
  for (const a of [pi / 4, pi / 2, (3 * pi) / 4]) {
    const du = half * Math.cos(a),
      dz = rise * Math.sin(a),
      len = Math.hypot(du, dz)
    bar(F, (i) => [du * i, spring + dz * i], () => [-dz / len, du / len], FINE, deep(slim), 8, both)
  }
  const k = 0.52
  bar(F, (i) => [-Math.cos(i * pi) * half * k, spring + Math.sin(i * pi) * rise * k], (i) => {
    const a = i * pi,
      [x, z] = [-Math.cos(a) / half, Math.sin(a) / rise],
      m = Math.hypot(x, z)
    return [x / m, z / m]
  }, FINE, deep(slim - 0.002), 40, both)
}
// A whole arched garden window, set against a wall.
export function archWindow(F, view, { half, base, spring, rise }) {
  F.sheet(6, 6, (i, j) => [(i - 0.5) * 2 * half, 0.03, base + (spring - base) * j], view, () => [0, 1, 0])
  F.sheet(30, 1, (i, j) => [Math.cos(i * pi) * half * j, 0.03, spring + Math.sin(i * pi) * rise * j], view, () => [0, 1, 0])
  for (const [w, at, v, col] of [[0.028, 0, [0, 0.09], ironBlack], [0.066, 0.046, [0, 0.115], casing], [0.02, 0.08, [0, 0.13], casing]]) {
    for (const s of sides) F.box(s * (half + at), (v[0] + v[1]) / 2, (base + spring) / 2, w, v[1] - v[0], spring - base, col)
    bar(F, (i) => [-Math.cos(i * pi) * (half + at), spring + Math.sin(i * pi) * (rise + at)], (i) => {
      const a = i * pi,
        [x, z] = [-Math.cos(a) / half, Math.sin(a) / rise],
        m = Math.hypot(x, z)
      return [x / m, z / m]
    }, w, v, 48, false, col)
  }
  sashBars(F, half, base, spring)
  fanBars(F, half, spring, rise)
}
