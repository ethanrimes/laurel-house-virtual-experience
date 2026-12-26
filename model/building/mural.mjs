import { grid, material, shade, pi } from './mesh.mjs'

// The Salon's scenic mural, painted leaf by leaf: great trees over a river valley, in the
// house greens with cream and taupe, after the arched mural in the dining reference.
const paint = (hex) => material(hex, 35)
const skies = ['e6d6b6', 'e8dabd', 'e9ddc4', 'e8dfca', 'e4decb', 'dfdcca', 'dad9c8', 'd5d6c5']
const deep = ['3f4a31', '48533a', '535e3f', '4f5238'].map(paint)
const middle = ['66714a', '707b52', '7a8158', '7d7a52', '62704f'].map(paint)
const bright = ['969c6c', 'a5a577', 'b0a87a', 'a89a68', '8c9869'].map(paint)
const warm = ['b89f6c', 'c2ad7d', 'a88d5f', 'cbbb90'].map(paint)
const haze = ['9aa388', 'a4ab90', 'aeb29a', '8f997c'].map(paint)
export function mural(F, u0, v0, { half, base, spring, rise }) {
  let seed = 90125
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const rand = (a, b) => a + (b - a) * rnd()
  const pick = (list) => list[Math.floor(rnd() * list.length)]
  const top = spring + rise
  const normal = [-Math.sin(F.turn), Math.cos(F.turn), 0]
  const inside = (x, z, m = 0.02) => Math.abs(x) < half - m && z > base + m && (z < spring || (x / (half - m)) ** 2 + ((z - spring) / (rise - m)) ** 2 < 1)
  const put = (x, z, level) => [...F.spot(u0 + x, v0 + 0.014 + level * 0.001), z, ...normal]
  const patch = (nu, nv, point, level, col) => grid(nu, nv, (i, j) => put(...point(i, j), level), col)
  const reach = (z) => (z < spring ? half : half * Math.sqrt(Math.max(0, 1 - ((z - spring) / rise) ** 2)))
  // Sky, warm at the horizon.
  const n = 56
  for (let k = 0; k < n; k++) {
    const [a, b] = [base + ((top - base) * k) / n, base + ((top - base) * (k + 1)) / n]
    const t = Math.max(0, Math.min(0.999, (a - 1.25) / 1.9)) * (skies.length - 1)
    patch(12, 1, (i, j) => {
      const z = a + (b - a) * j
      return [(i * 2 - 1) * reach(z), z]
    }, 0, shade(paint(skies[Math.round(t)]), 1 + 0.012 * Math.sin(k * 1.7)))
  }
  const land = (fn, floor, level, cols, bands = 3) => {
    for (let b = 0; b < bands; b++)
      patch(54, 1, (i, j) => {
        const x = (i * 2 - 1) * half,
          h = fn(x),
          t = (b + j) / bands
        return [x, h + (floor - h) * t]
      }, level, paint(cols[Math.min(cols.length - 1, b)]))
  }
  // Distant peaks and blue-green hills.
  const wave = (x, list) => list.reduce((s, [f, a, p]) => s + a * Math.sin(f * x + p), 0)
  const peak = (x, c, w, h) => h * Math.max(0, 1 - Math.abs((x - c) / w)) ** 1.25
  land((x) => 1.5 + peak(x, 0.42, 0.55, 0.62) + peak(x, 0.75, 0.5, 0.44) + peak(x, 0.08, 0.5, 0.3) + wave(x, [[17, 0.012, 0], [39, 0.007, 1]]), 1.3, 1, ['c9c5b0', 'cfcab4', 'd6cfb8', 'ddd3ba'], 6)
  for (let i = 0; i < 26; i++) {
    // Soft strokes down the peaks.
    const c = rand(0.12, 0.98),
      z = rand(1.56, 1.98) - Math.abs(c - 0.45) * 0.42
    if (z > 1.5 + peak(c, 0.42, 0.55, 0.62) + peak(c, 0.75, 0.5, 0.44) - 0.05) continue
    const l = rand(0.06, 0.16),
      s = rand(-0.4, 0.7)
    patch(1, 2, (a, j) => [c + s * l * j + (a - 0.5) * 0.022 * Math.sin(pi * (0.1 + j * 0.8)), z - l * j], 2, paint(['b7b6a1', 'd9d2bc', 'bcb9a4'][i % 3]))
  }
  land((x) => 1.44 + wave(x, [[2.1, 0.07, 0.6], [5.3, 0.028, 1.2], [23, 0.005, 0]]), 1.1, 3, ['b4b79e', 'bcbca2', 'c5c1a6'], 4)
  land((x) => 1.29 + wave(x, [[2.9, 0.05, 2.7], [7.1, 0.02, 0.4], [31, 0.004, 0]]), 0.9, 4, ['a3a886', 'adae8c', 'b9b495'], 4)
  // Meadow, then the river winding forward through it.
  land((x) => 1.15 + wave(x, [[1.7, 0.03, 1.1], [6.3, 0.012, 2]]), base, 5, ['b3a97f', 'aba176', 'a0976b', '948c60', '878156', '7b774e'], 9)
  const river = (t) => [0.34 + 0.3 * Math.sin(t * 4.4 + 0.5) * (0.35 + t) - 0.12 * t, 1.145 - 0.62 * t ** 0.9, 0.035 + 0.3 * t ** 1.25]
  patch(4, 44, (i, j) => {
    const [x, z, w] = river(j)
    return [Math.max(-half, Math.min(half, x + (i - 0.5) * 2 * (w + 0.03))), z]
  }, 6, paint('8c8358'))
  patch(4, 44, (i, j) => {
    const [x, z, w] = river(j)
    return [Math.max(-half, Math.min(half, x + (i - 0.5) * 2 * w)), z + 0.004]
  }, 7, paint('c6cbb9'))
  for (let k = 0; k < 90; k++) {
    const t = rand(0.05, 0.98),
      [x, z, w] = river(t),
      l = rand(0.15, 0.75) * w,
      c = x + rand(-0.6, 0.6) * (w - l * 0.5)
    if (inside(c - l, z) && inside(c + l, z)) patch(2, 1, (i, j) => [c + (i - 0.5) * 2 * l, z + (j - 0.5) * 0.006 * (0.4 + t) * Math.sin(pi * (0.1 + i * 0.8))], 8, paint(['e0dfcd', 'aab3a0', 'd3d6c4', 'b7bda9'][k % 4]))
  }
  // Rounded stones along the banks.
  for (let k = 0; k < 40; k++) {
    const t = rand(0.35, 1),
      [x, z, w] = river(t),
      s = k % 2 ? 1 : -1,
      r = rand(0.02, 0.05) * (0.5 + t),
      c = x + s * (w + rand(0, 0.05))
    if (!inside(c - r, z) || !inside(c + r, z)) continue
    for (const [f, col, d] of [[1, 'a3977a', 0], [0.7, 'c4b899', 0.2]]) patch(7, 1, (i, j) => [c + Math.cos(i * pi) * r * f, z - 0.004 + Math.sin(i * pi) * r * 0.62 * f * j + d * r * 0.3], 8 + (f < 1 ? 1 : 0), paint(col))
  }
  // One leaf: a pointed oval, six corners.
  const leaf = (x, z, l, a, level, col, fat = 0.42) => {
    if (!inside(x, z, l * 0.55 + 0.018)) return
    const [c, s] = [Math.cos(a), Math.sin(a)]
    patch(3, 1, (i, j) => {
      const w = [0.12, 1, 0.86, 0.04][Math.round(i * 3)] * fat * l * (j - 0.5),
        p = (i - 0.5) * l
      return [x + p * c - w * s, z + p * s + w * c]
    }, level, col)
  }
  // A clump of leaves, lit from the upper left.
  const clump = (x, z, r, { size = 0.045, count = 60, level = 12, tones = [deep, middle, bright, warm], flat = 0.8 } = {}) => {
    for (let k = 0; k < count; k++) {
      const a = rand(0, 2 * pi),
        q = Math.sqrt(rnd()) * r,
        [dx, dz] = [Math.cos(a) * q, Math.sin(a) * q * flat],
        lit = (dz * 0.9 - dx * 0.45) / r + rand(-0.35, 0.35) + (k / count - 0.5) * 0.7,
        tone = lit < -0.35 ? 0 : lit < 0.22 ? 1 : lit < 0.72 ? 2 : 3
      leaf(x + dx, z + dz, size * rand(0.7, 1.25), Math.atan2(dz, dx) + rand(-0.9, 0.9), level + tone + Math.floor(rnd() * 2), pick(tones[tone]))
    }
  }
  // Trunk and branches as tapering ribbons with a lit edge.
  const limb = (x, z, a, len, w0, w1, bend, level) => {
    const at = (t) => {
      const d = a + bend * t
      return [x + Math.cos((a + d) / 2) * len * t, z + Math.sin((a + d) / 2) * len * t, d]
    }
    for (const [from, to, col, up] of [[-1, 1, '5f513c', 0], [-0.95, -0.25, '9a8662', 1], [-0.25, 0.1, '7a694d', 1]])
      patch(1, 7, (i, j) => {
        const [p, q, d] = at(j),
          w = ((w0 + (w1 - w0) * j) / 2) * (from + (to - from) * i),
          [r, s] = [p + Math.sin(d) * w, q - Math.cos(d) * w],
          k = inside(r, s, 0.012) ? 1 : 0
        if (k) return [r, s]
        // Keep the tips inside the arch.
        if (s <= spring) return [Math.max(0.014 - half, Math.min(half - 0.014, r)), Math.max(base + 0.01, s)]
        const m = Math.hypot(r / (half - 0.014), (s - spring) / (rise - 0.014))
        return [r / m, spring + (s - spring) / m]
      }, level + up, paint(col))
    return at(1)
  }
  const tree = (x, z, a, len, w, depth, opts, bend = 0) => {
    const [p, q, d] = limb(x, z, a, len, w, w * 0.62, bend, opts.level - 2)
    if (depth <= opts.leafy) clump(p, q, opts.r * rand(0.8, 1.2), opts)
    if (!depth) return
    const forks = depth > 1 && rnd() < 0.45 ? 3 : 2
    for (let k = 0; k < forks; k++) {
      const spread = forks === 3 ? k - 1 : k * 2 - 1
      if (inside(p, q, 0.05)) tree(p, q, d + spread * rand(0.36, 0.62) + rand(-0.12, 0.12) + (opts.lean || 0), len * rand(0.62, 0.8), w * 0.6, depth - 1, opts, rand(-0.35, 0.35))
    }
  }
  // Far trees along the water, hazy and small.
  for (const [x, z, s] of [[-0.52, 1.17, 1], [-0.33, 1.16, 0.8], [-0.7, 1.16, 1.2], [0.98, 1.14, 0.9], [0.82, 1.15, 0.7], [1.16, 1.12, 1.1]]) {
    limb(x, z - 0.03, pi / 2, 0.14 * s, 0.016 * s, 0.008, 0, 7)
    for (let k = 0; k < 4; k++) clump(x + rand(-0.07, 0.07) * s, z + (0.14 + 0.05 * k) * s, 0.085 * s, { size: 0.02, count: 46, level: 8, tones: [haze, haze, haze, [paint('c3c0a0')]] })
  }
  // Slender cypresses.
  for (const [x, z, h] of [[0.6, 1.14, 0.42], [0.69, 1.12, 0.34], [0.53, 1.15, 0.27], [-0.13, 1.14, 0.3], [-0.2, 1.13, 0.22]])
    for (let k = 0; k < 90; k++) {
      const t = rnd(),
        w = 0.045 * (h / 0.4) * Math.sin(pi * Math.min(1, 0.12 + t * 0.88)) ** 0.7,
        q = rand(-1, 1)
      leaf(x + q * w, z + t * h, 0.03, pi / 2 + q * 0.4 + rand(-0.2, 0.2), 9 + (q < 0 ? 1 : 0), pick(q < -0.2 ? haze : middle), 0.36)
    }
  // Middle distance: three standing trees.
  tree(-0.5, 0.98, pi / 2 + 0.1, 0.27, 0.045, 3, { level: 12, r: 0.11, size: 0.029, count: 58, leafy: 2 })
  tree(1.02, 0.86, pi / 2 + 0.08, 0.3, 0.05, 3, { level: 13, r: 0.13, size: 0.032, count: 54, leafy: 2 })
  // The two great trees that frame the scene and meet under the arch.
  tree(-1.02, 0.42, pi / 2 - 0.1, 0.86, 0.17, 4, { level: 16, r: 0.2, size: 0.058, count: 66, leafy: 2 }, 0.16)
  tree(-1.18, 0.36, pi / 2 + 0.05, 0.66, 0.1, 3, { level: 15, r: 0.18, size: 0.052, count: 60, leafy: 2 })
  tree(1.2, 0.42, pi / 2 + 0.04, 0.92, 0.13, 4, { level: 16, r: 0.18, size: 0.056, count: 62, leafy: 2, lean: 0.1 }, 0.3)
  for (const [x, z, r] of [[-0.55, 2.86, 0.22], [-0.25, 2.98, 0.2], [0.05, 3.02, 0.17], [0.35, 2.98, 0.18], [0.62, 2.84, 0.2], [0.9, 2.62, 0.2], [-0.85, 2.62, 0.22], [1.08, 2.3, 0.18], [-1.1, 2.2, 0.2], [-1.12, 1.8, 0.18], [1.16, 1.95, 0.15]]) clump(x, z, r, { level: 17, size: 0.055, count: 95 })
  // Hanging sprays at the ends of the branches.
  for (const [x, z, a, l] of [[0.2, 2.92, -1.15, 0.36], [-0.05, 2.9, -1.9, 0.3], [0.62, 2.7, -1.9, 0.4], [-0.45, 2.7, -1.2, 0.34], [0.86, 2.45, -2, 0.36]]) {
    limb(x, z, a, l, 0.012, 0.004, 0.25, 17)
    for (let k = 0; k < 26; k++) {
      const t = rnd()
      leaf(x + Math.cos(a) * l * t + rand(-0.05, 0.05), z + Math.sin(a) * l * t + rand(-0.03, 0.03), 0.05, a + (k % 2 ? 0.8 : -0.8), 19 + (k % 3), pick(k % 3 ? middle : bright))
    }
  }
  // Foreground banks: shrubs, ferns and a few cream flowers.
  for (let k = 0; k < 34; k++) {
    const x = rand(-half + 0.1, half - 0.1),
      edge = Math.abs(x) / half
    clump(x, base + 0.08 + rand(0, 0.2) * (0.5 + edge) + 0.14 * edge ** 2, rand(0.1, 0.18), { level: 18, size: 0.048, count: 52, tones: [deep, middle, k % 3 ? bright : warm, warm] })
  }
  for (let k = 0; k < 60; k++) {
    const x = rand(-half + 0.08, half - 0.08),
      z = base + 0.04 + rand(0, 0.3) * (0.4 + Math.abs(x) / half),
      a = pi / 2 + rand(-0.7, 0.7)
    for (let q = 0; q < 7; q++) for (const s of [-1, 1]) leaf(x + Math.cos(a) * q * 0.022, z + Math.sin(a) * q * 0.022, 0.036 - q * 0.003, a + s * 0.85, 22, pick(k % 2 ? middle : bright), 0.3)
  }
  for (let k = 0; k < 46; k++) {
    const x = rand(-half + 0.1, half - 0.1),
      z = base + 0.12 + rand(0, 0.34) * (0.35 + Math.abs(x) / half)
    for (let q = 0; q < 5; q++) leaf(x + Math.cos(q * 1.257) * 0.011, z + Math.sin(q * 1.257) * 0.011, 0.022, q * 1.257, 23, paint(['efe6cf', 'f3ecd9', 'e3d2ae'][k % 3]), 0.7)
    leaf(x, z, 0.011, 0, 24, paint('b89f6c'), 0.9)
  }
}

// Hand-painted garden panels for the Salon walls: one flowering tree climbs each panel on a deep green ground.
const ground = material('6d7558', 6),
  bark = ['a08a63', 'c2ab7e'].map(paint),
  spring = ['9aa873', 'aab583', '87966a', 'b9c096', '7f8d5f'].map(paint),
  blossom = ['f8f1de', 'f3e6cb', 'fdf8ea', 'ecd9b6'].map(paint),
  honey = paint('cda75f'),
  feather = ['e8dcc0', 'b8975c', '8a7350'].map(paint)
let count = 0
export function gardenPanel(F, u0, u1, z0, z1, face) {
  let seed = 7001 + 977 * count++
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const rand = (a, b) => a + (b - a) * rnd()
  const pick = (list) => list[Math.floor(rnd() * list.length)]
  const normal = [-Math.sin(F.turn), Math.cos(F.turn), 0]
  const [w, h] = [u1 - u0, z1 - z0]
  F.sheet(Math.ceil(w / 0.16), 12, (i, j) => [u0 + w * i, face + 0.004, z0 + h * j], ground, () => [0, 1, 0])
  const patch = (nu, nv, point, level, col) => grid(nu, nv, (i, j) => {
    const [x, z] = point(i, j)
    return [...F.spot(u0 + x, face + 0.0055 + level * 0.001), z0 + z, ...normal]
  }, col)
  const inside = (x, z, m) => x > m && x < w - m && z > m && z < h - m
  const leaf = (x, z, l, a, level, col, fat = 0.4) => {
    if (!inside(x, z, l * 0.5 + 0.02)) return
    const [c, s] = [Math.cos(a), Math.sin(a)]
    patch(3, 1, (i, j) => {
      const q = [0.1, 1, 0.8, 0.03][Math.round(i * 3)] * fat * l * (j - 0.5),
        p = (i - 0.5) * l
      return [x + p * c - q * s, z + p * s + q * c]
    }, level, col)
  }
  const flower = (x, z, r) => {
    if (!inside(x, z, r + 0.02)) return
    const turn = rand(0, 1),
      col = pick(blossom)
    for (const [k, n, level] of [[1, 6, 6], [0.62, 5, 7]])
      for (let q = 0; q < n; q++) {
        const a = turn + k * 3 + (q / n) * 2 * pi
        leaf(x + Math.cos(a) * r * 0.5 * k, z + Math.sin(a) * r * 0.5 * k, r * k, a, level, shade(col, k < 1 ? 1.03 : rand(0.86, 0.98)), 0.85)
      }
    leaf(x, z, r * 0.34, 0, 8, honey, 0.95)
  }
  const branch = (x, z, a, len, thick, depth) => {
    const bend = rand(-0.5, 0.5),
      n = Math.max(3, Math.round(len / 0.07)),
      pts = [[x, z, a]]
    for (let k = 1; k <= n; k++) {
      const [p, q, d] = pts[k - 1]
      let e = d + bend / n + rand(-0.13, 0.13)
      // Turn back from the edges of the panel.
      if (p < 0.12) e -= Math.sin(e) > 0 ? 0.22 : -0.22
      if (p > w - 0.12) e += Math.sin(e) > 0 ? 0.22 : -0.22
      const next = [p + (Math.cos(e) * len) / n, q + (Math.sin(e) * len) / n, e]
      if (!inside(next[0], next[1], 0.035)) break
      pts.push(next)
    }
    const m = pts.length - 1
    if (m < 1) return
    const on = (t) => {
      const k = Math.min(m - 1, Math.max(0, Math.floor(t * m))),
        f = Math.min(1, Math.max(0, t * m - k))
      return pts[k].map((v, i) => v + (pts[k + 1][i] - v) * f)
    }
    for (const [lo, hi, col, level] of [[-1, 1, bark[0], 1], [-0.8, 0, bark[1], 2]])
      patch(1, m, (i, j) => {
        const [p, q, d] = on(j),
          r = (thick / 2) * (1 - 0.6 * j) * (lo + (hi - lo) * i)
        return [p + Math.sin(d) * r, q - Math.cos(d) * r]
      }, level, col)
    const from = depth > 1 ? 0.35 : 0.08
    for (let k = 0; k < len * (depth > 1 ? 16 : 34); k++) {
      const [p, q, d] = on(rand(from, 1)),
        side = k % 2 ? 1 : -1,
        l = rand(0.045, 0.08)
      leaf(p + Math.cos(d + side * 1) * l * 0.55, q + Math.sin(d + side * 1) * l * 0.55, l, d + side * rand(0.6, 1.1), 3 + (k % 3), pick(spring))
    }
    if (depth < 3) for (let k = 0; k < 1 + len * 3; k++) {
      const [p, q] = on(rand(0.4, 1))
      flower(p + rand(-0.035, 0.035), q + rand(-0.035, 0.035), rand(0.03, 0.056))
    }
    if (depth > 0) for (let k = 0; k < (depth > 2 ? 9 : 3); k++) {
      const [p, q, d] = on(depth > 2 ? 0.2 + (0.8 * (k + rand(0, 0.6))) / 9 : rand(0.3, 1))
      branch(p, q, d + (k % 2 ? 1 : -1) * rand(0.5, 1), rand(0.26, 0.5) * (depth > 2 ? Math.min(1.2, 0.5 + w * 0.55) : 0.62), thick * 0.45, depth > 2 ? 1 : 0)
    }
  }
  branch(w * rand(0.4, 0.6), 0.04, pi / 2 + rand(-0.12, 0.12), h * 0.96, 0.034, 3)
  if (w > 0.9) for (const x of [0.2, 0.8]) branch(w * x + rand(-0.05, 0.05), 0.04, pi / 2 + rand(-0.1, 0.1), h * rand(0.42, 0.72), 0.02, 2)
  // Grasses at the foot, and a pair of small birds.
  for (let k = 0; k < w * 46; k++) leaf(rand(0.05, w - 0.05), rand(0.05, 0.16), rand(0.06, 0.14), pi / 2 + rand(-0.6, 0.6), 4 + (k % 3), pick(spring), 0.16)
  for (let k = 0; k < (w > 0.7 ? 2 : 1); k++) {
    const x = w * (k ? 0.74 : 0.27),
      z = h * rand(0.35, 0.8),
      s = k ? -1 : 1
    leaf(x, z, 0.11, 0.35 * s, 9, feather[0], 0.42)
    leaf(x + 0.045 * s, z + 0.032, 0.042, 0.2 * s, 10, feather[0], 0.8)
    leaf(x - 0.012 * s, z + 0.006, 0.085, 0.1 * s, 10, feather[1], 0.34)
    leaf(x - 0.075 * s, z - 0.03, 0.1, 0.45 * s, 9, feather[2], 0.17)
    leaf(x + 0.07 * s, z + 0.032, 0.02, 0, 11, honey, 0.4)
  }
}
