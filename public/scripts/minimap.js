import { spaces } from './rooms.js'

const canvas = document.getElementById('minimap')
const ctx = canvas.getContext('2d')
// Twelve backing pixels per metre, with space for the arrow at outside walls.
ctx.translate(54, 52)
ctx.scale(12, 12)
// Without a position, as in the whole-room view, only the room is marked.
export function drawMap(position, room) {
  ctx.clearRect(-5, -5, 64, 52)
  const rect = (r) => {
    const { w, h } = r.corner ?? { w: 0, h: 0 }
    ctx.beginPath()
    ctx.moveTo(r.x + w, r.y)
    ctx.lineTo(r.x + r.w, r.y)
    ctx.lineTo(r.x + r.w, r.y + r.h)
    ctx.lineTo(r.x, r.y + r.h)
    ctx.lineTo(r.x, r.y + h)
    ctx.lineTo(r.x + w, r.y + h)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  ctx.strokeStyle = '#e8e2cc80'
  ctx.lineWidth = 0.18
  for (const r of spaces) {
    ctx.fillStyle = r.id === 15 ? '#92c6bf66' : '#ece6d324'
    rect(r)
  }
  // Last, so that no neighbor's outline covers it.
  ctx.fillStyle = '#e9bd6c'
  ctx.strokeStyle = '#fffaf0'
  ctx.lineWidth = 0.5
  rect(room)
  if (!position) return
  const { x, y, yaw } = position
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((yaw * Math.PI) / 180)
  ctx.beginPath()
  ctx.moveTo(0, -3.3)
  ctx.lineTo(2.25, 2.35)
  ctx.lineTo(0, 1.4)
  ctx.lineTo(-2.25, 2.35)
  ctx.closePath()
  ctx.fillStyle = '#fffaf0'
  ctx.lineWidth = 0.65
  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#103a30'
  ctx.stroke()
  ctx.fill()
  ctx.restore()
}
