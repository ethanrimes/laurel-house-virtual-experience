import { box, ball, tube, grid, light, solid, padded, material, shade, serif, pi } from './mesh.mjs'

// The Boutique, dressed from its design image: painted dressers with room to
// breathe, robes on brass rails, hydrangeas and layered table displays.
// This room keeps its own random sequence so edits here never move foliage elsewhere.
let seed = 90210
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
// Draws another room's pieces without disturbing the sequence here.
export function apart(draw) {
  const last = seed
  seed = 52907
  draw()
  seed = last
}
const vary = (a, b) => a + (b - a) * random()
const sides = [-1, 1]
const times = (n, fn) => {
  for (let i = 0; i < n; i++) fn(i)
}

const paint = material('7c806a', 6),
  paper = material('fbf8f1'),
  wax = material('fffaf0'),
  ivory = material('f5f2eb', 1),
  sprigInk = material('566a3f'),
  oak = material('ab9373', 2),
  walnut = material('80644a', 2),
  brass = material('cbb584', 3),
  agedBrass = material('a58c60', 3),
  linen = material('f5f2eb', 6),
  silk = material('dcd8ce', 6),
  sage = material('bdc3ab', 6),
  forest = material('4f5a3c', 6),
  jute = material('cdbfa4', 6),
  straw = material('d3b47f', 6),
  leather = material('9a7048', 6),
  foliage = material('5d7a4a'),
  bottle = material('6f7446', 3),
  flame = material('fff0d4', 4)

// A local frame: u runs along the display, v comes towards the customer.
// The Salon, Library, Workroom and Scullery are drawn on the first plan, then moved along x.
let along = 0
export const here = (x) => x + along
export function moved(dx, draw) {
  along = dx
  draw()
  along = 0
}
function at(cx, cy, r = 0) {
  cx += along
  const c = Math.cos(r),
    s = Math.sin(r)
  const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c]
  const N = (a, b) => [a * c - b * s, a * s + b * c]
  const F = {
    origin: [cx, cy],
    turn: r,
    spot: P,
    box: (u, v, z, w, d, h, col, rot = 0, tilt = 0) => box(...P(u, v), z, w, d, h, col, rot + r, tilt),
    ball: (u, v, z, w, d, h, col, seg = 10) => ball(...P(u, v), z, w, d, h, col, seg, r),
    tube: (u, v, z, rad, h, col, top = rad, seg = 16) => tube(...P(u, v), z, rad, h, col, top, seg),
    padded: (u, v, z, w, d, h, col, yaw = 0, power = 0.3) => padded(...P(u, v), z, w, d, h, col, yaw + r, power),
    light: (u, v, z, power, radius, tone = 0) => light(...P(u, v), z, power, radius, tone),
    solid: (u, v, w, d) => {
      const [x, y] = P(u, v),
        turned = Math.abs(s) > 0.7
      solid(x, y, turned ? d : w, turned ? w : d)
    },
    text: (label, u, v, z, cap, col) => serif(label, ...P(u, v), z, cap, col, Math.abs(s) > 0.7),
    // Any smooth sheet. Normals come from the surface itself, flipped to face outwards.
    sheet(a, b, point, col, outward) {
      const e = 0.004
      grid(
        a,
        b,
        (i, j) => {
          const p = point(i, j),
            sub = (m, n) => m.map((k, q) => k - n[q])
          const du = sub(point(i + e, j), point(i - e, j)),
            dv = sub(point(i, j + e), point(i, j - e))
          let n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]]
          const o = outward(i, j, p),
            len = Math.hypot(...n)
          n = len < 1e-10 ? o : n.map((k) => k / len)
          if (n[0] * o[0] + n[1] * o[1] + n[2] * o[2] < 0) n = n.map((k) => -k)
          return [...P(p[0], p[1]), p[2], ...N(n[0], n[1]), n[2]]
        },
        col,
      )
    },
    // Turned shapes: vases, plates, table tops. Profile pairs are radius and height.
    lathe(u, v, z, profile, col, seg = 20, su = 1, sv = 1) {
      const face = (k) => {
        if (k < 1 || k >= profile.length) return null
        const dr = profile[k][0] - profile[k - 1][0],
          dh = profile[k][1] - profile[k - 1][1],
          l = Math.hypot(dr, dh) || 1
        return [dh / l, -dr / l]
      }
      // Soft curves share a normal. Sharp edges keep their own.
      const blend = (a, b) => {
        if (!b || a[0] * b[0] + a[1] * b[1] < 0.72) return a
        const l = Math.hypot(a[0] + b[0], a[1] + b[1])
        return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]
      }
      for (let k = 1; k < profile.length; k++) {
        const [r0, h0] = profile[k - 1],
          [r1, h1] = profile[k]
        const from = blend(face(k), face(k - 1)),
          to = blend(face(k), face(k + 1))
        grid(
          seg,
          1,
          (i, j) => {
            const a = i * 2 * pi,
              rad = r0 + (r1 - r0) * j,
              x = Math.cos(a),
              y = Math.sin(a),
              nr = from[0] + (to[0] - from[0]) * j,
              nz = from[1] + (to[1] - from[1]) * j
            const f = 1 / Math.hypot((x * nr) / su, (y * nr) / sv, nz)
            return [
              ...P(u + x * rad * su, v + y * rad * sv),
              z + h0 + (h1 - h0) * j,
              ...N((x * nr * f) / su, (y * nr * f) / sv),
              nz * f,
            ]
          },
          col,
        )
      }
    },
    // A round cord through a list of points: handles, stems and rails.
    cord(points, rad, col, seg = 6, taper = 1) {
      const n = points.length - 1,
        closed = Math.hypot(...points[0].map((q, m) => q - points[n][m])) < 1e-6
      let side
      const rings = points.map((p, k) => {
        const a = points[k ? k - 1 : closed ? n - 1 : 0],
          b = points[k < n ? k + 1 : closed ? 1 : n]
        let t = b.map((q, m) => q - a[m])
        const tl = Math.hypot(...t)
        t = t.map((q) => q / tl)
        const ref = Math.abs(t[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1]
        let e1 = [t[1] * ref[2] - t[2] * ref[1], t[2] * ref[0] - t[0] * ref[2], t[0] * ref[1] - t[1] * ref[0]]
        if (side) {
          // Carry the last ring's direction round the bend, so the cord never twists.
          const along = side[0] * t[0] + side[1] * t[1] + side[2] * t[2]
          e1 = side.map((q, m) => q - along * t[m])
        }
        const el = Math.hypot(...e1)
        e1 = side = e1.map((q) => q / el)
        const e2 = [t[1] * e1[2] - t[2] * e1[1], t[2] * e1[0] - t[0] * e1[2], t[0] * e1[1] - t[1] * e1[0]]
        return [p, e1, e2]
      })
      grid(
        seg,
        n,
        (i, j) => {
          const [p, e1, e2] = rings[Math.round(j * n)],
            a = i * 2 * pi,
            size = rad * (1 + (taper - 1) * j)
          const d = e1.map((q, m) => q * Math.cos(a) + e2[m] * Math.sin(a))
          return [...P(p[0] + d[0] * size, p[1] + d[1] * size), p[2] + d[2] * size, ...N(d[0], d[1]), d[2]]
        },
        col,
      )
    },
    // One small flat petal lying on a rounded flower head.
    petal(p, n, size, turn, col, slim = 0.5) {
      const ref = Math.abs(n[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1]
      let a = [n[1] * ref[2] - n[2] * ref[1], n[2] * ref[0] - n[0] * ref[2], n[0] * ref[1] - n[1] * ref[0]]
      const l = Math.hypot(...a)
      a = a.map((q) => q / l)
      const b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]
      grid(
        1,
        1,
        (i, j) => {
          const q = turn + (i ? (j ? 2 : 1) : j ? 3 : 0) * (pi / 2),
            reach = i === j ? size : size * slim,
            c = Math.cos(q) * reach,
            s = Math.sin(q) * reach
          return [...P(p[0] + a[0] * c + b[0] * s, p[1] + a[1] * c + b[1] * s), p[2] + a[2] * c + b[2] * s, ...N(n[0], n[1]), n[2]]
        },
        col,
      )
    },
    // A rounded, gently folded leaf growing from its stalk.
    blade(x, y, z, length, width, angle, tilt, col) {
      const ca = Math.cos(angle),
        sa = Math.sin(angle),
        k = 1 / Math.hypot(1, tilt)
      F.sheet(
        6,
        2,
        (i, j) => {
          const t = Math.min(1, Math.max(0, i)),
            half = width * 0.5 * Math.pow(Math.sin(pi * Math.pow(t, 0.8)), 0.75) || 0,
            side = (j - 0.5) * 2 * half,
            out = length * k * i
          return [x + ca * out - sa * side, y + sa * out + ca * side, z + length * k * tilt * i - length * 0.22 * i * i + Math.abs(side) * 0.3]
        },
        col,
        () => [0, 0, 1],
      )
    },
    // Flat printed quads on a face looking along +v (face 1), -v (-1), +u (2) or -u (-2).
    print(u, v, z, face, quads, col) {
      const turned = Math.abs(face) === 2,
        sign = Math.sign(face)
      for (const q of quads)
        grid(
          1,
          1,
          (i, j) => {
            const [a, h] = q[i ? (j ? 2 : 1) : j ? 3 : 0]
            return [
              ...P(u + (turned ? 0 : a), v + (turned ? a : 0)),
              z + h,
              ...N(turned ? sign : 0, turned ? 0 : sign),
              0,
            ]
          },
          col,
        )
    },
  }
  return F
}

// The botanical sprig printed on the packaging.
function sprig(F, u, v, z, size, face = 1, col = sprigInk) {
  const s = size,
    quads = [[[-0.012 * s, -0.5 * s], [0.012 * s, -0.5 * s], [0.012 * s, 0.4 * s], [-0.012 * s, 0.4 * s]]]
  const blade = (x, h, a, l) => {
    const dx = Math.cos(a) * l,
      dh = Math.sin(a) * l,
      wx = -Math.sin(a) * l * 0.23,
      wh = Math.cos(a) * l * 0.23
    quads.push([
      [x, h],
      [x + dx * 0.5 + wx, h + dh * 0.5 + wh],
      [x + dx, h + dh],
      [x + dx * 0.5 - wx, h + dh * 0.5 - wh],
    ])
  }
  for (let i = 0; i < 4; i++)
    for (const k of sides)
      blade(0, (-0.3 + i * 0.19) * s, k > 0 ? 0.62 : pi - 0.62, (0.36 - i * 0.045) * s)
  blade(0, 0.32 * s, pi / 2, 0.24 * s)
  F.print(u, v, z, face, quads, col)
}
function giftBox(F, u, v, z, w, d, h, { col = paper, band = null, all = false } = {}) {
  F.box(u, v, z + h / 2, w, d, h, col)
  F.box(u, v, z + h * 0.8, w + 0.004, d + 0.004, 0.003, shade(silk, 0.86))
  if (band) {
    F.box(u, v, z + h / 2, 0.022, d + 0.007, h + 0.005, band)
    F.box(u, v, z + h / 2, w + 0.007, 0.022, h + 0.005, band)
    for (const s of sides) F.ball(u + s * 0.027, v, z + h + 0.016, 0.03, 0.014, 0.015, band, 8)
    F.ball(u, v, z + h + 0.015, 0.011, 0.013, 0.012, band, 6)
    return
  }
  const size = Math.min(w, h) * 0.62
  const ink = col === forest ? brass : sprigInk
  sprig(F, u, v + d / 2 + 0.003, z + h * 0.45, size, 1, ink)
  if (all) {
    sprig(F, u, v - d / 2 - 0.003, z + h * 0.45, size, -1, ink)
    for (const s of sides) sprig(F, u + s * (w / 2 + 0.003), v, z + h * 0.45, Math.min(d, h) * 0.62, 2 * s, ink)
  }
}
// Curved paper label on a jar or bottle, facing the customer.
function label(F, u, v, z, r, h, col = paper) {
  F.sheet(
    8,
    1,
    (i, j) => {
      const a = pi / 2 + (i - 0.5) * 1.7
      return [u + Math.cos(a) * (r + 0.0025), v + Math.sin(a) * (r + 0.0025), z + (j - 0.5) * h]
    },
    col,
    (i) => {
      const a = pi / 2 + (i - 0.5) * 1.7
      return [Math.cos(a), Math.sin(a), 0]
    },
  )
}
function candle(F, u, v, z, r, h, { lit = false, dish = false, col = wax } = {}) {
  if (dish) {
    F.lathe(u, v, z, [[0, 0.004], [r * 1.5, 0.004], [r * 1.62, 0.016], [r * 1.55, 0.017], [r * 1.42, 0.009], [0, 0.009]], brass)
    z += 0.009
  }
  F.lathe(u, v, z, [[r * 0.94, 0], [r, 0.006], [r, h - 0.005], [r * 0.95, h], [r * 0.86, h - 0.008], [0, h - 0.011]], col)
  if (h > 0.07) sprig(F, u, v + r + 0.003, z + h * 0.46, Math.min(h * 0.4, r * 1.1))
  F.tube(u, v, z + h, 0.002, 0.024, walnut, 0.002, 5)
  if (lit) F.lathe(u, v, z + h + 0.01, [[0.002, 0], [0.0075, 0.011], [0.006, 0.022], [0, 0.042]], flame, 8)
}
function flacon(F, u, v, z, kind) {
  const tall = [0.17, 0.13, 0.095, 0.2][kind],
    r = [0.036, 0.042, 0.047, 0.031][kind],
    col = [paper, bottle, paper, sage][kind]
  F.lathe(u, v, z, [[r * 0.93, 0], [r, 0.006], [r, tall * 0.82], [r * 0.82, tall * 0.93], [r * 0.36, tall], [0, tall]], col)
  F.tube(u, v, z + tall + 0.014, r * 0.4, 0.028, brass, r * 0.4, 12)
  if (kind === 0 || kind === 3) {
    F.tube(u, v, z + tall + 0.042, 0.004, 0.034, brass, 0.004, 6)
    F.box(u, v + 0.014, z + tall + 0.06, 0.013, 0.045, 0.009, brass)
  }
  if (kind === 1 || kind === 3) label(F, u, v, z + tall * 0.42, r, tall * 0.42)
  sprig(F, u, v + r + 0.005, z + tall * 0.42, tall * 0.32)
}
function books(F, u, v, z, n, { rot = 0, w = 0.3, cols = [paper, linen, paper], print = false } = {}) {
  times(n, (i) => {
    const t = 0.03 + (i % 2) * 0.01,
      a = rot + (i % 2 ? 0.09 : -0.03),
      k = 1 - i * 0.05,
      col = cols[i % cols.length]
    F.box(u, v, z + t / 2, w * k, 0.225 * k, t * 0.76, silk, a)
    for (const s of sides) F.box(u, v, z + t / 2 + s * t * 0.44, w * k + 0.008, 0.233 * k, t * 0.12, col, a)
    F.box(u - Math.sin(a) * 0.115 * k, v + Math.cos(a) * 0.115 * k, z + t / 2, w * k + 0.008, 0.006, t, col, a)
    F.box(u - Math.sin(a) * 0.119 * k, v + Math.cos(a) * 0.119 * k, z + t / 2, w * k * 0.42, 0.003, 0.007, print || sprigInk, a)
    z += t
  })
  return z
}
function folded(F, u, v, z, n, { w = 0.31, d = 0.26, cols = [linen, sage, linen, forest], tie = false } = {}) {
  times(n, (i) => {
    F.padded(u + 0.004 * Math.cos(i * 5), v, z + 0.031, w, d, 0.064, cols[i % cols.length], 0.015 * Math.sin(i * 3), 0.27)
    z += 0.06
  })
  if (tie) {
    F.box(u, v + d / 2 + 0.002, z - n * 0.03, 0.018, 0.006, n * 0.06, brass)
    F.box(u, v, z + 0.004, 0.018, d, 0.005, brass)
  }
  return z
}
// Coiled basketry. Alternate rows shift half a stitch.
function weave(F, u, v, z, w, d, h, { flare = 1.16, col = straw, rows = Math.round(h / 0.024) } = {}) {
  times(rows, (j) => {
    const t = j / rows,
      g = 1 + (flare - 1) * Math.pow((j + 0.5) / rows, 0.7),
      row = h / rows
    F.sheet(
      56,
      2,
      (i, k) => {
        const a = i * 2 * pi,
          bump = 0.004 * Math.sin(a * 28 + (j % 2) * pi) + 0.006 * Math.sin(Math.min(1, Math.max(0, k)) * pi)
        return [u + Math.cos(a) * ((w / 2) * g + bump), v + Math.sin(a) * ((d / 2) * g + bump), z + h * t + row * k]
      },
      shade(col, j % 2 ? 0.93 : 1.04),
      (i) => [Math.cos(i * 2 * pi), Math.sin(i * 2 * pi), 0],
    )
  })
  const rim = []
  times(33, (i) => {
    const a = (i / 32) * 2 * pi
    rim.push([u + Math.cos(a) * (w / 2) * flare, v + Math.sin(a) * (d / 2) * flare, z + h])
  })
  F.cord(rim, 0.013, shade(col, 0.9))
  F.lathe(u, v, z + h * 0.72, [[1, 0], [0, 0.001]], shade(col, 0.5), 24, (w / 2) * flare * 0.96, (d / 2) * flare * 0.96)
}
function tote(F, u, v, z) {
  weave(F, u, v, z, 0.44, 0.24, 0.31, { flare: 1.3 })
  for (const s of sides) {
    const arc = []
    times(15, (i) => {
      const a = (i / 14) * pi
      arc.push([u + Math.cos(a) * 0.115, v + s * (0.153 - 0.05 * Math.sin(a)), z + 0.27 + 0.2 * Math.sin(a)])
    })
    F.cord(arc, 0.011, leather, 8)
    for (const t of sides) F.box(u + t * 0.115, v + s * 0.154, z + 0.245, 0.034, 0.012, 0.075, leather)
  }
  // Monogram sprig stitched on the front.
  sprig(F, u - 0.045, v + 0.153, z + 0.135, 0.17)
  // A forest green shawl over the rim, with its fringe.
  const fall = (i, j) => {
    const q = Math.min(1, Math.max(0, j)),
      drop = q * 0.47
    const wave = 0.013 * Math.sin(i * 15 + q * 2) * (0.4 + q)
    return [
      u + 0.17 + (i - 0.5) * (0.13 + 0.05 * q),
      v + 0.1 + Math.min(1, drop / 0.07) * 0.068 + wave,
      z + 0.33 - Math.max(0, drop - 0.05) + 0.012 * Math.sin(Math.min(1, drop / 0.07) * pi),
    ]
  }
  F.sheet(18, 14, fall, forest, () => [0, 1, 0.2])
  sprig(F, u + 0.17, v + 0.196, z + 0.03, 0.08, 1, linen)
  times(13, (i) => {
    const p = fall((i + 0.5) / 13, 1)
    F.box(p[0], p[1], p[2] - 0.035, 0.006, 0.005, 0.075, linen)
  })
}
function robe(F, u, v, rail, { turn = 0.5, len = 1.2, width = 0.21, col = linen, trim = sage } = {}) {
  const c = Math.cos(turn),
    s = Math.sin(turn),
    top = rail - 0.105,
    phase = random() * 6
  const place = (x, y, z) => [u + x * c - y * s, v + x * s + y * c, z]
  const out = (x, y) => [x * c - y * s, x * s + y * c, 0]
  const mix = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t))
  const half = (t) => {
    if (t < 0.07) return width * (0.26 + 0.74 * Math.pow(Math.max(0, t) / 0.07, 0.6))
    return t < 0.36 ? mix(width, width * 0.83, (t - 0.07) / 0.29) : mix(width * 0.83, width * 1.14, (t - 0.36) / 0.64)
  }
  const thick = (t) => (t < 0.1 ? mix(0.017, 0.04, t / 0.1) : t < 0.36 ? mix(0.04, 0.034, (t - 0.1) / 0.26) : mix(0.034, 0.058, (t - 0.36) / 0.4))
  const skin = (i, j, grow = 0) => {
    const a = i * 2 * pi,
      fold = Math.max(0, j - 0.3) * 0.62 * Math.sin(a * 7 + phase) + 0.07 * Math.sin(a * 4 + phase)
    const x = Math.cos(a) * (half(j) + grow),
      y = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.7) * (thick(j) * (1 + fold) + grow)
    return place(x, y, top - j * len)
  }
  const outward = (i) => out(Math.cos(i * 2 * pi) * 0.3, Math.sin(i * 2 * pi))
  F.sheet(42, 20, skin, col, outward)
  for (const k of sides) {
    const arm = (i, j) => {
      const a = i * 2 * pi,
        r = 0.043 + 0.023 * j
      return place(k * (width * 0.93 + 0.062 * j) + Math.cos(a) * r, Math.sin(a) * r * 0.62 + 0.012 * j, top - 0.05 - j * 0.53)
    }
    F.sheet(12, 7, arm, shade(col, 0.98), (i) => out(Math.cos(i * 2 * pi), Math.sin(i * 2 * pi)))
    F.sheet(
      12,
      1,
      (i, j) => {
        const a = i * 2 * pi
        return place(k * (width * 0.93 + 0.059) + Math.cos(a) * 0.069, Math.sin(a) * 0.045 + 0.012, top - 0.53 - j * 0.055)
      },
      trim,
      (i) => out(Math.cos(i * 2 * pi), Math.sin(i * 2 * pi)),
    )
    // Shawl collar crossing to the waist.
    F.sheet(
      2,
      8,
      (i, j) => {
        const t = 0.005 + j * 0.35
        return place(k * (0.052 * (1 - j) + 0.004 + (i - 0.5) * 0.036), thick(t) * 1.09 + 0.008, top - t * len)
      },
      trim,
      () => out(0, 1),
    )
  }
  F.sheet(32, 1, (i, j) => skin(i, 0.355 + 0.032 * j, 0.006), trim, outward)
  for (const k of [0, 1])
    F.sheet(
      1,
      5,
      (i, j) => place(0.012 + k * 0.03 + (i - 0.5) * 0.02, thick(0.38 + (j * 0.25) / len) * 1.12 + 0.008, top - 0.37 * len - j * (0.23 + k * 0.05)),
      trim,
      () => out(0, 1),
    )
  // Wooden hanger with a brass hook.
  F.cord([place(-width * 0.8, 0, top - 0.055), place(0, 0, top + 0.018), place(width * 0.8, 0, top - 0.055)], 0.011, oak)
  F.cord([place(0, 0, top + 0.01), place(0, 0, rail - 0.03), place(0.018, 0, rail + 0.004), place(0, 0, rail + 0.018)], 0.0035, brass)
}
function garmentRail(F, u, v, w, z = 1.78) {
  F.solid(u, v, w + 0.08, 0.46)
  for (const s of sides) {
    F.tube(u + (s * w) / 2, v, z / 2, 0.014, z, brass)
    F.lathe(u + (s * w) / 2, v, 0, [[0.15, 0], [0.15, 0.022], [0.135, 0.03], [0.022, 0.034], [0.016, 0.075]], brass, 24)
    F.ball(u + (s * w) / 2, v, z + 0.02, 0.022, 0.022, 0.025, brass)
  }
  F.cord([[u - w / 2, v, z], [u, v, z], [u + w / 2, v, z]], 0.012, brass, 10)
}
let urn = [[0.066, 0], [0.068, 0.01], [0.05, 0.03], [0.085, 0.075], [0.108, 0.135], [0.106, 0.19], [0.083, 0.24], [0.079, 0.262], [0.094, 0.28]]
const smooth = (profile, n = 3) => {
  const out = [profile[0]]
  for (let k = 1; k < profile.length; k++) {
    const [a, b, c, d] = [k - 2, k - 1, k, k + 1].map((q) => profile[Math.min(profile.length - 1, Math.max(0, q))])
    for (let i = 1; i <= n; i++) {
      const t = i / n
      out.push([0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3)))
    }
  }
  return out
}
const scaled = (profile, k) => profile.map(([r, h]) => [r * k, h * k])
urn = [...smooth(urn), [0.083, 0.279], [0.07, 0.25], [0, 0.245]]
function hydrangeas(F, u, v, z, k = 1, heads = 11, { vase = true, tones = ['d3dda9', 'e6ebca', 'c3d190', 'f3f2e2'], florets = 0, core = 0.88, full = 1 } = {}) {
  if (vase) F.lathe(u, v, z, scaled(urn, k), ivory, 28)
  const mouth = z + 0.26 * k
  times(16, (i) => {
    const a = i * 2.4,
      r = vary(0.15, 0.25) * k
    F.blade(u + r * 0.4 * Math.cos(a), v + r * 0.4 * Math.sin(a), mouth + vary(0.02, 0.1) * k, 0.27 * k, 0.15 * k, a, vary(-0.3, 0.35), shade(foliage, vary(0.6, 1)))
  })
  times(heads, (i) => {
    const a = i * 2.4 + 0.5,
      q = Math.sqrt((i + 0.25) / heads),
      r = 0.29 * k * q
    const x = u + r * Math.cos(a),
      y = v + r * Math.sin(a),
      h = mouth + (0.33 - 0.21 * q * q) * k,
      size = vary(0.094, 0.112) * k
    const tone = shade(material(tones[i % tones.length]), 1)
    F.cord([[u, v, mouth - 0.05], [(u * 2 + x) / 3, (v * 2 + y) / 3, mouth + 0.08 * k], [x, y, h]], 0.006 * k, foliage, 5)
    F.ball(x, y, h, size * 0.93, size * 0.93, size * 0.85, shade(tone, core), 12)
    const count = Math.round((florets || (k > 1.3 ? 300 : k > 0.82 ? 170 : 105)) * 0.82),
      petal = Math.sqrt(170 / count) * 0.0215 * k * full
    times(count, (j) => {
      const c = 1 - (1.84 * (j + 0.5)) / count,
        t = Math.sqrt(1 - c * c),
        b = j * 2.39996,
        lift = size * vary(0.95, 1.05)
      const n = [Math.cos(b) * t + vary(-0.22, 0.22), Math.sin(b) * t + vary(-0.22, 0.22), c + vary(-0.22, 0.22)]
      const l = Math.hypot(...n)
      const turn = vary(0, 1.5),
        tint = shade(tone, vary(0.84, 1.04)),
        spot = [x + Math.cos(b) * t * lift, y + Math.sin(b) * t * lift, h + c * lift * 0.92]
      // Four petals to a floret, as two crossed pairs.
      for (const q of [0, pi / 2]) F.petal(spot, n.map((m) => m / l), petal, turn + q, tint)
    })
  })
}
// One garden rose: rings of thin cupped petals round a tight heart, the outer ones falling open.
function rose(F, p, facing, size, tone, open = 1, rings = 5) {
  const l = Math.hypot(...facing),
    n = facing.map((m) => m / l),
    e = Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1],
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    s0 = cross(n, e),
    m0 = Math.hypot(...s0),
    a1 = s0.map((m) => m / m0),
    a2 = cross(n, a1),
    twist = vary(0, 6)
  const put = (r, t, h) => p.map((c, m) => c + size * (r * (Math.cos(t) * a1[m] + Math.sin(t) * a2[m]) + h * n[m]))
  times(rings, (ring) => {
    const g = ring / (rings - 1),
      petals = 3 + ring,
      wide = ((2 * pi) / petals) * 0.74,
      low = 0.06 + 0.3 * g,
      high = 0.13 + (0.42 + 0.5 * open * g) * g,
      tall = 0.64 - 0.34 * g * g * open
    times(petals, (q) => {
      const turn = twist + ring * 0.9 + (q * 2 * pi) / petals + vary(-0.12, 0.12),
        lift = vary(0.92, 1.1),
        curl = vary(0.05, 0.2) * g * open
      F.sheet(3, 3, (i, j) => {
        const x = i * 2 - 1,
          t = turn + x * wide * (0.62 + 0.38 * Math.sin(Math.min(1, Math.max(0, j) * 0.8 + 0.1) * pi)),
          edge = 1 - 0.2 * x ** 4 + 0.05 * Math.cos(x * 2.4),
          h = Math.max(0, j) * edge
        return put(low + (high * lift - low) * h ** 1.5 + 0.06 * g * Math.abs(x) * h, t, -0.32 + (tall * lift + 0.32) * Math.sin(Math.min(1.1, h) * 1.45) - curl * h ** 4)
      }, shade(tone, (0.93 + 0.09 * g) * vary(0.965, 1.03)), () => [0, 1, 2].map((m) => n[m] * (1.1 - 0.3 * g) + 0.6 * (Math.cos(turn) * a1[m] + Math.sin(turn) * a2[m])))
    })
  })
}
// A loose garden arrangement: roses of different sizes and ages, small buds on their own stems,
// sprays of white filler and soft eucalyptus that falls over the rim. r is its half width.
function gardenRoses(F, u, v, z, r, { tones = ['fff6dc', 'f6df9f', 'fff0cc', 'eecb74', 'fffaec', 'f8e6b8'], blooms = 9, buds = 7, tall = 0.72 } = {}) {
  blooms = Math.round(blooms * 1.3)
  const sagey = material('9fae8c'),
    leafy = material('6f8455'),
    from = (a, k = 0.3) => [u + Math.cos(a) * r * k, v + Math.sin(a) * r * k, z - 0.02]
  const place = (i, count, reach, a0) => {
    const a = i * 2.39996 + a0 + vary(-0.3, 0.3),
      q = Math.min(1.08, Math.sqrt((i + 0.35) / count) * vary(0.88, 1.12))
    return [a, q, [u + Math.cos(a) * r * reach * q, v + Math.sin(a) * r * reach * q, z + r * (tall - 0.72 * q * q) * vary(0.84, 1.16) + 0.012]]
  }
  times(blooms, (i) => {
    const [a, q, p] = place(i, blooms, 0.8, 0.4),
      size = vary(0.05, 0.07) * Math.min(1.15, 0.55 + r * 2.4),
      face = [Math.cos(a) * (0.25 + q) + vary(-0.25, 0.25), Math.sin(a) * (0.25 + q) + vary(-0.25, 0.25), 1.05 - 0.45 * q]
    F.cord([from(a, 0.1), p.map((c, m) => c - 0.02 * face[m])], 0.0025, leafy, 5)
    rose(F, p, face, size, material(tones[i % tones.length]), vary(0.55, 1.05))
    times(3, (j) => F.blade(p[0], p[1], p[2] - size * 0.5, size * 1.7, size * 0.8, a + j * 2.1 + vary(-0.4, 0.4), vary(-0.2, 0.2), shade(leafy, vary(0.8, 1.2))))
  })
  // Broad leaves fill the mouth of the bowl and sit between the blooms, so no bare stems show.
  times(46, (i) => {
    const a = i * 2.39996,
      q = Math.sqrt((i + 0.5) / 46),
      far = r * 0.78 * q
    F.blade(u + Math.cos(a) * far * 0.55, v + Math.sin(a) * far * 0.55, z + r * (0.42 - 0.36 * q * q) * vary(0.7, 1.15), r * vary(0.42, 0.6), r * vary(0.24, 0.34), a + vary(-0.5, 0.5), vary(-0.1, 0.55), shade(i % 3 ? leafy : sagey, vary(0.62, 1.02)))
  })
  times(buds, (i) => {
    const [a, q, p] = place(i + 1, buds, 1.02, 1.5)
    p[2] += r * 0.16
    F.cord([from(a, 0.15), [(u + p[0] * 2) / 3, (v + p[1] * 2) / 3, z + r * 0.35], p], 0.0018, leafy, 5)
    rose(F, p, [Math.cos(a) * q, Math.sin(a) * q, 1], vary(0.017, 0.023), material(tones[(i * 2 + 1) % tones.length]), 0.25, 3)
    F.ball(p[0], p[1], p[2] - 0.008, 0.0075, 0.0075, 0.007, leafy, 6)
  })
  // Sprays of small white blossom.
  times(5, (i) => {
    const [a, q, p] = place(i + 1, 6, 0.98, 2.6)
    times(9, () => {
      const t = p.map((c) => c + vary(-0.03, 0.03))
      F.cord([[p[0] * 0.7 + u * 0.3, p[1] * 0.7 + v * 0.3, p[2] - 0.05], t], 0.0009, sagey, 3)
      times(3, (j) => F.petal(t, [vary(-0.4, 0.4), vary(-0.4, 0.4), 1], 0.0062, j * 1.05, material('fffaf0')))
    })
  })
  // Eucalyptus: paired round leaves along arching stems.
  times(9, (i) => {
    const a = i * 2.39996 + 0.9,
      reach = r * vary(0.95, 1.4),
      fall = vary(-0.5, 0.75)
    const on = (t) => [u + Math.cos(a) * reach * t, v + Math.sin(a) * reach * t, z + r * (0.95 * t - (1.1 + fall * 0.5) * t * t) + 0.01]
    F.cord([0.1, 0.35, 0.6, 0.85, 1].map(on), 0.0016, shade(leafy, 0.85), 4)
    times(5, (j) => {
      const t = 0.34 + j * 0.15,
        s = on(t)
      for (const e of sides) F.blade(s[0], s[1], s[2], 0.036 * (1.15 - 0.45 * t), 0.03 * (1.15 - 0.45 * t), a + e * vary(0.8, 1.3), vary(-0.1, 0.5), shade(sagey, vary(0.82, 1.14)))
    })
  })
}
// Tall glossy branches, as beside the robes in the image.
function branches(F, u, v, z, k = 1, pot = true) {
  if (pot) F.lathe(u, v, z, scaled(urn, 1.25 * k), ivory, 28)
  const mouth = z + (pot ? 0.31 * k : 0)
  times(9, (i) => {
    const a = i * 2.4 + 0.3,
      reach = vary(0.2, 0.44) * k,
      rise = vary(0.55, 0.98) * k
    const point = (t) => [u + Math.cos(a) * reach * t * t, v + Math.sin(a) * reach * t * t * 0.62, mouth - 0.06 + rise * t]
    F.cord([0, 0.25, 0.5, 0.75, 1].map(point), 0.006 * k, walnut, 5)
    times(13, (j) => {
      const p = point(0.28 + j * 0.06),
        b = a + (j % 2 ? 1 : -1) * vary(0.5, 1.3)
      F.blade(p[0], p[1], p[2], 0.19 * k, 0.115 * k, b, vary(0, 1.1), shade(foliage, vary(0.6, 1.15)))
    })
  })
}
function topiary(F, u, v, z, k = 1) {
  F.lathe(u, v, z, scaled([[0.05, 0], [0.068, 0.095], [0.074, 0.097], [0.074, 0.115], [0.062, 0.115], [0, 0.105]], k), ivory, 20)
  F.ball(u, v, z + 0.17 * k, 0.078 * k, 0.078 * k, 0.073 * k, shade(foliage, 0.8), 12)
  times(330, (j) => {
    const c = 1 - (1.8 * (j + 0.5)) / 330,
      t = Math.sqrt(1 - c * c),
      b = j * 2.39996,
      lift = vary(0.95, 1.12)
    const n = [Math.cos(b) * t + vary(-0.4, 0.4), Math.sin(b) * t + vary(-0.4, 0.4), c + vary(-0.4, 0.4)]
    const l = Math.hypot(...n)
    F.petal([u + Math.cos(b) * t * 0.08 * k * lift, v + Math.sin(b) * t * 0.08 * k * lift, z + (0.17 + c * 0.075 * lift) * k], n.map((q) => q / l), 0.0135 * k, vary(0, 3), shade(material('8fa468'), vary(0.62, 1.12)), 0.45)
  })
}
const plate = (r) => [[0, 0.004], [r * 0.62, 0.004], [r, 0.019], [r * 0.99, 0.023], [r * 0.64, 0.009], [0, 0.009]]
const bowl = (r) => [[r * 0.42, 0], [r * 0.45, 0.008], [r * 0.82, r * 0.32], [r, r * 0.66], [r * 0.96, r * 0.66], [r * 0.74, r * 0.3], [0, r * 0.14]]
function dinnerware(F, u, v, z, n = 4, r = 0.13, topper = true) {
  times(n, (i) => {
    F.lathe(u, v, z, plate(r), ivory, 28)
    F.lathe(u, v, z, [[r * 0.985, 0.0235], [r * 0.9, 0.0205]], i % 2 ? brass : sprigInk, 28)
    z += 0.011
  })
  if (topper) F.lathe(u, v, z + 0.004, bowl(r * 0.62), ivory, 24)
}
// A display plate leaning on a small brass easel.
function standingPlate(F, u, v, z, r = 0.12) {
  const lean = 0.24,
    ring = (a, rad, off) => [u + Math.cos(a) * rad, v - Math.sin(a) * rad * Math.sin(lean) + off, z + r * 1.03 + Math.sin(a) * rad * Math.cos(lean)]
  for (const [r0, r1, o0, o1, col] of [
    [0, r * 0.62, 0.004, 0.004, ivory],
    [r * 0.62, r * 0.9, 0.004, 0.012, ivory],
    [r * 0.9, r, 0.012, 0.014, sprigInk],
  ])
    F.sheet(32, 1, (i, j) => ring(i * 2 * pi, r0 + (r1 - r0) * j, o0 + (o1 - o0) * j), col, () => [0, 1, 0.24])
  sprig(F, u, v + 0.018, z + r, r * 0.72)
  for (const s of sides) F.box(u + s * r * 0.4, v + 0.03, z + 0.008, 0.007, 0.09, 0.014, brass)
}
function pitcher(F, u, v, z, k = 1, col = ivory) {
  F.lathe(u, v, z, scaled([[0.055, 0], [0.068, 0.03], [0.074, 0.08], [0.058, 0.15], [0.05, 0.19], [0.06, 0.225], [0.052, 0.224], [0.04, 0.17], [0, 0.15]], k), col, 24)
  const arc = []
  times(9, (i) => {
    const a = -pi / 2 + (i / 8) * pi
    arc.push([u + (0.055 + 0.052 * Math.cos(a)) * k, v, z + (0.13 + 0.07 * Math.sin(a)) * k])
  })
  F.cord(arc, 0.008 * k, col)
}
function print(F, u, v, z, w = 0.22, h = 0.29) {
  F.box(u, v, z + h / 2, w, 0.018, h, brass, 0, 0.1)
  F.box(u, v + 0.0075, z + h / 2, w - 0.03, 0.012, h - 0.03, paper, 0, 0.1)
  sprig(F, u, v + 0.032, z + h * 0.5, h * 0.6)
}
function tray(F, u, v, z, w, d, col = brass) {
  F.lathe(u, v, z, [[0, 0.007], [0.94, 0.007], [1, 0.022], [0.98, 0.024], [0.92, 0.012], [0, 0.012]], col, 32, w / 2, d / 2)
  return z + 0.012
}

// Set pieces for one shelf. Each entry is a width and a way to draw it.
const goods = {
  boxes: [0.34, (F, u, v, z) => {
    giftBox(F, u - 0.05, v - 0.03, z, 0.21, 0.15, 0.23)
    giftBox(F, u + 0.11, v + 0.03, z, 0.1, 0.1, 0.12)
  }],
  tallBoxes: [0.25, (F, u, v, z) => {
    giftBox(F, u - 0.06, v, z, 0.11, 0.09, 0.25)
    giftBox(F, u + 0.06, v + 0.012, z, 0.11, 0.09, 0.21, { col: forest })
  }],
  ribboned: [0.27, (F, u, v, z) => {
    giftBox(F, u, v, z, 0.25, 0.2, 0.09, { band: sage })
    giftBox(F, u + 0.012, v, z + 0.09, 0.18, 0.15, 0.075, { band: brass })
  }],
  candles: [0.27, (F, u, v, z) => {
    candle(F, u - 0.085, v, z, 0.039, 0.1)
    candle(F, u + 0.005, v + 0.03, z, 0.039, 0.085)
    candle(F, u + 0.09, v - 0.01, z, 0.036, 0.13)
  }],
  flacons: [0.36, (F, u, v, z) => {
    ;[0, 1, 3, 2].forEach((kind, i) => flacon(F, u - 0.135 + i * 0.09, v + (i % 2) * 0.025, z, kind))
  }],
  creams: [0.24, (F, u, v, z) => {
    for (const s of sides) flacon(F, u + s * 0.058, v, z, 2)
  }],
  topiary: [0.18, (F, u, v, z) => topiary(F, u, v, z, 1)],
  towels: [0.33, (F, u, v, z) => folded(F, u, v, z, 4)],
  throws: [0.33, (F, u, v, z) => folded(F, u, v, z, 3, { cols: [forest, linen, sage], tie: true })],
  books: [0.3, (F, u, v, z) => {
    const t = books(F, u, v - 0.01, z, 3, { w: 0.27, cols: [forest, paper, linen], print: brass })
    candle(F, u + 0.03, v, t, 0.036, 0.075)
  }],
  basket: [0.32, (F, u, v, z) => {
    weave(F, u, v, z, 0.26, 0.2, 0.15)
    for (const s of sides) F.padded(u + s * 0.062, v, z + 0.155, 0.12, 0.19, 0.1, s > 0 ? sage : linen, 0.1 * s, 0.7)
  }],
  plate: [0.26, (F, u, v, z) => standingPlate(F, u, v - 0.05, z, 0.125)],
  crockery: [0.28, (F, u, v, z) => dinnerware(F, u, v, z, 5, 0.12)],
  pitcher: [0.18, (F, u, v, z) => pitcher(F, u, v, z, 1)],
  bowls: [0.24, (F, u, v, z) => times(3, (i) => F.lathe(u, v, z + i * 0.026, bowl(0.105), i === 1 ? sage : ivory, 24))],
  print: [0.24, (F, u, v, z) => print(F, u, v - 0.05, z)],
  vase: [0.2, (F, u, v, z) => F.lathe(u, v, z, scaled(urn, 0.86), bottle, 24)],
}
function arrange(F, from, to, v, z, names) {
  const items = names.map((n) => goods[n])
  const gap = (to - from - items.reduce((a, [w]) => a + w, 0)) / (items.length + 1)
  let u = from + gap
  for (const [w, draw] of items) {
    draw(F, u + w / 2, v, z)
    u += w + gap
  }
}

// A painted dresser: panelled base, open shelves, fluted-free stiles and a stepped crown.
function dresser(F, w, bays, { base = 0.88, top = 2.7 } = {}) {
  const depth = 0.42
  F.solid(0, 0.3, w + 0.06, 0.62)
  F.box(0, 0.28, 0.065, w + 0.03, 0.57, 0.13, shade(paint, 0.88))
  F.box(0, 0.265, 0.142, w + 0.016, 0.55, 0.024, shade(paint, 1.06))
  F.box(0, 0.26, (base + 0.13) / 2, w, 0.52, base - 0.13, paint)
  F.box(0, 0.268, base - 0.015, w + 0.02, 0.555, 0.02, shade(paint, 1.04))
  F.box(0, 0.278, base + 0.014, w + 0.05, 0.6, 0.038, shade(paint, 1.08))
  const floor = base + 0.033,
    height = top - floor,
    // The cabinets under a transom stay low enough to show its sill, and their shelves close up to suit.
    rail = top < 2.6 ? 0.11 : 0.15,
    lower = (z) => (top < 2.6 ? floor + ((z - floor) * (top - rail - floor)) / (2.47 - floor) : z)
  // Thick enough to cover the wall mouldings behind it.
  F.box(0, 0.045, floor + height / 2, w - 0.01, 0.086, height, shade(paint, 0.9))
  for (const s of sides) F.box(s * (w / 2 - 0.022), depth / 2, floor + height / 2, 0.044, depth, height, paint)
  F.box(0, depth / 2, top - rail / 2, w - 0.05, depth - 0.02, rail, paint)
  for (const [z, d, h] of [
    [top + 0.012, 0.45, 0.035],
    [top + 0.052, 0.485, 0.05],
    [top + 0.092, 0.54, 0.034],
    [top + 0.123, 0.57, 0.03],
  ])
    F.box(0, d / 2, z, w + (d - depth) * 2, d, h, shade(paint, 1.05))
  const total = bays.reduce((a, b) => a + b.w, 0)
  let u0 = -w / 2
  bays.forEach((bay, n) => {
    const bw = (bay.w / total) * w,
      u1 = u0 + bw,
      mid = (u0 + u1) / 2
    for (const edge of n ? [u1] : [u0, u1]) {
      const inner = Math.min(w / 2 - 0.033, Math.max(-w / 2 + 0.033, edge))
      if (Math.abs(edge) < w / 2 - 0.01) F.box(edge, depth / 2, floor + height / 2, 0.036, depth - 0.01, height, paint)
      F.box(inner, depth + 0.006, floor + height / 2, 0.068, 0.022, height, shade(paint, 1.04))
      F.box(inner, depth + 0.011, floor + 0.045, 0.082, 0.032, 0.09, shade(paint, 1.07))
      F.box(inner, depth + 0.011, top - rail - 0.02, 0.082, 0.032, 0.04, shade(paint, 1.07))
    }
    // Drawers across the top of the base, panelled doors beneath.
    const front = (u, z, pw, ph) => {
      F.box(u, 0.526, z, pw, 0.018, ph, shade(paint, 1.03))
      if (ph > 0.24) {
        for (const s of sides) {
          F.box(u + s * (pw / 2 - 0.052), 0.538, z, 0.016, 0.012, ph - 0.1, shade(paint, 1.12))
          F.box(u, 0.538, z + s * (ph / 2 - 0.052), pw - 0.09, 0.012, 0.016, shade(paint, 1.12))
        }
        F.box(u, 0.537, z, pw - 0.17, 0.008, ph - 0.17, shade(paint, 1.06))
      }
    }
    const pull = (u, z) => {
      F.cord([[u - 0.045, 0.537, z], [u - 0.04, 0.56, z], [u, 0.566, z], [u + 0.04, 0.56, z], [u + 0.045, 0.537, z]], 0.006, brass, 8)
    }
    const drawer = base > 0.7 ? 0.15 : base - 0.24
    front(mid, base - 0.045 - drawer / 2, bw - 0.06, drawer)
    for (const s of bw > 1 ? sides : [0]) pull(mid + s * bw * 0.24, base - 0.045 - drawer / 2)
    if (base > 0.7) {
      const ph = base - drawer - 0.24,
        pw = (bw - 0.075) / 2
      for (const s of sides) {
        front(mid + s * (pw / 2 + 0.008), 0.17 + ph / 2, pw, ph)
        F.ball(mid + s * 0.035, 0.552, 0.17 + ph * 0.8, 0.012, 0.014, 0.012, brass, 8)
      }
    }
    const a = u0 + 0.045,
      b = u1 - 0.045
    F.light(mid, 0.33, top - 0.2, 1.05, 2.3)
    if (bay.rows)
      bay.rows.forEach(([shelf, names], k) => {
        const z = lower(shelf)
        if (k) {
          F.box(mid, depth / 2 + 0.03, z - 0.014, bw - 0.03, depth - 0.12, 0.026, paint)
          F.box(mid, depth - 0.022, z - 0.014, bw - 0.03, 0.014, 0.036, shade(paint, 1.12))
        }
        arrange(F, a, b, k ? 0.245 : 0.27, k ? z : floor, names)
      })
    if (bay.robes) {
      const rail = lower(bay.rail ?? 1.98)
      F.cord([[a - 0.02, 0.255, rail], [mid, 0.255, rail], [b + 0.02, 0.255, rail]], 0.011, brass, 10)
      const n = bay.robes.length
      bay.robes.forEach((col, i) =>
        robe(F, a + 0.13 + ((b - a - 0.26) * i) / (n - 1), 0.255, rail, {
          turn: 0.98,
          len: rail - floor - 0.28,
          width: 0.175,
          col,
          trim: col === linen ? sage : linen,
        }),
      )
    }
    u0 = u1
  })
}
function juteRug(F, u, v, w, d) {
  const ring = 0.034,
    n = Math.floor(Math.min(w, d) / 2 / ring)
  times(n, (i) => {
    const a = w - 2 * ring * i,
      b = d - 2 * ring * i,
      col = shade(i > 3 && i < 8 ? material('a4a58b', 6) : jute, i % 2 ? 0.95 : 1.02)
    for (const s of sides) {
      F.box(u, v + s * (b / 2 - ring / 2), 0.009, a, ring - 0.003, 0.016, col)
      F.box(u + s * (a / 2 - ring / 2), v, 0.009, ring - 0.003, Math.max(0.01, b - 2 * ring), 0.016, col)
    }
  })
}
function pedestalTable(F, u, v, su, sv, z = 0.82) {
  // Listed from the underside round to the centre, so the top faces up.
  const rings = []
  times(9, (i) => rings.push([(1 - i / 8) * 0.97, 0]))
  F.lathe(u, v, z, [[0.3, -0.085], [0.955, -0.085], [0.97, -0.062], [0.995, -0.05], [1, -0.024], [0.99, -0.008], ...rings], oak, 56, su, sv)
  F.lathe(u, v, 0, [[0.4, 0], [0.4, 0.05], ...smooth([[0.37, 0.075], [0.25, 0.1], [0.17, 0.16], [0.16, 0.25], [0.23, 0.38], [0.255, 0.48], [0.19, 0.6], [0.16, 0.66], [0.24, 0.735]])], oak, 32)
  F.solid(u, v, su * 1.86, sv * 1.86)
}

// The table that greets you, composed as in the design image.
function heroTable(x, y) {
  const F = at(x, y, -pi / 2)
  juteRug(F, 0, 0.4, 3.1, 3)
  pedestalTable(F, 0, 0, 1.2, 0.76)
  const z = 0.82
  hydrangeas(F, 0, -0.04, z, 1.42, 13)
  const left = tray(F, 0.76, 0.33, z, 0.46, 0.27)
  candle(F, 0.89, 0.32, left, 0.043, 0.11, { lit: true })
  candle(F, 0.76, 0.37, left, 0.043, 0.09, { lit: true })
  candle(F, 0.64, 0.32, left, 0.043, 0.125, { lit: true })
  giftBox(F, 0.79, 0.07, z, 0.22, 0.17, 0.17, { all: true })
  giftBox(F, 0.55, 0.05, z, 0.22, 0.17, 0.2, { all: true })
  giftBox(F, 0.68, 0.05, z + 0.2, 0.17, 0.13, 0.14, { all: true })
  giftBox(F, 0.8, -0.2, z, 0.2, 0.17, 0.26, { all: true })
  const stackTop = books(F, 0.33, 0.44, z, 2, { w: 0.31 })
  giftBox(F, 0.4, 0.42, stackTop, 0.115, 0.09, 0.185, { all: true })
  giftBox(F, 0.27, 0.41, stackTop, 0.115, 0.09, 0.185, { all: true })
  candle(F, 0.05, 0.55, z, 0.04, 0.17, { dish: true, lit: true })
  candle(F, -0.12, 0.56, z, 0.04, 0.15, { dish: true, lit: true })
  F.lathe(-0.3, 0.5, z, [[0.052, 0], [0.054, 0.006], [0.046, 0.05], [0.05, 0.14], [0.046, 0.14], [0.04, 0.05], [0, 0.03]], agedBrass, 24)
  for (const [u, v, h] of [[-0.42, 0.24, 0.26], [-0.58, 0.18, 0.3]]) {
    F.lathe(u, v, z, [[0.06, 0], [0.06, 0.01], [0.014, 0.03], [0.011, h * 0.45], [0.02, h * 0.5], [0.011, h * 0.56], [0.014, h - 0.02], [0.07, h - 0.008], [0.07, h], [0, h]], brass, 24)
    candle(F, u, v, z + h, 0.045, 0.14, { lit: true })
  }
  giftBox(F, -0.78, 0.05, z, 0.16, 0.13, 0.25, { all: true })
  giftBox(F, -0.94, 0.16, z, 0.13, 0.12, 0.16, { all: true, col: forest })
  const right = books(F, -0.72, 0.38, z, 3, { w: 0.27, rot: -0.12 })
  giftBox(F, -0.72, 0.38, right, 0.14, 0.11, 0.07, { band: sage })
  giftBox(F, -0.62, -0.26, z, 0.22, 0.17, 0.2, { all: true })
  for (const s of sides) flacon(F, 0.35 + s * 0.05, -0.46, z, 0)
  // Woven tote on a brass stool, in front of the table.
  const [a, b] = [0.42, 1.04]
  F.solid(a, b, 0.52, 0.4)
  F.lathe(a, b, 0.36, [[0, 0], [0.99, 0], [1, 0.02], [0.97, 0.03], [0, 0.03]], oak, 32, 0.29, 0.2)
  for (const s of sides)
    for (const t of sides)
      F.cord([[a + s * 0.21, b + t * 0.13, 0.36], [a + s * 0.215, b + t * 0.135, 0.18], [a + s * 0.24, b + t * 0.16, 0]], 0.011, brass, 8)
  for (const t of sides) F.cord([[a - 0.22, b + t * 0.14, 0.13], [a, b + t * 0.14, 0.13], [a + 0.22, b + t * 0.14, 0.13]], 0.007, brass)
  tote(F, a, b, 0.392)
  // Low walnut chest with books, candles and a green glass flask.
  const [c, d] = [-0.52, 1.06]
  F.solid(c, d, 0.78, 0.44)
  F.box(c, d, 0.21, 0.74, 0.4, 0.36, walnut)
  F.box(c, d, 0.4, 0.79, 0.45, 0.028, shade(walnut, 1.12))
  F.box(c, d, 0.025, 0.7, 0.36, 0.05, shade(walnut, 0.7))
  F.box(c, d + 0.203, 0.215, 0.66, 0.012, 0.25, shade(walnut, 1.1))
  F.cord([[c - 0.06, d + 0.208, 0.24], [c - 0.05, d + 0.235, 0.24], [c + 0.05, d + 0.235, 0.24], [c + 0.06, d + 0.208, 0.24]], 0.007, brass)
  const low = books(F, c + 0.13, d + 0.02, 0.414, 3, { w: 0.34, cols: [forest, sage, linen], print: brass })
  candle(F, c + 0.18, d + 0.03, low, 0.041, 0.1, { lit: true })
  candle(F, c + 0.08, d + 0.03, low, 0.041, 0.085, { lit: true })
  F.lathe(c - 0.21, d, 0.414, [[0.07, 0], [0.092, 0.02], [0.095, 0.11], [0.07, 0.15], [0.026, 0.17], [0.024, 0.225], [0.034, 0.23], [0.034, 0.24], [0, 0.24]], bottle, 28)
}
// Tabletop and linens: the eye that built The Dandelion Patch.
function hostessTable(x, y) {
  const F = at(x, y),
    z = 0.8
  F.solid(0, 0, 2.3, 1)
  F.box(0, 0, z - 0.022, 2.3, 1, 0.044, oak)
  F.box(0, 0, z - 0.085, 2.14, 0.86, 0.085, shade(oak, 0.94))
  for (const s of sides)
    for (const t of sides)
      F.lathe(s * 1.02, t * 0.39, 0, [[0.022, 0], [0.034, 0.03], [0.026, 0.09], [0.046, 0.4], [0.038, 0.55], [0.05, 0.6], [0.05, 0.7]], oak, 14)
  F.box(0, 0, 0.17, 2.0, 0.76, 0.03, shade(oak, 0.9))
  F.box(0, 0, z + 0.003, 0.42, 1.01, 0.004, sage)
  for (const t of sides) F.box(0, t * 0.504, z - 0.11, 0.42, 0.005, 0.225, sage)
  branches(F, 0, 0, z + 0.004, 0.78)
  for (const s of sides)
    for (const t of sides) {
      F.lathe(s * 0.68, t * 0.24, z, plate(0.155), agedBrass, 28)
      dinnerware(F, s * 0.68, t * 0.24, z + 0.013, 3, 0.128)
      folded(F, s * 0.97, t * 0.25, z, 2, { w: 0.18, d: 0.2, cols: s * t > 0 ? [linen, forest] : [sage, linen], tie: true })
    }
  pitcher(F, 0.38, 0.12, z, 1.1)
  F.lathe(-0.38, 0.02, z, [[0.06, 0], [0.055, 0.012], [0.015, 0.03], [0.015, 0.11], [0.14, 0.125], [0.145, 0.137], [0, 0.133]], ivory, 28)
  times(6, (i) => F.ball(-0.38 + 0.08 * Math.cos(i * 1.05), 0.02 + 0.08 * Math.sin(i * 1.05), z + 0.158, 0.028, 0.028, 0.024, i % 2 ? sage : paper, 8))
  for (const s of sides) {
    weave(F, s * 0.62, 0, 0.185, 0.56, 0.42, 0.24)
    for (const t of sides) F.padded(s * 0.62 + t * 0.13, 0, 0.43, 0.25, 0.38, 0.16, t > 0 ? forest : linen, 0, 0.6)
  }
}
function apothecaryTable(x, y) {
  const F = at(x, y, -pi / 2),
    z = 0.82
  juteRug(F, 0, 0, 2.7, 2.7)
  pedestalTable(F, 0, 0, 0.98, 0.98)
  hydrangeas(F, 0, 0, z, 1.15, 9)
  times(8, (i) => {
    const a = (i * pi) / 4 + 0.2,
      u = Math.cos(a) * 0.66,
      v = Math.sin(a) * 0.66
    if (i % 4 === 0) {
      const t = tray(F, u, v, z, 0.36, 0.26)
      ;[0, 1, 2].forEach((k) => flacon(F, u - 0.095 + k * 0.095, v, t, [0, 1, 3][k]))
    } else if (i % 4 === 1) {
      giftBox(F, u, v, z, 0.2, 0.16, 0.13, { all: true })
      giftBox(F, u, v, z + 0.13, 0.15, 0.12, 0.09, { band: sage })
    } else if (i % 4 === 2) {
      candle(F, u - 0.06, v, z, 0.045, 0.13, { dish: true, lit: true })
      candle(F, u + 0.09, v + 0.02, z, 0.042, 0.09, { dish: true, lit: true })
    } else topiary(F, u, v, z, 1.15)
  })
}

export { rose, gardenRoses, dinnerware, tray, robe, weave, at, times, sides, vary, smooth, scaled, plate, bowl, hydrangeas, branches, topiary, folded, pitcher, sprig, candle, books, flacon }

// A leaning ladder shelf in the green of the dressers: upright posts at the wall, front legs
// that slope back to meet them, and five trays that grow shallower as they climb.
const LADDERS = [
  [['basket'], ['towels'], ['topiary', 'creams'], ['ribboned'], ['candles']],
  [['throws'], ['books'], ['vase', 'topiary'], ['flacons'], ['creams']],
  [['boxes'], ['throws'], ['candles'], ['topiary', 'print'], ['flacons']],
]
function ladderShelf(F, rows) {
  const [w, tall, t] = [0.68, 1.92, 0.034],
    back = 0.1,
    wood = shade(paint, 1.05),
    // The front face of the sloping leg at any height.
    front = (z) => 0.54 - (0.35 * z) / tall
  F.solid(0, 0.29, w, 0.5)
  for (const s of sides) {
    const u = s * (w / 2 - t / 2)
    F.box(u, back, tall / 2, t, 0.045, tall, wood)
    for (const k of sides) {
      F.sheet(1, 8, (i, j) => [u + (k * t) / 2, front(tall * j) - 0.05 * i, tall * j], wood, () => [k, 0, 0])
      F.sheet(1, 8, (i, j) => [u + (i - 0.5) * t, front(tall * j) - (k > 0 ? 0 : 0.05), tall * j], wood, () => [0, k, 0])
    }
    // The two meet under a softly rounded cap.
    F.padded(u, (back - 0.02 + front(tall)) / 2, tall + 0.004, t + 0.004, front(tall) - back + 0.052, 0.034, wood, 0, 0.5)
  }
  rows.forEach((names, i) => {
    const z = 0.22 + i * 0.365,
      [v0, v1] = [back - 0.018, front(z) - 0.006],
      d = v1 - v0
    F.box(0, (v0 + v1) / 2, z - 0.011, w - 2 * t, d, 0.022, wood)
    F.box(0, v0 + 0.006, z + 0.016, w - 2 * t, 0.012, 0.034, wood)
    F.box(0, v1 - 0.006, z - 0.012, w - 2 * t, 0.014, 0.034, shade(paint, 1.14))
    for (const s of sides) {
      F.box(s * (w / 2 - t - 0.006), (v0 + v1) / 2, z + 0.013, 0.012, d, 0.028, wood)
      // Small brass pins where each tray meets the leg.
      F.ball(s * (w / 2 + 0.001), front(z) - 0.026, z - 0.004, 0.006, 0.011, 0.011, brass, 8)
    }
    arrange(F, -w / 2 + t, w / 2 - t, (v0 + v1) / 2 + 0.012, z + 0.001, names)
  })
}
export function boutique() {
  const wall = 35.705
  const robes = [linen, silk, linen, sage, linen, silk]
  // East to west along the back wall. Widths, heights and contents all differ,
  // with clear wall, robes and foliage between the dressers.
  dresser(at(21.45, wall), 2.75, [
    { w: 1, rows: [[0, ['throws', 'ribboned']], [1.36, ['boxes', 'topiary']], [1.76, ['ribboned', 'candles']], [2.14, ['books', 'vase']]] },
    { w: 1.05, rows: [[0, ['flacons', 'print']], [1.42, ['tallBoxes', 'creams']], [1.86, ['plate', 'topiary']], [2.2, ['boxes', 'candles']]] },
    { w: 1, rows: [[0, ['basket', 'candles']], [1.36, ['books', 'creams']], [1.76, ['topiary', 'tallBoxes']], [2.14, ['throws', 'pitcher']]] },
  ], { top: 2.46 })
  {
    // Robes on a brass rail with tall branches rising behind them.
    const F = at(18.98, wall)
    garmentRail(F, 0, 0.42, 1.02)
    ;[linen, silk, linen, sage, linen].forEach((col, i) =>
      robe(F, -0.32 + i * 0.16, 0.42, 1.78, { turn: 0.55, len: 1.28, col, trim: col === sage ? linen : sage }),
    )
    F.lathe(-0.62, 0.2, 0, [[0.16, 0], [0.16, 0.04], [0.1, 0.07], [0.085, 0.9], [0.13, 0.95], [0.15, 0.955], [0.15, 0.99], [0, 0.99]], walnut, 24)
    F.solid(-0.62, 0.2, 0.32, 0.32)
    branches(F, -0.62, 0.22, 0.99, 1.05)
  }
  dresser(at(16.95, wall), 1.75, [
    { w: 1, rows: [[0, ['boxes', 'candles']], [1.36, ['flacons', 'topiary']], [1.78, ['print', 'creams']], [2.16, ['ribboned', 'topiary']]] },
    { w: 1, rows: [[0, ['topiary', 'books']], [1.36, ['tallBoxes', 'candles']], [1.78, ['flacons', 'creams']], [2.16, ['boxes', 'pitcher']]] },
  ], { top: 2.46 })
  dresser(at(14.35, wall), 2.35, [
    { w: 0.9, rows: [[0, ['crockery', 'pitcher']], [1.34, ['plate', 'plate']], [1.76, ['bowls', 'topiary']], [2.14, ['basket', 'vase']]] },
    { w: 1.25, rows: [[0, ['books', 'crockery', 'print']], [1.44, ['plate', 'plate', 'plate']], [1.9, ['bowls', 'pitcher', 'ribboned']]] },
    { w: 0.9, rows: [[0, ['pitcher', 'crockery']], [1.34, ['plate', 'plate']], [1.76, ['vase', 'bowls']], [2.14, ['topiary', 'basket']]] },
  ], { top: 2.46 })
  dresser(at(9.35, wall), 2.95, [
    { w: 0.8, rows: [[0.4, ['towels']], [0.88, ['throws', 'topiary']], [1.32, ['towels', 'creams']], [1.74, ['basket', 'candles']], [2.12, ['boxes', 'vase']]] },
    { w: 1.35, robes, rows: [[0.4, []], [2.14, ['basket', 'ribboned', 'topiary']]] },
    { w: 0.8, rows: [[0.4, ['basket']], [0.88, ['towels', 'candles']], [1.32, ['print', 'topiary']], [1.74, ['throws', 'creams']], [2.12, ['ribboned', 'pitcher']]] },
  ], { base: 0.44, top: 2.46 })
  {
    const F = at(7, wall)
    F.lathe(0, 0.32, 0, [[0.2, 0], [0.2, 0.05], [0.12, 0.09], [0.1, 0.72], [0.17, 0.78], [0.2, 0.785], [0.2, 0.82], [0, 0.82]], walnut, 28)
    F.solid(0, 0.32, 0.4, 0.4)
    branches(F, 0, 0.32, 0.82, 1.25)
  }
  dresser(at(5.1, wall), 2.2, [
    { w: 1, rows: [[0, ['flacons', 'candles']], [1.36, ['creams', 'topiary']], [1.76, ['boxes', 'candles']], [2.14, ['tallBoxes', 'vase']]] },
    { w: 1, rows: [[0, ['basket', 'topiary']], [1.36, ['flacons', 'print']], [1.76, ['throws', 'creams']], [2.14, ['books', 'topiary']]] },
  ], { top: 2.46 })
  // The far wall closes the view with a full wardrobe.
  dresser(at(0.105, 38.3, -pi / 2), 4.4, [
    { w: 0.8, rows: [[0.4, ['towels']], [0.88, ['basket', 'topiary']], [1.32, ['towels', 'candles']], [1.74, ['boxes', 'creams']], [2.14, ['basket', 'vase']]] },
    { w: 1.3, robes, rows: [[0.4, []], [2.16, ['ribboned', 'topiary', 'boxes']]] },
    { w: 1.3, robes: [silk, linen, sage, linen, silk, linen], rows: [[0.4, []], [2.16, ['basket', 'books', 'ribboned']]] },
    { w: 0.8, rows: [[0.4, ['basket']], [0.88, ['towels', 'candles']], [1.32, ['print', 'topiary']], [1.74, ['throws', 'creams']], [2.14, ['tallBoxes', 'topiary']]] },
  ], { base: 0.44, top: 2.86 })

  heroTable(17.54, 38.75)
  hostessTable(13.85, 39.05)
  apothecaryTable(8.31, 38.75)
  {
    // Robes to touch and a velvet bench, near the wardrobe wall.
    const F = at(4.3, 38.75, -pi / 2)
    juteRug(F, 0, 0.35, 2.6, 2.1)
    garmentRail(F, 0, 0, 1.5)
    ;[linen, sage, linen, silk, linen, sage, linen].forEach((col, i) =>
      robe(F, -0.54 + i * 0.18, 0, 1.78, { turn: 0.5, len: 1.3, col, trim: col === sage ? linen : sage }),
    )
    F.solid(0, 0.86, 1.3, 0.46)
    F.padded(0, 0.86, 0.42, 1.28, 0.45, 0.15, forest, 0, 0.22)
    F.box(0, 0.86, 0.325, 1.2, 0.38, 0.05, walnut)
    for (const s of sides) for (const t of sides) F.lathe(s * 0.54, 0.86 + t * 0.14, 0, [[0.016, 0], [0.03, 0.3]], walnut, 12)
    const top = folded(F, 0.36, 0.86, 0.49, 2, { cols: [linen, sage] })
    giftBox(F, 0.36, 0.86, top, 0.17, 0.14, 0.07, { band: brass })
  }
  // Ladder shelves between the street windows.
  for (const [i, x] of [3.7, 7.1, 10.5, 13.9, 17.3, 20.55].entries()) apart(() => ladderShelf(at(x, 41.135, pi), LADDERS[i % 3]))

  // Wrapping counter: painted panels, honed top, ribbon and tissue. No screens.
  const F = at(21.35, 37.02)
  F.solid(0, 0, 2.5, 0.72)
  F.box(0, 0, 0.06, 2.42, 0.64, 0.12, shade(paint, 0.88))
  F.box(0, 0, 0.53, 2.4, 0.62, 0.86, paint)
  F.box(0, 0, 0.955, 2.46, 0.68, 0.03, shade(paint, 1.08))
  F.box(0, 0, 0.99, 2.54, 0.76, 0.045, material('ffffff', 23))
  for (const s of sides) {
    for (const t of sides) {
      F.box(s * 0.85 + t * 0.26, 0.316, 0.53, 0.022, 0.016, 0.62, shade(paint, 1.12))
      F.box(s * 0.85, 0.316, 0.53 + t * 0.3, 0.54, 0.016, 0.022, shade(paint, 1.12))
      F.box(t * 0.49, 0.316, 0.53, 0.012, 0.012, 0.6, brass)
      F.box(0, 0.316, 0.53 + t * 0.3, 0.99, 0.012, 0.012, brass)
      F.box(s * 1.208, t * 0.2, 0.53, 0.016, 0.022, 0.62, shade(paint, 1.12))
      F.box(s * 1.208, 0, 0.53 + t * 0.3, 0.016, 0.42, 0.022, shade(paint, 1.12))
    }
  }
  F.text('The Boutique', 0, 0.3135, 0.55, 0.082, brass)
  const z = 1.0125
  apart(() => hydrangeas(F, 1.0, -0.04, z, 0.62, 7))
  // Ribbon on a brass spindle, tissue, and wrapped parcels ready to go.
  F.lathe(-0.45, -0.05, z, [[0.075, 0], [0.075, 0.012], [0.008, 0.018], [0.008, 0.3], [0.014, 0.31], [0, 0.325]], brass, 20)
  ;[forest, linen, sage, material('d8c48f', 6)].forEach((col, i) => {
    F.tube(-0.45, -0.05, z + 0.052 + i * 0.062, 0.056, 0.042, col, 0.056, 24)
    for (const s of sides) F.tube(-0.45, -0.05, z + 0.052 + i * 0.062 + s * 0.023, 0.066, 0.005, oak, 0.066, 24)
  })
  times(4, (i) => F.box(0.02, 0.02, z + 0.003 + i * 0.005, 0.42, 0.32, 0.004, i % 2 ? sage : paper, 0.05 * i))
  giftBox(F, 0.02, 0.02, z + 0.021, 0.24, 0.19, 0.1, { band: forest })
  for (const [u, col, h] of [[0.46, paper, 0.32], [0.72, forest, 0.27]]) {
    F.box(u, -0.04, z + h / 2, 0.22, 0.12, h, col)
    sprig(F, u, 0.023, z + h * 0.48, 0.15, 1, col === paper ? sprigInk : brass)
    for (const s of sides)
      F.cord([-1, -0.6, 0, 0.6, 1].map((t) => [u + t * 0.05, -0.04 + s * 0.05, z + h + 0.085 * (1 - t * t)]), 0.004, brass, 5)
    times(5, (i) => F.box(u - 0.07 + i * 0.035, -0.04, z + h + 0.012, 0.045, 0.08, 0.05, linen, i * 0.7, 0.3))
  }
  const t = books(F, -0.98, 0.02, z, 2, { w: 0.27 })
  candle(F, -0.98, 0.02, t, 0.042, 0.1, { lit: true })
}
