import { useCallback, useEffect, useRef, useState } from 'react'
import {
  BREATH_PHASES,
  CHANNELS,
  createCanvas2DRenderer,
  createWebGLRenderer,
  phaseAt,
  pose,
  type BreathPhase,
  type Render,
} from './orb'

type BreathOrbProps = {
  /** 是否跟随时间推进；暂停时停在当前帧。 */
  running: boolean
  /** 自增即回到吸气起点，用于「从头开始」。 */
  resetToken: number
  /** 全屏体验时铺满容器，不再保持 4:5 的卡片比例。 */
  expanded?: boolean
}

/** 光球画布 + 当前呼吸阶段，负责动画循环与 WebGL → 2D 降级。 */
export function BreathOrb({ running, resetToken, expanded = false }: BreathOrbProps) {
  const [mode, setMode] = useState<'webgl' | 'canvas2d'>('webgl')
  const [phase, setPhase] = useState<BreathPhase>(BREATH_PHASES[0])
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rendererRef = useRef<Render | null>(null)
  const elapsedRef = useRef(0)
  const phaseIndexRef = useRef(0)

  const paint = useCallback(() => {
    const canvas = canvasRef.current
    const renderer = rendererRef.current
    if (!canvas || !renderer) return
    const scale = Math.min(window.devicePixelRatio || 1, 1.75)
    const width = Math.round(canvas.clientWidth * scale)
    const height = Math.round(canvas.clientHeight * scale)
    if (!width || !height) return
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    renderer(width, height, pose(elapsedRef.current))
  }, [])

  // 渲染后端：WebGL 优先，失败或上下文丢失时换一块画布走 2D。
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let renderer: Render
    if (mode === 'webgl') {
      try {
        renderer = createWebGLRenderer(canvas)
      } catch (error) {
        console.warn('WebGL 光晕初始化失败，降级为 Canvas 2D 渐变：', error)
        setMode('canvas2d')
        return
      }
    } else {
      renderer = createCanvas2DRenderer(canvas)
    }
    rendererRef.current = renderer
    const handleLost = (event: Event) => {
      event.preventDefault()
      setMode('canvas2d')
    }
    canvas.addEventListener('webglcontextlost', handleLost)
    paint()
    window.addEventListener('resize', paint)
    return () => {
      canvas.removeEventListener('webglcontextlost', handleLost)
      window.removeEventListener('resize', paint)
      rendererRef.current = null
    }
  }, [mode, paint])

  // 回到起点：重置计时与阶段，立即重绘第一帧。
  useEffect(() => {
    elapsedRef.current = 0
    phaseIndexRef.current = 0
    setPhase(BREATH_PHASES[0])
    paint()
  }, [resetToken, paint])

  useEffect(() => {
    if (!running) {
      paint()
      return
    }
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      elapsedRef.current += (now - last) / 1000
      last = now
      paint()
      const next = phaseAt(elapsedRef.current)
      if (next.index !== phaseIndexRef.current) {
        phaseIndexRef.current = next.index
        setPhase(next.phase)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running, paint])

  return (
    <div
      className={`breath-stage${expanded ? ' breath-stage--full' : ''}`}
      style={{ background: `rgb(${CHANNELS.base.join(',')})` }}
      role="group"
      aria-label="圆形呼吸光晕：吸气时向外扩张，呼气时向内收缩"
    >
      <canvas key={mode} ref={canvasRef} className="breath-stage__canvas" aria-hidden="true" />
      <div className="breath-stage__hud">
        <span className="breath-stage__phase" aria-live="polite">
          {phase.label}
        </span>
        <span className="breath-stage__hint">跟随光晕的扩张与收缩</span>
      </div>
    </div>
  )
}
