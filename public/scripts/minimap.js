import { spaces } from './rooms.js'

const canvas = document.getElementById('minimap')
const ctx = canvas.getContext('2d')
// Six backing pixels per metre, with space for the arrow at outside walls.
ctx.translate(27, 26)
ctx.scale(6, 6)
export function drawMap({ x, y, yaw }, room) {
  ctx.clearRect(-5, -5, 64, 52)
  ctx.strokeStyle = '#e8e2ccbd'
  ctx.lineWidth = 0.24
  for (const r of spaces) {
    ctx.fillStyle = r === room ? '#dbb573' : r.id === 15 ? '#92c6bf80' : '#ece6d326'
    ctx.fillRect(r.x, r.y, r.w, r.h)
    ctx.strokeRect(r.x, r.y, r.w, r.h)
  }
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
