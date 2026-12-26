// Packs a baked house.bin for the browser and keeps an exact copy for the GPU.
//   node model/tools/pack.mjs house.bin                    writes public/house/house.lh, public/house/phone.lh, public/house/house.json
//                                                    and unreal/model/house.pack
//   node model/tools/pack.mjs --restore house.bin          rebuilds the exact house.bin from unreal/model/house.pack
// house.lh and phone.lh are split into small spatial groups with 16-bit indices, ready to upload.
// Neighbouring values are stored as differences, which gzip shrinks far better.
import fs from 'node:fs'
import zlib from 'node:zlib'
import { promisify } from 'node:util'
import { createHash } from 'node:crypto'
import { lighten } from './lighten.mjs'
const gzip = promisify(zlib.gzip)
const zig = (d) => ((d << 1) ^ (d >> 31)) >>> 0
const zag = (z) => (z >>> 1) ^ -(z & 1)
const sha = (b) => createHash('sha256').update(b).digest('hex')

async function planes(list) {
  return Promise.all(list.map((p) => gzip(p, { level: 9 })))
}
function vertexPlanes(rec, count) {
  const out = Array.from({ length: 13 }, () => Buffer.alloc(count))
  for (let k = 0; k < 3; k++) {
    let last = 0
    for (let i = 0, o = k * 2; i < count; i++, o += 13) {
      const v = rec[o] | (rec[o + 1] << 8)
      const z = zig(((v - last) << 16) >> 16)
      out[k * 2][i] = z
      out[k * 2 + 1][i] = z >> 8
      last = v
    }
  }
  for (let k = 6; k < 13; k++) {
    let last = 0
    for (let i = 0, o = k; i < count; i++, o += 13) {
      out[k][i] = rec[o] - last
      last = rec[o]
    }
  }
  return out
}
// Surfaces are grids of six indices per cell, so compare each index with the one six before it.
function indexPlanes(index, bytes) {
  const out = Array.from({ length: bytes }, () => Buffer.alloc(index.length))
  for (let i = 0; i < index.length; i++) {
    const z = zig((index[i] - (i < 6 ? 0 : index[i - 6])) | 0)
    for (let k = 0; k < bytes; k++) out[k][i] = z >>> (8 * k)
  }
  return out
}
function container(header, parts) {
  header.parts = parts.map((p) => p.length)
  const json = Buffer.from(JSON.stringify(header))
  const head = Buffer.alloc(8)
  head.write('LHP2', 0, 'latin1')
  head.writeUInt32LE(json.length, 4)
  return Buffer.concat([head, json, ...parts])
}

if (process.argv[2] === '--restore') {
  const file = fs.readFileSync('unreal/model/house.pack')
  const size = file.readUInt32LE(4)
  const { count, indices, hash, parts } = JSON.parse(file.subarray(8, 8 + size))
  let at = 8 + size
  const p = parts.map((n) => zlib.gunzipSync(file.subarray(at, (at += n))))
  const out = Buffer.alloc(8 + 13 * count + 4 * indices)
  out.writeUInt32LE(count, 0)
  out.writeUInt32LE(indices, 4)
  for (let k = 0; k < 3; k++)
    for (let i = 0, o = 8 + k * 2, v = 0; i < count; i++, o += 13) {
      v = (v + zag(p[k * 2][i] | (p[k * 2 + 1][i] << 8))) & 65535
      out[o] = v
      out[o + 1] = v >> 8
    }
  for (let k = 6; k < 13; k++)
    for (let i = 0, o = 8 + k, v = 0; i < count; i++, o += 13) out[o] = v = (v + p[k][i]) & 255
  const last = new Int32Array(6)
  for (let i = 0, o = 8 + 13 * count; i < indices; i++, o += 4) {
    const z = (p[13][i] | (p[14][i] << 8) | (p[15][i] << 16) | (p[16][i] << 24)) >>> 0
    out.writeUInt32LE((last[i % 6] = last[i % 6] + zag(z)), o)
  }
  if (sha(out) !== hash) throw Error('Restored model does not match')
  fs.writeFileSync(process.argv[3], out)
  console.log('restored', hash.slice(0, 16))
  process.exit()
}

const bin = fs.readFileSync(process.argv[2])
const count = bin.readUInt32LE(0)
const indices = bin.readUInt32LE(4)
if (bin.length !== 8 + 13 * count + 4 * indices) throw Error('Incomplete model')
const hash = sha(bin)
const rec = bin.subarray(8, 8 + 13 * count)
const index = new Uint32Array(bin.buffer.slice(bin.byteOffset + 8 + 13 * count, bin.byteOffset + bin.length))

// Sort triangles into 3.5 m cells. Clear glass stays separate because it is drawn last.
// Each group is compressed by itself, so a browser only ever unpacks one small piece at a time.
async function pack(index) {
  const cells = new Map()
  for (let i = 0; i < index.length; i += 3) {
    const o = index[i] * 13
    const x = Math.floor((rec.readInt16LE(o) + 27000) / 3500)
    const y = Math.floor((rec.readInt16LE(o + 2) + 20000) / 3500)
    const key = (x + 4) * 32 + y + 4 + (rec[o + 12] === 22 ? 32768 : 0)
    if (!cells.has(key)) cells.set(key, [])
    cells.get(key).push(i)
  }
  const groups = []
  const pieces = []
  const local = new Int32Array(count).fill(-1)
  // Keep the model's own vertex order inside a group, so its grids still compress well.
  function close(triangles, used, glass) {
    if (!triangles.length) return
    const box = [32767, 32767, 32767, -32768, -32768, -32768]
    const vertices = Buffer.alloc(13 * used.length)
    const elements = new Uint16Array(triangles.length * 3)
    used = Uint32Array.from(used).sort()
    used.forEach((from, i) => {
      local[from] = i
      rec.copy(vertices, 13 * i, from * 13, from * 13 + 13)
      for (let a = 0; a < 3; a++) {
        const c = rec.readInt16LE(from * 13 + a * 2)
        box[a] = Math.min(box[a], c)
        box[a + 3] = Math.max(box[a + 3], c)
      }
    })
    let e = 0
    for (const t of triangles) for (let k = 0; k < 3; k++) elements[e++] = local[index[t + k]]
    for (const from of used) local[from] = -1
    groups.push({ glass, verts: used.length, count: elements.length, box })
    pieces.push(gzip(Buffer.concat([...vertexPlanes(vertices, used.length), ...indexPlanes(elements, 3)]), { level: 9 }))
  }
  for (const [key, triangles] of cells) {
    const glass = key >= 32768 ? 1 : 0
    let used = [],
      first = 0
    triangles.forEach((t, i) => {
      if (used.length > 65530) {
        close(triangles.slice(first, i), used, glass)
        used = []
        first = i
      }
      for (let k = 0; k < 3; k++) {
        const from = index[t + k]
        if (local[from] === -1) {
          local[from] = -2
          used.push(from)
        }
      }
    })
    close(triangles.slice(first), used, glass)
  }
  const file = container({ hash, groups }, await Promise.all(pieces))
  const verts = groups.reduce((n, g) => n + g.verts, 0)
  console.log(`  ${groups.length} groups, ${(index.length / 3e6).toFixed(2)}M triangles, ${(verts / 1e6).toFixed(2)}M points, ${(file.length / 1e6).toFixed(1)} MB`)
  return file
}
console.log(hash.slice(0, 16))
const web = await pack(index)
// Phones have far less memory for a page, so they get a lighter copy of the same house.
const phone = await pack(lighten(rec, index))
const exact = container({ hash, count, indices }, await planes([...vertexPlanes(rec, count), ...indexPlanes(index, 4)]))
fs.writeFileSync('public/house/house.lh', web)
fs.writeFileSync('public/house/phone.lh', phone)
// A change to the packing alone also needs a new address, or browsers would keep the old file.
const version = (file) => sha(file).slice(0, 16)
fs.writeFileSync('public/house/house.json', JSON.stringify({ hash, house: version(web), phone: version(phone) }) + '\n')
fs.writeFileSync('unreal/model/house.pack', exact)
