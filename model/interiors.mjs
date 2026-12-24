import { scullery } from './scullery.mjs'
import { backOfHouse } from './backofhouse.mjs'
import {
  box,
  ball,
  rod,
  disc,
  tube,
  vault,
  handrail,
  leaf,
  padded,
  light,
  solid,
  reseed,
  pi,
  material,
  shade,
  serif,
  letteringWidth,
} from './mesh.mjs'

// Dress the original architectural shell. Coordinates are metres in the shared plan.
export function fitOut({
  daylight,
  whiteStone,
  cabinet,
  enamel,
  maple,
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
}) {
  const sides = [-1, 1]
  const steel = material('ece7db'),
    ink = material('3c4034'),
    paper = material('fbf8f1'),
    celadon = material('78805f', 1),
    clay = material('c5b388', 6)
  const amber = material('f0cf98', 4),
    screen = material('e2e0d4', 4),
    silver = material('c6c8c8')
  function towels(x, y, z, n = 3, w = 0.44) {
    for (let i = 0; i < n; i++) {
      const u = x + 0.009 * Math.cos(i * 4)
      padded(u, y, z + 0.043, w, 0.34, 0.084, i === 1 ? sage : linen, i * 0.015)
      box(u, y + 0.164, z + 0.042, w * 0.84, 0.012, 0.009, i === 1 ? moss : silk)
      z += 0.082
    }
  }
  function pad(x, y, z) {
    box(x, y, z + 0.009, 0.23, 0.31, 0.018, green, -0.1)
    box(x, y, z + 0.021, 0.214, 0.292, 0.009, paper, -0.1)
    for (let j = 0; j < 6; j++)
      box(x - 0.006, y - 0.09 + 0.029 * j, z + 0.027, 0.14 - (j % 3) * 0.022, 0.004, 0.002, steel, -0.1)
    box(x + 0.072, y + 0.036, z + 0.033, 0.013, 0.156, 0.012, bronze, 0.29)
  }
  function laptop(x, y, z) {
    box(x, y, z + 0.009, 0.385, 0.254, 0.018, silver)
    box(x, y - 0.113, z + 0.139, 0.386, 0.021, 0.262, silver, 0, 0.13)
    box(x, y - 0.101, z + 0.139, 0.36, 0.006, 0.233, screen, 0, 0.13)
    for (let j = 0; j < 5; j++) box(x, y - 0.079 + j * 0.027, z + 0.021, 0.33, 0.022, 0.006, silk)
    box(x, y + 0.087, z + 0.021, 0.12, 0.066, 0.005, mirror)
  }
  function crockery(x, y, z, n = 4, r = 0.141) {
    for (let j = 0; j < n; j++) {
      tube(x, y, z + 0.013, r * 0.74, 0.026, porcelain, r, 16)
      tube(x, y, z + 0.027, r, 0.004, gold, r, 16)
      tube(x, y, z + 0.03, r * 0.937, 0.005, porcelain, r * 0.937, 16)
      z += 0.03
    }
  }
  function pitcher(x, y, z) {
    tube(x, y, z + 0.116, 0.082, 0.231, celadon, 0.109)
    tube(x, y, z + 0.239, 0.112, 0.017, gold)
    tube(x, y, z + 0.249, 0.099, 0.006, dark)
    ball(x + 0.116, y, z + 0.143, 0.055, 0.023, 0.071, bronze)
  }
  // Champagne serif lettering on a forest plaque with a fine brass border.
  const inlay = material('ecdcb4')
  function lettering(label, x, y, z, height) {
    const w = letteringWidth(label, height) + height * 2.1,
      h = height * 2.5
    box(x, y, z, w, 0.046, h, velvet)
    frame(x, y + 0.026, z, w - height * 0.4, h - height * 0.4, height * 0.055, gold)
    serif(label, x, y + 0.0255, z, height, inlay)
  }
  // Lined linen drapery on a brass rod, clear of the glass and its fanlight.
  function drapery(x) {
    for (const s of sides)
      for (let i = 0; i < 6; i++) {
        const u = x + s * (1.215 + i * 0.058)
        tube(u, 0.235 + (i % 2) * 0.03, 1.735, 0.042, 3.33, linen, 0.034, 10)
      }
    rod([x - 1.66, 0.25, 3.43], [x + 1.66, 0.25, 3.43], 0.026, gold)
    for (const s of sides) ball(x + s * 1.68, 0.25, 3.43, 0.034, 0.034, 0.034, gold)
  }
  function arrivals() {
    reseed(4153873954)
    // The working kitchen.
    for (let i = 0; i < 6; i++) {
      const x = 49.62 + 0.5 * i
      disc(x, 40.367, 0.854, 0.055, 0.067, iron)
      box(x, 40.321, 0.857, 0.01, 0.037, 0.071, porcelain)
      if (i % 2) {
        tube(x, 40.719, 1.119, 0.164, 0.202, steel)
        tube(x, 40.719, 1.235, 0.177, 0.038, mirror, 0.121)
        ball(x, 40.719, 1.282, 0.055, 0.045, 0.044, iron)
        box(x, 40.716, 1.186, 0.434, 0.048, 0.039, bronze)
      }
    }
    for (const x of [50.146, 51.64]) {
      box(x, 40.378, 0.421, 1.312, 0.049, 0.623, enamel)
      box(x, 40.335, 0.402, 1.161, 0.039, 0.426, ink)
      box(x, 40.278, 0.721, 1.091, 0.078, 0.042, steel)
    }
    for (let j = 0; j < 9; j++) box(49.671 + j * 0.318, 40.139, 2.379, 0.112, 0.027, 0.183, iron)
    box(50.892, 40.724, 3.254, 1.16, 0.684, 1.42, steel)
    const pantry = material('f5f3ec')
    cabinet(53.38, 38.9, 1.133, 0.934, 1.174, 2.253, pantry)
    for (const t of sides) {
      box(52.891, 38.9 + t * 0.291, 1.196, 0.056, 0.562, 2.061, pantry)
      box(52.823, 38.9 + t * 0.111, 1.234, 0.088, 0.034, 0.565, bronze)
    }
    crockery(49.81, 36.427, 1.011, 7)
    for (let j = 0; j < 2; j++) {
      const x = 50.69 + j * 0.93
      box(x, 36.359, 1.037, 0.761, 0.49, 0.066, oak)
      for (let k = 0; k < 8; k++)
        ball(
          x + Math.cos(k * 2.4) * 0.23,
          36.36 + 0.131 * Math.sin(k * 2.4),
          1.126,
          0.078,
          0.048,
          0.06,
          [material('b4503e'), material('6f8a4c'), material('dcab4e')][k % 3],
          7,
          k,
        )
    }
    // The two call booths flank the central meeting table.
    for (const x of [43.56, 52.5]) {
      laptop(x, 9.375, 0.738)
      pad(x + 0.41, 9.37, 0.734)
      tableLamp(x - 0.6, 9.341, 0.731)
    }
    for (const x of [46.65, 48.35]) {
      laptop(x, 9.652, 0.764)
      tea(x + (x < 47.5 ? 0.36 : -0.36), 9.69, 0.764)
    }
  }
  function tileField(x, y, z, cols, rows, dx, dz, c) {
    box(x, y, z, cols * dx, 0.056, rows * dz, whiteStone)
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const value = 1 + 0.105 * Math.sin(i * 41 + j * 21) + 0.054 * Math.cos(i + j)
        box(
          x + (i - (cols - 1) / 2) * dx,
          y - 0.041,
          z + (j - (rows - 1) / 2) * dz,
          dx - 0.005,
          0.039,
          dz - 0.005,
          shade(c, value),
        )
      }
  }
  function niche(x, y, z, r, top) {
    const c = whiteStone
    vault(x, y, z, 0.184, r * 0.956, r, 0.136, c, false)
    for (const s of sides) box(x + s * (r + 0.067), y, (z + top) / 2, 0.136, 0.184, z - top, c)
    box(x, y, top, 2 * r + 0.312, 0.337, 0.097, c)
  }
  function exercise() {
    for (const x of [16, 19.7, 23.4, 27.6, 30.75, 33.9]) drapery(x)
  }
  backOfHouse({ daylight })
  scullery()
  arrivals()
  exercise()
}
