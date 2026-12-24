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
  pi,
  material,
  shade,
} from './mesh.mjs'

// Dress the original architectural shell. Coordinates are metres in the shared plan.
export function fitOut({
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
}) {
  const sides = [-1, 1]
  const steel = material('a6aaa6', 3),
    ink = material('232f33'),
    paper = material('fff9ef'),
    celadon = material('79958a', 3),
    clay = material('ad6753', 6)
  const amber = material('c8a366', 4),
    screen = material('8aafab', 4)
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
    box(x, y, z + 0.009, 0.385, 0.254, 0.018, steel)
    box(x, y - 0.113, z + 0.139, 0.386, 0.021, 0.262, iron, 0, 0.13)
    box(x, y - 0.101, z + 0.139, 0.36, 0.006, 0.233, screen, 0, 0.13)
    for (let j = 0; j < 5; j++) box(x, y - 0.079 + j * 0.027, z + 0.021, 0.33, 0.022, 0.006, iron)
    box(x, y + 0.087, z + 0.021, 0.12, 0.066, 0.005, mirror)
  }
  function terminal(x, y, z, dir = 1) {
    // Pivot stand, glazed bezel, appointment grid, keyboard, mouse.
    box(x, y, z + 0.013, 0.277, 0.174, 0.026, bronze)
    box(x, y - 0.044 * dir, z + 0.122, 0.073, 0.057, 0.238, bronze)
    box(x, y, z + 0.348, 0.633, 0.047, 0.396, iron)
    box(x, y + 0.025 * dir, z + 0.355, 0.596, 0.008, 0.342, screen)
    box(x - 0.24, y + 0.032 * dir, z + 0.355, 0.103, 0.006, 0.345, green)
    for (let i = 0; i < 5; i++) {
      box(x - 0.24, y + 0.036 * dir, z + 0.48 - i * 0.041, 0.067, 0.004, 0.009, paper)
      box(x + 0.055, y + 0.031 * dir, z + 0.467 - i * 0.056, 0.45, 0.004, 0.004, ink)
      box(
        x - 0.115 + (i % 3) * 0.14,
        y + 0.037 * dir,
        z + 0.439 - i * 0.056,
        i % 2 ? 0.104 : 0.138,
        0.008,
        0.033,
        [green, clay, walnut][i % 3],
      )
    }
    box(x, y + 0.271 * dir, z + 0.012, 0.425, 0.148, 0.024, iron)
    for (let j = 0; j < 5; j++) box(x, y + (0.216 + j * 0.027) * dir, z + 0.026, 0.39, 0.02, 0.007, steel)
    for (let j = 0; j < 11; j++)
      box(x - 0.18 + j * 0.033, y + 0.271 * dir, z + 0.031, 0.004, 0.128, 0.004, ink)
    ball(x + 0.319, y + 0.268 * dir, z + 0.024, 0.038, 0.058, 0.025, porcelain)
  }
  function deskChair(x, y) {
    solid(x, y, 0.57, 0.52)
    for (let i = 0; i < 5; i++) {
      const a = (2 * i * pi) / 5,
        u = x + 0.283 * Math.sin(a),
        v = y + 0.283 * Math.cos(a)
      rod([x, y, 0.152], [u, v, 0.086], 0.041, bronze)
      ball(u, v, 0.046, 0.046, 0.04, 0.045, dark, 6)
    }
    tube(x, y, 0.271, 0.058, 0.356, iron)
    padded(x, y, 0.469, 0.533, 0.477, 0.123, velvet)
    for (const s of sides) {
      rod([x + s * 0.22, y + 0.061, 0.43], [x + s * 0.239, y + 0.228, 0.777], 0.028, bronze)
      padded(x + s * 0.255, y + 0.065, 0.68, 0.052, 0.335, 0.061, walnut)
      box(x + s * 0.255, y, 0.55, 0.03, 0.03, 0.231, bronze)
    }
    padded(x, y + 0.232, 0.844, 0.51, 0.114, 0.496, green, 0, 0.47, -0.11)
    padded(x, y + 0.214, 0.849, 0.517, 0.089, 0.395, moss, 0, 0.46, -0.11)
  }
  function desk(x, y) {
    table(x, y, 0.769, 2.26, 0.745, walnut)
    box(x, y, 0.769, 2.272, 0.749, 0.024, lightwood)
    box(x, y, 0.786, 1.26, 0.651, 0.009, velvet)
    cabinet(x - 0.849, y, 0.355, 0.45, 0.595, 0.688, oak)
    for (let i = 0; i < 3; i++) {
      const z = 0.17 + i * 0.201
      box(x - 0.849, y + 0.312, z, 0.426, 0.039, 0.185, lightwood)
      box(x - 0.849, y + 0.347, z + 0.025, 0.151, 0.036, 0.022, gold)
    }
    terminal(x, y - 0.127, 0.795)
    deskChair(x + 0.069, y + 0.681)
    pad(x - 0.474, y + 0.146, 0.791)
    tableLamp(x + 0.871, y - 0.125, 0.781)
    tea(x + 0.623, y + 0.16, 0.782)
    stack(x - 0.856, y - 0.061, 0.78, 2)
  }
  function pinboard(x, y, z) {
    box(x, y, z, 1.94, 0.074, 0.966, oak)
    frame(x, y + 0.043, z, 1.942, 0.962, 0.044, walnut)
    for (let j = 0; j < 5; j++) {
      const u = x - 0.71 + j * 0.355,
        v = z + 0.195 - (j % 3) * 0.104
      box(u, y + 0.048, v, 0.276, 0.012, 0.364, j === 2 ? silk : paper)
      disc(u, y + 0.061, v + 0.146, 0.022, 0.022, j % 2 ? green : clay)
      box(u, y + 0.058, v + 0.086, 0.192, 0.006, 0.032, green)
      for (let i = 0; i < 5; i++)
        box(u, y + 0.056, v + 0.013 - i * 0.032, 0.175 - 0.027 * (i % 3), 0.006, 0.009, ink)
      box(u + 0.09, y + 0.066, v - 0.179, 0.123, 0.013, 0.112, j % 2 ? clay : sage)
    }
  }
  function washer(x, y) {
    cabinet(x, y, 0.474, 0.765, 0.746, 0.937, porcelain)
    box(x, y + 0.379, 0.478, 0.746, 0.016, 0.913, steel)
    box(x, y + 0.396, 0.808, 0.735, 0.028, 0.158, porcelain)
    box(x - 0.238, y + 0.421, 0.817, 0.199, 0.028, 0.073, steel)
    box(x + 0.203, y + 0.419, 0.813, 0.213, 0.019, 0.092, iron)
    box(x + 0.203, y + 0.43, 0.814, 0.104, 0.008, 0.044, screen)
    for (const [offset, r, c] of [
      [0.428, 0.27, iron],
      [0.449, 0.249, mirror],
      [0.463, 0.201, ink],
      [0.47, 0.157, material('254548', 3)],
    ])
      disc(x, y + offset, 0.403, r, 0.027, c, false, 32)
    disc(x, y + 0.438, 0.808, 0.062, 0.056, bronze)
    box(x + 0.227, y + 0.479, 0.412, 0.044, 0.046, 0.122, porcelain)
    box(x, y, 0.96, 0.785, 0.81, 0.052, limestone)
  }
  function laundry(x, y) {
    for (let i = 0; i < 3; i++) washer(x + 0.79 * i, y)
    for (const s of sides) {
      box(x + 0.79 + s * 1.205, y, 1.137, 0.066, 0.81, 2.27, green)
      towels(x + 0.79 + s * 0.802, y + 0.01, 0.986, s < 0 ? 3 : 2)
    }
    bottles(x + 0.523, y, 0.987, 4)
    for (let i = 0; i < 2; i++) {
      const z = 1.52 + 0.46 * i
      box(x + 0.79, y - 0.114, z, 2.39, 0.52, 0.048, oak)
      for (let j = 0; j < 4; j++)
        towels(x - 0.056 + j * 0.569, y - 0.075, z + 0.024, (j + i) % 2 ? 3 : 2, 0.485)
    }
    box(x + 0.79, y - 0.114, 2.419, 2.49, 0.58, 0.094, green)
    box(x + 0.79, y + 0.092, 1.488, 2.28, 0.035, 0.019, glow)
    light(x + 0.79, y + 0.297, 1.41, 0.7, 1.88)
  }
  function cart(x, y) {
    solid(x, y, 0.55, 0.775)
    for (const s of sides)
      for (const t of sides) {
        const u = x + s * 0.241,
          v = y + t * 0.34
        tube(u, v, 0.526, 0.017, 0.837, bronze)
        disc(u, v, 0.069, 0.066, 0.046, iron, true, 12)
      }
    for (const z of [0.186, 0.525, 0.879]) {
      box(x, y, z, 0.514, 0.716, 0.039, walnut)
      for (const s of sides) box(x + s * 0.249, y, z + 0.044, 0.015, 0.72, 0.066, gold)
    }
    for (const s of sides) box(x, y + 0.34 * s, 0.939, 0.511, 0.036, 0.039, gold)
  }
  function staff() {
    // The spa team's booking desks face the entrance. The laundry line occupies
    // the same wall to keep the narrow aisle behind both chairs unobstructed.
    desk(12.77, 20.179)
    desk(10.37, 20.179)
    pinboard(12.77, 19.78, 1.968)
    pinboard(10.37, 19.78, 1.968)
    laundry(6.81, 20.174)
    fern(14.62, 20.17, 0.85)
    for (const x of [1.04, 2.28, 3.52, 4.76]) {
      cabinet(x, 20.175, 1.225, 1.22, 0.73, 2.45, green)
      for (const s of sides) {
        frame(x + 0.301 * s, 20.559, 1.253, 0.502, 2.172, 0.033, moss)
        box(x + s * 0.11, 20.601, 1.176, 0.038, 0.056, 0.255, gold)
      }
      box(x, 20.18, 2.46, 1.245, 0.826, 0.09, oak)
    }
    for (const x of [2.17, 5.37, 8.37]) {
      cabinet(x, 21.913, 0.424, 2.824, 0.49, 0.84, oak)
      box(x, 21.887, 0.872, 2.93, 0.565, 0.076, limestone)
      for (let j = 0; j < 4; j++) {
        const u = x - 1.043 + j * 0.691
        frame(u, 21.657, 0.43, 0.558, 0.661, 0.031, lightwood)
        box(u, 21.606, 0.627, 0.167, 0.042, 0.022, gold)
        if (j !== 1) towels(u, 21.87, 0.911, j + 1)
        else bottles(u - 0.22, 21.856, 0.912, 4)
      }
    }
    cart(5.748, 20.28)
    towels(5.748, 20.258, 0.899)
    // Office, staff break area and separate laundry room.
    desk(39.19, 2.03)
    desk(44.52, 2.03)
    for (const x of [39.19, 44.52]) {
      fern(x + 1.882, 1.13, 1.11)
      table(x + 1.962, 3.026, 0.846, 0.902, 1.445)
      box(x + 1.94, 2.83, 1.011, 0.588, 0.487, 0.33, porcelain)
      box(x + 1.94, 3.096, 1.019, 0.454, 0.081, 0.085, iron)
      box(x + 1.94, 3.133, 0.985, 0.31, 0.206, 0.019, paper)
      stack(x + 1.94, 3.482, 0.851, 2)
    }
    table(50.46, 3.24, 0.781, 2.25, 0.907, oak)
    for (const s of sides) {
      for (const t of sides) chair(50.46 + s * 0.54, 3.24 + t * 0.76, t, sage)
      tea(50.46 + s * 0.612, 3.24 + s * 0.208, 0.785)
    }
    bouquet(50.46, 3.24, 0.782, 0.69)
    laundry(50.03, 0.656)
    pinboard(48.49, 0.213, 1.76)
    cabinet(52.95, 0.744, 1.014, 1.04, 0.797, 2.027, steel)
    for (const z of [0.424, 1.435]) box(52.95, 1.152, z, 0.996, 0.03, z < 1 ? 0.769 : 1.107, porcelain)
    box(52.55, 1.2, 1.345, 0.035, 0.05, 0.614, bronze)
    for (let i = 0; i < 8; i++) {
      const x = 48.25 + 0.604 * i
      cabinet(x, 6.684, 1.122, 0.596, 0.635, 2.241, green)
      frame(x, 6.342, 1.122, 0.501, 2.09, 0.028, moss)
      box(x + 0.186, 6.312, 1.071, 0.036, 0.067, 0.19, gold)
      for (let j = 0; j < 4; j++) box(x, 6.346, 1.79 + j * 0.061, 0.283, 0.045, 0.023, iron)
    }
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
  function scullery() {
    // Sinks are cut through the worktops, leaving continuous stone rims.
    for (const y of [31.05, 24.49, 17.68, 11.47]) {
      const sink = y === 31.05 || y === 17.68
      const x = 53.609
      cabinet(x, y, 0.329, 0.528, 4.12, 0.652, green)
      box(53.825, y, 1.516, 0.096, 4.17, 1.337, limestone)
      box(x, y, 0.081, 0.551, 4.144, 0.129, walnut)
      for (let i = 0; i < 6; i++) {
        const v = y + (i - 2.5) * 0.683
        if (i === 1) {
          box(53.314, v, 0.458, 0.076, 0.675, 0.794, steel)
          box(53.272, v, 0.77, 0.028, 0.663, 0.092, iron)
          box(53.239, v, 0.655, 0.062, 0.55, 0.035, bronze)
          box(53.252, v - 0.168, 0.768, 0.01, 0.129, 0.048, screen)
          for (let j = 0; j < 3; j++)
            disc(53.24, v + 0.068 + j * 0.081, 0.774, 0.027, 0.03, mirror, true, 12)
        } else {
          box(53.309, v, 0.474, 0.065, 0.669, 0.728, shade(green, 1.19))
          frame(53.272, v, 0.475, 0.555, 0.582, 0.029, moss, true)
          box(53.243, v, 0.68, 0.06, 0.192, 0.022, gold)
        }
      }
      for (const s of sides) {
        box(x, y + s * 1.32, 0.871, 0.716, 1.56, 0.091, limestone)
        box(x + s * 0.292, y, 0.871, 0.132, 1.08, 0.091, limestone)
        if (sink && s === 1) box(x + 0.157, y, 0.871, 0.152, 1.088, 0.091, limestone)
        if (sink) {
          const v = y + s * 0.267
          box(x - 0.063, v, 0.685, 0.352, 0.522, 0.026, steel)
          for (const t of sides) {
            box(x - 0.066 + t * 0.161, v, 0.773, 0.022, 0.529, 0.178, steel)
            box(x, v + t * 0.252, 0.773, 0.461, 0.022, 0.178, steel)
          }
          tube(x - 0.064, v, 0.698, 0.06, 0.012, mirror)
          tube(x - 0.064, v, 0.707, 0.036, 0.007, iron)
          box(x, y, 0.882, 0.465, 0.05, 0.073, steel)
        }
      }
      if (sink) {
        const path = [
          [53.742, 0.891],
          [53.742, 1.271],
        ]
        for (let j = 1; j <= 12; j++)
          path.push([53.618 + 0.124 * Math.cos((j * pi) / 12), 1.271 + 0.124 * Math.sin((j * pi) / 12)])
        path.push([53.494, 1.164])
        handrail(path, y + 0.106, 0.023, gold)
        tube(53.494, y + 0.106, 1.157, 0.038, 0.113, bronze)
        for (const s of sides) {
          tube(53.735, y + s * 0.31, 0.974, 0.035, 0.126, gold)
          box(53.736, y + s * 0.31, 1.047, 0.041, 0.159, 0.025, bronze)
        }
        box(53.579, y - 0.979, 0.952, 0.448, 0.758, 0.055, steel)
        for (let j = 0; j < 7; j++) {
          const v = y - 1.254 + j * 0.096
          disc(53.569, v, 1.097, 0.145, 0.019, porcelain)
          for (const t of sides) box(53.569 + t * 0.122, v + 0.041, 1.039, 0.009, 0.022, 0.184, bronze)
        }
        tube(53.727, y + 0.642, 1.035, 0.067, 0.23, bronze)
        tube(53.727, y + 0.642, 1.168, 0.033, 0.069, iron)
        box(53.686, y + 0.642, 1.202, 0.145, 0.018, 0.017, gold)
        towels(53.524, y + 1.031, 0.917, 2, 0.369)
        crockery(53.606, y + 1.653, 0.917, 5)
        pitcher(53.55, y - 1.74, 0.917)
      } else {
        box(x, y, 0.869, 0.716, 1.084, 0.095, limestone)
        for (const s of sides) {
          box(x, y + 0.861 * s, 0.942, 0.514, 1.101, 0.047, walnut)
          for (let i = 0; i < 3; i++) tea(x, y + 0.861 * s + (i - 1) * 0.339, 0.968)
        }
        pitcher(x, y, 0.917)
        bouquet(x, y - 1.753, 0.917, 0.761)
        crockery(x, y + 1.769, 0.917, 6)
      }
      // Dresser rails, scalloped brackets, task lights and china.
      for (let i = 0; i < 3; i++) {
        const z = 1.577 + i * 0.45
        box(53.704, y, z, 0.412, 4.206, 0.057, oak)
        box(53.489, y, z, 0.03, 4.221, 0.067, bronze)
        for (const t of [-1, 0, 1]) {
          if (i !== 0 || t !== 0)
            rod([53.813, y + t * 1.896, z - 0.246], [53.538, y + t * 1.896, z - 0.026], 0.029, gold)
        }
        if (i === 2) break
        for (let j = 0; j < 9; j++) {
          const v = y - 1.72 + j * 0.431
          if ((i + j) % 3 === 0) crockery(53.655, v, z + 0.029, 4 + (j % 2))
          else if ((i + j) % 3 === 1) pitcher(53.653, v, z + 0.029)
          else {
            for (const s of sides) {
              const u = v + 0.085 * s
              tube(53.662, u, z + 0.041, 0.057, 0.014, porcelain)
              tube(53.662, u, z + 0.105, 0.01, 0.128, bronze)
              tube(53.662, u, z + 0.219, 0.046, 0.134, porcelain, 0.056)
            }
          }
        }
      }
      box(53.55, y, 1.534, 0.053, 4.02, 0.034, glow)
      for (const s of sides) light(53.415, y + s * 0.891, 1.413, 0.86, 1.87)
    }
    for (const y of [14.723, 21.14, 27.681]) {
      cart(53.521, y)
      crockery(53.5, y, 0.898, 7)
      towels(53.5, y, 0.548, 2)
      sconce(53.78, y, 2.03)
    }
  }

  // Raised brass lettering on the desk fronts.
  function lettering(label, x, y, z, height) {
    const alphabet = {
      A: '043064 2353',
      B: '04005061523102 3252635404',
      C: '61100003145463',
      D: '04004061536404',
      E: '60000464 0252',
      F: '600004 0252',
      G: '61501000031454636232',
      H: '0004 6064 0262',
      I: '1050 3034 1454',
      J: '6063542403',
      K: '0004 600264',
      L: '000464',
      M: '0400326064',
      N: '04006460',
      O: '105061635414030110',
      P: '040050615202',
      Q: '105061635414030110 4364',
      R: '040050615202 3264',
      S: '61501001125263541403',
      T: '0060 3034',
      U: '000314546360',
      V: '003460',
      W: '0014325460',
      X: '0064 0460',
      Y: '003260 3234',
      Z: '00600464',
    }
    const w = height * 1.08 * (label.length + 0.59)
    box(x, y, z, w, 0.046, height * 2.29, velvet)
    frame(x, y + 0.028, z, w, height * 2.29, 0.015, gold)
    for (let i = 0; i < label.length; i++) {
      const cx = x + (i - (label.length - 1) / 2) * height * 1.08
      const letter = alphabet[label[i]]
      if (!letter) continue
      for (const line of letter.split(' ')) {
        const point = (j) => [
          cx + (+line[j] - 3) * height * 0.114,
          y + 0.034,
          z + (2 - line[j + 1]) * height * 0.25,
        ]
        for (let j = 2; j < line.length; j += 2)
          rod(point(j - 2), point(j), height * 0.109, material('bd9c63', 4))
      }
    }
  }
  function arrivals() {
    terminal(26.937, 37.257, 1.098, -1)
    pad(26.407, 37.451, 1.099)
    // Reception bell and membership folios
    tube(27.468, 37.535, 1.119, 0.109, 0.046, walnut)
    ball(27.468, 37.535, 1.159, 0.082, 0.082, 0.068, gold)
    tube(27.468, 37.535, 1.233, 0.027, 0.025, bronze)
    // A small counter plaque keeps the four raised panels uninterrupted.
    lettering('CONCIERGE', 26.923, 37.607, 1.173, 0.059)
    box(26.45, 39.028, 0.005, 3.681, 2.048, 0.017, silk)
    for (const s of sides) {
      box(26.45 + s * 1.732, 39.028, 0.016, 0.034, 1.858, 0.008, bronze)
      box(26.45, 39.028 + s * 0.921, 0.016, 3.501, 0.034, 0.008, bronze)
    }
    chair(26.89, 36.362, -1, velvet)
    table(24.605, 36.276, 0.799, 0.79, 0.816)
    stack(24.584, 36.29, 0.8, 4)
    // Boutique cash wrap, gift bags, tissue and brass ribbon spools.
    terminal(20.77, 37.09, 1.085, -1)
    lettering('BOUTIQUE', 21.26, 37.346, 0.649, 0.099)
    for (let i = 0; i < 2; i++) {
      const x = 21.662 + i * 0.364
      box(x, 36.912, 1.265, 0.332, 0.15, 0.368, i ? green : silk)
      box(x, 36.912, 1.452, 0.309, 0.128, 0.015, walnut)
      for (let j = 0; j < 3; j++)
        box(x + 0.063 * (j - 1), 36.905, 1.457, 0.121, 0.034, 0.112, linen, j * 0.41, 0.24 * j)
      for (const s of sides) {
        box(x + s * 0.091, 36.996, 1.455, 0.013, 0.015, 0.244, bronze)
        box(x, 36.99, 1.576, 0.193, 0.015, 0.015, bronze)
      }
      box(x, 36.991, 1.244, 0.174, 0.008, 0.044, gold)
    }
    for (let j = 0; j < 3; j++)
      tube(21.334, 37.129, 1.113 + j * 0.069, 0.082, 0.063, [moss, clay, gold][j])
    for (const x of [3, 7.7, 13, 18.7]) {
      for (const s of sides) {
        const u = x + s * 0.551
        if (x === 13 || x === 3) towels(u, 38.819, 0.896, 2, 0.311)
        else bottles(u - 0.064, 38.814, 0.899, 2)
        tube(u, 38.362, 0.932, 0.107, 0.064, green)
        tube(u, 38.362, 0.978, 0.111, 0.035, bronze)
      }
    }
    // Espresso machine, china rail, menus and the working kitchen.
    terminal(38.176, 36.981, 1.095, -1)
    for (const x of [39.057, 39.524]) {
      disc(x, 37.228, 1.505, 0.108, 0.04, bronze)
      disc(x, 37.257, 1.505, 0.083, 0.024, porcelain)
      rod([x, 37.278, 1.505], [x + 0.038, 37.278, 1.559], 0.009, iron)
      box(x, 37.265, 1.329, 0.203, 0.132, 0.053, bronze)
      tube(x, 37.327, 1.279, 0.036, 0.085, steel)
      tube(x, 37.288, 1.165, 0.056, 0.128, porcelain, 0.071)
      for (let j = 0; j < 3; j++) tube(x, 36.985, 1.721 + 0.081 * j, 0.063, 0.08, porcelain, 0.069)
    }
    for (const x of [32.34, 35.34, 38.34, 41.34, 44.34]) {
      tea(x - 0.195, 39.812, 0.832)
      box(x, 39.562, 0.849, 0.19, 0.204, 0.019, moss, 0.143)
      box(x, 39.568, 0.863, 0.184, 0.19, 0.016, linen, 0.143)
      box(x, 39.565, 0.879, 0.03, 0.194, 0.011, gold, 0.143)
    }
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
      box(x, 40.378, 0.421, 1.312, 0.049, 0.623, iron)
      box(x, 40.335, 0.402, 1.161, 0.039, 0.426, ink)
      box(x, 40.278, 0.721, 1.091, 0.078, 0.042, steel)
    }
    for (let j = 0; j < 9; j++) box(49.671 + j * 0.318, 40.139, 2.379, 0.112, 0.027, 0.183, iron)
    box(50.892, 40.724, 3.254, 1.16, 0.684, 1.42, steel)
    cabinet(48.236, 36.376, 1.133, 1.174, 0.934, 2.253, steel)
    for (const t of sides) {
      box(48.236 + t * 0.291, 36.865, 1.196, 0.562, 0.056, 2.061, mirror)
      box(48.236 + t * 0.111, 36.933, 1.234, 0.034, 0.088, 0.565, iron)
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
          [clay, green, gold][k % 3],
          7,
          k,
        )
    }
    // The two call booths flank the central meeting table.
    for (const x of [41.76, 50.7]) {
      laptop(x, 9.375, 0.738)
      pad(x + 0.41, 9.37, 0.734)
      tableLamp(x - 0.6, 9.341, 0.731)
    }
    for (const x of [45.28, 47.31]) {
      laptop(x, 9.652, 0.764)
      tea(x + (x < 46 ? 0.36 : -0.36), 9.69, 0.764)
    }
    lettering('WORKROOM', 46.25, 9.153, 1.812, 0.124)
    // A library writing nook, with correspondence left out.
    table(48.832, 20.741, 0.772, 2.43, 0.699)
    chair(48.788, 19.957, -1, velvet)
    pad(48.748, 20.717, 0.778)
    tableLamp(49.671, 20.714, 0.781)
    stack(48.104, 20.727, 0.777, 3)
    // Stemware and a console for the Salon service.
    for (const y of [24.535, 27.57, 30.509]) {
      cabinet(51.61, y, 0.44, 0.629, 2.22, 0.873, green)
      box(51.61, y, 0.913, 0.711, 2.276, 0.099, limestone)
      for (const s of sides) {
        frame(51.278, y + s * 0.552, 0.47, 0.97, 0.668, 0.037, moss, true)
        box(51.245, y + s * 0.17, 0.56, 0.062, 0.067, 0.213, bronze)
        crockery(51.583, y + 0.634 * s, 0.97, 5, 0.185)
      }
      bouquet(51.626, y, 0.968, 1.129)
    }
  }
  // Pressed botanical panels and woven runners in the connecting galleries.
  function botanical(x, y, z, dir, vertical = false, k = 0) {
    const pt = (u, v, d) => (vertical ? [x + dir * d, y + u, z + v] : [x + u, y + dir * d, z + v])
    const layer = (d, w, h, t, c) => box(...pt(0, 0, d), vertical ? t : w, vertical ? w : t, h, c)
    layer(0, 0.932, 1.257, 0.048, walnut)
    layer(0.032, 0.857, 1.179, 0.026, silk)
    layer(0.048, 0.686, 0.964, 0.013, k % 3 === 0 ? green : paper)
    frame(...pt(0, 0, 0.042), 0.89, 1.217, 0.033, bronze, vertical)
    const col = k % 3 === 0 ? sage : green
    for (let i = 0; i < 8; i++) {
      const v = -0.32 + i * 0.087,
        u = 0.039 * Math.sin(i * 0.71 + k),
        s = i % 2 ? -1 : 1
      rod(pt(u, v, 0.069), pt(0.039 * Math.sin((i + 1) * 0.71 + k), v + 0.087, 0.069), 0.009, col)
      rod(pt(u, v, 0.069), pt(u + s * 0.126, v + 0.089, 0.069), 0.007, col)
      for (let j = 0; j < 3; j++) {
        const len = 0.075 + j * 0.043
        ball(
          ...pt(u + s * len, v + 0.041 + j * 0.046, 0.071),
          vertical ? 0.009 : 0.067,
          vertical ? 0.067 : 0.009,
          0.035,
          j % 2 ? col : k % 3 ? moss : silk,
          7,
        )
      }
    }
  }
  function galleries() {
    for (const [y, xs] of [
      [34.75, [3, 9, 14, 19, 24.5, 30.5, 35.25, 40, 43.8, 49.5]],
      [8.052, [3.18, 8.6, 13.81, 19, 24.85, 30.14, 35, 41.46, 45.56, 50.98]],
    ]) {
      for (const s of sides) {
        box(27, y + s * 0.492, 0.006, 53.28, 0.04, 0.01, bronze)
        box(27, y + s * 0.433, 0.007, 53.28, 0.016, 0.011, silk)
      }
      box(27, y, 0.001, 53.28, 0.956, 0.009, y > 10 ? clay : moss)
      xs.forEach((x, i) => {
        botanical(x, y - 0.702, 1.908, 1, false, i)
        if (i % 2 === 0) {
          table(x, y - 0.514, 0.837, 1.3, 0.351)
          bouquet(x - 0.274, y - 0.517, 0.84, 0.803)
          stack(x + 0.32, y - 0.524, 0.84, 2)
        }
      })
    }
    box(16.35, 21.387, 0.001, 1.059, 24.273, 0.012, sage)
    for (const s of sides) box(16.35 + s * 0.463, 21.387, 0.01, 0.036, 24.273, 0.009, green)
    for (const [j, y] of [10.73, 14.71, 19.485, 24.632, 30.54, 32.134].entries()) {
      botanical(15.574, y, 1.927, 1, true, j)
      if (j % 2) sconce(15.633, y - 0.776, 1.933)
    }
    for (const [x, y] of [
      [0.627, 34.735],
      [53.371, 8.038],
      [0.641, 8.036],
      [16.33, 9.491],
    ])
      fern(x, y, 0.884)
  }

  function tileField(x, y, z, cols, rows, dx, dz, c) {
    box(x, y, z, cols * dx, 0.056, rows * dz, stone)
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
  function niche(x, y, z, r, top, c) {
    vault(x, y, z, 0.184, r * 0.956, r, 0.136, c, false)
    for (const s of sides) box(x + s * (r + 0.067), y, (z + top) / 2, 0.136, 0.184, z - top, c)
    box(x, y, top, 2 * r + 0.312, 0.337, 0.097, c)
  }
  function thermal() {
    // Poolside linen stations with rolled towels, fruit water and tea.
    for (const y of [16.562, 23.166]) {
      table(37.932, y, 0.844, 1.47, 0.574, walnut)
      box(37.932, y, 0.866, 1.501, 0.596, 0.068, limestone)
      towels(38.31, y, 0.901, 3)
      pitcher(37.48, y, 0.901)
      tea(37.816, y, 0.902)
      for (const s of sides) tube(37.477, y + s * 0.155, 0.963, 0.064, 0.129, porcelain, 0.072)
    }
    for (const x of [22, 26.62, 31.16, 35.67]) {
      for (const y of [14.83, 25.12]) {
        box(x + 0.664, y, 0.619, 0.11, 0.854, 0.028, sage)
        for (const t of sides) box(x + 0.663, y + t * 0.43, 0.54, 0.118, 0.021, 0.164, sage)
        tea(x + 1.516, y, 0.513)
      }
    }
    // Cypress backrest, heater full of stones, bucket and dipper.
    for (let j = 0; j < 5; j++) box(19.6, 30.069, 1.212 + j * 0.102, 2.55, 0.134, 0.074, lightwood)
    disc(19.6, 30.044, 2.205, 0.219, 0.065, bronze)
    disc(19.6, 29.999, 2.205, 0.182, 0.04, porcelain)
    for (let j = 0; j < 12; j++) {
      const a = (j * pi) / 6
      box(19.6 + 0.147 * Math.sin(a), 29.97, 2.205 + 0.147 * Math.cos(a), 0.017, 0.017, 0.023, ink)
    }
    rod([19.6, 29.961, 2.205], [19.697, 29.961, 2.281], 0.018, iron)
    cabinet(18.024, 28.168, 0.391, 0.761, 0.725, 0.773, iron)
    for (let j = 0; j < 6; j++) box(18.024, 27.787, 0.143 + j * 0.104, 0.741, 0.063, 0.064, oak)
    for (let j = 0; j < 21; j++)
      ball(
        18.024 + 0.256 * Math.sin(j * 2.447),
        28.168 + 0.251 * Math.cos(j * 1.45),
        0.775 + (j % 3) * 0.04,
        0.092,
        0.071,
        0.073,
        j % 2 ? ink : steel,
        7,
        j,
      )
    tube(20.586, 29.22, 0.618, 0.184, 0.341, oak, 0.227)
    tube(20.586, 29.22, 0.793, 0.197, 0.013, walnut)
    for (const z of [0.512, 0.719]) tube(20.586, 29.22, z, 0.208 + (z - 0.512) * 0.17, 0.037, bronze)
    rod([20.43, 29.16, 0.823], [20.824, 29.487, 1.175], 0.038, lightwood)
    ball(20.438, 29.176, 0.833, 0.078, 0.091, 0.058, lightwood)
    // Eucalyptus niche and tiled steam bench.
    tileField(24.2, 30.174, 1.969, 25, 11, 0.154, 0.198, celadon)
    niche(24.2, 29.993, 1.951, 1.173, 0.961, limestone)
    for (let j = 0; j < 3; j++) {
      const x = 24.21 + (j - 1) * 0.296
      tube(x, 29.91, 1.081, 0.085, 0.155, glow)
      tube(x, 29.91, 1.172, 0.014, 0.036, amber)
    }
    for (const s of sides) {
      light(24.2 + s * 0.874, 29.754, 1.32, 0.75, 1.356)
      for (let i = 0; i < 16; i++)
        leaf(24.2 + s * 0.89, 29.847, 1.277, 0.31 + i * 0.023, 0.074, i * 0.944, 0.87, green)
      tube(24.2 + s * 0.89, 29.863, 1.123, 0.139, 0.244, porcelain, 0.119)
    }
    // Travertine arched shower, mixer, linear drain and soap niche.
    tileField(28.8, 30.285, 1.712, 17, 11, 0.187, 0.295, material('718e7b', 1))
    niche(28.8, 30.127, 1.99, 1.378, 0.092, limestone)
    for (const x of [27.129, 30.471]) sconce(x, 30.113, 2.176)
    for (const s of sides) {
      disc(28.8 + s * 0.171, 30.142, 1.211, 0.115, 0.081, bronze)
      disc(28.8 + s * 0.171, 30.064, 1.211, 0.059, 0.111, gold)
      box(28.8 + s * 0.171, 29.994, 1.153, 0.028, 0.04, 0.183, gold)
    }
    box(28.8, 30.01, 0.842, 1.31, 0.327, 0.097, pale)
    bottles(28.45, 29.986, 0.895, 5)
    for (const [x, y] of [
      [28.8, 29.452],
      [11.568, 18.957],
    ]) {
      box(x, y, 0.01, 1.253, 0.126, 0.023, ink)
      for (let j = 0; j < 38; j++) box(x - 0.608 + j * 0.033, y, 0.024, 0.018, 0.121, 0.009, bronze)
    }
    // Plunge coping, entry handrails and a wall cascade.
    tileField(33.4, 30.293, 1.897, 13, 8, 0.18, 0.283, material('618c83', 1))
    niche(33.4, 30.081, 1.867, 0.925, 0.706, limestone)
    box(33.4, 29.952, 1.391, 0.794, 0.387, 0.107, gold)
    for (let j = 0; j < 32; j++) {
      const x = 33.056 + j * 0.022
      rod([x, 29.766, 1.375], [x, 29.596, 0.678], 0.014, j % 3 ? steel : mirror)
    }
    for (const s of sides) {
      box(33.4, 29.04 + s * 0.998, 0.658, 3.327, 0.193, 0.11, limestone)
      box(33.4 + s * 1.546, 29.04, 0.658, 0.209, 1.841, 0.111, limestone)
      const x = 33.4 + s * 1.246
      tube(x, 27.998, 1.006, 0.033, 0.656, gold)
      rod([x, 28, 1.327], [x, 28.782, 0.716], 0.068, gold)
    }
    for (let j = 0; j < 2; j++)
      cabinet(
        33.4,
        27.724 + j * 0.16,
        0.097 + j * 0.092,
        1.983,
        0.554 - j * 0.227,
        0.19 + j * 0.185,
        limestone,
      )
    // Ice flaker, metal rim and cool stone splashback.
    tileField(38, 30.29, 1.627, 21, 11, 0.151, 0.276, material('90aba6', 1))
    niche(38, 30.073, 1.89, 1.273, 0.29, pale)
    for (const s of sides) sconce(38 + s * 1.632, 30.153, 2.128)
    tube(38, 28.84, 1.113, 0.649, 0.031, bronze, 0.661, 32)
    tube(38, 28.84, 1.137, 0.605, 0.026, material('b8dbdf', 1), 0.614, 32)
    box(38, 29.989, 1.961, 0.632, 0.534, 0.489, bronze)
    box(38, 29.415, 1.792, 0.338, 0.839, 0.158, steel)
    box(38, 29.058, 1.722, 0.288, 0.151, 0.085, ink)
    for (let i = 0; i < 38; i++)
      box(
        38 + 0.392 * Math.sin(i * 2.1),
        28.84 + 0.371 * Math.cos(i),
        1.187 + 0.082 * Math.sin(i),
        0.078,
        0.087,
        0.113,
        i % 3 ? material('c5dfdf', 1) : porcelain,
        i,
        i * 0.628,
      )
    light(38, 28.842, 1.627, 1.22, 1.61, 1)
  }
  function spa() {
    // Linen, trolley, clinician's stool and a brass rail at the foot of each bench.
    for (const [y, n] of [
      [24.97, 4],
      [31.33, 3],
      [17.87, 2],
    ]) {
      for (let i = 0; i < n; i++) {
        const x = n === 2 ? (i === 0 ? 4.33 : 11.54) : ((i + 0.5) * 15.4) / n
        const facing = y > 27 ? -1 : 1
        const u = x - 1.113,
          v = y + 0.328 * facing
        cart(u, v)
        towels(u, v, 0.899, 2, 0.429)
        towels(u, v, 0.548, 2, 0.429)
        bottles(u - 0.144, v + 0.236, 0.899, 3)
        const sx = x + 0.978,
          sy = y + 0.739 * facing
        tube(sx, sy, 0.074, 0.216, 0.054, bronze)
        tube(sx, sy, 0.247, 0.034, 0.355, bronze)
        tube(sx, sy, 0.482, 0.205, 0.126, sage, 0.213, 24)
        solid(sx, sy, 0.416, 0.4)
        if (n !== 2) {
          box(x, y + 0.424 * facing, 0.914, 0.374, 0.271, 0.025, oak, 0.066)
          for (let j = 0; j < 3; j++)
            ball(
              x + (j - 1) * 0.087,
              y + 0.431 * facing,
              0.947,
              0.047,
              0.059,
              0.033,
              material('39413d'),
              8,
              j,
            )
          for (const s of sides) box(x + s * 0.376, y + facing * 0.417, 0.914, 0.019, 0.647, 0.013, silk)
        }
        if (n === 4 && i === 0) {
          tube(x, 22.929, 0.979, 0.257, 0.148, porcelain, 0.289)
          tube(x, 22.929, 1.061, 0.228, 0.026, steel)
          box(x, 22.738, 1.163, 0.049, 0.045, 0.479, gold)
          box(x, 22.878, 1.386, 0.049, 0.314, 0.043, gold)
        }
      }
    }
    tileField(11.541, 19.461, 1.727, 17, 13, 0.174, 0.251, material('325747', 1))
    niche(11.54, 19.308, 1.93, 1.344, 0.136, limestone)
    for (const s of sides) sconce(11.54 + s * 1.617, 19.324, 1.91)
    for (let i = 0; i < 7; i++) {
      const y = 17.04 + i * 0.28
      for (let j = 0; j < 4; j++)
        rod([11.5 + j * 0.024, y, 1.941], [11.48 + j * 0.04, y, 0.886], 0.005, steel)
    }
    tube(4.33, 16.941, 1.041, 0.337, 0.041, steel)
    for (let i = 0; i < 13; i++) {
      const a = 0.19 + i * 0.23
      rod(
        [4.33 + 0.335 * Math.cos(a), 16.963, 1.09 + 0.305 * Math.sin(a)],
        [4.33 + 0.231 * Math.cos(a), 16.944, 1.065],
        0.005,
        steel,
      )
    }
    for (const x of [6.48, 13.612]) {
      cabinet(x, 16.447, 1.166, 1.12, 0.563, 2.329, green)
      for (let j = 0; j < 4; j++) {
        const z = 0.523 + j * 0.497
        box(x, 16.884, z, 1.135, 0.384, 0.055, oak)
        towels(x, 16.894, z + 0.026, 3, 0.72)
      }
      solid(x, 16.878, 1.132, 0.401)
    }
    // Salon polish shelves, articulated task lights, extraction grilles and foot fillers.
    for (let j = 0; j < 6; j++) {
      const x = 18.5 + j * 1.48
      padded(x, 30.941, 0.84, 0.811, 0.247, 0.747, j % 2 ? sage : silk)
      padded(x, 30.967, 0.589, 0.791, 0.548, 0.173, linen)
      for (const s of sides) padded(x + s * 0.43, 31.031, 0.749, 0.184, 0.749, 0.145, linen)
      tube(x, 31.688, 0.368, 0.262, 0.041, celadon, 0.29)
      tube(x + 0.309, 31.532, 0.347, 0.027, 0.676, bronze)
      box(x + 0.213, 31.532, 0.684, 0.216, 0.045, 0.047, gold)
      box(x + 0.128, 31.532, 0.65, 0.041, 0.046, 0.081, bronze)
      table(x + 0.724, 31.038, 0.701, 0.382, 0.494)
      towels(x + 0.724, 31.027, 0.711, 2, 0.287)
      const u = 30.96 + j * 1.46
      box(u, 31.897, 0.771, 0.324, 0.192, 0.019, steel)
      for (let k = 0; k < 9; k++) box(u - 0.13 + 0.032 * k, 31.897, 0.784, 0.013, 0.158, 0.01, iron)
      rod([u + 0.489, 31.78, 0.772], [u + 0.424, 31.78, 1.238], 0.025, gold)
      rod([u + 0.424, 31.78, 1.238], [u + 0.078, 31.78, 1.193], 0.029, gold)
      tube(u + 0.078, 31.78, 1.144, 0.119, 0.089, bronze, 0.041)
      tube(u + 0.078, 31.78, 1.094, 0.103, 0.014, glow)
    }
    for (const x of [19.24, 22.2, 25.16, 31.6, 35.64, 38.32]) {
      box(x, 30.632, 1.984, 1.778, 0.058, 0.953, green)
      frame(x, 30.69, 1.984, 1.774, 0.948, 0.046, bronze)
      for (let j = 0; j < 3; j++) {
        const z = 1.612 + j * 0.262
        box(x, 30.741, z, 1.656, 0.161, 0.027, oak)
        for (let i = 0; i < 12; i++) {
          const u = x - 0.712 + i * 0.13
          box(
            u,
            30.739,
            z + 0.064,
            0.077,
            0.063,
            0.103,
            [clay, stone, velvet, material('813535'), silk][(i + j) % 5],
          )
          box(u, 30.739, z + 0.145, 0.044, 0.041, 0.069, gold)
        }
      }
    }
    // Hooks, bath products, slatted teak shower decks and vanity linens.
    for (let i = 0; i < 4; i++) {
      const x = 18.12 + i * 0.981
      for (let j = 0; j < 10; j++) box(x - 0.38 + j * 0.084, 9.783, 0.026, 0.072, 1.109, 0.059, oak)
      box(x, 9.192, 1.056, 0.515, 0.237, 0.051, limestone)
      bottles(x - 0.128, 9.177, 1.083, 3)
      disc(x, 9.191, 1.496, 0.088, 0.047, gold)
    }
    for (const x of [23, 28, 33]) {
      towels(x - 0.429, 12.687, 0.975, 2, 0.278)
      bottles(x + 0.317, 12.375, 0.982, 2)
    }
  }
  function exercise() {
    // Reformer springs, leather straps, headrests and carriage rails.
    for (const y of [1.86, 5.07]) {
      for (let i = 0; i < 6; i++) {
        const x = 1.27 + i * 2.28
        for (const s of sides) {
          box(x + s * 0.334, y, 0.413, 0.035, 2.092, 0.042, steel)
          disc(x + s * 0.299, y - 0.975, 0.963, 0.069, 0.053, bronze, true, 12)
          rod([x + s * 0.194, y + 0.414, 0.541], [x + s * 0.135, y + 0.575, 0.539], 0.03, walnut)
          rod([x + s * 0.135, y + 0.575, 0.539], [x + s * 0.243, y + 0.59, 0.539], 0.026, walnut)
        }
        padded(x, y - 0.484, 0.546, 0.191, 0.329, 0.086, velvet)
        for (let j = 0; j < 5; j++) {
          const u = x - 0.173 + j * 0.086
          rod([u, y + 0.636, 0.376], [u, y + 1.087, 0.376], 0.029, steel)
          box(u, y + 0.998, 0.385, 0.038, 0.144, 0.043, j % 2 ? clay : green)
        }
      }
    }
    for (const [a, b] of [
      [14, 25.7],
      [25.7, 35.7],
    ]) {
      // Back mirrors, barre brackets and a rack of spare bolsters.
      for (let j = 0; j < 5; j++) {
        const x = a + 2.549 + ((b - a - 3.05) * j) / 4
        box(x, 6.991, 1.735, 0.059, 0.066, 2.979, bronze)
        box(x, 6.888, 1.037, 0.05, 0.327, 0.051, bronze)
        box(x, 6.756, 1.073, 0.053, 0.057, 0.109, bronze)
      }
      for (const y of [1.547, 5.526]) {
        frame(b - 0.197, y, 1.72, 2.833, 2.998, 0.055, bronze, true)
        box(b - 0.444, y, 1.142, 0.067, 2.798, 0.064, lightwood)
        for (const s of sides) {
          box(b - 0.311, y + s * 1.179, 1.109, 0.317, 0.054, 0.046, bronze)
        }
      }
      cabinet(a + 0.492, 1.472, 0.125, 0.623, 2.379, 0.239, walnut)
      for (let j = 0; j < 6; j++) {
        const y = 0.523 + j * 0.37
        tube(a + 0.495, y, 0.712, 0.154, 0.946, [sage, clay, velvet][j % 3], 0.154, 14)
        for (const z of [0.38, 1.041]) tube(a + 0.495, y, z, 0.158, 0.045, silk)
        tube(a + 0.495, y, 1.188, 0.082, 0.013, ink)
      }
      for (const y of [1.79, 4.53])
        for (let i = 0; i < 5; i++) {
          const x = a + 1.93 + ((i + 0.3) * (b - a - 2.4)) / 5
          tube(x + 0.22, y - 0.74, 0.313, 0.03, 0.038, steel)
          if (a === 14) {
            for (const s of sides) {
              const u = x + 0.113 * s
              box(u, y + 0.632, 0.119, 0.046, 0.266, 0.042, bronze)
              for (const t of sides) disc(u, y + 0.63 + t * 0.112, 0.119, 0.076, 0.056, clay, false, 10)
            }
          } else {
            padded(x, y + 0.624, 0.141, 0.579, 0.214, 0.207, silk)
            for (const s of sides) box(x + 0.154 * s, y + 0.624, 0.239, 0.03, 0.129, 0.018, moss)
          }
        }
    }
    // Longevity and strength equipment.
    for (const x of [2, 4.12, 6.24]) {
      for (const s of sides) {
        const u = x + s * 0.31
        rod([u, 9.861, 0.37], [u, 10.31, 2.456], 0.022, iron)
        disc(u, 10.29, 2.395, 0.087, 0.052, bronze, true)
        rod([u, 10.354, 2.42], [u, 10.354, 1.585], 0.018, steel)
        rod([u, 9.771, 2.387], [u, 10.321, 2.387], 0.044, bronze)
        box(u, 10.353, 1.585, 0.241, 0.042, 0.041, ink)
        box(x + s * 0.219, 10.692, 0.206, 0.051, 0.768, 0.396, bronze)
      }
      box(x, 10.327, 0.732, 0.556, 0.104, 0.615, velvet, 0, 0.184)
    }
    for (let i = 0; i < 4; i++) {
      const x = 8.452 + 0.101 * i
      box(x, 9.558, 1.535 + 0.029 * i, 0.065, 0.017, 0.066 + 0.051 * i, i % 2 ? velvet : clay)
    }
    for (const s of sides)
      rod([3.725, 13.188 + s * 0.301, 0.549], [4.874, 13.19 + s * 0.215, 0.894], 0.018, iron)
    box(4.874, 13.19, 0.894, 0.039, 0.778, 0.041, bronze)
    box(9.04, 14.411, 2.031, 2.812, 1.13, 0.114, walnut)
    for (let j = 0; j < 6; j++)
      box(9.04, 14.043 + 0.154 * j, 1.959, 2.612, 0.052, 0.021, material('ee3325', 4))
    padded(13.516, 14.43, 0.834, 0.514, 0.768, 0.207, linen)
    for (let j = 0; j < 3; j++) botanical(8.379 + j * 1.458, 15.832, 1.925, -1, false, j + 1)
  }
  function residentialDetails() {
    for (const x of [33, 36, 39, 42, 45]) {
      // Ribbed brass shades along the banquette and mixed cushion covers.
      tube(x, 39.827, 3.064, 0.013, 1.548, bronze)
      tube(x, 39.827, 2.329, 0.336, 0.292, gold, 0.091, 26)
      tube(x, 39.827, 2.175, 0.338, 0.028, bronze, 0.343, 26)
      tube(x, 39.827, 2.154, 0.314, 0.021, glow, 0.314, 26)
      light(x, 39.827, 2.026, 1.257, 2.767)
      for (const s of sides) {
        padded(
          x + s * 0.978,
          40.672,
          0.863,
          0.517,
          0.206,
          0.551,
          material('f4e7d4', 14),
          s * 0.135,
          0.58,
          -0.263,
        )
        padded(
          x + s * 0.41,
          40.707,
          0.823,
          0.474,
          0.195,
          0.476,
          s > 0 ? moss : linen,
          s * -0.094,
          0.56,
          -0.17,
        )
      }
    }
    for (const [i, x] of [1.925, 5.775, 9.625, 13.475, 2.567, 7.7, 12.833].entries()) {
      const y = i < 4 ? 24.97 : 31.33
      const dir = y < 26 ? 1 : -1
      // Individually tucked ends and a short woven fringe.
      for (const s of sides)
        for (let j = 0; j < 25; j++)
          box(
            x + s * 0.517,
            y + dir * 0.415 + (j - 12) * 0.026,
            0.394,
            0.017,
            0.012,
            0.089 + (j % 3) * 0.014,
            velvet,
          )
      for (const s of sides) box(x + s * 0.524, y + dir * 0.415, 0.484, 0.018, 0.662, 0.025, sage)
    }
    for (const x of [1.27, 3.55, 5.83, 8.11, 10.39, 12.67])
      for (const y of [1.86, 5.07]) {
        padded(x + 0.212, y + 1.108, 0.471, 0.279, 0.254, 0.065, linen)
        box(x + 0.212, y + 1.204, 0.311, 0.274, 0.034, 0.296, linen)
        box(x + 0.212, y + 1.224, 0.199, 0.271, 0.009, 0.027, sage)
      }
    // Roman shades in the movement studios and leafy window bays.
    for (const x of [2, 5.3, 8.6, 11.9, 16, 19.7, 23.4, 27.6, 30.75, 33.9]) {
      for (let i = 0; i < 4; i++) box(x, 0.274 + i * 0.026, 3.452 - i * 0.097, 2.233, 0.081, 0.127, silk)
      box(x, 0.366, 3.092, 2.235, 0.069, 0.039, bronze)
    }
    for (const x of [3.644, 10.252, 17.896, 21.466, 29.202, 32.341]) fern(x, 0.467, 0.877)
    // Inset steam vault and two low infrared panels behind the sauna bench.
    vault(24.2, 28.57, 2.68, 3.665, 0.916, 2.131, 0.136, limestone, false)
    for (const s of sides) {
      box(19.6 + s * 0.717, 29.981, 1.552, 0.862, 0.071, 0.249, walnut)
      for (let i = 0; i < 7; i++)
        box(19.6 + s * 0.717, 29.934, 1.479 + i * 0.024, 0.774, 0.022, 0.011, material('af5333', 4))
    }
  }
  staff()
  scullery()
  arrivals()
  galleries()
  thermal()
  spa()
  exercise()
  residentialDetails()
}
