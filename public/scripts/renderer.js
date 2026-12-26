import { spaces } from './rooms.js'
const vertexSource = `#version 300 es
layout(location=0) in vec4 place;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
uniform vec3 camera, forward, right, up;
uniform vec2 lens;
uniform bool mirrored;
out vec3 Pos, Norm, Tint, Eye;
out vec2 Surface;
void main(){
 float style=place.w;
 vec3 world=place.xyz*.001+vec3(27.,20.,0.);
 vec3 delta=world-camera;
 float depth=dot(delta,forward);
 gl_Position=vec4(dot(delta,right)*lens.x,dot(delta,up)*lens.y,depth*1.001-.10,depth);
 if(mirrored&&(style==5.||style==8.||style==9.))gl_Position=vec4(2.,2.,2.,1.);
 Pos=world*100.;
 Norm=normal;
 Eye=-delta;
 Tint=color;
 Surface=vec2(style,0.);
}`
// The whole-room view looks in from above, so it leaves out the ceiling, the other rooms
// and whatever stands along the walls nearest the camera. It has a program of its own
// because discarding points would slow the walking view down.
const cutaway = `
uniform vec3 low, high;
uniform vec2 toward, corner;
uniform float ledge;
void cut(){
 vec3 at=Pos*.01;
 if(any(lessThan(at,low))||any(greaterThan(at,high)))discard;
 if(all(lessThan(at.xy,corner)))discard;
 vec2 side=mix(at.xy-low.xy,high.xy-at.xy,step(0.,toward));
 side=mix(vec2(9.),side,abs(toward));
 float near=min(side.x,side.y);
 if((near<min(.30,ledge)&&at.z>.12)||(near<ledge&&at.z>1.2))discard;
 // The undersides of vaults and soffits would hide the room below them.
 if(at.z>2.4&&dot(Norm,Eye)<0.)discard;
}`
const fragmentSource = (body, glass, whole) => `#version 300 es
precision highp float;
in vec3 Pos, Norm, Tint, Eye;
in vec2 Surface;
uniform float Seconds;
uniform vec2 size;
uniform sampler2D finishes, pool;
out vec4 outColor;
${whole ? cutaway : ''}
vec3 atlas(vec2 uv){return textureLod(finishes,uv*vec2(.5,.309019),0.).rgb;}
vec3 decor(vec2 uv){return textureLod(finishes,uv*vec2(.5,.309019)+vec2(.5,0.),0.).rgb;}
vec3 mural(vec2 uv){return textureLod(finishes,uv,0.).rgb;}
vec3 reflection(vec2 uv){return pow(texture(pool,vec2(uv.x,1.-uv.y)).rgb,vec3(2.2));}
vec3 shade(){
 vec2 ScreenUV=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y);
 ${body}
}
float opacity(){
 ${glass}
}
void main(){
 ${whole ? 'cut();' : ''}
 vec3 linear=shade();
 outColor=vec4(pow(max(linear,vec3(.0)),vec3(.454545)),int(Surface.x+.5)==22?opacity():1.);
}`

// Only the pool hall has water that mirrors the room, so its place on the plan sets where that is drawn.
const hall = spaces.find((r) => r.id === 15)
// Phones and tablets load a lighter copy of the same house.
export const light = matchMedia('(pointer:coarse)').matches
// The house comes from model/tools/pack.mjs as small groups, each compressed by itself.
// The small manifest is always fresh. The large file is kept by the browser until it changes.
let download
export function preload() {
  download ??= (async () => {
    const manifest = await fetch('/house/house.json', { cache: 'no-store' })
    if (!manifest.ok) throw Error('Model unavailable')
    const { hash, house, phone } = await manifest.json()
    const path = light ? '/house/phone.lh?v=' + phone : '/house/house.lh?v=' + house
    const get = async (options) => {
      const file = await fetch(path, options)
      if (!file.ok) throw Error('Model unavailable')
      const bytes = await file.arrayBuffer()
      const size = new DataView(bytes).getUint32(4, true)
      return { bytes, header: JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 8, size))), at: 8 + size }
    }
    let model = await get()
    // Never keep a stored copy that is not the house this release expects.
    if (model.header.hash !== hash) model = await get({ cache: 'reload' })
    if (model.header.hash !== hash) throw Error('Incomplete model')
    return model
  })()
  download.catch(() => (download = null))
  return download
}
const inflate = async (bytes) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
// Points take 16 bytes in steps of 4. Phone graphics chips read that directly; anything
// else is copied into a larger form first, which can use up all the memory of a page.
function unpack(planes, { verts, count }) {
  if (planes.length !== verts * 13 + count * 3) throw Error('Incomplete model')
  const records = new Uint8Array(verts * 16)
  const words = new Int16Array(records.buffer)
  for (let k = 0; k < 3; k++) {
    const low = verts * k * 2,
      high = low + verts
    for (let i = 0, v = 0; i < verts; i++) {
      const z = planes[low + i] | (planes[high + i] << 8)
      words[i * 8 + k] = v += (z >>> 1) ^ -(z & 1)
    }
  }
  // Normal, color, then the finish, which travels as the fourth part of the position.
  for (const [plane, to] of [[6, 8], [7, 9], [8, 10], [9, 12], [10, 13], [11, 14], [12, 6]])
    for (let i = 0, from = verts * plane, v = 0; i < verts; i++) records[i * 16 + to] = v += planes[from + i]
  const elements = new Uint16Array(count)
  const start = verts * 13
  for (let i = 0; i < count; i++) {
    const z = planes[start + i] | (planes[start + count + i] << 8) | (planes[start + count * 2 + i] << 16)
    elements[i] = ((z >>> 1) ^ -(z & 1)) + (i < 6 ? 0 : elements[i - 6])
  }
  return { records, elements }
}
function upload(gl, { records, elements }, { count, box, glass }) {
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, records, gl.STATIC_DRAW)
  for (const [id, type, norm, start] of [
    [0, gl.SHORT, false, 0],
    [1, gl.BYTE, true, 8],
    [2, gl.UNSIGNED_BYTE, true, 12],
  ]) {
    gl.enableVertexAttribArray(id)
    gl.vertexAttribPointer(id, 4, type, norm, 16, start)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, elements, gl.STATIC_DRAW)
  gl.bindVertexArray(null)
  const low = [box[0] / 1000 + 27, box[1] / 1000 + 20, box[2] / 1000]
  const high = [box[3] / 1000 + 27, box[4] / 1000 + 20, box[5] / 1000]
  // Remember where this group has pool water, which mirrors the room.
  let water = null
  const words = new Int16Array(records.buffer)
  for (let i = 0; i < words.length; i += 8) {
    if (records[i * 2 + 6] !== 5) continue
    const px = words[i] / 1000 + 27,
      py = words[i + 1] / 1000 + 20
    water ??= { low: [px, py], high: [px, py] }
    water.low = [Math.min(water.low[0], px), Math.min(water.low[1], py)]
    water.high = [Math.max(water.high[0], px), Math.max(water.high[1], py)]
  }
  return { vao, count, glass, low, high, water, views: [{ seen: -9 }, { seen: -9 }] }
}
// The directions a box covers on the plan, as angles to either side of straight ahead.
function span(low, high, x, y, dx, dy) {
  if (x > low[0] - 0.3 && x < high[0] + 0.3 && y > low[1] - 0.3 && y < high[1] + 0.3) return [-9, 9]
  const side = (px, py) => Math.atan2(-dy * (px - x) + dx * (py - y), dx * (px - x) + dy * (py - y))
  const middle = side((low[0] + high[0]) / 2, (low[1] + high[1]) / 2)
  let from = 0,
    to = 0
  for (const px of [low[0], high[0]])
    for (const py of [low[1], high[1]]) {
      const turn = side(px, py) - middle
      const off = turn > Math.PI ? turn - 2 * Math.PI : turn < -Math.PI ? turn + 2 * Math.PI : turn
      from = Math.min(from, off)
      to = Math.max(to, off)
    }
  return [middle + from, middle + to]
}
// Unpack a few groups at a time and hand each to the graphics card before starting the next.
async function loadHouse(gl) {
  const { bytes, header, at } = await preload()
  download = null
  const starts = []
  header.parts.reduce((from, n) => (starts.push(from), from + n), at)
  const groups = []
  let next = 0
  async function work() {
    while (next < starts.length) {
      const i = next++
      const planes = await inflate(new Uint8Array(bytes, starts[i], header.parts[i]))
      groups[i] = upload(gl, unpack(planes, header.groups[i]), header.groups[i])
    }
  }
  await Promise.all([work(), work(), light ? null : work(), light ? null : work()])
  if (gl.isContextLost()) throw Error('Out of memory')
  return { groups, meshId: header.hash }
}
// Plain boxes that ask the graphics card which groups are hidden behind walls.
const probeSource = [
  `#version 300 es
uniform vec3 low, high, camera, forward, right, up;
uniform vec2 lens;
void main(){
 int i=gl_VertexID%6, f=gl_VertexID/6;
 vec2 q=vec2(i==1||i==2||i==4?1.:0.,i==2||i==4||i==5?1.:0.);
 float s=float(f%2);
 vec3 t=f<2?vec3(s,q):f<4?vec3(q.x,s,q.y):vec3(q,s);
 vec3 delta=mix(low,high,t)-camera;
 float depth=dot(delta,forward);
 gl_Position=vec4(dot(delta,right)*lens.x,dot(delta,up)*lens.y,depth*1.001-.10,depth);
}`,
  `#version 300 es
precision mediump float;
out vec4 c;
void main(){c=vec4(1.);}`,
]
function compile(gl, sources) {
  const program = gl.createProgram()
  sources.forEach((source, i) => {
    const shader = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  })
  gl.linkProgram(program)
  return program
}
function finish(gl, program) {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) || gl.getAttachedShaders(program).map((s) => gl.getShaderInfoLog(s)).join(''))
  return program
}

export async function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance',
  })
  if (!gl) throw Error('Enable WebGL 2 to walk through the house.')
  if (!window.DecompressionStream) throw Error('Please update your phone or browser to walk through the house.')
  let sources, whole
  // Compile while the model is still arriving.
  const shaders = Promise.all(['/shaders/surface.glsl', '/shaders/glass.glsl'].map((path) => fetch(path).then((r) => r.text()))).then(
    ([body, glass]) => {
      sources = [vertexSource, fragmentSource(body, glass, true)]
      return [compile(gl, [vertexSource, fragmentSource(body, glass)]), compile(gl, probeSource)]
    },
  )
  const [house, programs, atlas] = await Promise.all([
    loadHouse(gl),
    shaders,
    fetch('/images/estate.jpg')
      .then((r) => r.blob())
      .then((blob) => createImageBitmap(blob)),
  ])
  // The identity of the mesh the GPU must also have loaded.
  const { groups, meshId } = house
  const [program, probe] = programs.map((p) => finish(gl, p))
  const probes = {}
  for (const key of ['low', 'high', 'camera', 'forward', 'right', 'up', 'lens']) probes[key] = gl.getUniformLocation(probe, key)
  gl.useProgram(program)
  const uniform = {}
  for (const key of [
    'camera',
    'forward',
    'up',
    'right',
    'lens',
    'size',
    'Seconds',
    'mirrored',
    'finishes',
    'pool',
  ])
    uniform[key] = gl.getUniformLocation(program, key)
  const empty = gl.createVertexArray()
  gl.enable(gl.DEPTH_TEST)
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0.36, 0.31, 0.22, 1)
  gl.uniform1i(uniform.finishes, 0)
  gl.uniform1i(uniform.pool, 1)
  function texture(unit) {
    gl.activeTexture(gl.TEXTURE0 + unit)
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return tex
  }
  texture(0)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas)
  atlas.close()
  const reflected = texture(1)
  const target = gl.createFramebuffer()
  const depth = gl.createRenderbuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, target)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, reflected, 0)
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth)
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth)
  const dummy = texture(1)
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([50, 95, 80, 255]),
  )
  let rw = 0,
    rh = 0,
    turn = 0,
    from = [0, 0, 0]
  // Moving frames skip groups that were hidden a moment ago. A complete frame draws everything in view.
  function draw({ x, y, yaw, pitch, fov, height }, time, quality, complete = false) {
    turn++
    // Nothing is known about what is hidden after a jump to another place or a tilt.
    if (Math.hypot(x - from[0], y - from[1]) > 0.6 || Math.abs(pitch - from[2]) > 0.4) turn++
    from = [x, y, pitch]
    const aspect = innerWidth / innerHeight
    const ratio = Math.min(devicePixelRatio, Math.sqrt(quality / (innerWidth * innerHeight)))
    const w = Math.floor(innerWidth * ratio),
      h = Math.floor(innerHeight * ratio)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    if (rw !== Math.floor(w * 0.5) || rh !== Math.floor(h * 0.5)) {
      rw = Math.floor(w * 0.5)
      rh = Math.floor(h * 0.5)
      gl.bindTexture(gl.TEXTURE_2D, reflected)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, rw, rh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, rw, rh)
    }
    const rad = Math.PI / 180
    const dx = Math.sin(yaw * rad),
      dy = -Math.cos(yaw * rad)
    const fx = Math.max(1, 1.6 / aspect) / Math.tan((fov * rad) / 2)
    gl.uniform2f(uniform.lens, fx, fx * aspect)
    gl.uniform3f(uniform.right, -dy, dx, 0)
    gl.uniform1f(uniform.Seconds, time * 0.001)
    let reflect = x > hall.x - 1.4 && x < hall.x + hall.w + 1.4 && y > hall.y - 1.4 && y < hall.y + hall.h + 1.4
    // Water can only mirror what stands in the same direction as itself, so while moving,
    // leave everything else out of the reflection, or all of it when no water is in view.
    let mirror = [-9, 9]
    if (reflect && !complete && Math.abs(pitch) < 35) {
      const sight = Math.atan(1 / fx) + 0.12
      mirror = [9, -9]
      for (const { water } of groups) {
        if (!water) continue
        const [from, to] = span(water.low, water.high, x, y, dx, dy)
        if (from > sight || to < -sight) continue
        mirror = [Math.min(mirror[0], from - 0.08), Math.max(mirror[1], to + 0.08)]
      }
      reflect = mirror[0] < mirror[1]
    }
    for (let pass = reflect ? 1 : 0; pass >= 0; pass--) {
      gl.bindTexture(gl.TEXTURE_2D, pass || !reflect ? dummy : reflected)
      gl.bindFramebuffer(gl.FRAMEBUFFER, pass ? target : null)
      gl.viewport(0, 0, pass ? rw : w, pass ? rh : h)
      gl.uniform2f(uniform.size, pass ? rw : w, pass ? rh : h)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      const p = pitch * rad * (pass ? -1 : 1),
        s = Math.sin(p),
        c = Math.cos(p)
      gl.uniform3f(uniform.camera, x, y, pass ? 0.11 - height : height)
      gl.uniform3f(uniform.forward, dx * c, dy * c, s)
      gl.uniform3f(uniform.up, -dx * s, -dy * s, c)
      gl.uniform1i(uniform.mirrored, pass)
      const eye = [x, y, pass ? 0.11 - height : height]
      const inView = []
      for (const group of groups) {
        if (group.glass && pass) continue
        const { low, high } = group
        if (pass && mirror[0] > -9) {
          const [from, to] = span(low, high, x, y, dx, dy)
          if (from > mirror[1] || to < mirror[0]) continue
        }
        const a = (low[0] + high[0]) / 2 - x,
          b = (low[1] + high[1]) / 2 - y
        const wide = Math.hypot(high[0] - low[0], high[1] - low[1]) / 2
        // Include the full 54 m galleries. A tilted view can see nearby
        // floor and ceiling groups to either side of the horizontal frustum.
        const maxDepth = (dx * a + dy * b) * c + Math.abs(s) * 9 + wide
        if (maxDepth < 0 || Math.abs(-dy * a + dx * b) > maxDepth / fx + wide * Math.hypot(1, 1 / fx)) continue
        let apart = 0
        for (let k = 0; k < 3; k++) apart += Math.max(low[k] - eye[k], 0, eye[k] - high[k]) ** 2
        const view = group.views[pass]
        if (view.pending && gl.getQueryParameter(view.query, gl.QUERY_RESULT_AVAILABLE)) {
          view.hidden = !gl.getQueryParameter(view.query, gl.QUERY_RESULT)
          view.pending = false
        }
        if (view.edge || view.seen < turn - 1) view.hidden = false
        view.seen = turn
        view.apart = Math.sqrt(apart)
        // A turn can bring in more of a group at the edge of the picture, so those are always drawn.
        const depth = dx * a + dy * b - wide
        view.edge = Math.abs(-dy * a + dx * b) + wide * 1.1 > depth / fx
        inView.push(group)
      }
      // Near to far, so walls stop the hidden finishes behind them from being shaded.
      const near = (p, q) => p.views[pass].apart - q.views[pass].apart
      const solid = inView.filter((g) => !g.glass).sort(near)
      const panes = inView.filter((g) => g.glass).sort((p, q) => near(q, p))
      const show = (group) => {
        if (group.views[pass].hidden && !complete) return
        gl.bindVertexArray(group.vao)
        gl.drawElements(gl.TRIANGLES, group.count, gl.UNSIGNED_SHORT, 0)
      }
      solid.forEach(show)
      if (panes.length) {
        // Clear glass is drawn last, over everything behind it.
        gl.enable(gl.BLEND)
        gl.depthMask(false)
        panes.forEach(show)
      }
      gl.disable(gl.BLEND)
      gl.depthMask(false)
      gl.colorMask(false, false, false, false)
      gl.useProgram(probe)
      gl.bindVertexArray(empty)
      gl.uniform2f(probes.lens, fx, fx * aspect)
      gl.uniform3f(probes.right, -dy, dx, 0)
      gl.uniform3f(probes.camera, ...eye)
      gl.uniform3f(probes.forward, dx * c, dy * c, s)
      gl.uniform3f(probes.up, -dx * s, -dy * s, c)
      for (const { low, high, views } of inView) {
        const view = views[pass]
        // A few steps reveal more of a distant room than of a near one.
        const margin = 0.6 + view.apart * 0.1
        if (view.edge || view.apart < margin * 1.8) view.hidden = false
        else if (!view.pending) {
          gl.uniform3f(probes.low, low[0] - margin, low[1] - margin, low[2] - margin)
          gl.uniform3f(probes.high, high[0] + margin, high[1] + margin, high[2] + margin)
          view.query ??= gl.createQuery()
          gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, view.query)
          gl.drawArrays(gl.TRIANGLES, 0, 36)
          gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE)
          view.pending = true
        }
      }
      gl.useProgram(program)
      gl.colorMask(true, true, true, true)
      gl.depthMask(true)
    }
  }
  // Get the whole-room program ready in the background, so the first press doesn't wait for it.
  function prepareWhole() {
    whole ??= { program: compile(gl, sources) }
  }
  // One room from above, turned by yaw and fitted to the free part of the screen.
  // clear holds the pixels to keep free at the top, right, bottom and left.
  function drawWhole(room, { yaw, pitch, zoom, lens }, time, quality, clear) {
    prepareWhole()
    if (!whole.at) {
      finish(gl, whole.program)
      whole.at = {}
      for (const key of ['camera', 'forward', 'up', 'right', 'lens', 'size', 'Seconds', 'mirrored', 'finishes', 'pool', 'low', 'high', 'toward', 'corner', 'ledge'])
        whole.at[key] = gl.getUniformLocation(whole.program, key)
    }
    const { at } = whole
    // Up to twice the screen's own detail, which smooths the edges once the room is still.
    const ratio = Math.min(devicePixelRatio * 2, Math.sqrt(quality / (innerWidth * innerHeight)))
    const w = Math.floor(innerWidth * ratio),
      h = Math.floor(innerHeight * ratio)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const { x, y, w: width, h: length } = room.bay
    const low = [x - 0.08, y - 0.08, -0.2],
      high = [x + width + 0.08, y + length + 0.08, room.cut]
    const rad = Math.PI / 180
    const dx = Math.sin(yaw * rad),
      dy = -Math.cos(yaw * rad),
      s = Math.sin(pitch * rad),
      c = Math.cos(pitch * rad)
    const right = [-dy, dx, 0],
      forward = [dx * c, dy * c, s],
      up = [-dx * s, -dy * s, c]
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    const aspect = innerWidth / innerHeight
    const fx = lens * Math.max(1, 1 / aspect),
      fy = fx * aspect
    const corners = []
    for (const px of [low[0], high[0]])
      for (const py of [low[1], high[1]]) for (const pz of [0, room.cut]) corners.push([px, py, pz])
    const [top, side, bottom, left] = clear
    const free = [2 - (2 * (left + side)) / innerWidth, 2 - (2 * (top + bottom)) / innerHeight]
    const middle = [(left - side) / innerWidth, (bottom - top) / innerHeight]
    const eye = [x + width / 2, y + length / 2, 1]
    // Far enough that every corner starts in front of the camera.
    let back = 60 + Math.max(width, length)
    // Step the camera until the room's corners just fill the free part of the screen.
    for (let i = 0; i < 120; i++) {
      const from = eye.map((v, k) => v - forward[k] * back)
      let close = Infinity
      const seen = corners.map((corner) => {
        const away = corner.map((v, k) => v - from[k])
        const depth = dot(away, forward)
        close = Math.min(close, depth)
        return [(dot(away, right) * fx) / depth, (dot(away, up) * fy) / depth]
      })
      const least = [0, 1].map((k) => Math.min(...seen.map((p) => p[k])))
      const most = [0, 1].map((k) => Math.max(...seen.map((p) => p[k])))
      const shift = [0, 1].map((k) => ((least[k] + most[k]) / 2 - middle[k]) * close)
      for (let k = 0; k < 3; k++) eye[k] += (right[k] * shift[0]) / fx + (up[k] * shift[1]) / fy
      // Never so near that a corner falls behind the camera.
      const reach = Math.max(...corners.map((corner) => -dot(corner.map((v, k) => v - eye[k]), forward)))
      back = Math.max(reach + 1, back * Math.max((most[0] - least[0]) / free[0], (most[1] - least[1]) / free[1]) ** 0.4)
    }
    const camera = eye.map((v, k) => v - forward[k] * (back / zoom))
    gl.useProgram(whole.program)
    gl.uniform1i(at.finishes, 0)
    gl.uniform1i(at.pool, 1)
    gl.uniform1i(at.mirrored, 0)
    gl.uniform1f(at.Seconds, time * 0.001)
    gl.uniform2f(at.size, w, h)
    gl.uniform2f(at.lens, fx, fy)
    gl.uniform3f(at.camera, ...camera)
    gl.uniform3f(at.forward, ...forward)
    gl.uniform3f(at.right, ...right)
    gl.uniform3f(at.up, ...up)
    gl.uniform3f(at.low, ...low)
    gl.uniform3f(at.high, ...high)
    // An L-shaped room leaves out the corner that belongs to its neighbor.
    gl.uniform2f(at.corner, ...(room.corner ? [x + room.corner.w - 0.08, y + room.corner.h - 0.08] : [-99, -99]))
    gl.uniform1f(at.ledge, room.ledge)
    // Walls the camera looks over from behind are left open.
    gl.uniform2f(at.toward, Math.abs(dx) > 0.2 ? -Math.sign(dx) : 0, Math.abs(dy) > 0.2 ? -Math.sign(dy) : 0)
    gl.bindTexture(gl.TEXTURE_2D, dummy)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, w, h)
    gl.clearColor(0.118, 0.196, 0.157, 1)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.clearColor(0.36, 0.31, 0.22, 1)
    const inside = groups.filter((g) => [0, 1, 2].every((k) => g.low[k] < high[k] && g.high[k] > low[k]))
    const show = (group) => {
      gl.bindVertexArray(group.vao)
      gl.drawElements(gl.TRIANGLES, group.count, gl.UNSIGNED_SHORT, 0)
    }
    inside.filter((g) => !g.glass).forEach(show)
    gl.enable(gl.BLEND)
    gl.depthMask(false)
    inside.filter((g) => g.glass).forEach(show)
    gl.depthMask(true)
    gl.disable(gl.BLEND)
    gl.useProgram(program)
    // The walking view starts afresh, because nothing is known about what it hides.
    from = [-99, -99, 0]
  }
  return Object.assign(draw, { meshId, prepareWhole, drawWhole })
}
