import { material, shade, box } from './mesh.mjs'
import { at, moved, times, sides, vary, smooth, hydrangeas, branches, folded, robe, flacon } from './boutique.mjs'
import { glassVase } from './bistro.mjs'
import { counter, front, archMirror, drumSconce, gardenWindow, curtain, votive, picture, downlight } from './suites.mjs'
import { clad, drum, oliveTree, cageLantern, jar, barrel, FACE } from './parlors.mjs'
import { haloArch, cove, underglow, glow, ember } from './layers.mjs'
import { stack, hallSconce, largeArt } from './hall.mjs'
import { runner, taupe, wallNiche as niche } from './millwork.mjs'

// The Dressing Suite, the two connecting galleries and the Workroom: warm panelling,
// arches and pictures under their own lights, and no window that is not on an outside wall.
const cream = material('f3ebdc', 6),
  trim = material('f4eee2', 6),
  green = material('6e755d', 6),
  oak = material('f5e9d5', 33),
  oakFlat = material('dcc6a4', 2),
  walnut = material('8a6a4c', 2),
  stone = material('f4f0e9', 15),
  tile = material('6b8a62', 26),
  damask = material('f5f2eb', 14),
  marble = material('ffffff', 23),
  mirror = material('f5f5f0', 21),
  linen = material('f4ecdf', 6),
  sheet = material('fcf9f2', 6),
  velvet = material('565d40', 6),
  olive = material('5d6447', 6),
  brass = material('cbb584', 3),
  agedBrass = material('a58c60', 3),
  daylight = material('fff7dc', 7)

function shower(F, u, w) {
  const v0 = FACE + 0.045,
    out = 1.3
  F.box(u, v0, 1.4, w, 0.03, 2.8, tile)
  for (const s of sides) {
    F.box(u + (s * w) / 2, (v0 + out) / 2, 1.4, 0.07, out - v0, 2.8, stone)
    F.solid(u + (s * w) / 2, (v0 + out) / 2, 0.08, out - v0)
  }
  F.box(u, out - 0.04, 2.67, w + 0.07, 0.09, 0.26, stone)
  F.box(u, (v0 + out) / 2, 2.82, w + 0.07, out - v0 + 0.02, 0.04, stone)
  F.box(u, v0 + 0.05, 2.79, w - 0.12, 0.014, 0.012, ember)
  F.light(u, v0 + 0.3, 2.62, 0.55, 2)
  // Brass rain head, thermostat, hand shower and a stone shelf.
  F.cord([[u, v0, 2.32], [u, v0 + 0.36, 2.34], [u, v0 + 0.4, 2.31], [u, v0 + 0.4, 2.24]], 0.012, brass, 10)
  F.lathe(u, v0 + 0.4, 2.21, [[0, 0], [0.125, 0], [0.125, 0.012], [0.03, 0.03], [0, 0.034]], brass, 30)
  F.box(u, v0 + 0.035, 1.12, 0.24, 0.045, 0.045, brass)
  for (const s of sides) F.ball(u + s * 0.14, v0 + 0.045, 1.12, 0.024, 0.028, 0.028, brass, 12)
  F.cord([[u, v0 + 0.03, 1.15], [u, v0 + 0.03, 2.3]], 0.009, brass, 8)
  F.box(u + w * 0.3, v0 + 0.08, 1.36, w * 0.32, 0.13, 0.025, stone)
  times(3, (i) => flacon(F, u + w * 0.22 + i * 0.075, v0 + 0.08, 1.373, i))
  // Slatted oak deck and a linen curtain, half drawn.
  times(9, (i) => F.box(u, 0.32 + i * 0.105, 0.028, w - 0.1, 0.075, 0.03, oakFlat))
  F.cord([[u - w / 2, out - 0.06, 2.5], [u + w / 2, out - 0.06, 2.5]], 0.011, brass, 8)
  curtain(F, u - w / 2 + 0.05, u - w / 2 + 0.36, out - 0.06, linen, 2.48)
}
function locker(F, u, w) {
  const f = 0.62
  F.box(u, (FACE + f) / 2, 1.33, w, f - FACE, 2.42, green)
  front(F, u, 1.62, w - 0.006, 1.8, f, green, { pull: '' })
  front(F, u, 0.42, w - 0.006, 0.56, f, green, { pull: '' })
  F.box(u, f + 0.03, 2.3, 0.1, 0.008, 0.055, brass)
  F.cord([[u + w / 2 - 0.05, f + 0.045, 1.06], [u + w / 2 - 0.05, f + 0.045, 1.26]], 0.009, brass, 8)
  for (const z of [1.08, 1.24]) F.cord([[u + w / 2 - 0.05, f + 0.02, z], [u + w / 2 - 0.05, f + 0.045, z]], 0.006, brass, 6)
}
export function lockers(F, a, n, w = 0.55) {
  const b = a + n * w,
    mid = (a + b) / 2
  F.solid(mid, 0.4, n * w, 0.5)
  times(n, (i) => locker(F, a + (i + 0.5) * w, w))
  F.box(mid, 0.36, 0.06, n * w, 0.4, 0.12, shade(green, 0.7))
  for (const [z, d, h] of [[2.57, 0.02, 0.06], [2.62, 0.045, 0.04], [2.66, 0.075, 0.04]]) F.box(mid, (FACE + 0.62 + d) / 2, z, n * w + 2 * d * 0.4, 0.62 + d - FACE, h, shade(green, 1.03))
  underglow(F, mid, 0.585, 0.112, n * w - 0.1, { power: 0.2 })
  // A strip on top washes up over the panelling.
  F.box(mid, 0.56, 2.688, n * w - 0.1, 0.03, 0.012, glow)
  times(Math.round((n * w) / 1.1), (i, m = Math.round((n * w) / 1.1)) => F.light(a + ((i + 0.5) * n * w) / m, 0.5, 2.86, 0.5, 1.9))
}
// An oak bay between the lockers: robes on a rail, towels above, a cushioned seat.
function robeBay(F, u, w) {
  const f = 0.6
  F.solid(u, 0.4, w, 0.48)
  F.box(u, FACE + 0.05, 1.35, w, 0.02, 2.6, oak)
  F.box(u, (FACE + f) / 2, 2.6, w, f - FACE, 0.18, oak)
  F.box(u, (FACE + f) / 2, 2.12, w - 0.02, f - FACE - 0.04, 0.03, oakFlat)
  F.box(u, 0.4, 0.22, w - 0.02, 0.4, 0.4, oak)
  F.padded(u, 0.41, 0.465, w - 0.05, 0.44, 0.1, linen, 0, 0.2)
  for (const s of sides) folded(F, u + s * w * 0.24, 0.38, 2.135, 3, { w: 0.34, d: 0.28, cols: [sheet, linen] })
  F.cord([[u - w / 2 + 0.02, 0.4, 1.98], [u + w / 2 - 0.02, 0.4, 1.98]], 0.012, brass, 10)
  times(4, (i) => robe(F, u - w * 0.3 + i * w * 0.2, 0.4, 1.98, { turn: 1.35 + vary(-0.1, 0.1), len: 1.12, trim: i % 2 ? linen : velvet, col: sheet }))
  for (const z of [2.5, 2.095]) F.box(u, FACE + 0.09, z, w - 0.1, 0.014, 0.012, ember)
  F.light(u, 0.52, 2.4, 0.3, 1.2)
  F.light(u, 0.62, 1.9, 0.55, 1.8)
}
function vanity(F, u, w) {
  const v0 = FACE + 0.02,
    q = (x) => u + x
  for (const s of sides) counter(F, q, (s < 0 ? -w / 2 : 0.01), (s < 0 ? -0.01 : w / 2), v0, 0.56, oak)
  for (const s of sides) {
    const c = u + s * (w / 4) - 0.05
    archMirror(F, c, FACE + 0.045, { half: 0.42, base: 1.12, spring: 1.95 })
  }
  for (const x of [-w / 2 + 0.16, 0.0, w / 2 - 0.12]) drumSconce(F, u + x, FACE + 0.04, 1.74, 0.9)
  underglow(F, u, v0 + 0.5, 0.1, w - 0.1, { power: 0.22 })
  // Set for guests: folded towels, a tray of scents, candles and flowers.
  glassVase(F, u + 0.02, v0 + 0.25, 0.897, 0.72, 7)
  for (const s of sides) {
    folded(F, u + s * (w / 2 - 0.25), v0 + 0.26, 0.897, 3, { w: 0.3, d: 0.24, cols: [sheet, linen, sheet] })
    F.box(u + s * 0.38, v0 + 0.27, 0.903, 0.3, 0.17, 0.012, brass)
    times(3, (i) => flacon(F, u + s * 0.38 + (i - 1) * 0.085, v0 + 0.27, 0.909, (i + (s > 0 ? 1 : 0)) % 4))
    votive(F, u + s * 0.6, v0 + 0.3, 0.897, 1.1)
  }
}
function bench(x, y, w = 2.5) {
  const F = at(x, y)
  F.solid(0, 0, w, 0.58)
  F.padded(0, 0, 0.44, w, 0.58, 0.16, velvet, 0, 0.12)
  F.box(0, 0, 0.335, w - 0.06, 0.52, 0.06, oakFlat)
  for (const s of sides) for (const t of sides) F.cord([[s * (w / 2 - 0.12), t * 0.2, 0.32], [s * (w / 2 - 0.09), t * 0.22, 0]], 0.028, oakFlat, 10, 0.65)
  for (const s of sides) F.cord([[s * (w / 2 - 0.1), -0.21, 0.13], [s * (w / 2 - 0.1), 0.21, 0.13]], 0.012, oakFlat, 8)
  folded(F, -w * 0.33, 0, 0.518, 3, { w: 0.42, d: 0.32, cols: [sheet, linen, sheet] })
}
function dressingSuite() {
  const [W, E, S, N] = [17.3, 40.3, 8.9, 13.2]
  const [A] = clad('south', S, W + 0.08, E - 0.08, [[22, 1.5]], cream)
  const [B, b] = clad('north', N, W + 0.08, E - 0.08, [[19, 1.5], [38.4, 1.5]], cream)
  clad('west', W, S + 0.08, N - 0.08, [[11, 1.5]], cream)
  const [D, d] = clad('east', E, S + 0.08, N - 0.08, [], cream)
  times(4, (i) => shower(A, 17.93 + i * 0.95, 0.95))
  lockers(A, 23.1, 8)
  robeBay(A, 28.15, 1.3)
  lockers(A, 28.8, 8)
  robeBay(A, 33.85, 1.3)
  lockers(A, 34.5, 8)
  for (const x of [22.05, 28.7, 35.35]) vanity(B, b(x), 3.3)
  // Full-length mirrors in lit arches between the vanities.
  for (const x of [25.37, 32.02]) {
    haloArch(B, b(x), FACE + 0.03, { half: 0.66, base: 0.14, spring: 2.1, rise: 0.66, fill: mirror, trim, ring: 0.1, proud: 0.09, power: 0.7 })
    for (const s of sides) drumSconce(B, b(x) + s * 1.02, FACE + 0.03, 1.85)
    oliveTree(at(0, 0), x + 1.22, 12.6, 1.2)
  }
  for (const x of [25.3, 30.85, 36.4]) {
    bench(x, 10.95)
    drum(at(0, 0), x, 10.95, 3, 0.5, 0.25, 2.3)
  }
  cove(B, b(37.4), b(20), FACE, cream, { z: 3.37, power: 0.42 })
  cove(D, d(S) + 0.3, d(N) - 0.3, FACE, cream, { z: 3.37, power: 0.42 })
  picture(D, d(11.05), FACE + 0.03, 2, 0.9, 1.2)
  for (const s of sides) drumSconce(D, d(11.05) + s * 0.9, FACE, 1.85)
  drumSconce(at(0, S), 22.93, FACE, 1.85)
  oliveTree(at(0, 0), 39.75, 9.5, 1.4)
}

// ---- Connecting galleries ----
const wallNiche = (F, u, kind, paper) => niche(F, u, kind, haloArch, { trim: material('f0eee4', 16), paper })
function pair(F, u) {
  // Two framed prints, one above the other, with a sconce at each side.
  stack(F, u, FACE + 0.002)
}
function tallMirror(F, u, green = false) {
  haloArch(F, u, FACE + 0.03, { half: 0.6, base: 1.08, spring: 2.24, rise: 0.6, fill: mirror, trim: brass, ring: 0.03, proud: 0.05, sill: false, power: 0.6 })
  for (const s of sides) hallSconce(F, u + s * 0.92, FACE + 0.002, 1.86, 0.7, green)
}
function spaGallery() {
  const [W, E, S, N] = [15.4, 17.3, 8.9, 33.9]
  const [A, a] = clad('west', W, S + 0.08, N - 0.08, [[12, 1.5], [17.9, 1.5], [21, 1.5], [28.1, 1.5]], taupe)
  const [B, b] = clad('east', E, S + 0.08, N - 0.08, [[11, 1.5], [16.2, 1.9], [24, 1.9], [32.2, 1.5]], taupe)
  largeArt(A, a(14.95), FACE + 0.002)
  wallNiche(A, a(19.45), 0)
  tallMirror(A, a(23.35), true)
  largeArt(A, a(25.8), FACE + 0.002)
  wallNiche(A, a(30.6), 2)
  hallSconce(A, a(32.4), FACE + 0.002, 1.86, 0.7, true)
  wallNiche(B, b(13.55), 1)
  largeArt(B, b(19.2), FACE + 0.002)
  wallNiche(B, b(21.4), 1)
  wallNiche(B, b(27), 0)
  largeArt(B, b(29.3), FACE + 0.002)
  for (let y = 10.2; y < 33; y += 2.4) downlight(at(0, 0), 16.35, y, 1.5)
  runner(at(0, 0), 16.35, 21.4, 1.1, 24.2)
}
function rearGallery() {
  const [S, N] = [7.2, 8.9]
  const [A] = clad('south', S, 0.08, 53.92, [[7, 1.9], [15.4, 1.5], [27, 1.5], [37.2, 1.5]], taupe)
  const [B, b] = clad('north', N, 0.08, 53.92, [[12, 1.5], [16.35, 1.65], [22, 1.5], [41.2, 1.35], [50.23, 1.26]], taupe)
  // The two ends stand on outside walls, so these windows are real.
  const [C, c] = clad('west', 0, S + 0.08, N - 0.08, [], taupe)
  const [D, d] = clad('east', 54, S + 0.08, N - 0.08, [], taupe)
  gardenWindow(C, daylight, c(8.05), 0.5, FACE + 0.055, { base: 0.5, top: 3, gather: 0.14 })
  gardenWindow(D, daylight, d(8.05), 0.5, FACE + 0.055, { base: 0.5, top: 3, gather: 0.14 })
  for (const x of [3.1, 11.2, 21.2, 32.1, 42, 49.5]) pair(A, x)
  ;[18.6, 24.1, 34.8, 45.8].forEach((x, i) => wallNiche(A, x, i))
  for (const x of [5.2, 25.9, 34.2, 44.2]) tallMirror(B, b(x))
  ;[8.6, 19.2, 30, 38.4, 47.4].forEach((x, i) => wallNiche(B, b(x), i + 1))
  for (const x of [52.5]) pair(B, b(x))
  for (let x = 1.8; x < 53; x += 2.52) downlight(at(0, 0), x, 8.05, 1.5)
  runner(at(0, 0), 27, 8.05, 53, 0.98)
}

// ---- The Workroom ----
function workroom() {
  const [S, N] = [8.9, 11.1]
  for (const [from, to] of [[40.38, 43.1], [43.26, 49.26], [49.42, 52.12]]) {
    const doors = [[48.43, 1.26]].filter(([x]) => x > from && x < to)
    const [A] = clad('south', S, from, to, doors, cream)
    if (from === 43.26) {
      haloArch(A, 45.7, FACE + 0.03, { half: 0.95, base: 1.06, spring: 1.95, rise: 0.8, fill: damask, trim, ring: 0.1, proud: 0.08, power: 1 })
      for (const s of sides) drumSconce(A, 45.7 + s * 1.36, FACE + 0.03, 1.85)
    } else {
      const u = (from + to) / 2
      picture(A, u, FACE + 0.03, 1.95, 0.7, 0.94)
      for (const s of sides) drumSconce(A, u + s * 0.8, FACE + 0.03, 1.85)
    }
    cove(A, from + 0.15, (doors.length ? 47.4 : to) - 0.15, FACE, cream, { z: 3.37, power: 0.45 })
  }
  drum(at(0, 0), 45.7, 9.9, 2.75, 0.46, 0.25, 2.2)
  for (const x of [41.75, 50.75]) drum(at(0, 0), x, 9.95, 3, 0.32, 0.2, 1.5)
  glassVase(at(0, 0), 45.7, 9.6, 0.764, 0.8, 8)
  for (const x of [44.85, 46.55]) barrel(x, 10.3, 0)
  for (const x of [41.76, 50.7]) barrel(x, 10.2, 0)
}
export function dressing() {
  dressingSuite()
  spaGallery()
  rearGallery()
  moved(1.8, workroom)
}
