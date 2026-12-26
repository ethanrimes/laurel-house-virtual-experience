// Check connected, walkable room entries at 10 cm intervals using the
// same 21.5 cm clearance as the browser controller.
import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { spaces, findRoom } from '../../public/scripts/rooms.js'

const bounds = JSON.parse(readFileSync(new URL('../../public/house/collision.json', import.meta.url)))
const width = 541
const height = 414
const grid = new Uint8Array(width * height)
for (const [x0, y0, x1, y1] of bounds) {
  for (let j = Math.max(0, Math.ceil((y0 - 0.215) * 10)); j < Math.min(height, (y1 + 0.215) * 10); j++)
    for (let i = Math.max(0, Math.ceil((x0 - 0.215) * 10)); i < Math.min(width, (x1 + 0.215) * 10); i++)
      grid[j * width + i] = 1
}
const key = (r) => Math.round(r.px * 10) + Math.round(r.py * 10) * width
const start = key(spaces[0])
assert.equal(grid[start], 0, 'The Concierge starting point is blocked')
grid[start] = 2
const queue = [start]
for (const i of queue) {
  for (const k of [i - width, i + width, i + 1, i - 1]) {
    if (Math.abs((k % width) - (i % width)) > 1 || grid[k] !== 0) continue
    grid[k] = 2
    queue.push(k)
  }
}
for (const room of spaces) {
  assert.equal(findRoom(room.px, room.py).id, room.id, room.name + ' entry falls outside its room')
  assert.equal(grid[key(room)], 2, room.name + ' is unreachable from Concierge')
}
console.log('All ' + spaces.length + ' destinations reachable from Concierge')
