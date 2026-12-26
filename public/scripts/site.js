import { spaces } from './rooms.js'
import { checkRenderer } from './backend.js'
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
  el('rooms').value = id
  for (const button of el('drawing').children) button.setAttribute('aria-pressed', button.value == id)
  map.querySelector('h3').textContent = selected.name
  map.querySelector('p').textContent = selected.description
}
for (const r of spaces) {
  const button = document.createElement('button')
  button.value = r.id
  // The two private rooms are small on the plan, so their labels leave out "Room".
  button.textContent = r.id > 25 ? r.name.replace(' Room', '') : r.name
  button.setAttribute('aria-label', r.name)
  button.className =
    r.id <= 2
      ? 'front'
      : r.id === 15
        ? 'water pool'
        : (r.id >= 10 && r.id <= 16) || r.id === 31
          ? 'water'
          : r.id === 8 || r.id === 20
            ? 'hall vertical'
            : r.id === 3 || r.id === 21
              ? 'hall'
              : r.id <= 9 || (r.id > 25 && r.id !== 32)
                ? 'spa'
                : ''
  Object.assign(button.style, {
    left: (r.x / 54) * 100 + '%',
    top: (r.y / 41.3) * 100 + '%',
    width: (r.w / 54) * 100 + '%',
    height: (r.h / 41.3) * 100 + '%',
    // The Longevity Studio's label sits clear of the private rooms inside it.
    paddingBottom: r.id === 7 ? '3.2%' : '',
  })
  if (r.corner) {
    // Leave the corner that belongs to another room open, and keep the label clear of it.
    const across = (r.corner.w / r.w) * 100 + '%',
      down = (r.corner.h / r.h) * 100 + '%'
    button.style.clipPath = `polygon(${across} 0, 100% 0, 100% 100%, 0 100%, 0 ${down}, ${across} ${down})`
    button.style.paddingLeft = (r.corner.w / 54) * 100 + '%'
  }
  button.onclick = () => selectRoom(r.id)
  // Too small for a readable name on a phone, where the list above the plan has every room.
  if ((r.w - (r.corner?.w ?? 0) < 5.6 || r.h < 2.3) && !button.classList.contains('hall')) button.classList.add('small')
  el('drawing').append(button)
}
for (const r of [...spaces].sort((a, b) => a.name.replace('The ', '').localeCompare(b.name.replace('The ', ''))))
  el('rooms').append(new Option(r.name, r.id))
el('rooms').onchange = (e) => selectRoom(+e.target.value)
const enter = el('enter')
const cover = el('cover')
const offline = el('offline')
const loading = el('loading')
let walk, initializing, retryRoom
// The mark stays behind only if the browser closed the page in the middle of a visit,
// as phones do when a page uses too much memory. The next visit then goes easier on it.
const careful = sessionStorage.getItem('visiting') !== null
window.addEventListener('pagehide', () => sessionStorage.removeItem('visiting'))
let generation = 0
function reset() {
  generation++
  map.close()
  walk?.stop()
  el('stage').hidden = true
  cover.hidden = false
  loading.hidden = true
}
function unavailable(room, changed = false) {
  reset()
  if (room) history.replaceState(null, '', '#' + slugFor(room))
  retryRoom = room
  const paused = changed === 'paused'
  offline.querySelector('h2').textContent = paused
    ? 'Your visit is paused'
    : changed
    ? 'The house has been updated'
    : 'The walkthrough is offline'
  offline.querySelector('p').textContent = paused
    ? 'Your browser needed the memory for something else. Continue in the room you were in.'
    : changed
    ? 'Refresh to load the latest rooms and continue your visit.'
    : 'The GPU renderer is unavailable, so the live 3D tour is paused. Please try again in a few minutes.'
  offline.hidden = false
  enter.disabled = false
  enter.textContent = paused ? 'Continue the tour' : changed ? 'Refresh the tour' : 'Try again'
  enter.onclick = changed ? () => location.reload() : startVisit
}
async function prepare(room, above) {
  enter.onclick = startVisit
  if (!room) sessionStorage.removeItem('visiting')
  const request = ++generation
  enter.disabled = true
  loading.hidden = true
  enter.textContent = 'Checking availability…'
  let url
  // Loading a new version takes the renderer away for under a minute, so wait for it to return.
  for (let tries = 0; !url; tries++) {
    try {
      url = await checkRenderer(room ?? spaces[15])
    } catch {
      if (request !== generation) return
      if (tries === 9) return unavailable(room)
      enter.textContent = 'Refreshing the house…'
      await new Promise((done) => setTimeout(done, 5000))
      if (request !== generation) return
    }
  }
  if (request !== generation) return
  retryRoom = null
  offline.hidden = true
  enter.innerHTML = 'Enter the house <span>⟶</span>'
  enter.disabled = false
  if (!room) {
    // The house arrives while the visitor reads the cover, unless they asked to save data.
    if (!careful && !navigator.connection?.saveData) import('./renderer.js').then((m) => m.preload()).catch(() => {})
    return
  }
  enter.disabled = true
  enter.textContent = 'Preparing the house…'
  sessionStorage.setItem('visiting', '1')
  try {
    initializing ??= import('./walk.js').then((m) => m.start(unavailable, careful))
    walk = await initializing
    if (request !== generation) return
    cover.hidden = true
    el('stage').hidden = false
    walk.visit(room, url, above)
  } catch (error) {
    initializing = null
    if (request !== generation) return
    retryRoom = room
    enter.disabled = false
    enter.textContent = 'Try again'
    loading.hidden = false
    loading.textContent = /WebGL 2|update your phone/.test(error.message)
      ? error.message
      : 'The model couldn’t load. Please try again.'
  }
}
function visit(room, above) {
  map.close()
  if (cover.hidden) walk.visit(room, undefined, above)
  else prepare(room, above)
}
el('details').onclick = el('here').onclick = () => {
  selectRoom(walk.current().id)
  map.showModal()
}
function startVisit() {
  visit(retryRoom ?? spaces[15])
}
enter.onclick = startVisit
el('visit').onclick = () => {
  history.replaceState(null, '', '#' + slugFor(selected))
  visit(selected)
}
el('visit-whole').onclick = () => {
  history.replaceState(null, '', '#' + slugFor(selected) + '/whole-room')
  visit(selected, true)
}
el('home').onclick = () => {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  reset()
  prepare()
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
function slugFor(room) {
  return room.name
    .toLowerCase()
    .replace(/^the /, '')
    .replace(/[^a-z0-9]+/g, '-')
}
function visitLink() {
  const [slug, above] = location.hash.slice(1).split('/')
  // Links from before the kitchen had a room of its own still open the Bistro.
  // Links shared under a room's earlier name still open it.
  const earlier = { 'bistro-kitchen': 'bistro', salon: 'dogwood-room' }
  const room = spaces.find((r) => slugFor(r) === (earlier[slug] ?? slug))
  if (room) visit(room, above === 'whole-room')
  else {
    reset()
    prepare()
  }
}
// Check again after an idle cover, including a restored browser tab.
let lastCheck = Date.now()
function refreshCover() {
  if (document.hidden || cover.hidden || enter.disabled || !offline.hidden || !loading.hidden) return
  if (Date.now() - lastCheck < 30000) return
  lastCheck = Date.now()
  prepare()
}
document.addEventListener('visibilitychange', refreshCover)
setInterval(refreshCover, 30000)
window.addEventListener('hashchange', visitLink)
// After such a crash, wait on the cover instead of loading, and perhaps failing, again and again.
if (careful) prepare()
else visitLink()
