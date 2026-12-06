/**
 * 光球呼吸的动画数学与两个渲染后端。
 *
 * 时间轴（秒）：0–3 扩张（吸气）→ 3–4 保持最亮（停留）→ 4–8 收缩回稳（呼气），8 秒一个循环。
 * 优先 WebGL 片元着色器做涟漪与光晕；WebGL 不可用或上下文丢失时由 Canvas 2D 径向渐变降级。
 */

/** 一个循环的时长，与 `pose` 内的分段边界保持一致。 */
export const CYCLE_SECONDS = 8

export type BreathPhase = {
  key: 'inhale' | 'hold' | 'exhale'
  label: string
  start: number
  end: number
}

/** 界面展示用的呼吸阶段，边界与 `pose` 的分段一致。 */
export const BREATH_PHASES: readonly BreathPhase[] = [
  { key: 'inhale', label: '吸气', start: 0, end: 3 },
  { key: 'hold', label: '停留', start: 3, end: 4 },
  { key: 'exhale', label: '呼气', start: 4, end: CYCLE_SECONDS },
]

/** 取当前呼吸阶段；`seconds` 为从练习起点累计的秒数。 */
export function phaseAt(seconds: number): { phase: BreathPhase; index: number } {
  const cycle = seconds % CYCLE_SECONDS
  const index = Math.max(
    0,
    BREATH_PHASES.findIndex((phase) => cycle < phase.end),
  )
  return { phase: BREATH_PHASES[index] ?? BREATH_PHASES[0], index }
}

/** 光球配色（RGB 0–255）。同一份数值同时供片元着色器与 2D 降级使用。 */
export const CHANNELS = {
  base: [66, 97, 132] as const,
  core: [61, 143, 219] as const,
  body: [123, 187, 222] as const,
  mist: [149, 194, 220] as const,
  crest: [182, 225, 246] as const,
  trough: [62, 128, 191] as const,
}

/** 光球姿态：扩张程度、外扩波前沿、内收波前沿、外推强度、内拉强度。 */
export type Pose = readonly [extent: number, outward: number, inward: number, push: number, pull: number]

export type Render = (width: number, height: number, pose: Pose) => void

const smooth = (low: number, high: number, value: number) => {
  const t = Math.max(0, Math.min(1, (value - low) / (high - low)))
  return t * t * (3 - 2 * t)
}
const mix = (from: number, to: number, t: number) => from + (to - from) * t

/** 由累计秒数得到光球姿态；波形参数保持原设计不变。 */
export function pose(seconds: number): Pose {
  const cycle = seconds % CYCLE_SECONDS
  const size =
    cycle < 3
      ? mix(0.44, 0.99, smooth(0, 3, cycle))
      : cycle < 4
        ? 0.99
        : mix(0.99, 0.44, smooth(4, 8, cycle))
  const outward = Math.min(1.12, 0.05 + 0.29 * cycle)
  const inward = mix(1.02, 0.08, smooth(4, 8, cycle))
  const push = smooth(0, 0.35, cycle) * (1 - smooth(3.2, 4, cycle))
  const pull = smooth(4, 4.65, cycle) * (1 - smooth(7.15, 8, cycle))
  return [size, outward, inward, push, pull]
}

const VERTEX_SOURCE = `attribute vec2 xy;
void main(){gl_Position=vec4(xy,0.,1.);}`

const paletteDeclarations = (Object.entries(CHANNELS) as Array<[string, readonly number[]]>)
  .map(
    ([key, color]) =>
      `const vec3 ${key}=vec3(${color.map((x) => (x / 255).toFixed(6)).join(',')});`,
  )
  .join('\n')

const FRAGMENT_SOURCE = `
precision mediump float;
uniform vec2 viewport;
uniform vec4 motion;
uniform float pull;
${paletteDeclarations}
float packet(float d,float width){
 float z=d/width;
 return cos(d*34.)*exp(-z*z);
}
void main(){
 float unit=min(viewport.x,viewport.y)*.5;
 vec2 p=(gl_FragCoord.xy-vec2(viewport.x*.5,viewport.y*.535))/unit;
 float r=length(p);
 float extent=motion.x;
 float wave=(motion.w*packet(r-motion.y,.19)
             +pull*packet(r-motion.z,.19))*smoothstep(.025,.18,r);
 float q=max(0.,r-wave*.052)/extent;
 float veil=1.-smoothstep(.31,1.23,q);
 vec3 blue=mix(core,body,smoothstep(.08,.61,q));
 blue=mix(blue,mist,smoothstep(.56,1.12,q));
 blue=mix(blue,wave>=0.?crest:trough,abs(wave)*.52);
 gl_FragColor=vec4(mix(base,blue,veil*.91),1.);
}`

/** WebGL 后端；初始化失败时抛错，由调用方降级到 2D。 */
export function createWebGLRenderer(canvas: HTMLCanvasElement): Render {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false })
  if (!gl) throw new Error('WebGL 不可用')

  const compile = (type: number, source: string): WebGLShader => {
    const shader = gl.createShader(type)
    if (!shader) throw new Error('无法创建着色器')
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader) ?? '着色器编译失败'
      gl.deleteShader(shader)
      throw new Error(log)
    }
    return shader
  }

  const program = gl.createProgram()
  if (!program) throw new Error('无法创建着色器程序')
  const vertexShader = compile(gl.VERTEX_SHADER, VERTEX_SOURCE)
  const fragmentShader = compile(gl.FRAGMENT_SHADER, FRAGMENT_SOURCE)
  gl.attachShader(program, vertexShader)
  gl.attachShader(program, fragmentShader)
  gl.linkProgram(program)
  gl.deleteShader(vertexShader)
  gl.deleteShader(fragmentShader)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? '着色器程序链接失败')
  }
  gl.useProgram(program)

  const buffer = gl.createBuffer()
  const location = gl.getAttribLocation(program, 'xy')
  if (!buffer || location < 0) throw new Error('顶点缓冲初始化失败')
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(location)
  gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0)

  const viewport = gl.getUniformLocation(program, 'viewport')
  const motion = gl.getUniformLocation(program, 'motion')
  const pull = gl.getUniformLocation(program, 'pull')
  if (!viewport || !motion || !pull) throw new Error('着色器 uniform 缺失')

  return (width, height, [extent, outward, inward, push, drawIn]) => {
    gl.viewport(0, 0, width, height)
    gl.uniform2f(viewport, width, height)
    gl.uniform4f(motion, extent, outward, inward, push)
    gl.uniform1f(pull, drawIn)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

/** Canvas 2D 后端：同样的波形换算成 151 段径向渐变，作为 WebGL 的降级路径。 */
export function createCanvas2DRenderer(canvas: HTMLCanvasElement): Render {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D 不可用')
  const packet = (distance: number) =>
    Math.cos(distance * 34) * Math.exp(-((distance / 0.19) ** 2))

  return (width, height, [extent, outward, inward, push, drawIn]) => {
    const unit = Math.min(width, height) * 0.5
    const gradient = ctx.createRadialGradient(
      width * 0.5,
      height * 0.535,
      0,
      width * 0.5,
      height * 0.535,
      unit * 1.25,
    )
    for (let i = 0; i <= 150; i += 1) {
      const r = (i / 150) * 1.25
      const wave =
        (push * packet(r - outward) + drawIn * packet(r - inward)) *
        smooth(0.025, 0.18, r)
      const q = Math.max(0, r - wave * 0.052) / extent
      const veil = (1 - smooth(0.31, 1.23, q)) * 0.91
      const tint = wave >= 0 ? CHANNELS.crest : CHANNELS.trough
      const color = CHANNELS.base.map((base, channel) => {
        const spread = mix(CHANNELS.core[channel], CHANNELS.body[channel], smooth(0.08, 0.61, q))
        const edge = mix(spread, CHANNELS.mist[channel], smooth(0.56, 1.12, q))
        return Math.round(mix(base, mix(edge, tint[channel], Math.abs(wave) * 0.52), veil))
      })
      gradient.addColorStop(i / 150, `rgb(${color.join(',')})`)
    }
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
  }
}
