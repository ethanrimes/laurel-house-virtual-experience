import { createRenderer, light as touch } from './renderer.js'
import { findRoom, plan } from './rooms.js'
import { drawMap } from './minimap.js'

const el = (id) => document.getElementById(id)
const clamp = (v, min, max) => Math.max(min, Math.min(v, max))
const angle = (y) => ((((y + 540) % 360) + 360) % 360) - 180

// The GPU offers four picture sizes at 16:10. Pick the one that fills this
// screen, so the still picture is never stretched up from a smaller one.
const sizes = [1440, 1920, 2560, 2880]
let largest = touch ? 2560 : 2880
function stillWidth() {
  const needed = Math.max(innerWidth, innerHeight * 1.6) * devicePixelRatio
  return sizes.find((w) => w >= needed || w === largest)
}

// Only one camera request in flight. A late frame never replaces a newer pose.
// The tour is complete without this connection: while the GPU is off or away, the
// browser's own drawing stays on screen and the connection is tried again later.
function connectUnreal(onUpdated) {
  const img = el('remote')
  const label = el('status')
  let releaseTimer, deadline, heartbeat
  let socket,
    url,
    pending,
    revision = 0,
    rest = 0,
    next = 0,
    frameUrl
  function invalidate() {
    revision++
    img.classList.remove('live')
    label.textContent = 'Walk mode'
  }
  function release() {
    clearTimeout(releaseTimer)
    clearTimeout(deadline)
    socket?.close()
    socket = null
    pending = null
  }
  function lost() {
    release()
    invalidate()
    rest = performance.now() + 60000
  }
  function open() {
    if (socket) return
    const current = new WebSocket(url)
    socket = current
    const fail = () => {
      if (socket === current) lost()
    }
    deadline = setTimeout(fail, 8000)
    current.onerror = fail
    current.onclose = (event) => {
      if (socket !== current) return
      lost()
      if (event.code === 4009) onUpdated()
    }
    current.onopen = () => {
      if (socket !== current) return
      clearTimeout(deadline)
      releaseTimer = setTimeout(release, 10000)
    }
    current.onmessage = async (event) => {
      if (current !== socket || pending === null) return
      if (!(event.data instanceof Blob)) return fail()
      const request = pending
      const link = URL.createObjectURL(event.data)
      const preload = new Image()
      preload.src = link
      try {
        await preload.decode()
      } catch {
        URL.revokeObjectURL(link)
        fail()
        return
      }
      if (current !== socket) {
        URL.revokeObjectURL(link)
        return
      }
      clearTimeout(deadline)
      pending = null
      next = performance.now() + 24000
      // Moving firelight and water repeat at a pace the connection can carry.
      rateLimit = Math.max(rateLimit, sent + 2 * (performance.now() - sent))
      releaseTimer = setTimeout(release, 10000)
      if (request !== revision) {
        URL.revokeObjectURL(link)
        return
      }
      img.src = link
      img.classList.add('live')
      label.textContent = 'Unreal Engine'
      if (frameUrl) URL.revokeObjectURL(frameUrl)
      frameUrl = link
    }
  }
  let rateLimit = 0,
    sent = 0
  function send(pose, time) {
    if (!url || performance.now() < rest) return
    open()
    if (socket.readyState !== 1 || time < rateLimit || pending !== null) return
    clearTimeout(releaseTimer)
    const { x, y, yaw, pitch, fov, height } = pose
    pending = revision
    sent = performance.now()
    socket.send(JSON.stringify([x, y, yaw, pitch, fov, height, stillWidth()]))
    deadline = setTimeout(lost, 8000)
    rateLimit = time + 175
  }
  return {
    start(endpoint, pose) {
      url = endpoint
      pending = null
      next = performance.now() + 24000
      // Continuous movement and idle views also need to detect renderer loss.
      heartbeat = setInterval(() => {
        if (document.hidden || performance.now() < next) return
        send(pose, performance.now())
      }, 1000)
    },
    invalidate,
    sample(pose, time) {
      // Repeating large pictures would use up a phone's data and battery, so it gets one.
      if (img.classList.contains('live') && (touch || ![15, 17, 18].includes(findRoom(pose.x, pose.y).id))) return
      send(pose, time)
    },
    close() {
      clearInterval(heartbeat)
      invalidate()
      release()
      if (frameUrl) URL.revokeObjectURL(frameUrl)
      frameUrl = null
      img.removeAttribute('src')
    },
  }
}

export async function start(unavailable, careful) {
  if (careful) largest = touch ? 1440 : 1920
  const canvas = el('local'),
    guide = el('guide')
  const [draw, obstacles] = await Promise.all([
    createRenderer(canvas),
    fetch('/house/collision.json', { cache: 'no-store' }).then((r) => r.json()),
  ])
  // The GPU holds another version of the house. Offer a refresh only if the site has a newer one,
  // because the GPU itself may be the one that is behind.
  const unreal = connectUnreal(async () => {
    const latest = await fetch('/house/house.json', { cache: 'no-store' }).then((r) => r.json()).catch(() => null)
    if (active && latest && latest.hash !== draw.meshId) unavailable(room)
  })
  let visits = 0
  const pressed = new Set()
  // Preserve short taps even if a slow frame spans both key events.
  const taps = new Set()
  const pose = { x: 0, y: 0, yaw: 0, pitch: -5, fov: 87, height: 1.58 }
  const seats = {
    2: [
      [35.35, 40.62, 25],
      [36.95, 40.62, 40],
      [40.96, 40.62, 50],
    ],
    9: [
      [18.12, 27.618, 90],
      [18.12, 31.752, 90],
    ],
    15: [
      [26.04, 13.82, 78],
      [26.04, 15.18, 78],
      [26.04, 23.02, 78],
      [26.04, 24.38, 78],
      [25.34, 27.9, 70],
      [25.34, 31.65, 60],
      [34.04, 31.35, -50],
      [34.34, 16.1, -88],
      [34.34, 20.7, -88],
      [34.34, 25.3, -88],
    ],
    16: [
      [19.07, 13.2, 150],
      [20.75, 19.75, 60],
    ],
    17: [
      [43.35, 26.48, 120],
      [45.61, 29.37, -46],
    ],
    18: [
      [40.79, 15.92, 31],
      [43.87, 17.23, -26],
      [43.31, 14.57, -133],
    ],
    31: [
      [37.38, 12.98, 160],
      [38.42, 15.5, 20],
    ],
  }
  let standing
  let dragging,
    active = false,
    dirty = false,
    room
  let previous = 0,
    changed = 0,
    drawn = 0,
    guideTimer,
    settled = false
  // Start at a size any computer can walk with, then sharpen while it keeps up.
  const full = () => Math.min(innerWidth * innerHeight * devicePixelRatio ** 2, careful ? 900000 : touch ? 2000000 : 5200000)
  const crisp = () => Math.min(innerWidth * innerHeight * devicePixelRatio ** 2 * 4, careful ? 1200000 : touch ? 3000000 : 9000000)
  const base = touch ? 560000 : 1250000
  let detail = base,
    ceiling = Infinity,
    pace = 0,
    steps = 0
  function adapt(dt) {
    pace += dt
    if (++steps < 24) return
    const average = pace / steps
    pace = steps = 0
    if (average < 0.019) detail = Math.max(base, Math.min(full(), ceiling, detail * 1.3))
    else if (average > 0.024 && detail > base) {
      // This size was too much for the visitor's computer, so stay below it.
      detail = Math.max(base, detail / 1.3)
      ceiling = detail
    }
  }
  // While set, the visitor looks into the whole room from above instead of walking.
  let whole = null
  const touches = new Map()
  // Keeps the room clear of the buttons above it and the arrows and floor plan below.
  function clearance() {
    const top = el('room').getBoundingClientRect().bottom + 12
    const below = innerHeight - Math.min(el('arrows').getBoundingClientRect().top, el('here').getBoundingClientRect().top)
    // On a wide or low screen the corners beside the room are free, so it can reach further down.
    return innerWidth > innerHeight && (whole.lens < 2 || room.w < room.h * 2)
      ? [top, el('here').offsetWidth + innerWidth * 0.05, innerHeight * 0.05, el('arrows').offsetWidth + innerWidth * 0.05]
      : [top, 14, below + 12, 14]
  }
  function look(r, on) {
    clear()
    touches.clear()
    if (!on) {
      whole = null
      // Carry on from the same spot, or walk in at the door of a room chosen from above.
      if (r !== findRoom(pose.x, pose.y)) enterRoom(r)
    } else {
      stand()
      room = r
      // The street is at the bottom, as on the floor plan. An upright phone turns wide rooms on end.
      const { w, h } = r.bay
      const turn = innerWidth < innerHeight && w > h * 1.15 ? 90 : 0
      if (Math.max(w / h, h / w) > 8)
        // A gallery is seen down its length, from above one end.
        whole = { yaw: w > h ? 90 : 0, pitch: -24, zoom: 1, lens: 1.3 }
      // The fireplaces of the Dogwood Room and the Library are on the right, so look toward that side.
      // The Back Kitchen has a bench along each side, so look down between them.
      else whole = { yaw: r.id === 32 ? 0 : turn + (w > h * 2.6 ? -8 : r.id === 17 || r.id === 18 ? 24 : -24), pitch: -50, zoom: 1, lens: 3.1 }
    }
    el('stage').classList.toggle('whole', !!whole)
    el('whole-label').textContent = whole ? 'Walk in this room' : 'See the whole room'
    for (const button of document.querySelectorAll('#arrows button')) {
      const label = (whole ? { Forward: 'Move closer', Back: 'Move back', Left: 'Turn the room left', Right: 'Turn the room right' } : { Forward: 'Walk forward', Back: 'Walk backward', Left: 'Turn left', Right: 'Turn right' })[button.dataset.go]
      button.title = label
      button.setAttribute('aria-label', label)
    }
    update()
    showGuide(true)
    canvas.focus({ preventScroll: true })
  }
  function enterRoom(r) {
    standing = null
    Object.assign(pose, { x: r.px, y: r.py, yaw: r.yaw, height: 1.58, pitch: r.pitch, fov: view(r) })
  }
  function turnRoom(yaw, pitch) {
    whole.yaw = angle(whole.yaw + yaw)
    whole.pitch = clamp(whole.pitch + pitch, -88, -22)
    update()
  }
  function zoomRoom(by) {
    whole.zoom = clamp(whole.zoom * by, 0.7, 3.2)
    update()
  }
  // An upright phone shows a narrow slice of the picture, so it gets a wider lens.
  const view = (r) => (innerWidth < innerHeight ? 112 : r.id === 15 ? 84 : 90)
  const blocked = (x, y) =>
    obstacles.some(([l, t, r, b]) => x > l - 0.215 && x < r + 0.215 && y > t - 0.215 && y < b + 0.215)
  function clear() {
    pressed.clear()
    taps.clear()
    dragging = undefined
    document.querySelectorAll('#arrows .held').forEach((b) => b.classList.remove('held'))
  }
  function showGuide(automatic = false) {
    guide.textContent = whole
      ? touch
        ? 'Swipe to turn the room · Pinch to move closer'
        : 'Drag to turn the room · Scroll to move closer'
      : touch
      ? 'Hold an arrow to walk or turn · Swipe to look'
      : innerWidth < 520
        ? 'Hold an arrow to walk or turn · Drag to look'
        : 'Hold an arrow button to walk or turn · Drag to look around · Arrow keys and WASD work too'
    guide.hidden = false
    clearTimeout(guideTimer)
    if (automatic) guideTimer = setTimeout(() => (guide.hidden = true), 6200)
  }
  function update() {
    dirty = true
    settled = false
    unreal.invalidate()
    if (!whole) room = findRoom(pose.x, pose.y)
    drawMap(whole ? null : pose, room)
    el('sit').hidden = !!whole || !seats[room.id]
    el('sit').textContent = standing ? 'Stand up' : 'Take a seat'
    if (el('room-name').textContent !== room.name) el('room-name').textContent = el('here-name').textContent = room.name
  }
  function stand() {
    if (!standing) return
    Object.assign(pose, standing)
    standing = null
    update()
  }
  el('sit').onclick = () => {
    if (standing) {
      stand()
      return
    }
    const distance = ([x, y]) => Math.hypot(x - pose.x, y - pose.y)
    const [x, y, yaw] = seats[room.id].map(([x, y, yaw]) => [x, plan(y), yaw]).reduce((a, b) => (distance(a) < distance(b) ? a : b))
    standing = { ...pose }
    Object.assign(pose, { x, y, yaw: angle(yaw), height: 1.16, pitch: -3 })
    guide.hidden = true
    update()
    canvas.focus()
  }
  function walk(dt) {
    const down = (...codes) => (codes.some((k) => pressed.has(k) || taps.has(k)) ? 1 : 0)
    const forward = down('ArrowUp', 'ButtonForward') - down('ArrowDown', 'ButtonBack')
    const across = down('ArrowRight') - down('ArrowLeft')
    const turn = down('KeyD', 'KeyE', 'ButtonRight') - down('KeyA', 'KeyQ', 'ButtonLeft')
    const tilt = down('KeyW') - down('KeyS')
    if (!forward && !across && !turn && !tilt) return
    if (whole) {
      whole.zoom = clamp(whole.zoom * (1 + forward * dt * 0.9), 0.7, 3.2)
      return turnRoom((turn + across) * dt * 70, -tilt * dt * 40)
    }
    if (forward || across) stand()
    pose.yaw = angle(pose.yaw + turn * dt * 88)
    pose.pitch = clamp(pose.pitch + tilt * dt * 60, -75, 74)
    const a = (pose.yaw * Math.PI) / 180
    const speed =
      (dt * (down('ShiftLeft', 'ShiftRight') ? 4.35 : 2.38)) / Math.max(1, Math.hypot(across, forward))
    const x = pose.x + (Math.sin(a) * forward + Math.cos(a) * across) * speed
    const y = pose.y + (-Math.cos(a) * forward + Math.sin(a) * across) * speed
    if (!blocked(x, pose.y)) pose.x = x
    if (!blocked(pose.x, y)) pose.y = y
    update()
  }
  function render(time) {
    if (!active) return
    requestAnimationFrame(render)
    const dt = Math.min(0.052, (time - previous) * 0.001)
    previous = time
    if (document.hidden) return
    if (el('map').open) {
      clear()
      return
    }
    walk(dt)
    taps.clear()
    if (whole) {
      const moving = dirty || time - changed < 125
      if (dirty) changed = time
      if (dirty || (!moving && !settled)) {
        if (moving && time - drawn < 100) adapt(dt)
        else pace = steps = 0
        draw.drawWhole(room, whole, time, moving ? detail : crisp(), clearance())
        drawn = time
        settled = !moving
        dirty = false
      }
      return
    }
    if (dirty) {
      if (time - drawn < 100) adapt(dt)
      else pace = steps = 0
      changed = time
      dirty = false
      draw(pose, time, detail)
      drawn = time
    } else if (time - changed > 125) {
      if (
        !settled ||
        ([15, 17, 18].includes(room.id) && time - drawn > 400 && !el('remote').classList.contains('live'))
      ) {
        draw(pose, time, full(), !touch)
        settled = true
        drawn = time
      }
      if (time - changed < 20000 || !el('remote').classList.contains('live')) unreal.sample(pose, time)
    }
  }
  canvas.onpointerdown = (e) => {
    if (whole) touches.set(e.pointerId, e)
    if (dragging) return
    canvas.setPointerCapture(e.pointerId)
    dragging = { id: e.pointerId, x: e.clientX, y: e.clientY }
  }
  canvas.onpointermove = (e) => {
    if (whole && touches.has(e.pointerId)) {
      const apart = () => {
        const [a, b] = [...touches.values()]
        return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
      }
      const last = touches.get(e.pointerId),
        pinch = touches.size === 2 && apart()
      touches.set(e.pointerId, e)
      if (pinch) zoomRoom(apart() / pinch)
      else if (touches.size === 1) turnRoom((e.clientX - last.clientX) * 0.32, (last.clientY - e.clientY) * -0.24)
      return
    }
    if (dragging?.id !== e.pointerId) return
    const scale = touch ? 0.24 : 0.16
    pose.yaw = angle(pose.yaw + (e.clientX - dragging.x) * scale)
    pose.pitch = clamp(pose.pitch - (e.clientY - dragging.y) * scale, -75, 74)
    dragging.x = e.clientX
    dragging.y = e.clientY
    update()
  }
  canvas.onlostpointercapture = (e) => {
    touches.delete(e.pointerId)
    dragging = undefined
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!whole) return
      e.preventDefault()
      zoomRoom(Math.exp(clamp(-e.deltaY * (e.deltaMode ? 30 : 1), -120, 120) * 0.0016))
    },
    { passive: false },
  )
  el('whole').onclick = () => look(room, !whole)
  // On-screen arrows act as held keys. A quick click still takes a full step.
  for (const button of document.querySelectorAll('#arrows button')) {
    const code = 'Button' + button.dataset.go
    let since = 0,
      timer
    const hold = () => {
      clearTimeout(timer)
      since = performance.now()
      pressed.add(code)
      button.classList.add('held')
      guide.hidden = true
    }
    const release = () => {
      clearTimeout(timer)
      timer = setTimeout(
        () => {
          pressed.delete(code)
          button.classList.remove('held')
        },
        Math.max(0, 260 - (performance.now() - since)),
      )
    }
    button.onpointerdown = (e) => {
      if (e.button) return
      // Keep the keyboard shortcuts working after a click.
      e.preventDefault()
      button.setPointerCapture(e.pointerId)
      hold()
    }
    button.onlostpointercapture = release
    button.oncontextmenu = (e) => e.preventDefault()
    // Enter or Space on a focused arrow.
    button.onclick = (e) => {
      if (e.detail) return
      hold()
      release()
    }
  }
  window.addEventListener('keydown', (e) => {
    if (!active || el('map').open || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code.startsWith('Arrow')) e.preventDefault()
    if (e.code === 'KeyM') return el('details').click()
    if (e.code === 'KeyV') return el('whole').click()
    if (e.code === 'Escape') return el(whole ? 'whole' : 'home').click()
    if (!e.repeat) taps.add(e.code)
    pressed.add(e.code)
  })
  window.addEventListener('keyup', (e) => pressed.delete(e.code))
  window.addEventListener('blur', clear)
  window.addEventListener('resize', () => {
    if (!active) return
    if (!standing) pose.fov = view(room)
    update()
  })
  // A phone can take back the graphics memory, for example after a call. Offer to carry on.
  canvas.addEventListener('webglcontextlost', () => {
    if (active) unavailable(room, 'paused')
  })
  el('help').onclick = () => {
    if (guide.hidden) showGuide()
    else guide.hidden = true
  }
  el('expand').hidden = !document.fullscreenEnabled
  el('expand').onclick = () =>
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
  return {
    // `service` resolves to the GPU's address, or to nothing when there is no GPU.
    visit(r, service, above = false) {
      enterRoom(r)
      look(r, above)
      if (!active) {
        active = true
        const visit = ++visits
        service.then((url) => {
          if (!url || !active || visit !== visits) return
          const endpoint = new URL(url)
          endpoint.searchParams.set('mesh', draw.meshId)
          unreal.start(endpoint, pose)
        })
        requestAnimationFrame(render)
        setTimeout(draw.prepareWhole, 4000)
      }
    },
    current: () => room,
    stop() {
      active = false
      clear()
      unreal.close()
    },
  }
}
