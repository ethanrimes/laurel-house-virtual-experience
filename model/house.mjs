import { layout } from '../public/scripts/rooms.js'
import { restrooms, POWDER, REST, STAFF, PUBLIC, KITCHEN_DOOR } from './rooms/restrooms.mjs'
import { fitOut } from './rooms/interiors.mjs'
import { bistro, PASS } from './rooms/bistro.mjs'
import { shadedWindow } from './rooms/tearoom.mjs'
import { AIR, kitchen } from './rooms/kitchen.mjs'
import { support } from './rooms/support.mjs'
import { boutique, at, apart } from './rooms/boutique.mjs'
import { gallery, CENTER } from './rooms/gallery.mjs'
import { ironBlack, sashBars, fanBars } from './building/windows.mjs'
import { concierge, membersDoor } from './rooms/concierge.mjs'
import { suites, archMirror, picture } from './rooms/suites.mjs'
import { parlors, olive, crystalRound } from './rooms/parlors.mjs'
import { springs, SILL } from './rooms/springs.mjs'
import { studios } from './rooms/studios.mjs'
import { dressing } from './rooms/dressing.mjs'
import { gatheringCeilings } from './building/coffers.mjs'
import { run as runWall, crown, feature, hung, finalPositions, trimWalls, problems, taupe, paintHalls, paintSalon, paperWalls, whitenWalls } from './building/millwork.mjs'
import {
  box,
  ball,
  tube,
  rod,
  vault,
  solid,
  light,
  random,
  reseed,
  inPlace,
  pi,
  material,
  shade,
  settle,
  write,
  handrail,
  leaf,
  padded,
  cornice,
  fanlight,
  tally,
  mixed,
} from './building/mesh.mjs'

// White wall finishes are separate from warm stone furnishings and fabrics.
const whitePaint = material('f0eee4', 16),
  whiteStone = material('ffffff', 17),
  whiteOak = material('ffffff', 18)
const bathStone = material('f4f0e9', 15)
const greenPaint = material('3c4a2c', 19)
const cream = material('f5f2eb', 1),
  stone = material('e4dccd', 1),
  pale = material('f8f5ee', 1)
const oak = material('c49d70', 2),
  walnut = material('80644a', 2),
  lightwood = material('e3c9a2', 2)
const gold = material('cbb584', 3),
  iron = material('8c734b', 3),
  porcelain = material('f5f2eb', 1)
const green = material('3c4a2c', 19),
  moss = material('717a5a', 6),
  velvet = material('4f5a3c', 6)
const linen = material('f5f2eb', 6),
  sage = material('bdc3ab', 6),
  water = material('579081', 5)
const glow = material('fff0d4', 4),
  daylight = material('fff7dc', 7),
  fire = material('f58c7c', 4)
const bronze = material('a58c60', 3),
  dark = material('8a7f68'),
  leaves = material('727f5c')
const mirror = material('f5f5f0', 21),
  silk = material('dcd8ce', 6),
  petal = material('fffdf6')
// Window sash is white, from tearoom.mjs. The front doors and the Caldarium's are bronze.
const enamel = material('f1ede4')
const maple = material('ecd6b2', 2)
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
  tube(x, y, z - 0.164, r * 0.94, 0.01, glow, r * 0.94, 24)
  ball(x, y, z - 0.185, 0.032, 0.032, 0.036, gold)
  light(x, y, z - 0.23, 6, 6)
}
// Lanterns hang only over the Boutique's three feature tables, from the middle of a coffer.
function lantern(x, y, z = 2.62) {
  const top = 4.182
  tube(x, y, (z + 0.5 + top) / 2, 0.012, top - z - 0.5, bronze)
  tube(x, y, top - 0.012, 0.075, 0.03, bronze, 0.05, 24)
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
  tube(x, y, z + 0.155 * k, 0.105 * k, 0.25 * k, porcelain, 0.165 * k, 24)
  tube(x, y, z + 0.015 * k, 0.125 * k, 0.03 * k, gold, 0.11 * k, 24)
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
    ball(u, v, w, 0.094 * k, 0.096 * k, 0.088 * k, shade(petal, 0.88 + random() * 0.08), 10)
    repeat(19, (j) => {
      const b = j * 2.4,
        rad = 0.094 * k * Math.sqrt(j / 19)
      leaf(
        u + Math.cos(b) * rad,
        v + Math.sin(b) * rad,
        w + 0.095 * k * Math.cos(j / 15),
        0.05 * k,
        0.052 * k,
        b,
        0.1,
        shade(petal, 0.93 + random() * 0.07),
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
const DEEP = 0.235
const rearBays = [2, 5.3, 8.6, 11.9, 16, 19.7, 23.4, 27.6, 30.75, 33.9, 38.5, 44.52]
const streetBays = [2, 5.4, 8.8, 12.2, 15.6, 19, 22.1, 27, 32, 35.5, 39, 42.5, 45.87]
// Street and garden windows: white standard sashes with roman shades, set deep in the wall.
const sageLinen = material('858b70', 6),
  flax = material('e2d9c4', 6)
function windowBay(x, y, width, dir) {
  const street = dir < 0,
    sill = street ? 1.13 : 0.395
  shadedWindow(x, y, width, { deep: DEEP, sill, daylight, field: taupe, linen: street ? sageLinen : flax, turn: street ? pi : 0 })
  // A plain white band joins the sill to the chair rail in the Boutique.
  if (street && x < 25) at(x, y, pi).box(0, 0.0805, sill - 0.1, width + 0.02, 0.012, 0.09, whitePaint)
  // Daylight comes from the opening itself, so it grazes the wall around the window.
  light(x, y + dir * 0.2, 2.1, street && x > 30 ? 8.6 : 9.2, 6.8, 1)
}
// Arched clear glass between two rooms: the street window again, with the same panes,
// sash, fan and arch. The lowest row of panes gives way to panelling behind the seats.
function interiorWindow(x, y, width) {
  const r = width / 2,
    pane = (2.272 - 0.395) / 4,
    sill = 0.395 + pane,
    spring = 2.272,
    rise = 1.023,
    h = spring - sill,
    mid = (sill + spring) / 2,
    sash = ironBlack,
    clear = material('ffffff', 22)
  box(x, y, sill / 2, width, 0.15, sill, taupe)
  solid(x, y, width, 0.15)
  feature(at(x, y), 'gap', 0, 0.08, width + 0.04, sill, spring + rise)
  feature(at(x, y, pi), 'gap', 0, 0.08, width + 0.04, sill, spring + rise)
  for (const F of [at(x, y), at(x, y, pi)]) runWall(F, -r, r, 0.075, taupe, { own: true, sill: true })
  for (const [inset, thickness, depth, c] of [[-0.034, 0.026, 0.06, sash], [-0.009, 0.039, 0.2, whitePaint]]) {
    vault(x, y, spring, depth, rise + inset, r + inset, thickness, c, false)
    for (const s of sides) box(x + s * (r + inset + thickness / 2), y, mid, thickness, depth, h, c)
  }
  const bars = { v: [0, 0.03], both: true }
  sashBars(at(x, y), r, sill, spring, bars)
  fanBars(at(x, y), r, spring, rise, bars)
  // The wall above the arch follows its curve smoothly on both sides.
  for (const F of [at(x, y), at(x, y, pi)])
    F.sheet(56, 4, (i, j) => {
      const low = spring + rise * Math.sin(i * pi)
      return [-r * Math.cos(i * pi), 0.075, low + (spring + rise + 0.005 - low) * j]
    }, taupe, () => [0, 1, 0])
  box(x, y, sill - 0.02, width + 0.12, 0.3, 0.045, whiteStone)
  // Small blocks finish the chair rail neatly on either side of the frame.
  for (const s of sides) box(x + s * (r + 0.036), y, sill + 0.075, 0.048, 0.304, 0.146, whitePaint)
  const top = (u) => spring + rise * Math.sqrt(Math.max(0, 1 - (u / r) ** 2)),
    F = at(x, y)
  F.sheet(4, 1, (i, j) => [(i - 0.5) * width, 0, sill + j * h], clear, () => [0, 1, 0])
  F.sheet(16, 1, (i, j) => [(i - 0.5) * width, 0, spring + j * (top((Math.min(1, Math.max(0, i)) - 0.5) * width) - spring)], clear, () => [0, 1, 0])
}
// Transoms above the Boutique's cabinets pass its daylight on to the Welcome Gallery.
// Pairs are the middle of each cabinet and the width of the glass, two thirds of the cabinet's.
const transoms = [[5.1, 1.467], [9.35, 1.967], [14.35, 1.567], [16.95, 1.167], [21.45, 1.833]],
  TRANSOM = [2.98, 3.3]
function transom(x, y, w) {
  const [z0, z1] = TRANSOM,
    mid = (z0 + z1) / 2,
    F = at(x, y)
  feature(at(x, y, pi), 'cap', 0, 0.08, w, z0, z1)
  // White casing on both faces, a slim white sash and upright divided panes.
  for (const s of sides) {
    F.box(s * (w / 2 + 0.012), 0, mid, 0.056, 0.2, z1 - z0 + 0.08, whitePaint)
    F.box(s * (w / 2 - 0.028), 0, mid, 0.024, 0.06, z1 - z0 - 0.032, whitePaint)
  }
  for (const z of [z0 - 0.012, z1 + 0.012]) F.box(0, 0, z, w - 0.032, 0.2, 0.056, whitePaint)
  for (const z of [z0 + 0.028, z1 - 0.028]) F.box(0, 0, z, w - 0.032, 0.06, 0.024, whitePaint)
  const n = Math.round(w / 0.36)
  repeat(n - 1, (i) => F.box(-w / 2 + ((i + 1) * w) / n, 0, mid, 0.017, 0.04, z1 - z0 - 0.07, whitePaint))
  F.sheet(4, 1, (i, j) => [(i - 0.5) * (w - 0.06), 0, z0 + 0.03 + j * (z1 - z0 - 0.06)], material('ffffff', 22), () => [0, 1, 0])
}
// Continuous partitions. Gaps correspond to the walkable connections in the plan.
const stoneCornice = [
  [-0.47, 0.074],
  [-0.47, 0.111],
  [-0.418, 0.098],
  [-0.307, 0.098],
  [-0.296, 0.149],
  [-0.23, 0.146],
  [-0.201, 0.188],
  [-0.157, 0.211],
  [-0.143, 0.244],
  [-0.093, 0.244],
  [-0.081, 0.276],
  [-0.019, 0.276],
  [-0.019, 0.075],
]
function wall(vertical, fixed, from, to, doors = [], finish = whitePaint, height = 3.9, panel = true) {
  const c = finish === olive || finish === bathStone ? finish : finish === green ? greenPaint : finish === stone ? whiteStone : whitePaint
  // White casings, taupe walls.
  const field = c === whitePaint ? taupe : c
  const part = (u, z, len, d, h, color = c) =>
    vertical ? box(fixed, u, z, d, len, h, color) : box(u, fixed, z, len, d, h, color)
  const trim = (a, b, z, profile) => {
    // The street doors run to the ceiling, so the crown and base stop on either side.
    if (fixed === 41.3 && a < 25.7 && b > 28.3) {
      trim(a, 25.7, z, profile)
      return trim(28.3, b, z, profile)
    }
    if (fixed === 41.3 && a > 25.7 && b < 28.3) return
    cornice(vertical, fixed, a, b, z, profile, c, vertical && fixed === 40.3 ? [-1] : height > 5 && z > 3 ? [fixed === 13.2 ? -1 : 1] : sides)
  }
  // Estate millwork on both faces, trimmed at the very end. See millwork.mjs.
  const frames = vertical ? [[at(fixed, 0, -pi / 2), -1], [at(fixed, 0, pi / 2), 1]] : [[at(0, fixed), 1], [at(0, fixed, pi), -1]]
  const top = Math.min(height, 3.9)
  // Kitchens, the scullery and the staff rooms keep a plain base and a small crown.
  const working = (u, k) => {
    const [x, y] = vertical ? [fixed + (k ? -0.4 : 0.4), u] : [u, fixed + (k ? -0.4 : 0.4)]
    return (x > 50.7 && y > 35.6) || (x > 47.34 && y > 39.9) || (x > 35.7 && y < 7.2) || (x > 52.2 && y > 8.9 && y < 35.7)
  }
  // Stone, not panelling, on the water side of these two walls: [side, from, to].
  const wet = !vertical && { 33.9: [1, 24.24, 35.7], 8.9: [0, 24.24, 35.7] }[fixed]
  const each = (a, b, f) => {
    if (b - a <= 0.001) return
    frames.forEach(([F, m], k) => {
      if (wet && k === wet[0] && b > wet[1] && a < wet[2]) {
        if (a < wet[1]) each(a, wet[1], (G, ...rest) => G === F && f(G, ...rest))
        if (b > wet[2]) each(wet[2], b, (G, ...rest) => G === F && f(G, ...rest))
        return
      }
      // Nothing is trimmed on the street or garden side of the outside walls.
      if (!vertical && ((fixed === 41.3 && !k) || (fixed === 0 && k))) return
      const stops = [a, ...(vertical ? [7.2, 8.9, 35.6, 39.9] : [35.7, 47.34, 50.7, 52.2]).filter((t) => t > a && t < b && working(t - 0.1, k) !== working(t + 0.1, k)), b]
      for (let i = 1; i < stops.length; i++) f(F, m * stops[i - 1], m * stops[i], working((stops[i - 1] + stops[i]) / 2, k))
    })
  }
  const bath = !panel
  if (bath)
    trim(from, to, top, stoneCornice)
  else
    // The crown stops at doors that run to the ceiling.
    for (const [a, b] of fixed === 41.3 ? [[from, 25.7], [28.3, to]] : fixed === 35.6 && !vertical ? [[from, 24.26], [25.48, 28.52], [29.74, 36.39], [37.61, to]] : [[from, to]])
      if (b > a) each(Math.max(a, from), Math.min(b, to), (F, p, q, plain) => crown(F, p, q, 0.075, field, { plain, top }))
  // sill: the height of a window set into this length of wall. Its opening is drawn in windowBay.
  // rise: a wall that stops below the glass of a window onto the water.
  function span(a, b, glazed = false, sill = 0, rise = height) {
    const len = b - a,
      u = (a + b) / 2
    if (len <= 0.001) return
    let done = a
    for (const [c, w] of !vertical && fixed === 35.6 ? transoms.filter(([c]) => c > a && c < b) : []) {
      const [m, n] = [c - w / 2, c + w / 2]
      part((done + m) / 2, height / 2, m - done, 0.15, height, field)
      part(c, TRANSOM[0] / 2, w, 0.15, TRANSOM[0], field)
      part(c, (TRANSOM[1] + height) / 2, w, 0.15, height - TRANSOM[1], field)
      transom(c, fixed, w)
      done = n
    }
    if (rise !== height) part(u, rise / 2, len, 0.15, rise, field)
    else if (sill) {
      const top = 3.295
      part(u, (sill - 0.03) / 2, len, 0.15, sill - 0.03, field)
      part(u, (top + height) / 2, len, 0.15, height - top, field)
      const [F, m] = frames[fixed === 0 ? 0 : 1]
      for (const [z0, z1] of [[0.2, sill - 0.03], [top, 3.7]]) F.sheet(Math.ceil(len / 0.3), Math.ceil((z1 - z0) / 0.3), (i, j) => [m * (a + len * i), 0.0765, z0 + (z1 - z0) * j], field, () => [0, 1, 0])
    } else part((done + b) / 2, height / 2, b - done, 0.15, height, field)
    if (done > a)
      // One fine skin on each face, so light falls across the wall without a seam at the glass.
      for (const [F, m] of frames) {
        const skin = (p, q, z0, z1) => F.sheet(Math.ceil((q - p) / 0.3), Math.ceil((z1 - z0) / 0.3), (i, j) => [m * (p + (q - p) * i), 0.0765, z0 + (z1 - z0) * j], field, () => [0, 1, 0])
        skin(a, b, 0.2, TRANSOM[0])
        skin(a, b, TRANSOM[1], 3.7)
        let from = a
        for (const [c, w] of [...transoms.filter(([c]) => c > a && c < b), [b, 0]]) {
          skin(from, c - w / 2, ...TRANSOM)
          from = c + w / 2
        }
      }
    solid(vertical ? fixed : u, vertical ? u : fixed, vertical ? 0.15 : len, vertical ? len : 0.15)
    if (bath)
      return trim(a, b, 0, [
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
    // The casing beside a door covers the first 22 cm of the wall.
    const [p, q] = [a > from ? a + (glazed ? 0 : gapAt(a)) : a, b < to ? b - (glazed ? 0 : gapAt(b)) : b]
    if (q - p > 0.03) each(p, q, (F, m, n, plain) => runWall(F, m, n, 0.075, field, { plain, bare: glazed && !(fixed === 41.3 && b < 25) }))
  }
  const gapAt = (e) => {
    const door = doors.find(([k, w = 1.5]) => Math.abs(Math.abs(e - k) - w / 2) < 0.01)
    return !door ? 0 : door[2] === 'members' ? 0.11 : door[2] ? 0 : 0.225
  }
  let prev = from
  // Stop wall panels and chair rails at each window reveal.
  if (!vertical && (fixed === 0 || fixed === 41.3)) {
    for (const x of fixed === 0 ? rearBays : [...streetBays, AIR.x]) {
      const doors = x === 27,
        half = doors ? 1.255 : x === AIR.x ? AIR.half : fixed === 0 ? 1.09 : 1.16
      span(prev, x - half)
      span(x - half, x + half, true, doors ? 0 : fixed === 0 ? 0.395 : 1.13)
      prev = x + half
    }
  }
  for (let [spot, width = 1.5, glazed] of doors) {
    const at = spot
    span(prev, at - width / 2)
    // Windows onto the water follow the same arch as the doors, with wall below the glass.
    // Their frames are drawn in springs.mjs.
    const view = glazed === 'view'
    if (view) {
      span(at - width / 2, at + width / 2, false, 0, SILL)
      glazed = false
    }
    if (glazed === 'square') {
      // A square-headed doorway in a flat white casing with a small cornice. Its doors are in studios.mjs.
      part(at, (height + 2.5) / 2, width, 0.15, height - 2.5, field)
      part(at, 2.485, width, 0.38, 0.05)
      for (const s of sides) {
        part(at + s * (width / 2 + 0.105), 1.24, 0.214, 0.39, 2.48)
        part(at + s * (width / 2 + 0.105), 0.115, 0.226, 0.42, 0.23)
        for (const k of [0.028, 0.178]) part(at + s * (width / 2 + k), 1.35, 0.026, 0.408, 2.24)
      }
      part(at, 2.565, width + 0.42, 0.39, 0.21)
      for (const [z, h, d, w] of [[2.49, 0.026, 0.408, 0.03], [2.685, 0.03, 0.43, 0.46], [2.712, 0.028, 0.47, 0.5], [2.738, 0.026, 0.52, 0.55]]) part(at, z, width + w, d, h)
      prev = at + width / 2
      continue
    }
    if (glazed === 'members') {
      // Ceiling-height doors on either side of the desk, drawn in concierge.mjs.
      part(at, 3.89, width, 0.15, 0.02)
      prev = at + width / 2
      continue
    }
    if (glazed === 'pass') {
      // The pass-through from the kitchen to the Bistro counter. Its frame is in bistro.mjs.
      const [lo, hi] = PASS.z
      part(at, lo / 2, width, 0.15, lo, field)
      part(at, (hi + height) / 2, width, 0.15, height - hi, field)
      solid(vertical ? fixed : at, vertical ? at : fixed, vertical ? 0.15 : width, vertical ? width : 0.15)
      each(at - width / 2, at + width / 2, (F, m, n, plain) => runWall(F, m, n, 0.075, field, { plain }))
      prev = at + width / 2
      continue
    }
    const rise = glazed ? 1.023 : Math.min(0.77, width * 0.5)
    part(at, (height + (glazed ? 2.272 : 2.24) + rise) / 2, width, 0.15, height - (glazed ? 2.272 : 2.24) - rise, field)
    if (glazed) {
      interiorWindow(at, fixed, width)
      prev = at + width / 2
      continue
    }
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
    part(at, 2.24 + rise + 0.135, 0.156, 0.376, 0.222)
    repeat(30, (i) => {
      const t = (i + 0.5) / 15 - 1
      // Close the wall above the curve. Each strip stops inside the arch casing,
      // so its square corners never show below the smooth lining.
      const near = Math.abs(t) - 1 / 30
      const gap = rise * (1 - Math.sqrt(1 - near * near)) - 0.035
      if (gap > 0) part(at + (t * width) / 2, 2.24 + rise - gap * 0.5 + 0.005, width / 30 + 0.001, 0.149, gap + 0.01, field)
    })
    for (const s of sides) {
      const center = at + s * (width / 2 + 0.113)
      if (view) {
        part(center, (SILL + 2.24) / 2, 0.234, 0.333, 2.24 - SILL)
        part(center, 2.24, 0.304, 0.405, 0.058)
        continue
      }
      // Plain, smooth legs. They stand proud of the chair rail so it stops cleanly.
      // A shade wider than the opening, so the end of the wall never shows in the jamb.
      part(center, 1.121, 0.234, 0.333, 2.242)
      part(center, 0.16, 0.249, 0.356, 0.318)
      part(center, 0.33, 0.264, 0.374, 0.046)
      part(center, 2.106, 0.24, 0.349, 0.045)
      part(center, 2.174, 0.265, 0.367, 0.096)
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
  // Doors into the Back of House are plain and square. Arches are kept for the rooms guests use.
  north(7.2, 0, 54, [[7, 1.9], [15.4], [27], [37.2, 1.5, 'square'], [REST.door, 0.95, 'square']])
  for (const x of [14, 25.7, 35.7]) east(x, 0, 7.2)
  north(8.9, 0, 54, [[12], [16.35, 1.65], [22], [48.43, 1.26]])
  east(15.4, 8.9, 33.9, [[12], [17.9], [21], [28.1]])
  east(17.3, 8.9, 33.9, [[11], [24.5]], whitePaint)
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
  // The Caldarium runs the full depth of the house on the axis of the Concierge doors. The
  // Dressing Suite and the Nail Salon lie along one side of it, and the heat, the water and
  // the Quiet Lounge along the other.
  north(23.2, 17.3, 24.24, [], whitePaint)
  east(24.24, 8.9, 33.9, [[19.1, 1.9], [28.3, 2.6, 'view'], [32.07, 1.9, 'view']], bathStone, 4.2, false)
  east(35.7, 8.9, 33.9, [[10.5, 2], [14.5, 1.9], [19.1, 1.82], [23.7, 1.82], [28.3, 2.1]], bathStone, 4.2, false)
  for (const y of [9.3, 11.7]) north(y, 35.7, 38.44, [], bathStone, 3.9, false)
  east(38.44, 9.3, 11.7, [], bathStone, 3.9, false)
  for (const y of [11.94, 16.54]) north(y, 35.7, 40.3, [], whitePaint)
  for (const y of [16.8, 21.4, 26, 26.65, 29.95]) north(y, 35.7, 40.3, [], bathStone, 3.9, false)
  // Two powder rooms, and beside them a closet for the ice machine, the pumps and the heaters.
  north(30.5, 35.7, 40.3, [], bathStone, 3.9, false)
  // The Scullery runs along the outside wall, behind the Library and the Salon, and past the end
  // of the Welcome Gallery straight into the back of the Bistro. Its doors into the Library and Salon are hidden in the paneling.
  east(40.3, 8.9, 16.54, [], cream)
  east(40.3, 16.54, 30.2, [], bathStone, 4.3, false)
  east(40.3, 30.2, 33.9, [], cream)
  east(52.2, 8.9, 35.6, [[20.3, 1.06, 'members'], [32.2, 1.06, 'members']])
  north(11.1, 40.3, 52.2, [[46.25, 1.8]])
  north(21.5, 40.3, 52.2, [[46.25, 3.5]])
  north(33.9, 0, 52.2, [
    [16.35, 1.6],
    [29.97, 2.8],
    ...POWDER.map((x) => [x, 0.95, 'square']),
    [46.25, 2.2],
  ])
  // The Boutique has no door here. Its guests come and go through the Concierge.
  north(35.6, 0, 54, [
    [24.87, 1, 'members'],
    [29.13, 1, 'members'],
    [37, 1, 'members'],
    [53.1, 1.35, 'square'],
  ])
  for (const room of layout) {
    const { x, y, h, id } = room
    // The Back Kitchen and the public restrooms are drawn with the Bistro, as one block.
    if (id === 30 || id === 32) continue
    const w = id === 2 ? 24 : room.w
    if (id === 3) {
      inPlace(() => {
        box(26.1, CENTER, -0.085, 52.2, 2.6, 0.16, material('f2dcb9', 8), 0, 0, 0.19)
        box(26.1, CENTER, 3.98, 52.2, 2.6, 0.2, whitePaint)
        finalPositions(() => apart(() => gallery({ daylight })))
      })
      continue
    }
    // Herringbone where guests arrive and gather, wide plank in the other wood rooms.
    const herringbone = [0, 1, 2, 17, 18].includes(id),
      plank = [4, 5, 7, 8, 9, 19, 21, 22, 23, 24, 31].includes(id)
    const cols = Math.ceil(w / 3.5),
      rows = Math.ceil(h / 3.6)
    box(
      x + w / 2,
      y + h / 2,
      -0.085,
      w,
      h,
      0.16,
      herringbone ? material('f2dcb9', 8) : plank ? material('f2dcb9', 32) : material('f8f5ef', 9),
      0,
      0,
      0.19,
    )
    // The Bistro has the same oak herringbone as the Concierge. Penny rounds start behind the
    // counter wall, where the floor is washed down.
    if (id === 2) {
      const a = 47.34,
        b = x + w
      box((a + b) / 2, y + h / 2, 0.003, b - a, h, 0.006, material('f8f5ef', 57))
    }
    if (id === 15) continue
    // The gathering rooms have coffers, drawn in coffers.mjs, under a higher ceiling.
    if (id === 2) box(50.67, y + h / 2, 3.98, 6.66, h, 0.2, whitePaint)
    else if (id === 7) box(11.53, 14.44, 3.98, 7.74, 3.12, 0.2, whitePaint)
    else if (![0, 1, 17, 18, 22, 23, 24].includes(id)) box(x + w / 2, y + h / 2, 3.98, w, h, 0.2, whitePaint)
    if ([4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 21, 28, 29, 31].includes(id)) continue // Lit in layers, room by room.
    repeat(cols, (i) =>
      repeat(rows, (j) => {
        const cx = x + ((i + 0.5) * w) / cols,
          cy = y + ((j + 0.5) * h) / rows
        if (id === 0) {
          // One crystal chandelier over the desk, with soft light toward the doors.
          if (j) light(cx, 39.6, 3.1, 1.5, 4.6)
          else if (i) crystalRound(27, 37.4, 2.78, 1.1)
        } else if (id === 1) return // Recessed lights in every coffer. See coffers.mjs.
        else if (id === 25 && cy > REST.y0 && ((cx > REST.x0 && cx < REST.x1) || cx > STAFF.x0)) return // Inside the two restrooms.
        else if (id === 26 || id === 27) return // Recessed lights, drawn with the rooms.
        else if (id === 2) return // Lit with the tables, the kitchen and the restrooms.
        else if ([2, 9, 16, 17, 19].includes(id)) pendant(cx, cy, 2.92, 3.88, id === 17 ? 0.54 : 0.31)
        else if ([7, 22, 23, 24].includes(id)) {
          light(cx, cy, 3.4, 1.35, 5)
        } else {
          tube(cx, cy, 3.836, 0.095, 0.028, glow)
          light(cx, cy, 3.45, 5.1, 6)
        }
      }),
    )
    if (id === 1) for (const [a, b] of [[17.54, 38.75], [13.85, 39.05], [8.31, 38.75]]) lantern(a, b)
    if ([22, 23, 24].includes(id)) {
      // Indirect perimeter wash outside the mat and carriage sight lines.
      for (const s of sides) {
        const v = y + (s < 0 ? 0.222 : h - 0.222)
        box(x + w / 2, v, 3.747, w - 0.492, 0.023, 0.018, material('c3ad87', 4))
        repeat(cols * 2, (i) =>
          light(x + ((i + 0.5) * w) / (cols * 2), v + s * -0.123, 3.732, 0.5, 2.264),
        )
      }
    }
  }
  for (const x of rearBays) windowBay(x, 0, 2.18, 1)
  for (const x of streetBays) if (x !== 27) windowBay(x, 41.3, 2.32, -1)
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

function chair(x, y, dir = 1, c = linen, wide = 0.55) {
  solid(x, y, wide, 0.58)
  for (const i of sides)
    for (const j of sides) box(x + i * (wide * 0.41), y + j * 0.21, 0.22, 0.036, 0.036, 0.45, walnut)
  box(x, y, 0.46, wide, 0.55, 0.125, c)
  box(x, y + dir * 0.25, 0.76, wide, 0.108, 0.63, c, 0, -dir * 0.09)
  for (const i of sides) box(x + i * (wide * 0.5 + 0.004), y + dir * 0.25, 0.76, 0.01, 0.05, 0.6, gold, 0, -dir * 0.09)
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
        finish,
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
  hung(x, y, 2.16, z - 0.78, z + 0.78)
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
  apart(() => concierge({ art, tree, daylight }))
  boutique()
  // A full-length arched mirror by the wardrobes, and pressed ferns above the robe rail.
  archMirror(at(2.25, 35.6), 0, 0.085, { half: 0.56, base: 0.235, spring: 2.02 })
  at(2.25, 35.6).box(0, 0.094, 0.112, 1.18, 0.05, 0.224, whitePaint)
  for (const s of [-1, 1]) picture(at(18.98, 35.6), s * 0.36, 0.078, 2.52, 0.54, 0.76)
  // The same pair hangs between the built-ins.
  for (const s of [-1, 1]) picture(at(12, 35.6), s * 0.38, 0.078, 1.95, 0.58, 0.82)
  reseed(1527285636)
  bistro({ daylight })
  // Members reach the Bistro from the Welcome Gallery through the same door as at the desk.
  apart(() => membersDoor(37, 1, true))
  reseed(1541844536)
  // One door, to the left of the counter, leads to a short passage. The public restrooms open off
  // it, and a staff door at its far end leads to the kitchen, which opens to the Scullery.
  east(47.34, 35.6, 41.3, [[36.24, 0.92, 'members'], [PASS.y, 2 * PASS.half, 'pass']], cream)
  east(50.7, 35.6, 39.9, [[KITCHEN_DOOR, 0.9, 'members']], cream)
  north(39.9, 47.34, 50.7, [], cream)
  north(PUBLIC.y0, 47.34, 50.7, PUBLIC.doors.map((x) => [x, 0.95, 'square']), whitePaint)
  east(PUBLIC.mid, PUBLIC.y0, 39.9, [], whitePaint)
  apart(() => kitchen({ daylight }))
}

const limestone = material('efece4', 15),
  damask = material('f5f2eb', 14)
const forest = material('56633f', 6),
  caramel = material('b39b72', 6)
function turnedFoot(x, y) {
  tube(x, y, 0.075, 0.032, 0.15, walnut, 0.053, 12)
  tube(x, y, 0.022, 0.039, 0.038, bronze)
  ball(x, y, 0.126, 0.055, 0.055, 0.055, walnut, 10)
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
function club() {
  apart(() => parlors({ art, daylight }))
  reseed(1277632286)
  for (const x of [43.18, 49.34]) east(x, 8.9, 11.1, [[10, 1.16]])
  table(45.7, 9.64, 0.76, 2.7, 0.64, material('e2caa6', 2))
  for (const x of [41.76, 50.7]) {
    table(x, 9.34, 0.73, 1.66, 0.46, material('e2caa6', 2))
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
function wellness() {
  apart(() => suites({ art, daylight }))
}
function movement() {
  north(12.88, 7.66, 15.4, [[9.24, 1.5, 'square'], [12.76, 1.5, 'square']], lightwood, 3.85, false)
  for (const x of [7.66, 10.86]) east(x, 12.88, 16, [], whitePaint)
  apart(studios)
  apart(dressing)
  for (const x of [5.1, 10.4]) east(x, 19.6, 22.3, [[21.2, 1.4]], whitePaint)
  apart(support)
  east(42.14, 0, 7.2, [[4.08, 1.47, 'square']], cream)
  east(47.1, 0, 7.2, [[4.85, 1.47, 'square']], cream)
  // The powder rooms, beside the Nail Salon, and the restroom by the studios.
  for (const x of [36.95, 38.6]) east(x, 30.5, 33.9, [], whitePaint)
  north(REST.y0, REST.x0, REST.x1, [], cream)
  east(REST.x0, REST.y0, REST.y1, [], cream)
  north(STAFF.y0, STAFF.x0, STAFF.x1, [[STAFF.door, 0.95, 'square']], cream)
  east(STAFF.x0, STAFF.y0, STAFF.y1, [], cream)
  apart(restrooms)
}

shell()
apart(springs)
arrival()
wellness()
club()
movement()
fitOut({
  daylight,
  whiteStone,
  cabinet,
  frame,
  enamel,
  maple,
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
if (process.env.COUNT) console.log('before trim', tally())
gatheringCeilings()
trimWalls()
paintHalls()
paintSalon()
paperWalls()
whitenWalls()
if (process.env.COUNT) console.log('after trim', tally(), 'mixed faces', mixed().filter(([p]) => { const [x, y] = p.split(',').map(Number); return x > 0.05 && x < 53.95 && y > 0.05 && y < 41.25 }).slice(0, 40).join(' | '))
for (const p of problems) console.log(p)
settle()
write()
