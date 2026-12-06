import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ProtoButton,
  ProtoCard,
  ProtoPage,
  ProtoPill,
  ProtoSection,
} from '../../components/PrototypeKit'
import { BreathOrb } from './BreathOrb'
import { BREATH_PHASES, CHANNELS } from './orb'
import './styles.css'

/**
 * Nylös 光球呼吸：观测光晕节奏能否替代文字与计时器，引导用户跟完一个呼吸循环。
 * 卡片态用于说明，「全屏体验」把光晕提到浏览器全屏或铺满窗口的覆盖层，只留光晕与操作。
 */
export default function NylosBreathCircularPrototype() {
  const [running, setRunning] = useState(true)
  const [resetToken, setResetToken] = useState(0)
  const [expanded, setExpanded] = useState(false)

  // 全屏期间锁住页面滚动；退出全屏（含浏览器 Esc）时恢复。
  useEffect(() => {
    if (!expanded) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeFullscreen()
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [expanded])

  // 浏览器侧退出全屏（Esc 或系统手势）时同步收起覆盖层。
  useEffect(() => {
    const sync = () => setExpanded(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  const enterFullscreen = () => {
    setExpanded(true)
    // iOS Safari 等不支持元素全屏时保留铺满窗口的覆盖层。
    document.body.requestFullscreen?.().catch(() => undefined)
  }

  function closeFullscreen() {
    setExpanded(false)
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined)
    }
  }

  const controls = (fullscreen: boolean) => (
    <div className="breath-controls">
      <ProtoButton
        variant={fullscreen ? 'ghost' : 'primary'}
        onClick={() => setRunning((value) => !value)}
      >
        {running ? '暂停' : '继续'}
      </ProtoButton>
      <ProtoButton
        variant="ghost"
        onClick={() => {
          setResetToken((token) => token + 1)
          setRunning(true)
        }}
      >
        从头开始
      </ProtoButton>
      {fullscreen ? (
        <ProtoButton variant="ghost" onClick={closeFullscreen}>
          退出全屏
        </ProtoButton>
      ) : (
        <ProtoButton variant="ghost" onClick={enterFullscreen}>
          全屏体验
        </ProtoButton>
      )}
    </div>
  )

  return (
    <ProtoPage
      title="光球呼吸"
      subtitle="只靠一团会呼吸的光引导节奏：光晕扩张代表吸气，收缩代表呼气，界面不出现倒计时数字。"
    >
      <ProtoSection
        title="呼吸练习"
        description="点「全屏体验」进入浏览器全屏（不支持的浏览器退化为铺满窗口），按 Esc 或「退出全屏」返回；「暂停」冻结当前光晕，「从头开始」回到吸气起点。"
      >
        <BreathOrb running={running} resetToken={resetToken} />
        {controls(false)}
        {expanded
          ? createPortal(
              <div
                className="breath-practice--full"
                style={{ background: `rgb(${CHANNELS.base.join(',')})` }}
                role="dialog"
                aria-modal="true"
                aria-label="全屏光球呼吸"
              >
                <BreathOrb running={running} resetToken={resetToken} expanded />
                {controls(true)}
              </div>,
              document.body,
            )
          : null}
      </ProtoSection>

      <ProtoSection title="呼吸节奏">
        <ProtoCard title="一个循环 8 秒" meta="吸气 3 秒 · 停留 1 秒 · 呼气 4 秒">
          <ul className="breath-plan">
            {BREATH_PHASES.map((phase) => (
              <li key={phase.key}>
                <ProtoPill tone={phase.key === 'inhale' ? 'accent' : 'neutral'}>
                  {phase.label}
                </ProtoPill>
                <span>
                  {phase.start}–{phase.end} 秒 · {phase.key === 'inhale'
                    ? '光晕外扩到最亮'
                    : phase.key === 'hold'
                      ? '保持最亮，不扩张'
                      : '光晕收缩回稳'}
                </span>
              </li>
            ))}
          </ul>
        </ProtoCard>
      </ProtoSection>

      <ProtoSection title="交互与降级">
        <ProtoCard title="运行时行为">
          <ul className="breath-notes">
            <li>进入页面即自动播放，不依赖点击或手势。</li>
            <li>暂停只冻结动画，不重置循环；继续从当前姿态接着走。</li>
            <li>「全屏体验」优先调用浏览器全屏 API；不支持元素全屏的浏览器退化为铺满窗口的覆盖层。</li>
            <li>全屏态只保留光晕与三个操作，底部按钮兼顾 Home Indicator 安全区；进入全屏从吸气重新开始。</li>
            <li>优先 WebGL 着色器渲染涟漪；WebGL 不可用或上下文丢失时，自动换成 Canvas 2D 径向渐变。</li>
            <li>光晕本身不可点击，所有操作集中在画布下方的按钮。</li>
          </ul>
        </ProtoCard>
      </ProtoSection>
    </ProtoPage>
  )
}
