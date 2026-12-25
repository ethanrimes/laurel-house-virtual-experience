const vertexSource = `#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in float style;
uniform vec3 camera, forward, right, up;
uniform vec2 lens;
uniform bool mirrored;
out vec3 Pos, Norm, Tint, Eye;
out vec2 Surface;
void main(){
 vec3 world=point*.001+vec3(27.,20.,0.);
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
const fragmentSource = (body, glass) => `#version 300 es
precision highp float;
in vec3 Pos, Norm, Tint, Eye;
in vec2 Surface;
uniform float Seconds;
uniform vec2 size;
uniform sampler2D finishes, pool;
out vec4 outColor;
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
 vec3 linear=shade();
 outColor=vec4(pow(max(linear,vec3(.0)),vec3(.454545)),int(Surface.x+.5)==22?opacity():1.);
}`

// The house comes from model/pack.mjs: spatial groups whose byte planes are gzip members.
// The small manifest is always fresh. The large file is kept by the browser until it changes.
let download
export function preload() {
  download ??= (async () => {
    const manifest = await fetch('/house.json', { cache: 'no-store' })
    if (!manifest.ok) throw Error('Model unavailable')
    const { hash } = await manifest.json()
    const get = async (options) => {
      const file = await fetch('/house.lh?v=' + hash.slice(0, 16), options)
      if (!file.ok) throw Error('Model unavailable')
      const bytes = await file.arrayBuffer()
      const size = new DataView(bytes).getUint32(4, true)
      return { bytes, header: JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 8, size))), at: 8 + size }
    }
    let house = await get()
    // Never keep a stored copy that is not the house this release expects.
    if (house.header.hash !== hash) house = await get({ cache: 'reload' })
    if (house.header.hash !== hash) throw Error('Incomplete model')
    return house
  })()
  download.catch(() => (download = null))
  return download
}
const inflate = async (bytes) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
async function model() {
  let { bytes, header, at } = await preload()
  // The unpacked copy lives on the graphics card from here on.
  download = null
  const parts = await Promise.all(header.parts.map((n) => inflate(new Uint8Array(bytes, (at += n) - n, n))))
  const { verts, indices } = header
  if (parts.length !== 16 || parts[0].length !== verts || parts[13].length !== indices) throw Error('Incomplete model')
  const records = new Uint8Array(verts * 14)
  const positions = new Int16Array(records.buffer)
  for (let k = 0; k < 3; k++) {
    const low = parts[k * 2],
      high = parts[k * 2 + 1]
    for (let i = 0, o = k, v = 0; i < verts; i++, o += 7) {
      const z = low[i] | (high[i] << 8)
      positions[o] = v += (z >>> 1) ^ -(z & 1)
    }
  }
  for (let k = 6; k < 13; k++) {
    const plane = parts[k]
    for (let i = 0, o = k, v = 0; i < verts; i++, o += 14) records[o] = v += plane[i]
  }
  const elements = new Uint16Array(indices)
  const [low, high, top] = parts.slice(13)
  for (let i = 0; i < indices; i++) {
    const z = low[i] | (high[i] << 8) | (top[i] << 16)
    elements[i] = ((z >>> 1) ^ -(z & 1)) + (i < 6 ? 0 : elements[i - 6])
  }
  return { header, records, elements }
}
function upload(gl, { header, records, elements }) {
  const vertices = gl.createBuffer(),
    order = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices)
  gl.bufferData(gl.ARRAY_BUFFER, records, gl.STATIC_DRAW)
  let base = 0,
    offset = 0
  const groups = header.groups.map(({ verts, count, box, glass }) => {
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    for (const [id, components, type, norm, start] of [
      [0, 3, gl.SHORT, false, 0],
      [1, 3, gl.BYTE, true, 6],
      [2, 3, gl.UNSIGNED_BYTE, true, 9],
      [3, 1, gl.UNSIGNED_BYTE, false, 12],
    ]) {
      gl.enableVertexAttribArray(id)
      gl.vertexAttribPointer(id, components, type, norm, 14, base * 14 + start)
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order)
    const low = [box[0] / 1000 + 27, box[1] / 1000 + 20, box[2] / 1000]
    const high = [box[3] / 1000 + 27, box[4] / 1000 + 20, box[5] / 1000]
    const group = { vao, count, offset: offset * 2, glass, low, high, views: [{ seen: -9 }, { seen: -9 }] }
    base += verts
    offset += count
    return group
  })
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, elements, gl.STATIC_DRAW)
  gl.bindVertexArray(null)
  return groups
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
  // Compile while the model is still arriving.
  const shaders = Promise.all(['/surface.glsl', '/glass.glsl'].map((path) => fetch(path).then((r) => r.text()))).then(
    ([body, glass]) => [compile(gl, [vertexSource, fragmentSource(body, glass)]), compile(gl, probeSource)],
  )
  const [house, programs, atlas] = await Promise.all([
    model(),
    shaders,
    fetch('/estate.jpg')
      .then((r) => r.blob())
      .then((blob) => createImageBitmap(blob)),
  ])
  // The identity of the mesh the GPU must also have loaded.
  const meshId = house.header.hash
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
  const groups = upload(gl, house)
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
    const reflect = x > 16 && x < 41 && y > 12 && y < 31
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
        // While moving, the water reflects the pool hall itself and not the rooms beyond it.
        if (pass && !complete && (high[0] < 17 || low[0] > 40.6 || high[1] < 12.7 || low[1] > 30)) continue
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
        gl.drawElements(gl.TRIANGLES, group.count, gl.UNSIGNED_SHORT, group.offset)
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
  return Object.assign(draw, { meshId })
}
