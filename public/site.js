import { spaces } from './rooms.js'
const el = (id) => document.getElementById(id)
const ctx = el('crest').getContext('2d')
ctx.fillStyle = ctx.strokeStyle = '#fff5dd'
ctx.font = 'italic 84px Georgia'
ctx.fillText('L', 60, 98)
ctx.fillText('H', 92, 131)
ctx.lineWidth = 2.5
ctx.translate(112, 84)
for (const side of [-1, 1]) {
  ctx.save()
  ctx.scale(side, 1)
  ctx.beginPath()
  ctx.arc(0, 0, 78, -1, 1.86)
  ctx.stroke()
  for (let i = 0; i < 11; i++) {
    ctx.save()
    ctx.rotate(1.36 - i * 0.225)
    ctx.translate(78, 0)
    ctx.rotate(i % 2 ? 0.48 : -0.47)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(11, -17, 0, -34)
    ctx.quadraticCurveTo(-9, -18, 0, 0)
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}
const map = el('map')
let selected
function selectRoom(id) {
  selected = spaces[id]
  for (const button of el('drawing').children) button.setAttribute('aria-pressed', button.value == id)
  map.querySelector('h3').textContent = selected.name
  map.querySelector('p').textContent = selected.description
}
for (const r of spaces) {
  const button = document.createElement('button')
  button.value = r.id
  button.textContent = r.name
  button.className =
    r.id <= 2
      ? 'front'
      : r.id === 15
        ? 'water pool'
        : r.id >= 10 && r.id <= 16
          ? 'water'
          : r.id === 8 || r.id === 20
            ? 'hall vertical'
            : r.id === 3 || r.id === 21
              ? 'hall'
              : r.id <= 9
                ? 'spa'
                : ''
  Object.assign(button.style, {
    left: (r.x / 54) * 100 + '%',
    top: (r.y / 41.3) * 100 + '%',
    width: (r.w / 54) * 100 + '%',
    height: (r.h / 41.3) * 100 + '%',
  })
  button.onclick = () => selectRoom(r.id)
  el('drawing').append(button)
}
let walk
let initializing
async function visit(room) {
  map.close()
  const loading = el('loading')
  loading.hidden = false
  loading.textContent = 'Preparing the house…'
  try {
    initializing ??= import('./walk.js').then((m) => m.start())
    walk = await initializing
    el('cover').hidden = true
    el('stage').hidden = false
    walk.visit(room)
    loading.hidden = true
  } catch (error) {
    console.error(error)
    initializing = null
    loading.textContent = error.message.includes('WebGL 2')
      ? error.message
      : 'The model couldn’t load. Select Enter to retry.'
  }
}
el('plan').onclick = () => {
  selectRoom(walk?.current()?.id ?? 15)
  map.showModal()
}
el('details').onclick = el('plan').onclick
el('enter').onclick = () => visit(spaces[15])
el('visit').onclick = () => visit(selected)
el('home').onclick = () => {
  map.close()
  walk?.stop()
  el('stage').hidden = true
  el('cover').hidden = false
}
map.querySelector('.close').onclick = () => map.close()
map.onclick = (e) => {
  const { left, right, top, bottom } = map.getBoundingClientRect()
  if (
    e.target === map &&
    (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom)
  )
    map.close()
}
function visitLink() {
  const slug = location.hash.slice(1)
  const room = spaces.find(
    (r) =>
      r.name
        .toLowerCase()
        .replace(/^the /, '')
        .replace(/[^a-z0-9]+/g, '-') === slug,
  )
  if (room) visit(room)
}
window.addEventListener('hashchange', visitLink)
visitLink()
