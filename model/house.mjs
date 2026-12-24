import { spaces } from '../public/rooms.js'
import { fitOut } from './interiors.mjs'
import {
  box,
  ball,
  tube,
  rod,
  vault,
  solid,
  light,
  random,
  pi,
  material,
  shade,
  write,
  handrail,
  leaf,
  padded,
  cornice,
  panelMoulding,
  fanlight,
} from './mesh.mjs'

// White wall finishes are separate from warm stone furnishings and fabrics.
const whitePaint = material('ffffff', 16),
  whiteStone = material('ffffff', 17),
  whiteOak = material('ffffff', 18)
const greenPaint = material('355344', 19)
const cream = material('f3e8d3', 1),
  stone = material('dec5a6', 1),
  pale = material('f9edd7', 1)
const oak = material('b48253', 2),
  walnut = material('694833', 2),
  lightwood = material('d6ac7e', 2)
const gold = material('bb995d', 3),
  iron = material('302e24', 3),
  porcelain = material('f5f2eb', 1)
const green = material('475440', 1),
  moss = material('617151', 6),
  velvet = material('233e30', 6)
const linen = material('f4e7d4', 6),
  sage = material('b9c1a5', 6),
  water = material('579081', 5)
const glow = material('ffdf9f', 4),
  daylight = material('fff7dc', 7),
  fire = material('ff7432', 4)
const bronze = material('8c734b', 3),
  dark = material('28281f'),
  leaves = material('798044')
const mirror = material('b2bcae', 3),
  silk = material('ddd0b2', 6)
const sides = [-1, 1]
const repeat = (n, fn) => {
  for (let i = 0; i < n; i++) fn(i)
}
function cabinet(x, y, z, w, d, h, c) {
  box(x, y, z, w, d, h, c)
  solid(x, y, w, d)
}
function frame(x, y, z, w, h, t, c, vertical = false) {
  for (const s of sides) {
    box(x + (vertical ? 0 : (s * w) / 2), y + (vertical ? (s * w) / 2 : 0), z, t, t, h + t, c)
    box(x, y, z + (s * h) / 2, vertical ? t : w, vertical ? w : t, t, c)
  }
}
function sconce(x, y, z = 2.05) {
  tube(x, y, z, 0.072, 0.36, glow)
  for (const s of sides) tube(x, y, z + s * 0.195, 0.085, 0.035, gold)
  tube(x, y, z - 0.27, 0.021, 0.15, gold)
  light(x, y, z, 0.96, 1.85)
}
function pendant(x, y, z = 2.8, ceiling = 3.85, r = 0.34) {
  tube(x, y, (z + ceiling) / 2, 0.016, ceiling - z, gold)
  tube(x, y, z, r, 0.29, glow, r * 0.9, 24)
  for (let s of sides) tube(x, y, z + s * 0.15, r * (s < 0 ? 1 : 0.91), 0.022, gold)
  ball(x, y, z - 0.18, 0.05, 0.05, 0.06, gold)
  light(x, y, z - 0.23, 6, 6)
}
function lantern(x, y, z = 2.8) {
  tube(x, y, (z + 3.85) / 2, 0.014, 3.85 - z, bronze)
  for (const s of sides) {
    for (const t of sides) {
      box(x + 0.24 * s, y + 0.24 * t, z, 0.019, 0.019, 0.57, bronze)
      rod([x + 0.24 * s, y + 0.24 * t, z + 0.28], [x, y, z + 0.53], 0.019, bronze)
      tube(x + s * 0.11, y + t * 0.11, z, 0.025, 0.23, glow)
    }
    frame(x, y + s * 0.24, z, 0.48, 0.56, 0.02, bronze)
    frame(x + s * 0.24, y, z, 0.48, 0.56, 0.02, bronze, true)
  }
  light(x, y, z - 0.12, 6.4, 6.8)
}
function bouquet(x, y, z, size = 1) {
  const k = size
  tube(x, y, z + 0.14 * k, 0.115 * k, 0.28 * k, gold, 0.17 * k)
  tube(x, y, z + 0.025 * k, 0.15 * k, 0.05 * k, bronze)
  repeat(18, (i) => {
    const a = i * 2.4,
      r = 0.212 * k
    leaf(
      x + r * Math.cos(a),
      y + r * Math.sin(a),
      z + (0.32 + random() * 0.15) * k,
      0.31 * k,
      0.128 * k,
      a,
      random() * 0.95 - 0.48,
      shade(leaves, 0.58 + random() * 0.55),
    )
  })
  repeat(13, (i) => {
    const a = i * 2.4,
      r = 0.24 * k * Math.sqrt(i / 13)
    const u = x + r * Math.cos(a),
      v = y + r * Math.sin(a),
      w = z + (0.6 - i * 0.014) * k
    rod([x, y, z + 0.23 * k], [u, v, w], 0.012 * k, moss)
    ball(u, v, w, 0.081 * k, 0.084 * k, 0.08 * k, shade(linen, 0.94 + random() * 0.16), 7)
    repeat(19, (j) => {
      const b = j * 2.4,
        rad = 0.094 * k * Math.sqrt(j / 19)
      leaf(
        u + Math.cos(b) * rad,
        v + Math.sin(b) * rad,
        w + 0.095 * k * Math.cos(j / 15),
        0.075 * k,
        0.052 * k,
        b,
        0.9 - j * 0.09,
        shade(linen, 0.96 + random() * 0.24),
      )
    })
  })
}
function tree(x, y, k = 1) {
  solid(x, y, 0.54 * k, 0.54 * k)
  tube(x, y, 0.31 * k, 0.25 * k, 0.62 * k, stone, 0.4 * k, 24)
  ball(x, y, 0.35 * k, 0.39 * k, 0.39 * k, 0.32 * k, stone, 22)
  tube(x, y, 0.091 * k, 0.29 * k, 0.13 * k, pale, 0.31 * k, 24)
  tube(x, y, 0.59 * k, 0.42 * k, 0.08 * k, pale, 0.418 * k, 24)
  tube(x, y, 0.643 * k, 0.36 * k, 0.025 * k, walnut)
  rod([x, y, 0.62 * k], [x - 0.1, y, 1.95 * k], 0.065 * k, walnut)
  repeat(20, (i) => {
    const a = i * 2.4,
      r = (0.24 + random() * 0.42) * k,
      z = (1.42 + i * 0.062) * k
    const u = x + Math.cos(a) * r,
      v = y + Math.sin(a) * r
    rod([x - 0.05, y, z - 0.53 * k], [u, v, z], 0.026 * k, walnut)
    repeat(7, () => {
      const b = random() * pi * 2,
        f = (0.16 + random() * 0.32) * k
      const dx = Math.cos(b) * f,
        dy = Math.sin(b) * f,
        dz = (random() - 0.29) * 0.67 * k
      rod([u, v, z], [u + dx, v + dy, z + dz], 0.012 * k, walnut)
      repeat(12, (j) => {
        const s = j % 2 ? 1 : -1,
          t = 0.24 + j * 0.07
        leaf(
          u + dx * t + 0.059 * k * s * Math.sin(b),
          v + dy * t - 0.059 * k * s * Math.cos(b),
          z + dz * t,
          0.185 * k,
          0.078 * k,
          b - s * 0.84,
          random() * 1.15 - 0.53,
          shade(leaves, 0.52 + random() * 0.78),
        )
      })
    })
  })
}
const rearBays = [2, 5.3, 8.6, 11.9, 16, 19.7, 23.4, 27.6, 30.75, 33.9, 38.5, 44.52]
const streetBays = [2, 5.4, 8.8, 12.2, 15.6, 19, 22.1, 27, 32, 35.5, 39, 42.5, 45.87]
function windowBay(x, y, width, dir, thermal = false) {
  const r = width / 2
  const sill = thermal ? 0.279 : 0.395
  const spring = thermal ? 3.52 : 2.272
  const rise = thermal ? 1.322 : 1.023
  const h = spring - sill
  const glass = y + dir * 0.032
  const face = y + dir * 0.062
  const sash = material('363225', 3)
  box(x, glass - dir * 0.011, (sill + spring) / 2, width, 0.022, h, daylight)
  fanlight(x, glass, spring, r, rise, daylight)
  // Bronze sash, outer reveal and fine fillet turn continuously up the jambs.
  for (const [inset, thickness, depth, offset, c] of [
    [-0.014, 0.058, 0.086, 0.032, sash],
    [0.044, 0.044, 0.06, 0.012, iron],
    [0.042, 0.013, 0.019, 0.061, bronze],
  ]) {
    const v = y + dir * offset
    vault(x, v, spring, depth, rise + inset, r + inset, thickness, c, false)
    for (const s of sides)
      box(x + s * (r + inset + thickness / 2), v, (sill + spring) / 2, thickness, depth, h, c)
  }
  for (const z of [sill, spring]) box(x, face, z, width + 0.091, 0.068, 0.064, sash)
  for (const s of sides) box(x + (s * width) / 6, face, (sill + spring) / 2, 0.035, 0.046, h, sash)
  const panes = thermal ? 5 : 4
  for (let i = 1; i < panes; i++) box(x, face, sill + (h * i) / panes, width, 0.044, 0.027, sash)
  for (let i = 1; i < 6; i++) {
    const a = (pi * i) / 6
    rod([x, face, spring], [x + r * Math.cos(a), face, spring + rise * Math.sin(a)], 0.027, sash)
  }
  vault(x, face, spring, 0.043, rise * 0.275, r * 0.275, 0.034, sash, false)
  box(x, y + dir * 0.036, sill - 0.05, width + 0.266, 0.218, 0.068, whiteStone)
  box(x, y + dir * 0.009, sill - 0.107, width + 0.159, 0.158, 0.053, whitePaint)
  light(x, y + dir * 0.42, 2.3, 8.7, 6.8, 1)
}
// Continuous partitions. Gaps correspond to the walkable connections in the plan.
function wall(vertical, fixed, from, to, doors = [], finish = whitePaint, height = 3.9, panel = true) {
  const c = finish === green ? greenPaint : finish === stone ? whiteStone : whitePaint
  const part = (u, z, len, d, h, color = c) =>
    vertical ? box(fixed, u, z, d, len, h, color) : box(u, fixed, z, len, d, h, color)
  const trim = (a, b, z, profile) =>
    cornice(vertical, fixed, a, b, z, profile, c, height > 5 && z > 3 ? [fixed === 13.2 ? -1 : 1] : sides)
  // A continuous 46 cm crown returns over the doors. The cove rises
  // from a picture rail to a deep projecting fascia and stepped bed.
  const top = Math.min(height, 3.9)
  trim(from, to, top, [
    [-0.47, 0.074],
    [-0.47, 0.111],
    [-0.455, 0.126],
    [-0.427, 0.126],
    [-0.418, 0.098],
    [-0.307, 0.098],
    [-0.296, 0.149],
    [-0.26, 0.149],
    [-0.252, 0.137],
    [-0.23, 0.146],
    [-0.201, 0.188],
    [-0.18, 0.201],
    [-0.157, 0.211],
    [-0.143, 0.244],
    [-0.093, 0.244],
    [-0.081, 0.276],
    [-0.019, 0.276],
    [-0.019, 0.075],
  ])
  function span(a, b, glazed = false) {
    const len = b - a,
      u = (a + b) / 2
    if (len <= 0.001) return
    part(u, height / 2, len, 0.15, height)
    solid(vertical ? fixed : u, vertical ? u : fixed, vertical ? 0.15 : len, vertical ? len : 0.15)
    trim(a, b, 0, [
      [0, 0.137],
      [0.08, 0.137],
      [0.099, 0.116],
      [0.236, 0.116],
      [0.247, 0.13],
      [0.277, 0.13],
      [0.286, 0.108],
      [0.305, 0.098],
      [0.316, 0.075],
    ])
    if (!panel || len < 0.68 || glazed) return
    trim(a, b, 1.056, [
      [-0.094, 0.074],
      [-0.094, 0.098],
      [-0.074, 0.114],
      [-0.047, 0.114],
      [-0.038, 0.132],
      [0.024, 0.132],
      [0.047, 0.158],
      [0.076, 0.158],
      [0.076, 0.074],
    ])
    // Larger, calmer panel bays. Keep the casing and panel profiles clear of one another.
    const margin = Math.min(0.31, len * 0.18)
    const n = Math.max(1, Math.round((len - 2 * margin) / 1.99))
    const spacing = (len - 2 * margin + 0.148) / n
    repeat(n, (i) => {
      const center = a + margin + (i + 0.5) * spacing - 0.074
      for (const [z, h] of [
        [0.639, 0.501],
        [(top + 0.636) / 2, top - 1.816],
      ]) {
        panelMoulding(vertical, fixed, center, z, spacing - 0.148, h, c)
      }
    })
  }
  let prev = from
  // Stop wall panels and chair rails at each window reveal.
  if (!vertical && (fixed === 0 || fixed === 41.3)) {
    const half = fixed === 0 ? 1.185 : 1.255
    for (const x of fixed === 0 ? rearBays : streetBays) {
      span(prev, x - half)
      span(x - half, x + half, true)
      prev = x + half
    }
  }
  for (const [at, width = 1.5] of doors) {
    span(prev, at - width / 2)
    const rise = Math.min(0.77, width * 0.5)
    part(at, (height + 2.24 + rise) / 2, width, 0.15, height - 2.24 - rise)
    const arch = (inset, depth, size) =>
      vault(
        vertical ? fixed : at,
        vertical ? at : fixed,
        2.24,
        depth,
        rise + inset,
        width / 2 + inset,
        size,
        c,
        vertical,
      )
    arch(0, 0.284, 0.207)
    arch(0.018, 0.333, 0.036)
    arch(0.147, 0.347, 0.047)
    arch(0.193, 0.303, 0.039)
    part(at, 2.24 + rise + 0.123, 0.156, 0.376, 0.246)
    repeat(30, (i) => {
      const t = (i + 0.5) / 15 - 1
      const gap = rise * (1 - Math.sqrt(1 - t * t))
      part(at + (t * width) / 2, 2.24 + rise - gap * 0.5, width / 30 + 0.001, 0.149, gap + 0.02)
    })
    for (const s of sides) {
      const center = at + s * (width / 2 + 0.113)
      part(center, 1.121, 0.224, 0.284, 2.242)
      for (const fluting of [-0.081, -0.031, 0.031, 0.081])
        part(center + fluting, 1.224, 0.022, 0.322, 1.775)
      part(center, 0.16, 0.249, 0.356, 0.318)
      part(center, 0.33, 0.264, 0.374, 0.046)
      part(center, 2.106, 0.246, 0.323, 0.045)
      part(center, 2.174, 0.265, 0.353, 0.096)
      part(center, 2.24, 0.304, 0.405, 0.058)
    }
    prev = at + width / 2
  }
  span(prev, to)
}
const east = (x, y1, y2, ...opts) => wall(true, x, y1, y2, ...opts)
const north = (y, x1, x2, ...opts) => wall(false, y, x1, x2, ...opts)
function shell() {
  north(0, 0, 54)
  north(41.3, 0, 54)
  east(0, 0, 41.3)
  east(54, 0, 41.3)
  north(7.2, 0, 54, [[7, 1.9], [15.4], [27], [37.2]])
  for (const x of [14, 25.7, 35.7]) east(x, 0, 7.2, x === 25.7 ? [[3.6, 1.8]] : [])
  north(8.9, 0, 54, [[12], [16.35, 1.65], [22], [48.43, 1.26], [53.1, 1.35]])
  east(15.4, 8.9, 33.9, [[12], [17.9], [21], [28.1]])
  east(17.3, 8.9, 33.9, [[11], [16.2, 1.9], [24, 1.9], [32.2]], stone, 4.2)
  for (const y of [16, 19.6, 22.3]) north(y, 0, 15.4)
  east(7.7, 16, 19.6, [[17.9]])
  for (const y of [27.24, 29.04]) {
    const count = y === 27.24 ? 4 : 3
    north(
      y,
      0,
      15.4,
      Array.from({ length: count }, (_, i) => [((i + 0.5) * 15.4) / count, 1.26]),
    )
    for (let i = 1; i < count; i++)
      east((i * 15.4) / count, y === 27.24 ? 22.3 : y, y === 27.24 ? y : 33.9)
  }
  north(13.2, 17.3, 40.3, [[19], [38.4]], stone, 5.5, false)
  north(
    26.6,
    17.3,
    40.3,
    Array.from({ length: 5 }, (_, i) => [19.6 + i * 4.6, 1.82]),
    stone,
    5.5,
    false,
  )
  north(30.5, 17.3, 40.3, [], green)
  for (let i = 1; i < 5; i++) east(17.3 + i * 4.6, 26.6, 30.5, [], i === 1 ? lightwood : stone)
  east(40.3, 8.9, 33.9, [[11.95, 1.4], [16.4, 2], [24.6, 2.1], [32.2]], cream, 4.3)
  east(52.2, 8.9, 33.9, [[14], [29.5]])
  north(11.1, 40.3, 52.2, [[46.25, 1.8]])
  north(21.5, 40.3, 52.2, [[46.25, 3.5]], green)
  north(33.9, 0, 54, [
    [16.35, 1.6],
    [28.8, 1.65],
    [46.25, 2.2],
    [53.1, 1.3],
  ])
  north(35.6, 0, 54, [[12], [28.85], [37], [53.1, 1.25]])
  east(24, 35.6, 41.3, [[38, 2.1]])
  east(30, 35.6, 41.3, [[38, 2.1]])
  for (const room of spaces) {
    const { x, y, w, h, id } = room
    const wood = [0, 1, 2, 3, 7, 9, 17, 18, 19, 21, 22, 23, 24].includes(id)
    const cols = Math.ceil(w / 3.5),
      rows = Math.ceil(h / 3.6)
    box(
      x + w / 2,
      y + h / 2,
      -0.085,
      w,
      h,
      0.16,
      wood ? material('f2dcb9', 8) : material('e2ceb3', 9),
      0,
      0,
      0.19,
    )
    if (id === 15) continue
    box(x + w / 2, y + h / 2, 3.98, w, h, 0.2, whitePaint)
    repeat(cols, (i) =>
      repeat(rows, (j) => {
        const cx = x + ((i + 0.5) * w) / cols,
          cy = y + ((j + 0.5) * h) / rows
        if ([1, 18].includes(id)) lantern(cx, cy)
        else if ([0, 2, 9, 16, 17, 19].includes(id)) pendant(cx, cy, 2.92, 3.88, id === 17 ? 0.54 : 0.31)
        else if ([7, 22, 23, 24].includes(id)) {
          tube(cx, cy, 3.877, 0.088, 0.017, whitePaint)
          tube(cx, cy, 3.865, 0.063, 0.012, bronze)
          tube(cx, cy, 3.856, 0.052, 0.009, material('c3bba2', 4))
          light(cx, cy, 3.61, 3.93, 5.8, 1)
        } else {
          tube(cx, cy, 3.836, 0.095, 0.028, glow)
          light(cx, cy, 3.45, 5.1, 6)
        }
      }),
    )
    if ([22, 23, 24].includes(id)) {
      // Indirect perimeter wash outside the mat and carriage sight lines.
      for (const s of sides) {
        const v = y + (s < 0 ? 0.222 : h - 0.222)
        box(x + w / 2, v, 3.747, w - 0.492, 0.023, 0.018, material('c3ad87', 4))
        repeat(cols * 2, (i) =>
          light(x + ((i + 0.5) * w) / (cols * 2), v + s * -0.123, 3.732, 0.575, 2.264, 1),
        )
      }
    }
  }
  for (const x of rearBays) windowBay(x, 0.125, 2.18, 1)
  for (const x of streetBays) windowBay(x, 41.17, 2.32, -1)
  for (let x = 2; x < 54; x += 5) {
    if (Math.abs(x - 27) > 3) sconce(x, 35.34)
    sconce(x, 7.48)
  }
}

function cushion(x, y, z, w, d, h, c) {
  box(x, y, z, w - 0.04, d - 0.04, h, c)
  for (const s of sides) {
    ball(x, y + s * (d / 2 - 0.028), z, w * 0.49, 0.046, h * 0.495, c, 10)
    ball(x + s * (w / 2 - 0.028), y, z, 0.046, d * 0.49, h * 0.495, c, 10)
  }
}
function chaise(x, y) {
  solid(x, y, 2.05, 0.89)
  for (const i of sides)
    for (const j of sides) tube(x + i * 0.86, y + j * 0.34, 0.14, 0.029, 0.28, bronze)
  box(x, y, 0.275, 2, 0.84, 0.095, walnut)
  cushion(x, y, 0.426, 2, 0.86, 0.22, linen)
  box(x - 0.8, y, 0.695, 0.8, 0.24, 0.66, linen, pi / 2, 0.13)
  ball(x - 0.846, y, 1.014, 0.13, 0.41, 0.07, linen, 18)
  box(x - 0.57, y, 0.77, 0.51, 0.16, 0.45, velvet, pi / 2, 0.25)
  ball(x - 0.56, y, 0.784, 0.129, 0.256, 0.239, velvet, 18)
  for (const s of sides) {
    ball(x - 0.44, y + 0.314 * s, 0.62, 0.25, 0.105, 0.11, linen, 12)
    box(x, y + s * 0.438, 0.406, 1.94, 0.016, 0.018, silk)
  }
  box(x + 0.62, y, 0.56, 0.389, 0.892, 0.06, linen)
  box(x + 0.62, y, 0.594, 0.33, 0.82, 0.036, cream)
}
function poolHall() {
  vault(28.8, 19.9, 4.18, 23.2, 3.92, 6.61, 0.3, whiteStone)
  for (const x of [17.3, 40.3]) box(x, 19.9, 6.25, 0.16, 13.4, 4.2, whiteStone)
  for (let i = 0; i <= 5; i++) {
    const x = 17.65 + i * 4.46
    for (const s of sides) {
      const y = 19.9 + s * 6.36
      box(x, y, 2.1, 0.65, 0.84, 4.2, whiteStone)
      for (const [z, w] of [
        [3.12, 0.753],
        [3.22, 0.845],
        [3.35, 0.961],
      ])
        box(x, y, z, w, 0.96, 0.09, whiteStone)
      for (const z of [0.19, 0.42, 3.96, 4.12])
        box(x, y, z, 0.77, 0.914, z == 0.19 ? 0.38 : 0.11, whiteStone)
      sconce(x, y - s * 0.53, 2.63)
      light(x, y - s * 0.64, 2.67, 2.25, 2.65)
    }
    if (i < 5) {
      const center = x + 2.23
      if (i > 0 && i < 4) windowBay(center, 13.34, 3.42, 1, true)
      for (const s of sides)
        vault(center, 19.9 + s * 6.23, 3.22, 0.48, 1.68, 1.95, 0.22, whiteStone, false)
      light(center, 19.9, 5.5, 13, 9, 1)
      light(center, 19.9, 2.68, 3, 7, 1)
    }
  }
  // Pool coping and brass stair rails
  const cx = 28.8,
    cy = 19.9
  box(cx, cy, 0.03, 13.2, 4.23, 0.05, water, 0, 0, 0.16)
  solid(cx, cy, 13.2, 4.23)
  for (const s of sides) {
    box(cx, cy + s * 2.21, 0.047, 13.62, 0.2, 0.102, pale)
    box(cx + s * 6.7, cy, 0.047, 0.2, 4.24, 0.102, pale)
    box(cx, cy + s * 2.1, 0.05, 13.2, 0.04, 0.078, green)
    const y = cy + s * 1.5
    const rail = [
      [35.97, 0.01],
      [35.97, 0.65],
    ]
    repeat(12, (i) =>
      rail.push([35.77 + 0.2 * Math.cos((i * pi) / 22), 0.675 + 0.2 * Math.sin((i * pi) / 22)]),
    )
    rail.push(
      [35.54, 0.875],
      [35.46, 0.86],
      [35.38, 0.816],
      [34.67, 0.34],
      [34.61, 0.29],
      [34.57, 0.226],
      [34.56, 0.176],
      [34.56, 0.04],
    )
    handrail(rail, y, 0.035, gold)
    tube(35.97, y, 0.032, 0.096, 0.065, gold, 0.063)
    solid(35.72, y, 0.59, 0.09)
  }
  for (const x of [22, 26.62, 31.16, 35.67]) {
    chaise(x, 14.83)
    chaise(x, 25.12)
    for (const y of [15.15, 24.84]) {
      tube(x + 1.41, y, 0.25, 0.05, 0.5, bronze)
      tube(x + 1.41, y, 0.485, 0.34, 0.046, gold)
      bouquet(x + 1.41, y, 0.51, 0.58)
    }
  }
  for (const y of [17.44, 22.36]) {
    tree(18.82, y, 1.39)
    tree(39.12, y, 1.01)
    for (const x of [20.42, 24.26, 29.13, 33.4, 36.93]) {
      tube(x, y, 0.24, 0.12, 0.42, glow)
      for (const s of sides) {
        frame(x, y + s * 0.165, 0.32, 0.33, 0.6, 0.025, bronze)
        frame(x + s * 0.165, y, 0.32, 0.33, 0.6, 0.025, bronze, true)
      }
      light(x, y, 0.56, 0.68, 1.7)
      solid(x, y, 0.32, 0.32)
      box(x, y, 0.026, 0.39, 0.39, 0.05, gold)
      box(x, y, 0.618, 0.37, 0.37, 0.035, gold)
      vault(x, y, 0.636, 0.024, 0.118, 0.089, 0.016, bronze)
    }
  }
  vault(17.84, cy, 3.1, 0.56, 2.36, 2.42, 0.26, whiteStone)
  for (const s of sides) {
    box(17.84, cy + s * 2.56, 1.55, 0.56, 0.32, 3.1, whiteStone)
    sconce(18.22, cy + s * 2.56)
  }
  tube(18.88, cy, 0.155, 0.8, 0.31, pale, 0.8, 32)
  tube(18.88, cy, 0.45, 0.27, 0.35, stone, 0.19, 24)
  bouquet(18.88, cy, 0.61, 2.23)
  for (let j = 0; j < 21; j++) {
    const a = j * 2.4,
      u = 18.88 + Math.cos(a) * 0.78,
      v = cy + Math.sin(a) * 0.78,
      z = 1.68 + random() * 0.63
    rod([18.88, cy, 1.18], [u, v, z], 0.009, leaves)
    for (let i = 1; i <= 6; i++)
      leaf(
        18.88 + ((u - 18.88) * i) / 6,
        cy + ((v - cy) * i) / 6,
        1.18 + ((z - 1.18) * i) / 6,
        0.27,
        0.117,
        a + (i % 2 ? 0.76 : -0.76),
        0.58,
        leaves,
      )
  }
  solid(18.88, cy, 1.54, 1.54)
  light(19.5, cy, 2.72, 3, 4)
  for (const s of sides) {
    tube(20.21, cy + s * 1.72, 0.3, 0.105, 0.55, glow)
    sconce(18, cy + s * 1.67, 1.81)
    light(18.33, cy + s * 1.67, 1.75, 1.6, 2.42)
  }
  for (let i = 0; i < 2; i++) {
    const x = 19.6 + i * 4.6,
      c = i ? stone : lightwood
    box(x, 30.35, 1.86, 4.42, 0.12, 3.69, i ? whiteStone : whiteOak)
    if (!i)
      repeat(46, (j) =>
        box(
          x - 2.12 + j * 0.094,
          30.23,
          1.82,
          0.078,
          0.16,
          3.64,
          shade(whiteOak, 0.93 + random() * 0.07),
        ),
      )
    for (let j = 0; j < 2; j++) {
      const y = 29.22 + j * 0.68,
        z = 0.22 + j * 0.23
      cabinet(x, y, z, 4.26, 0.69, z * 2, c)
      box(x, y - 0.34, z * 2 - 0.09, 4.21, 0.024, 0.04, glow)
      if (!i) repeat(8, (t) => box(x, y - 0.28 + t * 0.08, z * 2 + 0.026, 4.18, 0.068, 0.055, oak))
    }
    for (const s of sides) {
      sconce(x + s * 1.56, 30)
      for (let j = 0; j < 3; j++) box(x + s * 1.37, 29.85, 1.03 + j * 0.09, 0.56, 0.35, 0.078, linen)
    }
  }
  // Rain and cold stations
  tube(28.8, 28.7, 3.27, 0.53, 0.09, gold, 0.53, 32)
  tube(28.8, 28.7, 3.64, 0.04, 0.72, gold)
  repeat(58, (i) =>
    box(
      28.8 + 0.465 * Math.cos(i * 2.4),
      28.7 + 0.465 * Math.sin(i * 2.4),
      1.68,
      0.006,
      0.006,
      3.1,
      mirror,
    ),
  )
  cabinet(33.4, 29.04, 0.32, 3.29, 2.18, 0.64, pale)
  box(33.4, 29.04, 0.654, 2.88, 1.8, 0.034, water)
  for (const s of sides) sconce(33.4 + s * 1.27, 30.22)
  tube(38, 28.84, 0.44, 0.36, 0.88, stone, 0.23)
  tube(38, 28.84, 0.94, 0.23, 0.38, porcelain, 0.65, 32)
  repeat(65, () =>
    ball(
      38 + random() * 0.75 - 0.38,
      28.84 + random() * 0.7 - 0.35,
      1.13 + random() * 0.09,
      0.09,
      0.1,
      0.09,
      cream,
      5,
    ),
  )
  solid(38, 28.84, 1.22, 1.22)
}

function chair(x, y, dir = 1, c = linen, wide = 0.55) {
  solid(x, y, wide, 0.58)
  for (const i of sides)
    for (const j of sides) box(x + i * (wide * 0.41), y + j * 0.21, 0.22, 0.036, 0.036, 0.45, walnut)
  box(x, y, 0.46, wide, 0.55, 0.125, c)
  box(x, y + dir * 0.25, 0.76, wide, 0.108, 0.63, c, 0, -dir * 0.09)
  for (const i of sides) box(x + i * wide * 0.47, y + dir * 0.25, 0.766, 0.018, 0.117, 0.57, gold)
}
function table(x, y, z, w, d, finish = walnut) {
  cabinet(x, y, z - 0.044, w, d, 0.088, finish)
  for (const s of sides)
    for (const t of sides) {
      tube(
        x + s * (w * 0.5 - 0.12),
        y + t * (d * 0.5 - 0.12),
        z * 0.47,
        0.034,
        z * 0.94,
        walnut,
        0.062,
        8,
      )
      tube(x + s * (w * 0.5 - 0.12), y + t * (d * 0.5 - 0.12), 0.046, 0.04, 0.092, gold, 0.04, 8)
    }
}
function bottles(x, y, z, n) {
  repeat(n, (i) => {
    const u = x + i * 0.14,
      h = 0.085 + random() * 0.14
    tube(u, y, z + h * 0.5, 0.05, h, [cream, green, bronze, porcelain][i % 4], 0.048, 8)
    tube(u, y, z + h + 0.023, 0.033, 0.047, gold, 0.034, 8)
    box(u, y + 0.05, z + h * 0.5, 0.07, 0.005, 0.052, linen)
  })
}
function bookcase(x, y, w, retail = false, c = green) {
  cabinet(x, y, 1.6, w, 0.36, 3.2, c)
  for (const s of sides) box(x + s * (w / 2 - 0.044), y + 0.19, 1.59, 0.08, 0.39, 3.18, shade(c, 1.12))
  for (let row = 0; row < 6; row++) {
    const z = 0.72 + row * 0.414
    box(x, y + 0.12, z, w, 0.55, 0.042, shade(c, 1.26))
    if (retail) bottles(x - w / 2 + 0.24, y + 0.275, z + 0.022, Math.floor((w - 0.38) / 0.14))
    else {
      const start = x - w / 2 + 0.163
      const colors = [linen, shade(oak, 0.86), walnut, green, lightwood, silk, caramel, velvet]
      const gap = (row + Math.floor(x)) % 2 === 0
      for (let u = start; u < x + w / 2 - 0.14;) {
        const width = 0.046 + random() * 0.042
        const h = 0.211 + random() * 0.139
        const color = colors[Math.floor(random() * colors.length)]
        if ((gap && u > x - 0.21 && u < x + 0.379) || (!gap && u < x - 0.127)) {
          u += width + 0.009
          continue
        }
        const d = 0.208 + random() * 0.03
        box(u, y + d, z + h / 2 + 0.02, width, 0.237, h, color)
        box(u, y + d + 0.123, z + h * 0.716, width * 0.863, 0.008, 0.012, gold)
        u += width + 0.009
      }
      const u = gap ? x + 0.068 : start + 0.247
      const top = z + 0.024
      stack(u, y + 0.216, top, 2 + (row % 2))
      if (row % 3 === 1) {
        ball(u, y + 0.196, top + 0.234, 0.092, 0.081, 0.072, porcelain)
        tube(u, y + 0.196, top + 0.309, 0.042, 0.058, porcelain)
      } else if (row % 3 === 2) {
        box(u, y + 0.234, top + 0.22, 0.245, 0.044, 0.166, shade(green, 1.41))
        frame(u, y + 0.257, top + 0.226, 0.247, 0.169, 0.023, gold)
      }
    }
  }
  for (const [z, depth, h] of [
    [3.146, 0.591, 0.084],
    [3.238, 0.643, 0.132],
    [3.32, 0.716, 0.043],
    [3.381, 0.779, 0.084],
  ])
    box(x, y + 0.102, z, w + 0.117, depth, h, shade(c, 1.16))
  for (const s of sides) {
    const u = x + s * (w / 2 - 0.074)
    box(u, y + 0.369, 1.578, 0.144, 0.105, 3.076, shade(c, 1.089))
    for (const offset of [-0.044, 0, 0.044])
      box(u + offset, y + 0.431, 1.624, 0.017, 0.021, 2.62, shade(c, 1.34))
    for (const z of [0.187, 3.023]) box(u, y + 0.399, z, 0.186, 0.154, 0.127, shade(c, 1.23))
    const door = x + (s * (w - 0.33)) / 4
    box(door, y + 0.27, 0.373, (w - 0.365) / 2, 0.176, 0.593, c)
    frame(door, y + 0.381, 0.379, (w - 0.62) / 2, 0.414, 0.047, shade(c, 1.33))
    ball(x + s * 0.092, y + 0.411, 0.52, 0.027, 0.039, 0.028, bronze, 8)
  }
  box(x, y + 0.202, 0.077, w + 0.089, 0.482, 0.137, shade(c, 0.88))
}
function art(x, y, z = 2.3) {
  box(x, y, z, 2, 0.064, 1.5, material('ffffff', 10))
  frame(x, y + 0.04, z, 2.06, 1.56, 0.09, gold)
  frame(x, y - 0.04, z, 2.06, 1.56, 0.09, gold)
}
function tableLamp(x, y, z) {
  tube(x, y, z + 0.25, 0.021, 0.5, gold)
  tube(x, y, z + 0.034, 0.127, 0.068, bronze)
  tube(x, y, z + 0.51, 0.22, 0.26, glow, 0.106)
  light(x, y, z + 0.43, 0.8, 2.4)
}
function arrival() {
  cabinet(26.45, 37.22, 0.515, 3.25, 0.78, 1.03, green)
  box(26.45, 37.22, 0.085, 3.32, 0.82, 0.16, gold)
  box(26.45, 37.22, 1.052, 3.46, 0.93, 0.09, pale)
  for (let i = 0; i < 4; i++)
    frame(25.28 + i * 0.78, 37.627, 0.55, 0.663, 0.655, 0.028, shade(green, 1.27))
  for (const s of sides) {
    tableLamp(26.45 + s * 1.34, 37.34, 1.1)
    sconce(26 + s * 1.56, 35.89)
  }
  bouquet(25.84, 37.24, 1.1, 1.18)
  art(26, 35.77)
  tree(24.84, 40.32, 0.94)
  tree(29.13, 40.32, 0.94)
  for (const x of [1.75, 4.7, 7.65, 15.4, 18.4, 21.5]) bookcase(x, 35.89, 2.72, true)
  for (const x of [3, 7.7, 13, 18.7]) {
    if (x === 18.7 || x === 7.7) {
      solid(x, 38.64, 2.37, 2.088)
      tube(x, 38.64, 0.826, 1.207, 0.133, oak, 1.248, 48)
      tube(x, 38.64, 0.772, 1.218, 0.026, bronze, 1.218, 48)
      tube(x, 38.64, 0.181, 1.026, 0.073, walnut, 1.087, 40)
      for (const s of sides)
        for (const t of sides) {
          const u = x + s * 0.664,
            v = 38.64 + t * 0.587
          tube(u, v, 0.417, 0.063, 0.737, oak, 0.094)
          for (const h of [0.116, 0.605, 0.713]) ball(u, v, h, 0.108, 0.108, 0.064, walnut)
        }
      for (const s of sides) {
        for (let i = 0; i < 5; i++) {
          const v = 38.64 + s * (0.742 + 0.009 * i)
          padded(x, v, 0.26 + 0.082 * i, 0.739, 0.425, 0.086, i % 2 ? linen : sage, 0.034 * i)
          tube(x + (i - 2) * 0.178, v, 0.987, 0.079, 0.167, porcelain)
          tube(x + (i - 2) * 0.178, v, 1.084, 0.081, 0.028, bronze)
        }
      }
    } else table(x, 38.64, 0.89, 2.7, 1.12, oak)
    bouquet(x, 38.64, 0.9, 1.51)
    for (const s of sides)
      repeat(3, (j) => {
        const u = x + s * 0.92,
          v = 38.28 + j * 0.35
        box(u, v, 1.056, 0.37, 0.3, 0.305, j === 1 ? green : cream)
        box(u, v, 1.217, 0.39, 0.32, 0.036, gold)
        box(u, v, 1.237, 0.058, 0.32, 0.009, sage)
      })
  }
  tree(1, 40)
  cabinet(21.26, 36.98, 0.51, 2.7, 0.68, 1.02, green)
  box(21.26, 36.98, 1.043, 2.82, 0.8, 0.074, cream)
  // Bistro banquette, marble service island and pâtisserie
  for (const x of [33, 36, 39, 42, 45]) {
    cabinet(x, 40.76, 0.285, 2.95, 0.71, 0.57, velvet)
    box(x, 41, 1.01, 2.95, 0.21, 0.95, velvet)
    for (let j = 0; j < 11; j++) box(x - 1.33 + j * 0.266, 40.86, 1.01, 0.024, 0.028, 0.9, moss)
    for (const s of sides) {
      const u = x + s * 0.66
      tube(u, 39.83, 0.4, 0.09, 0.8, bronze)
      tube(u, 39.83, 0.8, 0.48, 0.055, pale, 0.48, 22)
      solid(u, 39.83, 0.92, 0.92)
      solid(u, 39.02, 0.529, 0.536)
      padded(u, 39.02, 0.484, 0.548, 0.512, 0.131, linen)
      for (const a of sides)
        for (const b of sides)
          rod(
            [u + a * 0.235, 39.02 + b * 0.223, 0.018],
            [u + a * 0.19, 39.02 + b * 0.191, 0.454],
            0.042,
            oak,
          )
      for (const a of sides)
        rod([u + a * 0.194, 38.823, 0.424], [u + a * 0.198, 38.748, 0.789], 0.036, oak)
      padded(u, 38.75, 0.859, 0.523, 0.081, 0.476, oak, 0, 0.869, 0.085)
      padded(u, 38.756, 0.865, 0.455, 0.091, 0.402, silk, 0, 0.85, 0.085)
      for (let j = -3; j <= 3; j++)
        for (const a of sides)
          rod(
            [u + j * 0.042 - 0.064, 38.755 + a * 0.048, 0.735],
            [u + j * 0.042 + 0.064, 38.755 + a * 0.048, 0.973],
            0.01,
            lightwood,
          )
      bouquet(u + 0.22, 39.92, 0.84, 0.42)
      if (s === 1) {
        for (let k = 0; k < 3; k++) {
          tube(u - 0.08, 39.8, 0.87 + k * 0.125, 0.19 - k * 0.033, 0.017, porcelain)
          repeat(5, (j) =>
            ball(
              u - 0.08 + Math.cos(j * 1.257) * (0.119 - 0.018 * k),
              39.8 + Math.sin(j * 1.257) * (0.119 - 0.018 * k),
              0.911 + k * 0.125,
              0.046,
              0.043,
              0.037,
              k === 2 ? material('ac3830') : lightwood,
              6,
            ),
          )
        }
        tube(u - 0.08, 39.8, 1.046, 0.011, 0.42, gold)
      } else tube(u, 39.7, 0.894, 0.075, 0.132, porcelain)
    }
  }
  cabinet(40.8, 36.94, 0.51, 6.3, 0.86, 1.02, green)
  box(40.8, 36.94, 1.05, 6.45, 1, 0.085, pale)
  for (let j = 0; j < 7; j++) {
    frame(38.12 + j * 0.89, 37.383, 0.55, 0.77, 0.77, 0.029, moss)
    tube(38.12 + j * 0.89, 37.86, 0.36, 0.048, 0.72, bronze)
    tube(38.12 + j * 0.89, 37.86, 0.74, 0.22, 0.11, velvet)
  }
  box(39.3, 36.97, 1.38, 1.03, 0.47, 0.6, iron)
  for (const x of [40.8, 42, 43.2]) {
    tube(x, 36.98, 1.2, 0.032, 0.24, gold)
    tube(x, 36.98, 1.339, 0.38, 0.033, porcelain)
    repeat(8, (i) =>
      ball(
        x + Math.sin(i * 0.8) * 0.21,
        36.98 + Math.cos(i * 0.8) * 0.21,
        1.43,
        0.104,
        0.074,
        0.062,
        oak,
        8,
        i,
      ),
    )
  }
  east(47.34, 35.6, 41.3, [[38.4]], cream)
  cabinet(50.9, 40.77, 0.49, 5.85, 0.75, 0.98, mirror)
  cabinet(51, 36.26, 0.5, 3.2, 0.8, 1, mirror)
  box(50.9, 40.71, 2.38, 3.24, 1.13, 0.42, mirror)
  for (let i = 0; i < 6; i++) tube(49.62 + i * 0.5, 40.72, 1, 0.19, 0.036, iron)
}

const limestone = material('ead8bc', 15),
  damask = material('f2e7cf', 14)
const forest = material('536041', 6),
  caramel = material('bd9063', 6)
function hearth(x, y) {
  // Carved stone surround with a recessed firebox, layered cornice and projecting hearth.
  const front = y + 0.49
  cabinet(x, y, 1.83, 3.37, 0.61, 3.66, whitePaint)
  cabinet(x, y + 0.433, 0.103, 3.65, 1.282, 0.206, limestone)
  box(x, y + 0.443, 0.216, 3.706, 1.32, 0.062, pale)
  box(x, front + 0.013, 0.846, 1.67, 0.024, 1.24, material('b76128', 11))
  box(x, front - 0.056, 0.845, 2.14, 0.124, 1.26, dark)
  for (const side of sides) {
    const u = x + side * 1.211
    box(x + side * 0.897, front + 0.167, 0.84, 0.132, 0.36, 1.23, iron)
    box(u, front + 0.02, 0.926, 0.52, 0.67, 1.36, limestone)
    for (const [h, w, d, z] of [
      [0.192, 0.66, 0.78, 0.336],
      [0.067, 0.6, 0.737, 0.462],
      [0.066, 0.62, 0.74, 1.31],
      [0.12, 0.697, 0.81, 1.4],
    ]) {
      box(u, front + 0.026, z, w, d, h, limestone)
    }
    for (let i = -2; i <= 2; i++) tube(u + i * 0.084, front + 0.348, 0.899, 0.035, 0.823, pale, 0.035, 10)
    box(x + side * 0.812, front + 0.332, 0.842, 0.056, 0.064, 1.193, bronze)
    tube(x + side * 0.634, front + 0.286, 0.393, 0.026, 0.31, iron)
    ball(x + side * 0.634, front + 0.286, 0.553, 0.048, 0.048, 0.058, gold)
    sconce(x + side * 1.211, front + 0.067, 2.662)
  }
  for (const [z, w, d, h] of [
    [1.472, 3.09, 0.737, 0.126],
    [1.622, 3.147, 0.814, 0.215],
    [1.762, 3.31, 0.912, 0.065],
    [1.847, 3.428, 1.008, 0.109],
    [1.94, 3.57, 1.082, 0.077],
  ]) {
    box(x, front, z, w, d, h, limestone)
  }
  frame(x, front + 0.414, 1.627, 2.866, 0.138, 0.026, pale)
  for (let j = -12; j <= 12; j++) box(x + j * 0.123, front + 0.46, 1.784, 0.074, 0.071, 0.074, cream)
  box(x, front + 0.256, 0.319, 1.41, 0.096, 0.044, iron)
  for (let i = -4; i <= 4; i++) box(x + i * 0.169, front + 0.26, 0.367, 0.019, 0.017, 0.107, iron)
  light(x, front + 0.53, 0.76, 2.87, 3.85)
  box(x, y + 0.34, 2.67, 1.44, 0.067, 1.04, material('ffffff', 13))
  frame(x, y + 0.371, 2.67, 1.52, 1.12, 0.096, walnut)
  frame(x, y + 0.422, 2.67, 1.53, 1.129, 0.051, gold)
  frame(x, y + 0.427, 2.67, 1.45, 1.059, 0.021, gold)
  bouquet(x - 0.875, front + 0.203, 1.99, 0.86)
  for (let j = 0; j < 3; j++) {
    const u = x + 0.652 + j * 0.139,
      z = 2.16 + (j % 2) * 0.128
    tube(u, front + 0.19, 2.014, 0.055, 0.054, gold)
    tube(u, front + 0.19, (z + 2.03) / 2, 0.017, z - 2.03, bronze)
    tube(u, front + 0.19, z, 0.045, 0.029, gold)
    tube(u, front + 0.19, z + 0.118, 0.019, 0.221, porcelain)
    ball(u, front + 0.19, z + 0.244, 0.012, 0.013, 0.028, glow)
  }
}
function turnedFoot(x, y) {
  tube(x, y, 0.075, 0.032, 0.15, walnut, 0.053, 12)
  tube(x, y, 0.022, 0.039, 0.038, bronze)
  ball(x, y, 0.126, 0.055, 0.055, 0.055, walnut, 10)
}
function upholstered(x, y, angle, width, fabric) {
  // Local +Y points into the back of the chair.
  const point = (u, v) => [
    x + u * Math.cos(angle) - v * Math.sin(angle),
    y + v * Math.cos(angle) + u * Math.sin(angle),
  ]
  const pad = (u, v, z, w, d, h, c, round = 0.35, lean = 0) =>
    padded(...point(u, v), z, w, d, h, c, angle, round, lean)
  solid(
    x,
    y,
    Math.abs(Math.cos(angle)) * width + Math.abs(Math.sin(angle)) * 0.83,
    Math.abs(Math.sin(angle)) * width + Math.abs(Math.cos(angle)) * 0.83,
  )
  pad(0, 0, 0.257, width, 0.949, 0.232, fabric)
  const n = width > 1.35 ? 3 : 1
  const unit = (width - 0.229) / n
  for (let j = 0; j < n; j++) {
    const u = (j - (n - 1) / 2) * unit
    pad(u, -0.074, 0.451, unit, 0.82, 0.199, fabric)
    pad(u, 0.334, 0.774, unit + 0.064, 0.253, 0.792, fabric, 0.48, -0.118)
    pad(u, 0.343, 1.08, unit * 0.92, 0.264, 0.212, fabric, 0.71, -0.108)
  }
  for (const s of sides) {
    for (const t of sides) turnedFoot(...point(s * (width / 2 - 0.117), t * 0.362))
    const u = s * (width / 2 - 0.072)
    pad(u, 0, 0.592, 0.196, 0.959, 0.658, fabric, 0.46)
    pad(u, -0.045, 0.799, 0.243, 0.973, 0.247, fabric, 0.93)
    pad(u, 0.288, 0.889, 0.213, 0.367, 0.496, fabric, 0.85, -0.152)
    pad(u, -0.52, 0.797, 0.198, 0.035, 0.188, shade(fabric, 0.94), 0.98)
    if (n > 1)
      pad(s * (width / 2 - 0.468), 0.058, 0.795, 0.52, 0.22, 0.496, s > 0 ? damask : silk, 0.48, -0.26)
  }
  if (n === 1) pad(0, 0.12, 0.708, 0.516, 0.223, 0.323, damask, 0.56, -0.213)
}
function stack(x, y, z, n) {
  for (let i = 0; i < n; i++) {
    const angle = i * 0.146 - 0.18,
      w = 0.337 + i * 0.017
    box(x, y, z + 0.028, w, 0.237, 0.056, [walnut, forest, caramel, velvet][i % 4], angle)
    box(x, y, z + 0.028, w + 0.003, 0.24, 0.041, silk, angle)
    z += 0.056
  }
}
function tea(x, y, z) {
  tube(x, y, z + 0.012, 0.12, 0.019, porcelain, 0.123, 20)
  tube(x, y, z + 0.063, 0.053, 0.093, porcelain, 0.076, 20)
  tube(x, y, z + 0.113, 0.076, 0.009, gold, 0.076, 20)
  tube(x, y, z + 0.119, 0.065, 0.004, walnut)
  ball(x + 0.077, y, z + 0.073, 0.041, 0.019, 0.027, porcelain)
}
function readingLight(x, y) {
  tube(x, y, 0.058, 0.302, 0.113, walnut)
  tube(x, y, 0.33, 0.142, 0.52, walnut, 0.079, 16)
  ball(x, y, 0.336, 0.129, 0.129, 0.201, walnut)
  tube(x, y, 0.64, 0.43, 0.069, walnut, 0.438, 24)
  tube(x, y, 0.679, 0.432, 0.016, gold, 0.43, 24)
  solid(x, y, 0.76, 0.76)
  tube(x, y, 0.723, 0.156, 0.066, gold)
  ball(x, y, 0.916, 0.142, 0.142, 0.246, limestone, 22)
  tube(x, y, 1.146, 0.052, 0.116, gold)
  tube(x, y, 1.328, 0.308, 0.39, glow, 0.18, 32)
  for (let i = 0; i < 36; i++) {
    const a = (i * pi) / 18
    rod(
      [x + Math.sin(a) * 0.31, y + Math.cos(a) * 0.31, 1.14],
      [x + Math.sin(a) * 0.18, y + Math.cos(a) * 0.18, 1.52],
      0.009,
      linen,
    )
  }
  tube(x, y, 1.134, 0.313, 0.018, bronze, 0.313, 30)
  ball(x, y, 1.559, 0.034, 0.034, 0.044, gold)
  light(x, y, 1.113, 2.82, 3.87)
}
function fireside() {
  // A pair of armchairs angled toward the sofa and a low upholstered ottoman.
  box(44.35, 16.155, 0.013, 6.38, 6.17, 0.032, material('f3e6cf', 12), 0, 0, 0.13)
  for (const s of sides)
    repeat(112, (j) => box(41.174 + j * 0.057, 16.155 + s * 3.124, 0.017, 0.012, 0.09, 0.012, silk))
  upholstered(42.532, 15.867, 1.306, 2.47, forest)
  upholstered(45.11, 14.543, -2.61, 1.043, linen)
  upholstered(45.67, 17.273, -0.86, 1.074, caramel)
  readingLight(42.14, 14.01)
  readingLight(45.978, 15.849)
  const cx = 44.11,
    cy = 16.07
  solid(cx, cy, 1.128, 1.87)
  for (const s of sides) for (const t of sides) turnedFoot(cx + s * 0.445, cy + t * 0.799)
  padded(cx, cy, 0.263, 1.125, 1.865, 0.27, silk)
  padded(cx, cy, 0.396, 1.134, 1.873, 0.026, walnut)
  padded(cx, cy, 0.503, 1.152, 1.893, 0.209, linen)
  box(cx, cy, 0.624, 0.98, 1.61, 0.034, walnut)
  for (const s of sides) {
    box(cx, cy + 0.786 * s, 0.651, 0.982, 0.036, 0.054, bronze)
    box(cx + 0.474 * s, cy, 0.651, 0.036, 1.591, 0.054, bronze)
  }
  bouquet(cx - 0.083, cy - 0.294, 0.651, 0.97)
  stack(cx + 0.158, cy + 0.159, 0.65, 2)
  tea(cx - 0.234, cy + 0.323, 0.656)
  for (const s of sides) {
    box(cx + 0.079 + s * 0.149, cy + 0.543, 0.675, 0.287, 0.199, 0.028, linen, s * 0.079)
    for (let j = 0; j < 8; j++)
      box(cx + 0.079 + s * 0.149, cy + 0.473 + j * 0.018, 0.692, 0.209, 0.004, 0.003, oak, s * 0.079)
  }
  // A folded wool throw falls over one end of the sofa.
  padded(42.69, 16.948, 0.94, 0.714, 0.373, 0.058, damask, 0.227)
  padded(42.708, 17.136, 0.655, 0.703, 0.052, 0.606, damask, 0.227)
  for (let i = 0; i < 20; i++)
    box(42.385 + 0.034 * i, 17.073 + 0.0076 * i, 0.316, 0.008, 0.012, 0.083, silk)
  tree(41.378, 12.786, 1.065)
  table(49, 16.8, 0.76, 2.07, 1.4)
  box(49, 16.8, 0.779, 1.94, 1.267, 0.023, velvet)
  for (const s of sides)
    for (const t of sides) chair(49 + t * 0.477, 16.8 + s * (t === s ? 1.167 : 1.014), s, sage)
  for (const s of sides) {
    box(49, 16.8 + s * 0.481, 0.82, 1.21, 0.042, 0.052, walnut)
    repeat(12, (i) => {
      const x = 48.478 + i * 0.095
      box(x, 16.8 + s * 0.434, 0.831, 0.083, 0.064, 0.081, porcelain)
      box(x, 16.8 + s * 0.397, 0.831, 0.024, 0.013, 0.032, i % 3 === 0 ? green : walnut)
    })
  }
  repeat(17, (i) => {
    const x = 48.71 + (i % 6) * 0.113,
      y = 16.623 + Math.floor(i / 6) * 0.143
    box(x, y, 0.812, 0.091, 0.11, 0.039, porcelain, (random() - 0.5) * 0.31)
    for (let j = 0; j <= i % 3; j++)
      tube(
        x + ((j % 2) - 0.5) * 0.032,
        y + (0.5 - Math.floor(j / 2)) * 0.042,
        0.835,
        0.01,
        0.006,
        i % 2 ? green : walnut,
        0.01,
        6,
      )
  })
  tea(49.783, 17.164, 0.807)
  stack(48.357, 16.702, 0.795, 2)
}
function club() {
  // Hearth wall, built-ins, game table and pocket doors
  hearth(44, 11.54)
  for (const x of [41.5, 48.3, 50.78]) bookcase(x, 11.42, x === 41.5 ? 1.55 : 2.26)
  for (const x of [41.6, 50.8]) tree(x, 19.95)
  fireside()
  for (const s of sides) {
    const x = 46.25 + s * 2.82
    box(x, 21.5, 1.59, 1.97, 0.34, 3.18, green)
    for (const y of [21.31, 21.69]) {
      frame(x, y, 2.11, 1.55, 1.63, 0.052, moss)
      frame(x, y, 0.66, 1.55, 0.79, 0.052, moss)
      box(x - s * 0.75, y, 1.07, 0.058, 0.078, 0.38, gold)
    }
  }
  // Salon table for twenty
  hearth(50, 21.95)
  table(46.28, 27.56, 0.793, 1.53, 7.4, walnut)
  for (let i = 0; i < 10; i++) {
    const y = 24.31 + i * 0.723
    for (const s of sides) {
      const x = 46.28 + s * 0.51
      const seat = 46.28 + s * 1.13
      solid(seat, y, 0.58, 0.59)
      for (const a of sides)
        for (const b of sides) box(seat + 0.23 * a, y + 0.21 * b, 0.219, 0.039, 0.039, 0.438, walnut)
      padded(seat, y, 0.467, 0.589, 0.596, 0.142, linen)
      padded(seat + s * 0.212, y, 0.797, 0.609, 0.138, 0.689, linen, (-s * pi) / 2, 0.49, -0.128)
      padded(seat + s * 0.246, y, 1.086, 0.535, 0.161, 0.139, silk, (-s * pi) / 2, 0.74)
      for (const t of sides) {
        padded(seat + s * 0.108, y + t * 0.262, 0.671, 0.321, 0.079, 0.315, linen, 0, 0.74)
        ball(seat + s * 0.294, y + t * 0.201, 0.823, 0.018, 0.018, 0.018, bronze, 7)
      }
      tube(x, y, 0.822, 0.176, 0.04, gold)
      tube(x, y, 0.85, 0.154, 0.02, porcelain)
      box(x, y, 0.872, 0.21, 0.086, 0.018, sage)
      box(x, y, 0.886, 0.032, 0.106, 0.016, gold)
      for (const a of sides) box(x, y + a * 0.207, 0.81, 0.19, 0.021, 0.014, gold)
      tube(x - s * 0.164, y + 0.176, 0.918, 0.008, 0.227, bronze)
      tube(x - s * 0.164, y + 0.176, 1.01, 0.044, 0.11, porcelain, 0.055, 9)
    }
    if (i % 2) bouquet(46.28, y, 0.813, 0.86)
    else {
      tube(46.28, y, 0.98, 0.027, 0.36, gold)
      tube(46.28, y, 1.23, 0.026, 0.24, glow)
      light(46.28, y, 1.41, 0.32, 1.42)
    }
  }
  for (const y of [23.35, 27.5, 31.92]) {
    tree(41.34, y, 0.96)
    sconce(51.97, y)
  }
  box(46.28, 27.56, 0.003, 4.356, 8.866, 0.015, material('cdb798', 6))
  for (const s of sides) {
    for (const r of [1.96, 2.094]) box(46.28 + r * s, 27.56, 0.013, 0.038, 8.56, 0.008, walnut)
    for (const r of [4.178, 4.29]) box(46.28, 27.56 + s * r, 0.013, 4.21, 0.035, 0.008, walnut)
  }
  for (const x of [43.18, 49.34]) east(x, 8.9, 11.1, [[10, 1.16]])
  for (const x of [45.28, 47.31]) chair(x, 10.23, 1, sage)
  box(46.25, 9.05, 1.82, 1.78, 0.085, 0.94, walnut)
  box(46.25, 9.106, 1.82, 1.64, 0.036, 0.82, green)
  frame(46.25, 9.131, 1.82, 1.56, 0.74, 0.025, gold)
  bouquet(46.22, 9.68, 0.78, 0.61)
  table(46.26, 9.64, 0.76, 2.8, 0.64)
  for (const x of [41.76, 50.7]) {
    table(x, 9.34, 0.73, 1.66, 0.46)
    chair(x, 10.21)
  }
}
function therapy(x, y, kind) {
  const ritual = kind === 'vichy' || kind === 'head'
  const facing = y < 27 ? 1 : -1
  const back = ritual ? 16.4 : y - 2.04 * facing
  const cx = ritual ? x - 1.65 : x
  cabinet(cx, back, 0.426, 2.7, 0.56, 0.85, lightwood)
  box(cx, back, 0.889, 2.8, 0.653, 0.088, cream)
  for (const s of sides) {
    sconce(cx + s * 1.16, back + 0.41 * facing)
    frame(cx + s * 0.628, back + 0.29 * facing, 0.44, 1.08, 0.636, 0.031, oak)
  }
  box(cx, back + 0.11 * facing, 1.96, 1.45, 0.084, 1.84, kind === 'vichy' ? green : mirror)
  vault(cx, back + 0.22 * facing, 2.28, 0.22, 0.65, 0.78, 0.08, gold, false)
  bottles(cx - 0.41, back + 0.12 * facing, 0.946, 6)
  bouquet(cx + 0.82, back, 0.936, 0.78)
  // Padded therapy table with layered linen and a blanket
  cabinet(x, y, 0.379, 0.81, 1.87, 0.44, oak)
  cushion(x, y, 0.72, 1.02, 2.13, 0.29, kind === 'vichy' ? velvet : linen)
  if (kind !== 'vichy') {
    box(x, y + facing * 0.415, 0.882, 1.045, 0.67, 0.044, moss)
    for (const s of sides) box(x + s * 0.514, y + facing * 0.415, 0.662, 0.054, 0.67, 0.47, moss)
  }
  ball(x, y - facing * 0.78, 0.914, 0.383, 0.217, 0.107, cream, 14)
  if (kind === 'aesthetic') {
    cabinet(x + 0.91, y - 0.36, 0.55, 0.41, 0.53, 1.1, porcelain)
    box(x + 0.91, y - 0.36, 1.36, 0.47, 0.114, 0.42, iron)
    box(x + 0.91, y - 0.296, 1.36, 0.374, 0.023, 0.303, mirror)
    tube(x + 0.91, y - 0.36, 1.1, 0.046, 0.41, gold)
  }
  if (kind === 'vichy') {
    tube(x + 0.7, y, 1.07, 0.054, 2.14, gold)
    rod([x + 0.7, y, 2.09], [x, y, 2.09], 0.078, gold)
    box(x, y, 2.09, 0.078, 2, 0.078, gold)
    repeat(7, (i) => tube(x, y - 0.83 + i * 0.28, 1.99, 0.082, 0.105, gold, 0.047))
  }
  if (kind === 'head') {
    tube(x, y - 0.929, 0.91, 0.387, 0.24, porcelain, 0.428, 26)
    vault(x, y - 0.9, 1.09, 0.05, 0.33, 0.35, 0.036, gold, false)
  }
}
function fern(x, y, k) {
  solid(x, y, 0.55 * k, 0.55 * k)
  tube(x, y, 0.244 * k, 0.209 * k, 0.45 * k, limestone, 0.321 * k, 28)
  tube(x, y, 0.484 * k, 0.324 * k, 0.074 * k, bronze, 0.332 * k, 28)
  tube(x, y, 0.524 * k, 0.314 * k, 0.021 * k, walnut)
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4,
      f = 0.25 + random() * 0.5
    const H = (0.57 + random() * 0.87) * (1.3 - f * 0.74)
    let prev = [x, y, 0.503 * k]
    const tone = shade(leaves, 0.67 + random() * 0.49)
    for (let j = 1; j <= 13; j++) {
      const t = j / 13,
        dist = k * f * t * t
      const u = x + Math.cos(a) * dist,
        v = y + Math.sin(a) * dist,
        z = k * (0.506 + H * (1.62 * t - 0.96 * t * t))
      rod(prev, [u, v, z], 0.0073 * k, leaves)
      prev = [u, v, z]
      if (j < 4) continue
      for (const s of sides) {
        const b = a + s * (1.26 - 0.51 * t),
          r = 0.091 * k * Math.sin(t * 2.86)
        leaf(
          u + r * Math.cos(b),
          v + r * Math.sin(b),
          z + r * 0.22,
          2.47 * r,
          0.92 * r,
          b,
          0.86 - t,
          tone,
        )
      }
    }
  }
}
function dressingRoom() {
  // Benches leave a clear aisle to either side and breaks between vanity bays.
  for (const x of [25.52, 30.79, 35.98]) {
    const y = 10.99
    solid(x, y, 2.61, 0.643)
    for (const s of sides) {
      for (const t of sides) {
        const u = x + s * 1.139,
          v = y + t * 0.218
        turnedFoot(u, v)
        tube(u, v, 0.22, 0.039, 0.2, walnut, 0.058, 12)
        ball(u, v, 0.266, 0.068, 0.068, 0.064, walnut, 12)
      }
      box(x, y + s * 0.227, 0.302, 2.43, 0.094, 0.123, walnut)
    }
    padded(x, y, 0.425, 2.61, 0.64, 0.217, forest)
    padded(x, y, 0.41, 2.62, 0.653, 0.021, bronze)
    for (let i = 0; i < 9; i++)
      for (const s of sides) tube(x - 1.045 + i * 0.262, y + s * 0.133, 0.534, 0.018, 0.008, sage)
    for (let j = 0; j < 3; j++)
      padded(x - 0.875, y, 0.588 + j * 0.084, 0.496, 0.394, 0.082, linen, -0.034)
  }
  for (const [x, y, k] of [
    [22.86, 9.68, 0.95],
    [37.68, 9.63, 1.08],
    [38.92, 12.21, 1.16],
    [19.94, 12.53, 1.06],
  ])
    fern(x, y, k)
  for (const x of [25.52, 30.53, 35.77]) fern(x, 12.52, 1.02)
  for (const x of [23, 28, 33]) {
    box(x, 12.67, 0.933, 3.52, 0.856, 0.081, limestone)
    box(x, 12.669, 0.093, 3.482, 0.806, 0.119, walnut)
    for (let i = 0; i < 4; i++) {
      const u = x + (i - 1.5) * 0.847
      frame(u, 12.258, 0.424, 0.727, 0.442, 0.044, shade(oak, 1.32))
      frame(u, 12.258, 0.774, 0.727, 0.143, 0.034, shade(oak, 1.32))
      box(u, 12.21, 0.781, 0.196, 0.047, 0.028, gold)
      ball(u + (i % 2 ? -0.276 : 0.276), 12.218, 0.544, 0.027, 0.039, 0.027, gold)
    }
    frame(x, 12.973, 1.937, 3.177, 1.674, 0.061, bronze)
    bouquet(x, 12.69, 0.966, 0.68)
    for (const s of sides) {
      tube(x + s * 0.83, 12.88, 1.181, 0.022, 0.48, gold)
      box(x + s * 0.83, 12.759, 1.406, 0.045, 0.262, 0.046, gold)
      tube(x + s * 0.83, 12.63, 1.37, 0.023, 0.089, gold)
      tube(x + s * 1.129, 12.69, 1.015, 0.052, 0.153, bronze)
      tube(x + s * 1.129, 12.69, 1.113, 0.028, 0.047, gold)
    }
  }
}
function wellness() {
  repeat(4, (i) => therapy((i + 0.5) * 3.85, 24.97, i === 3 ? 'aesthetic' : 'signature'))
  repeat(3, (i) => therapy(((i + 0.5) * 15.4) / 3, 31.33, i === 2 ? 'aesthetic' : 'signature'))
  therapy(4.33, 17.87, 'head')
  therapy(11.54, 17.87, 'vichy')
  for (let i = 0; i < 6; i++) {
    let x = 18.5 + 1.48 * i
    chair(x, 30.99, -1, linen, 0.924)
    for (const s of sides) box(x + s * 0.449, 31, 0.61, 0.136, 0.62, 0.29, silk)
    tube(x, 31.67, 0.171, 0.25, 0.311, porcelain, 0.37, 22)
    tube(x, 31.67, 0.34, 0.284, 0.018, mirror)
    solid(x, 31.67, 0.65, 0.65)
    x = 30.96 + 1.46 * i
    table(x, 31.87, 0.76, 1.16, 0.51, lightwood)
    bottles(x - 0.36, 31.84, 0.777, 5)
    for (const s of sides) chair(x, 31.87 + s * 0.63, s, linen)
  }
  tree(39.52, 31.16, 0.69)
  for (let i = 0; i < 4; i++) {
    const x = 17.66 + i * 0.981
    box(x, 9.72, 1.26, 0.07, 1.38, 2.52, whiteStone)
    tube(x + 0.46, 9.68, 2.41, 0.171, 0.045, gold)
    rod([x + 0.46, 9.02, 2.463], [x + 0.46, 9.68, 2.463], 0.038, gold)
    box(x + 0.46, 9.052, 1.17, 0.19, 0.19, 0.26, gold)
    solid(x, 9.72, 0.074, 1.38)
  }
  cabinet(21.584, 9.72, 1.26, 0.07, 1.38, 2.52, whiteStone)
  repeat(24, (i) => {
    const x = 23.7 + i * 0.55
    cabinet(x, 9.32, 1.29, 0.535, 0.61, 2.58, green)
    frame(x, 9.635, 1.58, 0.417, 1.724, 0.027, shade(moss, 1.11))
    frame(x, 9.635, 0.391, 0.417, 0.472, 0.027, shade(moss, 1.11))
    box(x, 9.66, 2.154, 0.119, 0.023, 0.064, gold)
    box(x, 9.32, 2.634, 0.55, 0.754, 0.124, moss)
    box(x + 0.155, 9.645, 1.23, 0.041, 0.08, 0.234, gold)
  })
  for (const x of [23, 28, 33]) {
    cabinet(x, 12.67, 0.465, 3.46, 0.79, 0.93, shade(oak, 1.15))
    box(x, 13.01, 1.935, 3.15, 0.062, 1.64, mirror)
    for (const s of sides) {
      tube(x + s * 0.83, 12.63, 1.041, 0.207, 0.145, porcelain, 0.27, 32)
      tube(x + s * 0.83, 12.63, 1.119, 0.233, 0.012, shade(cream, 0.75), 0.227, 32)
      tube(x + s * 0.83, 12.63, 1.129, 0.032, 0.012, bronze)
      sconce(x + s * 1.64, 12.91)
    }
  }
  dressingRoom()
}
function movement() {
  for (let row = 0; row < 2; row++) {
    for (let j = 0; j < 6; j++) {
      const x = 1.27 + j * 2.28,
        y = 1.86 + row * 3.21
      solid(x, y, 0.85, 2.26)
      for (const s of sides) {
        box(x + 0.39 * s, y, 0.351, 0.081, 2.28, 0.161, lightwood)
        box(x, y + 1.1 * s, 0.351, 0.84, 0.089, 0.165, lightwood)
        for (const t of sides) box(x + 0.36 * s, y + 0.97 * t, 0.184, 0.118, 0.12, 0.364, oak)
        tube(x + s * 0.306, y - 0.98, 0.674, 0.023, 0.604, iron)
        rod([x + s * 0.306, y - 0.98, 0.951], [x + s * 0.19, y + 0.41, 0.526], 0.016, walnut)
        box(x + s * 0.17, y - 0.406, 0.56, 0.126, 0.188, 0.19, velvet)
        rod([x + s * 0.354, y + 0.73, 0.462], [x + s * 0.354, y + 0.94, 0.798], 0.038, iron)
      }
      box(x, y + 0.054, 0.446, 0.72, 1.23, 0.114, velvet)
      box(x, y + 0.94, 0.798, 0.781, 0.066, 0.073, iron)
    }
  }
  for (const [a, b] of [
    [14, 25.7],
    [25.7, 35.7],
  ]) {
    for (const y of [1.79, 4.53])
      repeat(5, (i) => {
        const x = a + 1.93 + ((i + 0.3) * (b - a - 2.4)) / 5
        box(x, y, 0.025, 0.73, 1.88, 0.04, i % 2 ? sage : moss)
        tube(x + 0.22, y - 0.74, 0.165, 0.047, 0.277, bronze)
        box(x - 0.11, y - 0.76, 0.103, 0.21, 0.28, 0.15, oak)
      })
    const run = b - a - 2.918
    const center = b - 0.302 - run / 2
    box(center, 7.036, 1.777, run, 0.097, 2.91, mirror)
    frame(center, 6.968, 1.777, run, 2.91, 0.056, bronze)
    box(center, 6.76, 1.14, run, 0.071, 0.075, lightwood)
  }
  // Rowing and cable equipment, light bed and dry float
  for (const x of [2, 4.12, 6.24]) {
    cabinet(x, 9.53, 1.237, 0.85, 0.46, 2.475, oak)
    repeat(9, (j) => box(x, 9.82, 0.44 + j * 0.22, 0.761, 0.091, 0.058, lightwood))
    box(x, 10.57, 0.44, 0.57, 1.09, 0.196, iron)
    solid(x, 10.57, 0.6, 1.11)
  }
  cabinet(4.49, 13.19, 0.249, 3.09, 0.536, 0.26, oak)
  ball(3.43, 13.19, 0.511, 0.43, 0.38, 0.32, mirror)
  box(5.24, 13.19, 0.45, 0.41, 0.56, 0.196, velvet)
  cabinet(9.04, 14.38, 0.41, 2.84, 1.19, 0.83, porcelain)
  box(9.04, 14.38, 0.845, 2.58, 1, 0.053, fire)
  box(9.04, 14.83, 1.44, 2.8, 0.28, 1.17, oak)
  repeat(11, (i) => box(9.04, 14.669, 1 + i * 0.082, 2.54, 0.025, 0.042, fire))
  cabinet(12.63, 14.43, 0.345, 2.88, 1.23, 0.69, porcelain)
  box(12.63, 14.43, 0.712, 2.54, 1.04, 0.065, mirror)
  tree(14.41, 9.98)
  // Strength assessment scale and display
  cabinet(8.62, 9.8, 0.083, 0.81, 1, 0.165, mirror)
  tube(8.62, 9.46, 0.83, 0.043, 1.64, iron)
  box(8.62, 9.46, 1.59, 0.58, 0.12, 0.41, iron)
  box(8.62, 9.53, 1.59, 0.51, 0.04, 0.34, mirror)
  for (const s of sides) rod([8.62, 9.46, 1.23], [8.62 + s * 0.35, 9.89, 1.23], 0.044, iron)
  north(12.88, 7.66, 15.4, [[9.24], [12.76]], lightwood, 3.85, false)
  east(10.86, 12.88, 16, [], lightwood)
  for (const x of [39.65, 44.53]) {
    cabinet(x, 6.68, 1.1, 2.84, 0.51, 2.2, green)
    for (const s of sides) {
      frame(x + s * 0.678, 6.37, 1.19, 1.14, 1.91, 0.039, moss)
      box(x + s * 0.148, 6.31, 1.07, 0.041, 0.051, 0.306, gold)
    }
  }
  for (const x of [42.14, 47.1]) east(x, 0, 7.2, [[4.85, 1.47]], cream)
}

shell()
poolHall()
arrival()
wellness()
club()
movement()
fitOut({
  whiteStone,
  cabinet,
  frame,
  chair,
  table,
  tableLamp,
  bouquet,
  bottles,
  stack,
  tea,
  fern,
  sconce,
  art,
  cream,
  stone,
  pale,
  oak,
  walnut,
  lightwood,
  gold,
  iron,
  porcelain,
  green,
  moss,
  velvet,
  linen,
  sage,
  glow,
  bronze,
  dark,
  leaves,
  mirror,
  silk,
  limestone,
})
write()
