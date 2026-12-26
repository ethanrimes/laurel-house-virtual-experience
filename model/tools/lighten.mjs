// Makes the lighter house that phones use. Every curved surface in the model is a grid of
// points, so rows and columns that barely change its shape, shine or lighting can be left out.
export function lighten(rec, index, { shape = 5, normal = 0.4, light = 20 } = {}) {
  const count = rec.length / 13
  // Position in millimetres, normal, then color, so a single loop can compare them.
  const data = new Float32Array(count * 9)
  for (let i = 0, o = 0; i < count; i++, o += 13) {
    for (let k = 0; k < 3; k++) {
      data[i * 9 + k] = ((rec[o + k * 2] | (rec[o + k * 2 + 1] << 8)) << 16) >> 16
      data[i * 9 + 3 + k] = ((rec[o + 6 + k] << 24) >> 24) / 127
      data[i * 9 + 6 + k] = rec[o + 9 + k]
    }
  }
  // Can the line of points between two kept rows be drawn as a straight blend of them?
  function straight(first, step, from, to, across, length) {
    for (let j = from + 1; j < to; j++) {
      const t = (j - from) / (to - from)
      for (let i = 0; i < length; i++) {
        const base = first + i * across
        const a = (base + from * step) * 9,
          b = (base + to * step) * 9,
          p = (base + j * step) * 9
        for (let part = 0; part < 9; part += 3) {
          let sum = 0
          for (let k = part; k < part + 3; k++) sum += (data[p + k] - data[a + k] * (1 - t) - data[b + k] * t) ** 2
          const limit = part === 0 ? shape : part === 3 ? normal : light
          if (sum > limit * limit) return false
        }
      }
    }
    return true
  }
  function keep(first, step, n, across, length) {
    const kept = [0]
    let from = 0
    for (let to = 2; to <= n; to++) {
      if (straight(first, step, from, to, across, length)) continue
      kept.push((from = to - 1))
    }
    kept.push(n)
    return kept
  }
  const out = []
  for (let i = 0; i < index.length; ) {
    // A grid with a columns starts k, k+1, k+a+2, k, k+a+2, k+a+1.
    const k = index[i],
      a = index[i + 2] - k - 2
    let cells = 0
    if (a > 0) {
      while (i + cells * 6 < index.length) {
        const e = i + cells * 6,
          c = k + (cells % a) + Math.floor(cells / a) * (a + 1)
        if (index[e] !== c || index[e + 1] !== c + 1 || index[e + 2] !== c + a + 2 || index[e + 3] !== c || index[e + 4] !== c + a + 2 || index[e + 5] !== c + a + 1) break
        cells++
      }
    }
    if (!cells || cells % a) {
      out.push(index[i], index[i + 1], index[i + 2])
      i += 3
      continue
    }
    const b = cells / a
    i += cells * 6
    const columns = a > 1 ? keep(k, 1, a, a + 1, b + 1) : [0, 1]
    const rows = b > 1 ? keep(k, a + 1, b, 1, a + 1) : [0, 1]
    for (let y = 1; y < rows.length; y++)
      for (let x = 1; x < columns.length; x++) {
        const p = k + rows[y - 1] * (a + 1),
          q = k + rows[y] * (a + 1),
          l = columns[x - 1],
          r = columns[x]
        out.push(p + l, p + r, q + r, p + l, q + r, q + l)
      }
  }
  return Uint32Array.from(out)
}
