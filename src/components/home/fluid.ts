export type RGB = [number, number, number]

export const FLUID_PALETTES: RGB[][] = [
  [
    [0.98, 0.82, 0.23],
    [0.38, 0.75, 0.96],
    [1, 0.58, 0.44],
    [0.52, 0.64, 0.98],
  ],
  [
    [0.36, 0.78, 0.95],
    [0.45, 0.88, 0.74],
    [0.98, 0.84, 0.34],
    [0.64, 0.78, 0.98],
  ],
  [
    [0.99, 0.8, 0.2],
    [1, 0.56, 0.42],
    [0.96, 0.65, 0.82],
    [0.44, 0.76, 0.96],
  ],
]

type PaletteRef = { current: number }
type BurstRef = { current: (() => void) | null }

export function supportsFluid(gl: WebGL2RenderingContext | null): gl is WebGL2RenderingContext {
  if (!gl) return false
  const floatExt = gl.getExtension('EXT_color_buffer_float')
  const halfExt = gl.getExtension('EXT_color_buffer_half_float')
  gl.getExtension('OES_texture_float_linear')
  if (!floatExt && !halfExt) return false
  const texture = gl.createTexture()
  const fbo = gl.createFramebuffer()
  if (!texture || !fbo) return false
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 4, 4, 0, gl.RGBA, gl.HALF_FLOAT, null)
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.deleteFramebuffer(fbo)
  gl.deleteTexture(texture)
  return ok
}

const VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPosition;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
uniform vec2 texelSize;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

const SPLAT = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
out vec4 fragColor;
void main() {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  vec3 base = texture(uTarget, vUv).xyz;
  fragColor = vec4(base + splat, 1.0);
}`

const ADVECTION = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform float dt;
uniform float dissipation;
out vec4 fragColor;
void main() {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
  fragColor = texture(uSource, coord) * dissipation;
}`

const DIVERGENCE = `#version 300 es
precision mediump float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uVelocity;
out vec4 fragColor;
void main() {
  float L = texture(uVelocity, vL).x;
  float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y;
  float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  float div = 0.5 * (R - L + T - B);
  fragColor = vec4(div, 0.0, 0.0, 1.0);
}`

const CURL = `#version 300 es
precision mediump float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uVelocity;
out vec4 fragColor;
void main() {
  float L = texture(uVelocity, vL).y;
  float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x;
  float B = texture(uVelocity, vB).x;
  float vorticity = R - L - T + B;
  fragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}`

const VORTICITY = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;
out vec4 fragColor;
void main() {
  float L = texture(uCurl, vL).x;
  float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x;
  float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 vel = texture(uVelocity, vUv).xy;
  vel += force * dt;
  vel = clamp(vel, -1000.0, 1000.0);
  fragColor = vec4(vel, 0.0, 1.0);
}`

const PRESSURE = `#version 300 es
precision mediump float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
out vec4 fragColor;
void main() {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  float div = texture(uDivergence, vUv).x;
  float pressure = (L + R + B + T - div) * 0.25;
  fragColor = vec4(pressure, 0.0, 0.0, 1.0);
}`

const GRADIENT = `#version 300 es
precision mediump float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
out vec4 fragColor;
void main() {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  vec2 vel = texture(uVelocity, vUv).xy;
  vel.xy -= vec2(R - L, T - B);
  fragColor = vec4(vel, 0.0, 1.0);
}`

const CLEAR = `#version 300 es
precision mediump float;
in vec2 vUv;
uniform sampler2D uTexture;
uniform float value;
out vec4 fragColor;
void main() {
  fragColor = value * texture(uTexture, vUv);
}`

const DISPLAY = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uTexture;
out vec4 fragColor;
void main() {
  vec3 dye = texture(uTexture, vUv).rgb;
  vec3 cream = vec3(0.99608, 0.98824, 0.95686);
  float cL = length(texture(uTexture, vL).rgb);
  float cR = length(texture(uTexture, vR).rgb);
  float cT = length(texture(uTexture, vT).rgb);
  float cB = length(texture(uTexture, vB).rgb);
  vec3 n = normalize(vec3(cR - cL, cT - cB, 0.35));
  float spec = pow(max(dot(n, normalize(vec3(0.35, 0.55, 0.8))), 0.0), 10.0) * 0.14;
  float maxC = max(dye.r, max(dye.g, dye.b));
  vec3 normalizedInk = maxC > 0.001 ? dye / max(maxC, 1.0) : vec3(0.0);
  vec3 pastelInk = mix(normalizedInk, vec3(1.0), 0.14);
  float density = clamp(smoothstep(0.015, 0.95, maxC) * 0.68, 0.0, 0.72);
  vec3 finalCol = mix(cream, pastelInk, density) + vec3(spec * density);
  fragColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
}`

interface Target {
  texture: WebGLTexture
  fbo: WebGLFramebuffer
  width: number
  height: number
  texelSizeX: number
  texelSizeY: number
  attach: (unit: number) => number
}

interface DoubleTarget {
  width: number
  height: number
  texelSizeX: number
  texelSizeY: number
  read: Target
  write: Target
  swap: () => void
}

export function startWebGLFluid(
  canvas: HTMLCanvasElement,
  gl: WebGL2RenderingContext,
  paletteRef: PaletteRef,
  burstRef: BurstRef,
) {
  let frame = 0
  let colorCursor = 0
  const nextColor = (): RGB => {
    const palette = FLUID_PALETTES[paletteRef.current] ?? FLUID_PALETTES[0]
    const color = palette[colorCursor % palette.length]
    colorCursor++
    return color
  }

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return shader
  }

  const program = (fragment: string) => {
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragment))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('WebGL fluid shader link failed:', gl.getProgramInfoLog(prog))
    }
    const uniforms: Record<string, WebGLUniformLocation | null> = {}
    const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) as number
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(prog, i)
      if (info) uniforms[info.name] = gl.getUniformLocation(prog, info.name)
    }
    return { program: prog, uniforms }
  }

  const splatProgram = program(SPLAT)
  const advectionProgram = program(ADVECTION)
  const divergenceProgram = program(DIVERGENCE)
  const curlProgram = program(CURL)
  const vorticityProgram = program(VORTICITY)
  const pressureProgram = program(PRESSURE)
  const gradientProgram = program(GRADIENT)
  const clearProgram = program(CLEAR)
  const displayProgram = program(DISPLAY)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.enableVertexAttribArray(0)

  const blit = (target: Target | null) => {
    if (target === null) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    } else {
      gl.viewport(0, 0, target.width, target.height)
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo)
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0)
  }

  const createTarget = (w: number, h: number, filter: number): Target => {
    gl.activeTexture(gl.TEXTURE0)
    const texture = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null)
    const fbo = gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.viewport(0, 0, w, h)
    gl.clear(gl.COLOR_BUFFER_BIT)
    return {
      texture,
      fbo,
      width: w,
      height: h,
      texelSizeX: 1 / w,
      texelSizeY: 1 / h,
      attach(unit: number) {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, texture)
        return unit
      },
    }
  }

  const createDouble = (w: number, h: number, filter: number): DoubleTarget => {
    let a = createTarget(w, h, filter)
    let b = createTarget(w, h, filter)
    return {
      width: w,
      height: h,
      texelSizeX: a.texelSizeX,
      texelSizeY: a.texelSizeY,
      get read() {
        return a
      },
      get write() {
        return b
      },
      swap() {
        const tmp = a
        a = b
        b = tmp
      },
    }
  }

  let velocity: DoubleTarget
  let dye: DoubleTarget
  let divergence: Target
  let curl: Target
  let pressure: DoubleTarget

  const resolution = (base: number) => {
    const aspect = gl.drawingBufferWidth / Math.max(1, gl.drawingBufferHeight)
    const min = Math.round(base)
    const max = Math.round(base * (aspect >= 1 ? aspect : 1 / aspect))
    return gl.drawingBufferWidth > gl.drawingBufferHeight ? { width: max, height: min } : { width: min, height: max }
  }

  const initTargets = () => {
    const sim = resolution(128)
    const dyeRes = resolution(768)
    velocity = createDouble(sim.width, sim.height, gl.LINEAR)
    dye = createDouble(dyeRes.width, dyeRes.height, gl.LINEAR)
    divergence = createTarget(sim.width, sim.height, gl.NEAREST)
    curl = createTarget(sim.width, sim.height, gl.NEAREST)
    pressure = createDouble(sim.width, sim.height, gl.NEAREST)
  }

  const splat = (x: number, y: number, dx: number, dy: number, color: RGB, radius = 0.0024) => {
    gl.useProgram(splatProgram.program)
    gl.uniform1i(splatProgram.uniforms.uTarget, velocity.read.attach(0))
    gl.uniform1f(splatProgram.uniforms.aspectRatio, canvas.width / Math.max(1, canvas.height))
    gl.uniform2f(splatProgram.uniforms.point, x, y)
    gl.uniform3f(splatProgram.uniforms.color, dx, dy, 0)
    gl.uniform1f(splatProgram.uniforms.radius, radius)
    blit(velocity.write)
    velocity.swap()
    gl.uniform1i(splatProgram.uniforms.uTarget, dye.read.attach(0))
    gl.uniform3f(splatProgram.uniforms.color, color[0], color[1], color[2])
    gl.uniform1f(splatProgram.uniforms.radius, radius * 1.15)
    blit(dye.write)
    dye.swap()
  }

  const burst = (x: number, y: number, count = 6) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4
      const force = 750 + Math.random() * 450
      const color = nextColor()
      splat(x, y, Math.cos(angle) * force, Math.sin(angle) * force, [color[0] * 1.05, color[1] * 1.05, color[2] * 1.05], 0.0032)
    }
  }

  const resize = () => {
    const parent = canvas.parentElement
    if (!parent) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(1, Math.floor(parent.clientWidth * dpr))
    const h = Math.max(1, Math.floor(parent.clientHeight * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      initTargets()
    }
  }

  resize()
  if (!velocity!) initTargets()
  splat(0.14, 0.82, 680, -340, nextColor(), 0.0042)
  splat(0.86, 0.78, -660, -320, nextColor(), 0.0042)
  splat(0.5, 0.14, 240, 520, nextColor(), 0.0038)

  burstRef.current = () => {
    splat(0.22, 0.25, 620, 260, nextColor(), 0.0035)
    splat(0.78, 0.25, -620, 260, nextColor(), 0.0035)
  }

  const pointer = { x: 0.5, y: 0.5, active: false, lastActive: performance.now(), color: nextColor(), steps: 0 }

  const move = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect()
    const x = (clientX - rect.left) / Math.max(1, rect.width)
    const y = 1 - (clientY - rect.top) / Math.max(1, rect.height)
    if (x < 0 || x > 1 || y < 0 || y > 1) return
    if (!pointer.active) {
      pointer.x = x
      pointer.y = y
      pointer.active = true
    }
    const dx = x - pointer.x
    const dy = y - pointer.y
    const dist = Math.hypot(dx, dy)
    if (dist > 0.001) {
      const steps = Math.min(8, Math.max(1, Math.ceil(dist / 0.012)))
      const fx = Math.max(-1350, Math.min(1350, dx * 8500))
      const fy = Math.max(-1350, Math.min(1350, dy * 8500))
      for (let i = 1; i <= steps; i++) {
        splat(pointer.x + (dx * i) / steps, pointer.y + (dy * i) / steps, fx, fy, pointer.color, 0.0019)
      }
      pointer.steps++
      if (pointer.steps > 16) {
        pointer.color = nextColor()
        pointer.steps = 0
      }
    }
    pointer.x = x
    pointer.y = y
    pointer.lastActive = performance.now()
  }

  const onMouse = (event: MouseEvent) => move(event.clientX, event.clientY)
  const onTouch = (event: TouchEvent) => {
    if (event.touches[0]) move(event.touches[0].clientX, event.touches[0].clientY)
  }
  const onClick = (event: MouseEvent) => {
    const rect = canvas.getBoundingClientRect()
    const x = (event.clientX - rect.left) / Math.max(1, rect.width)
    const y = 1 - (event.clientY - rect.top) / Math.max(1, rect.height)
    if (x >= 0 && x <= 1 && y >= 0 && y <= 1) burst(x, y, 6)
  }

  window.addEventListener('resize', resize)
  window.addEventListener('mousemove', onMouse, { passive: true })
  window.addEventListener('touchmove', onTouch, { passive: true })
  window.addEventListener('click', onClick)

  let last = performance.now()
  let lastIdle = performance.now()

  const step = () => {
    const now = performance.now()
    const dt = Math.min((now - last) / 1000, 0.01667)
    last = now

    if (now - pointer.lastActive > 2600 && now - lastIdle > 1900) {
      lastIdle = now
      const x = Math.random() > 0.5 ? 0.12 : 0.88
      const y = 0.22 + Math.random() * 0.56
      splat(x, y, (x < 0.5 ? 1 : -1) * (380 + Math.random() * 220), (Math.random() - 0.5) * 320, nextColor(), 0.0028)
    }

    gl.useProgram(curlProgram.program)
    gl.uniform2f(curlProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY)
    gl.uniform1i(curlProgram.uniforms.uVelocity, velocity.read.attach(0))
    blit(curl)

    gl.useProgram(vorticityProgram.program)
    gl.uniform2f(vorticityProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY)
    gl.uniform1i(vorticityProgram.uniforms.uVelocity, velocity.read.attach(0))
    gl.uniform1i(vorticityProgram.uniforms.uCurl, curl.attach(1))
    gl.uniform1f(vorticityProgram.uniforms.curl, 38)
    gl.uniform1f(vorticityProgram.uniforms.dt, dt)
    blit(velocity.write)
    velocity.swap()

    gl.useProgram(divergenceProgram.program)
    gl.uniform2f(divergenceProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY)
    gl.uniform1i(divergenceProgram.uniforms.uVelocity, velocity.read.attach(0))
    blit(divergence)

    gl.useProgram(clearProgram.program)
    gl.uniform1i(clearProgram.uniforms.uTexture, pressure.read.attach(0))
    gl.uniform1f(clearProgram.uniforms.value, 0.8)
    blit(pressure.write)
    pressure.swap()

    gl.useProgram(pressureProgram.program)
    gl.uniform2f(pressureProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY)
    gl.uniform1i(pressureProgram.uniforms.uDivergence, divergence.attach(0))
    for (let i = 0; i < 16; i++) {
      gl.uniform1i(pressureProgram.uniforms.uPressure, pressure.read.attach(1))
      blit(pressure.write)
      pressure.swap()
    }

    gl.useProgram(gradientProgram.program)
    gl.uniform2f(gradientProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY)
    gl.uniform1i(gradientProgram.uniforms.uPressure, pressure.read.attach(0))
    gl.uniform1i(gradientProgram.uniforms.uVelocity, velocity.read.attach(1))
    blit(velocity.write)
    velocity.swap()

    gl.useProgram(advectionProgram.program)
    gl.uniform2f(advectionProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY)
    gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity.read.attach(0))
    gl.uniform1i(advectionProgram.uniforms.uSource, velocity.read.attach(0))
    gl.uniform1f(advectionProgram.uniforms.dt, dt)
    gl.uniform1f(advectionProgram.uniforms.dissipation, 0.985)
    blit(velocity.write)
    velocity.swap()

    gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity.read.attach(0))
    gl.uniform1i(advectionProgram.uniforms.uSource, dye.read.attach(1))
    gl.uniform1f(advectionProgram.uniforms.dissipation, 0.98)
    blit(dye.write)
    dye.swap()

    gl.useProgram(displayProgram.program)
    gl.uniform2f(displayProgram.uniforms.texelSize, dye.texelSizeX, dye.texelSizeY)
    gl.uniform1i(displayProgram.uniforms.uTexture, dye.read.attach(0))
    blit(null)

    frame = requestAnimationFrame(step)
  }

  frame = requestAnimationFrame(step)

  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', resize)
    window.removeEventListener('mousemove', onMouse)
    window.removeEventListener('touchmove', onTouch)
    window.removeEventListener('click', onClick)
    burstRef.current = null
  }
}

export function startCanvasFluid(canvas: HTMLCanvasElement, paletteRef: PaletteRef, burstRef: BurstRef) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  let width = 0
  let height = 0
  let frame = 0
  let colorCursor = 0
  type Particle = { x: number; y: number; vx: number; vy: number; radius: number; life: number; maxLife: number; rgb: string; spin: number }
  const particles: Particle[] = []

  const nextRgb = () => {
    const palette = FLUID_PALETTES[paletteRef.current] ?? FLUID_PALETTES[0]
    const c = palette[colorCursor % palette.length]
    colorCursor++
    return `${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}`
  }

  const resize = () => {
    const parent = canvas.parentElement
    if (!parent) return
    width = parent.clientWidth
    height = parent.clientHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  const add = (x: number, y: number, vx: number, vy: number, radius = 52) => {
    particles.push({ x, y, vx, vy, radius, life: 1, maxLife: 65, rgb: nextRgb(), spin: (Math.random() - 0.5) * 0.12 })
    if (particles.length > 120) particles.shift()
  }

  const onMove = (event: MouseEvent) => {
    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    if (x >= 0 && x <= width && y >= 0 && y <= height) add(x, y, (Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 2.5, 48)
  }
  const onClick = (event: MouseEvent) => {
    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    if (x < 0 || x > width || y < 0 || y > height) return
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12
      add(x, y, Math.cos(angle) * 4.5, Math.sin(angle) * 4.5, 64)
    }
  }

  burstRef.current = () => {
    for (let i = 0; i < 10; i++) add(width * (0.15 + (i / 9) * 0.7), height * 0.22, (Math.random() - 0.5) * 3, 2.5, 60)
  }

  resize()
  window.addEventListener('resize', resize)
  window.addEventListener('mousemove', onMove, { passive: true })
  window.addEventListener('click', onClick)

  const draw = () => {
    ctx.fillStyle = 'rgba(254, 252, 244, 0.08)'
    ctx.fillRect(0, 0, width, height)
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]
      const cos = Math.cos(p.spin)
      const sin = Math.sin(p.spin)
      const vx = p.vx * cos - p.vy * sin
      const vy = p.vx * sin + p.vy * cos
      p.vx = vx * 0.985
      p.vy = vy * 0.985
      p.x += p.vx
      p.y += p.vy
      p.radius += 0.65
      p.life -= 1 / p.maxLife
      if (p.life <= 0) {
        particles.splice(i, 1)
        continue
      }
      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius)
      gradient.addColorStop(0, `rgba(${p.rgb}, ${p.life * 0.28})`)
      gradient.addColorStop(1, `rgba(${p.rgb}, 0)`)
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
      ctx.fill()
    }
    frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)

  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', resize)
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('click', onClick)
    burstRef.current = null
  }
}
