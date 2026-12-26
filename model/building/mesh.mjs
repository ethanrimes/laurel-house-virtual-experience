import fs from 'node:fs'
import { plan } from '../../public/scripts/rooms.js'
const data = Buffer.alloc(120 * 1024 * 1024)
const elements = new Uint32Array(26000000)
let count = 0,
  indices = 0,
  seed = 52234
const lamps = [],
  obstacles = []
export const pi = Math.PI
// The spa wing is drawn on the first plan and moved to suit the wider gallery.
// Anything drawn inside inPlace() is already in its final position.
const flat = process.env.FLAT_MESH
let place = flat ? (y) => y : plan
export function inPlace(draw) {
  const last = place
  place = (y) => y
  draw()
  place = last
}
export function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
// Lets one room be redesigned without moving foliage in every later room.
export const reseed = (value) => (seed = value)
export const seedNow = () => seed
export const solid = (x, y, w, d) =>
  obstacles.push([x - w / 2, place(y - d / 2), x + w / 2, place(y + d / 2)].map((a) => +a.toFixed(3)))
export function light(x, y, z, power = 3, radius = 5, cool = 0) {
  lamps.push([x, +place(y).toFixed(4), z, power, radius, cool])
}
// Rooms with no outside wall take less general light, so their lamps can model them.
// Each row is a rectangle in final metres and the share of ambient light it keeps.
const zones = [
  [0, 0, 35.7, 7.2, 0.66],
  [0, 7.2, 54, 8.9, 0.62],
  [0, 8.9, 15.4, 33, 0.68],
  [15.4, 8.9, 54, 33, 0.66],
  [17.3, 13.0452, 40.3, 29.7224, 0.52],
  [17.3, 13.0452, 40.3, 25.96, 0.46],
  [40.3, 21, 52.2, 33, 0.82],
  [38.7, 5.05, 42.14, 7.2, 0.66],
]
export const material = (hex, style = 0) => parseInt(hex, 16) + style * 16777216
export function shade(col, f) {
  const channel = (bits) => Math.min(255, Math.round(((col >> bits) & 255) * f))
  return (col & 0xff000000) + (channel(16) << 16) + (channel(8) << 8) + channel(0)
}
function vertex(x, y, z, nx, ny, nz, c) {
  const i = 8 + 13 * count++
  if (!Number.isFinite(x + y + z + nx + ny + nz + c)) throw Error('Invalid vertex')
  data.writeInt16LE(Math.round(x * 1000) - 27000, i)
  data.writeInt16LE(Math.round(place(y) * 1000) - 20000, i + 2)
  data.writeInt16LE(Math.round(z * 1000), i + 4)
  data[i + 6] = Math.round(nx * 127)
  data[i + 7] = Math.round(ny * 127)
  data[i + 8] = Math.round(nz * 127)
  data[i + 9] = c >> 16
  data[i + 10] = c >> 8
  data[i + 11] = c
  data[i + 12] = c >> 24
}
export function grid(a, b, point, c) {
  const start = count
  for (let j = 0; j <= b; j++)
    for (let i = 0; i <= a; i++) {
      vertex(...point(i / a, j / b), c)
      if (i < a && j < b) {
        const k = start + i + j * (a + 1)
        elements[indices++] = k
        elements[indices++] = k + 1
        elements[indices++] = k + a + 2
        elements[indices++] = k
        elements[indices++] = k + a + 2
        elements[indices++] = k + a + 1
      }
    }
}
// Axis-aligned box with optional rotations around Z, then local X. Large surfaces need lighting samples.
export function box(x, y, z, w, d, h, col, rot = 0, tilt = 0, step = 0.27) {
  if (Math.min(w, d, h) <= 0) return
  const ca = Math.cos(rot),
    sa = Math.sin(rot),
    ct = Math.cos(tilt),
    st = Math.sin(tilt)
  const axes = [
    [ca, sa, 0],
    [-sa * ct, ca * ct, st],
    [sa * st, -ca * st, ct],
  ]
  const lengths = [w, d, h]
  for (let face = 0; face < 3; face++) {
    const u = (face + 1) % 3,
      v = (face + 2) % 3
    const a = axes[u],
      b = axes[v],
      n = axes[face]
    const div = (t) => (lengths[t] < 0.56 && step > 0.2 ? 1 : Math.ceil(lengths[t] / step))
    for (const s of [-1, 1]) {
      grid(
        div(u),
        div(v),
        (i, j) => {
          const p = (i - 0.5) * lengths[u] * s,
            q = (j - 0.5) * lengths[v],
            r = lengths[face] * 0.5 * s
          return [
            x + p * a[0] + q * b[0] + r * n[0],
            y + p * a[1] + q * b[1] + r * n[1],
            z + p * a[2] + q * b[2] + r * n[2],
            s * n[0],
            s * n[1],
            s * n[2],
          ]
        },
        col,
      )
    }
  }
}
export function ball(x, y, z, w, d, h, col, seg = 10, rot = 0) {
  // Beads and buttons need fewer facets than fruit or finials.
  const big = Math.max(w, d, h)
  seg = Math.min(seg, big < 0.009 ? 6 : big < 0.016 ? 8 : seg)
  const ca = Math.cos(rot),
    sa = Math.sin(rot)
  grid(
    seg,
    Math.ceil(seg / 2),
    (u, v) => {
      const a = u * 2 * pi,
        b = (v - 0.5) * pi
      const l = Math.cos(a) * Math.cos(b),
        m = Math.sin(a) * Math.cos(b),
        n = Math.sin(b)
      const f = 1 / Math.hypot(l / w, m / d, n / h)
      return [
        x + ca * l * w - sa * m * d,
        y + sa * l * w + ca * m * d,
        z + n * h,
        ((ca * l) / w - (sa * m) / d) * f,
        ((sa * l) / w + (ca * m) / d) * f,
        (n / h) * f,
      ]
    },
    col,
  )
}
export function tube(x, y, z, r, h, col, top = r, seg = 16) {
  const slope = (r - top) / h,
    scale = 1 / Math.hypot(1, slope)
  grid(
    seg,
    Math.ceil(h / 0.38),
    (u, v) => {
      const a = 2 * pi * u,
        dx = Math.cos(a),
        dy = Math.sin(a),
        radius = r + (top - r) * v
      return [x + radius * dx, y + radius * dy, z + h * (v - 0.5), dx * scale, dy * scale, slope * scale]
    },
    col,
  )
  for (const side of [-1, 1])
    grid(
      seg,
      1,
      (u, v) => {
        const a = 2 * pi * u,
          rr = (side > 0 ? top : r) * (side > 0 ? 1 - v : v)
        return [x + rr * Math.cos(a), y + rr * Math.sin(a), z + (side * h) / 2, 0, 0, side]
      },
      col,
    )
}
export function rod(a, b, r, c) {
  const [x, y, z] = a,
    dx = b[0] - x,
    dy = b[1] - y,
    dz = b[2] - z
  box(
    x + dx / 2,
    y + dy / 2,
    z + dz / 2,
    r,
    Math.hypot(dx, dy, dz),
    r,
    c,
    Math.atan2(-dx, dy),
    Math.atan2(dz, Math.hypot(dx, dy)),
  )
}
// Semi-elliptical soffit, along X by default, including the stone arch face on both sides.
export function vault(x, y, z, length, rise, radius, thick, c, alongX = true) {
  const segments = radius > 3 ? 56 : 24
  const at = (a, b, h, n, m, k) =>
    alongX ? [x + a, y + b, z + h, n, m, k] : [x - b, y + a, z + h, -m, n, k]
  grid(
    Math.ceil(length / 0.22),
    segments,
    (u, v) => {
      const a = v * pi,
        q = Math.cos(a),
        s = Math.sin(a),
        f = 1 / Math.hypot(q / radius, s / rise)
      return at(length * (0.5 - u), q * radius, s * rise, 0, (-q / radius) * f, (-s / rise) * f)
    },
    c,
  )
  for (const side of [-1, 1])
    grid(
      segments,
      1,
      (u, v) => {
        const a = pi * u
        return at(
          (side * length) / 2,
          (radius + v * thick) * Math.cos(a),
          (rise + v * thick) * Math.sin(a),
          side,
          0,
          0,
        )
      },
      c,
    )
}
// Round shapes close to a point, which leaves triangles with no area. They draw nothing.
function dropEmpty() {
  const same = (a, b) => {
    const [i, j] = [8 + 13 * a, 8 + 13 * b]
    return data.readInt32LE(i) === data.readInt32LE(j) && data.readInt16LE(i + 4) === data.readInt16LE(j + 4)
  }
  let kept = 0
  for (let i = 0; i < indices; i += 3) {
    const [a, b, c] = [elements[i], elements[i + 1], elements[i + 2]]
    if (same(a, b) || same(b, c) || same(a, c)) continue
    elements[kept++] = a
    elements[kept++] = b
    elements[kept++] = c
  }
  indices = kept
}
// Where a repaint stops part way across a face, the whole face takes one paint. The paper-white
// end of the Welcome Gallery stays white; anywhere else the wall color runs through.
export function settle() {
  const at = (k) => 8 + 13 * k,
    code = (k) => data.readUInt32LE(at(k) + 9),
    copies = new Map()
  for (let i = 0; i < indices; i += 3) {
    const corners = [elements[i], elements[i + 1], elements[i + 2]],
      codes = corners.map(code),
      styles = codes.map((c) => c >>> 24)
    if (styles[0] === styles[1] && styles[1] === styles[2]) continue
    const [x, y] = [(data.readInt16LE(at(corners[0])) + 27000) / 1000, (data.readInt16LE(at(corners[0]) + 2) + 20000) / 1000],
      white = x > 52 && x < 52.2 && y > 32.8 && y < 35.7,
      paint = codes.find((c) => (c >>> 24 === 16) === white) ?? codes[0]
    corners.forEach((k, j) => {
      if (codes[j] === paint) return
      const key = k * 2 ** 32 + paint
      if (!copies.has(key)) {
        data.copy(data, at(count), at(k), at(k) + 13)
        data.writeUInt32LE(paint, at(count) + 9)
        copies.set(key, count++)
      }
      elements[i + j] = copies.get(key)
    })
  }
}
export function write() {
  if (indices > elements.length) throw new Error('Mesh exceeds the index buffer')
  dropEmpty()
  data.writeUInt32LE(count, 0)
  data.writeUInt32LE(indices, 4)
  const mesh = Buffer.concat([
    data.subarray(0, 8 + 13 * count),
    Buffer.from(elements.buffer, 0, indices * 4),
  ])
  // The re-lighter compares first-plan positions to see what changed.
  if (flat) return fs.writeFileSync(flat, mesh)
  fs.writeFileSync('unreal/bake/raw.bin', mesh)
  fs.writeFileSync('unreal/bake/lights.txt', lamps.map((r) => r.join(' ')).join('\n'))
  fs.writeFileSync('unreal/bake/zones.txt', zones.map((r) => r.join(' ')).join('\n'))
  fs.writeFileSync('public/house/collision.json', JSON.stringify(obstacles))
  console.log(
    count,
    'vertices',
    indices / 3,
    'triangles',
    lamps.length,
    'lights',
    obstacles.length,
    'colliders',
  )
}
// A turned profile facing along the Y axis, or X for a side elevation.
export function disc(x, y, z, r, d, c, side = false, segments = 22) {
  grid(
    segments,
    3,
    (u, v) => {
      const t = 2 * pi * u,
        s = Math.sin(t),
        a = Math.cos(t),
        i = Math.round(v * 3)
      const radial = i === 0 || i === 3 ? 0 : r,
        axis = i < 2 ? -1 : 1
      const dx = a * radial,
        dy = (axis * d) / 2,
        nx = radial ? a : 0,
        ny = radial ? 0 : axis
      return [
        x + (side ? dy : dx),
        y + (side ? dx : dy),
        z + s * radial,
        side ? ny : nx,
        side ? nx : ny,
        radial ? s : 0,
      ]
    },
    c,
  )
}

// A tube swept through a path in a vertical plane. The shared rings give brass rails a smooth highlight.
export function handrail(path, y, r, c) {
  const sections = 18
  grid(
    sections,
    path.length - 1,
    (u, v) => {
      const i = Math.round(v * (path.length - 1))
      const [x, z] = path[i],
        prev = path[Math.max(i - 1, 0)],
        next = path[Math.min(i + 1, path.length - 1)]
      const slope = Math.atan2(next[1] - prev[1], next[0] - prev[0])
      const a = u * 2 * pi,
        dx = -Math.sin(slope) * Math.sin(a),
        dy = Math.cos(a),
        dz = Math.cos(slope) * Math.sin(a)
      return [x + r * dx, y + r * dy, z + r * dz, dx, dy, dz]
    },
    c,
  )
}
// Small convex botanical surfaces with tapered tips.
export function leaf(x, y, z, length, width, angle, tilt, c) {
  const ca = Math.cos(angle),
    sa = Math.sin(angle)
  grid(
    2,
    2,
    (u, v) => {
      const along = (u - 0.5) * length,
        across = (v - 0.5) * width * (1 - Math.abs(u - 0.5) * 1.8)
      const bend = (v - 0.5) * 1.3,
        inv = 1 / Math.hypot(tilt, bend, 1)
      return [
        x + along * ca - across * sa,
        y + along * sa + across * ca,
        z + along * tilt - Math.abs(across) * 0.36,
        (-tilt * ca - bend * sa) * inv,
        (-tilt * sa + bend * ca) * inv,
        inv,
      ]
    },
    c,
  )
}

// Superellipsoids give upholstered seams and cushions a softer silhouette than timber joinery.
export function padded(x, y, z, w, d, h, color, yaw = 0, power = 0.35, tilt = 0) {
  const ca = Math.cos(yaw),
    sa = Math.sin(yaw),
    ct = Math.cos(tilt),
    st = Math.sin(tilt)
  const curve = (v, k) => Math.sign(v) * Math.pow(Math.abs(v), k)
  const rotate = (u, v, s) => [
    u * ca - (v * ct - s * st) * sa,
    u * sa + (v * ct - s * st) * ca,
    v * st + s * ct,
  ]
  grid(
    20,
    12,
    (i, j) => {
      const a = i * 2 * pi,
        b = (j - 0.5) * pi
      const dx = Math.cos(a) * Math.cos(b),
        dy = Math.sin(a) * Math.cos(b),
        dz = Math.sin(b)
      const [u, v, l] = rotate(
        w * 0.5 * curve(dx, power),
        d * 0.5 * curve(dy, power),
        h * 0.5 * curve(dz, power),
      )
      const n = rotate(curve(dx, 2 - power) / w, curve(dy, 2 - power) / d, curve(dz, 2 - power) / h)
      const norm = Math.hypot(...n)
      return [x + u, y + v, z + l, ...n.map((k) => k / norm)]
    },
    color,
  )
}

// Sweep a joinery profile in elevation on both faces of a wall. Each pair
// gives the height and depth from the wall centreline in metres. The slopes
// retain their own normals so light follows the steps, beads and ogees.
export function cornice(vertical, fixed, start, end, base, profile, color, faces = [-1, 1]) {
  const steps = Math.ceil((end - start) / 0.32)
  for (const side of faces)
    for (let i = 1; i < profile.length; i++) {
      const [h, d] = profile[i - 1],
        dh = profile[i][0] - h,
        dd = profile[i][1] - d
      const k = 1 / Math.hypot(dh, dd)
      grid(
        steps,
        1,
        (u, v) => {
          const p = start + (end - start) * u,
            q = fixed + side * (d + dd * v),
            z = base + h + dh * v
          return vertical ? [q, p, z, side * dh * k, 0, -dd * k] : [p, q, z, 0, side * dh * k, -dd * k]
        },
        color,
      )
    }
}

// Four mitred mouldings share the corners of a raised wall panel. The
// innermost ring bevels back down to the panel field.
export function panelMoulding(vertical, fixed, center, z, w, h, color) {
  const profile = [
    [0, 0.074],
    [0, 0.093],
    [0.018, 0.093],
    [0.027, 0.109],
    [0.043, 0.114],
    [0.06, 0.102],
    [0.074, 0.102],
    [0.085, 0.075],
  ]
  for (const side of [-1, 1])
    for (const horizontal of [true, false])
      for (const edge of [-1, 1]) {
        const length = horizontal ? w : h
        for (let i = 1; i < profile.length; i++) {
          const [a, b] = profile[i - 1],
            da = profile[i][0] - a,
            db = profile[i][1] - b
          const k = 1 / Math.hypot(da, db)
          grid(
            Math.ceil(length / 0.345),
            1,
            (u, v) => {
              const t = a + da * v,
                along = (length - 2 * t) * (u - 0.5)
              const p = center + (horizontal ? along : edge * (w / 2 - t))
              const q = fixed + side * (b + db * v)
              const r = z + (horizontal ? edge * (h / 2 - t) : along)
              const dx = horizontal ? 0 : edge * db * k,
                dy = side * da * k,
                dz = horizontal ? edge * db * k : 0
              return vertical ? [q, p, r, dy, dx, dz] : [p, q, r, dx, dy, dz]
            },
            color,
          )
        }
      }
}

// Semicircular glass above a transom. A continuous fan avoids the stepped
// silhouette left by rectangular strips along the spring of the arch.
export function fanlight(x, y, z, r, rise, c, facing = 1) {
  grid(48, 1, (u, v) => [x + r * v * Math.cos(u * pi), y, z + rise * v * Math.sin(u * pi), 0, facing, 0], c)
}

// One flat quad per run of a serif glyph. Shapes come from Cormorant Garamond.
const glyphs = JSON.parse(fs.readFileSync(new URL('../artwork/lettering.json', import.meta.url)))
export const letteringWidth = (text, cap) => (glyphs[text].w * cap) / glyphs[text].cap
// The same runs as flat quads, for lettering on a face at any angle.
export function letterQuads(text, cap) {
  const { w, base, cap: units, r } = glyphs[text]
  const k = cap / units
  return r.map(([x0, y0, x1, y1]) =>
    [[x0, y1], [x1, y1], [x1, y0], [x0, y0]].map(([x, y]) => [(x - w / 2) * k, (base - units / 2 - y) * k]),
  )
}
export function serif(text, x, y, z, cap, c, east = false) {
  const { w, base, cap: units, r } = glyphs[text]
  const k = cap / units
  for (const [x0, y0, x1, y1] of r)
    grid(
      1,
      1,
      (u, v) => {
        const a = (x0 + (x1 - x0) * u - w / 2) * k,
          h = z + (base - units / 2 - (y0 + (y1 - y0) * v)) * k
        return east ? [x, y - a, h, 1, 0, 0] : [x + a, y, h, 0, 1, 0]
      },
      c,
    )
}
// Repaints wall faces of one colour where the space in front of them passes a test.
export function repaint(from, to, test, level = false) {
  const back = (y) => (flat || y < 8.9 || y > 33.05 ? (!flat && y > 32.9 && y < 33.2 ? y + 0.9 : y) : 8.9 + (y - 8.9) / 0.964)
  for (let k = 0; k < count; k++) {
    const i = 8 + 13 * k
    if (data[i + 9] !== ((from >> 16) & 255) || data[i + 10] !== ((from >> 8) & 255) || data[i + 11] !== (from & 255) || data[i + 12] !== Math.floor(from / 16777216)) continue
    const n = [6, 7, 8].map((o) => data.readInt8(i + o) / 127)
    if (!level && Math.abs(n[2]) > 0.5) continue
    const x = (data.readInt16LE(i) + 27000) / 1000,
      y = back((data.readInt16LE(i + 2) + 20000) / 1000)
    if (!test(x + n[0] * 0.2, y + n[1] * 0.2, data.readInt16LE(i + 4) / 1000, n[2], n[0])) continue
    data[i + 9] = to >> 16
    data[i + 10] = to >> 8
    data[i + 11] = to
    data[i + 12] = Math.floor(to / 16777216)
  }
}
export const tally = () => indices / 3
// Faces that carry more than one material by mistake, for checking a repaint.
export function mixed() {
  const found = new Map(),
    code = (k) => data.readUInt32LE(8 + 13 * k + 9)
  for (let i = 0; i < indices; i += 3) {
    const [a, b, c] = [elements[i], elements[i + 1], elements[i + 2]]
    if (code(a) === code(b) && code(b) === code(c)) continue
    // The narrow ends of a wall sit behind casings, so only broad faces count.
    const at = (k, o) => data.readInt16LE(8 + 13 * k + o) / 1000,
      wide = (o) => Math.max(at(a, o), at(b, o), at(c, o)) - Math.min(at(a, o), at(b, o), at(c, o))
    if (Math.max(wide(0), wide(2)) < 0.2) continue
    const p = [0, 2, 4].map((o) => ((data.readInt16LE(8 + 13 * a + o) + [27000, 20000, 0][o / 2]) / 1000).toFixed(1)).join()
    found.set(p, (found.get(p) ?? 0) + 1)
  }
  return [...found]
}
