import fs from 'node:fs'
const data = Buffer.alloc(120 * 1024 * 1024)
const elements = new Uint32Array(18000000)
let count = 0,
  indices = 0,
  seed = 52234
const lamps = [],
  obstacles = []
export const pi = Math.PI
export function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
export const solid = (x, y, w, d) =>
  obstacles.push([x - w / 2, y - d / 2, x + w / 2, y + d / 2].map((a) => +a.toFixed(3)))
export function light(x, y, z, power = 3, radius = 5, cool = 0) {
  lamps.push([x, y, z, power, radius, cool])
}
export const material = (hex, style = 0) => parseInt(hex, 16) + style * 16777216
export function shade(col, f) {
  const channel = (bits) => Math.min(255, Math.round(((col >> bits) & 255) * f))
  return (col & 0xff000000) + (channel(16) << 16) + (channel(8) << 8) + channel(0)
}
function vertex(x, y, z, nx, ny, nz, c) {
  const i = 8 + 13 * count++
  if (!Number.isFinite(x + y + z + nx + ny + nz + c)) throw Error('Invalid vertex')
  data.writeInt16LE(Math.round(x * 1000) - 27000, i)
  data.writeInt16LE(Math.round(y * 1000) - 20000, i + 2)
  data.writeInt16LE(Math.round(z * 1000), i + 4)
  data[i + 6] = Math.round(nx * 127)
  data[i + 7] = Math.round(ny * 127)
  data[i + 8] = Math.round(nz * 127)
  data[i + 9] = c >> 16
  data[i + 10] = c >> 8
  data[i + 11] = c
  data[i + 12] = c >> 24
}
function grid(a, b, point, c) {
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
export function write() {
  if (indices > elements.length) throw new Error('Mesh exceeds the index buffer')
  data.writeUInt32LE(count, 0)
  data.writeUInt32LE(indices, 4)
  const mesh = Buffer.concat([
    data.subarray(0, 8 + 13 * count),
    Buffer.from(elements.buffer, 0, indices * 4),
  ])
  fs.writeFileSync('unreal/raw.bin', mesh)
  fs.writeFileSync('unreal/lights.txt', lamps.map((r) => r.join(' ')).join('\n'))
  fs.writeFileSync('public/collision.json', JSON.stringify(obstacles))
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
export function fanlight(x, y, z, r, rise, c) {
  grid(48, 1, (u, v) => [x + r * v * Math.cos(u * pi), y, z + rise * v * Math.sin(u * pi), 0, 1, 0], c)
}
