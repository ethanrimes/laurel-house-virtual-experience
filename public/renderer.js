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

// Convert packed 13-byte UE records to a 14-byte GPU stride. Sort small spatial
// batches for field-of-view culling on mobile and integrated graphics.
function mesh(gl, bytes) {
  const [count, n] = new Uint32Array(bytes, 0, 2)
  if (bytes.byteLength !== 8 + 13 * count + 4 * n) throw Error('Incomplete model')
  const source = new Uint8Array(bytes, 8)
  const records = new Uint8Array(count * 14)
  for (let i = 0; i < count; i++) {
    for (let k = 0; k < 13; k++) records[i * 14 + k] = source[i * 13 + k]
  }
  const positions = new Int16Array(records.buffer)
  const indices = new Uint32Array(bytes.slice(8 + 13 * count))
  const groups = new Map()
  const keys = new Uint16Array(n / 3)
  for (let i = 0; i < n; i += 3) {
    const j = indices[i] * 7
    const x = Math.floor((positions[j] + 27000) / 3500)
    const y = Math.floor((positions[j + 1] + 20000) / 3500)
    // Clear glass is drawn last, over everything behind it.
    const glass = records[indices[i] * 14 + 12] === 22
    const key = (x + 4) * 32 + y + 4 + (glass ? 32768 : 0)
    if (!groups.has(key)) groups.set(key, { x: x * 3.5 + 1.75, y: y * 3.5 + 1.75, count: 0, glass })
    groups.get(key).count += 3
    keys[i / 3] = key
  }
  let cursor = 0
  for (const group of groups.values()) {
    group.offset = cursor
    group.next = cursor
    cursor += group.count
  }
  const elements = new Uint32Array(n)
  for (let i = 0; i < n; i += 3) {
    const group = groups.get(keys[i / 3])
    elements[group.next++] = indices[i]
    elements[group.next++] = indices[i + 1]
    elements[group.next++] = indices[i + 2]
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, records, gl.STATIC_DRAW)
  for (const [id, components, type, norm, offset] of [
    [0, 3, gl.SHORT, false, 0],
    [1, 3, gl.BYTE, true, 6],
    [2, 3, gl.UNSIGNED_BYTE, true, 9],
    [3, 1, gl.UNSIGNED_BYTE, false, 12],
  ]) {
    gl.enableVertexAttribArray(id)
    gl.vertexAttribPointer(id, components, type, norm, 14, offset)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, elements, gl.STATIC_DRAW)
  return [...groups.values()].sort((a, b) => a.glass - b.glass)
}
async function model() {
  const file = await fetch('/house.lh', { cache: 'no-store' })
  if (!file.ok) throw Error('Model unavailable')
  return new Response(file.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}

export async function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance',
  })
  if (!gl) throw Error('Enable WebGL 2 to walk through the house.')
  const [bytes, body, glass, atlas] = await Promise.all([
    model(),
    fetch('/surface.glsl').then((r) => r.text()),
    fetch('/glass.glsl').then((r) => r.text()),
    fetch('/estate.jpg')
      .then((r) => r.blob())
      .then((blob) => createImageBitmap(blob)),
  ])
  // Compare the *uncompressed* mesh consumed by both rendering paths.
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  const meshId = Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('')
  const program = gl.createProgram()
  for (const [kind, src] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource(body, glass)],
  ]) {
    const shader = gl.createShader(kind)
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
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
  const groups = mesh(gl, bytes)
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
    rh = 0
  function draw({ x, y, yaw, pitch, fov, height }, time, quality) {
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
      let clear = false
      for (const group of groups) {
        if (group.glass && pass) continue
        const a = group.x - x,
          b = group.y - y
        const z = dx * a + dy * b
        // Include the full 54 m galleries. A tilted view can see nearby
        // floor and ceiling groups to either side of the horizontal frustum.
        const maxDepth = z * c + Math.abs(s) * 9 + 3.5
        if (maxDepth < 0 || Math.abs(-dy * a + dx * b) > maxDepth / fx + 3.5) continue
        if (group.glass && !clear) {
          clear = true
          gl.enable(gl.BLEND)
          gl.depthMask(false)
        }
        gl.drawElements(gl.TRIANGLES, group.count, gl.UNSIGNED_INT, group.offset * 4)
      }
      gl.disable(gl.BLEND)
      gl.depthMask(true)
    }
  }
  return Object.assign(draw, { meshId })
}
