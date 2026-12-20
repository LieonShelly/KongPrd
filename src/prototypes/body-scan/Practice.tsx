import { useEffect, useRef, useState } from 'react'
import { background, narration, type Voice } from './audio'
import { captionAt } from './timeline'

function clock(time: number) {
  return Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0')
}

export default function Practice({ voice, end, owner, onListen }: {
  voice: Voice; end: () => void; owner: Window; onListen: () => void
}) {
  const track = useRef<HTMLAudioElement>(null)
  const ambient = useRef<HTMLAudioElement>(null)
  const [time, setTime] = useState(0)
  const [paused, setPaused] = useState(false)
  const [error, setError] = useState('')
  const [music, setMusic] = useState(localStorage.getItem('nylos-body-background-v3') !== 'off')
  const { src, duration } = narration[voice]
  useEffect(() => {
    const audio = track.current!
    function suspend(event: MessageEvent) {
      if (event.source === owner.parent && event.data?.type === 'nylos-suspend') setPaused(true)
    }
    owner.addEventListener('message', suspend)
    if (!paused) {
      setError('')
      audio.play().catch(e => {
        if (e.name === 'AbortError') return
        setPaused(true)
        setError('引导加载失败，请重试或结束引导。')
      })
    }
    return () => {
      owner.removeEventListener('message', suspend)
      audio.pause()
    }
  }, [paused, owner])
  useEffect(() => {
    const audio = ambient.current!
    audio.volume = background.volume
    if (!paused && music) {
      if (Number.isFinite(audio.duration)) audio.currentTime = track.current!.currentTime % audio.duration
      audio.play().catch(e => {
        if (e.name !== 'AbortError') setError('背景音暂时无法播放，请关闭后重新开启。')
      })
    }
    return () => audio.pause()
  }, [paused, music])

  return <>
    <main><section id="practice" data-voice={voice}>
      <div className="scan-halo" aria-hidden="true" />
      <p id="cue" aria-live="polite">{captionAt(voice, time)}</p>
    </section></main>
    <footer id="controls">
      <div id="progress-wrap"><progress id="progress" value={time} max={duration} />
        <p id="clock">{clock(time)} / {clock(duration)}</p></div>
      <button id="pause" data-paused={paused ? '' : undefined} onClick={() => setPaused(!paused)}>
        {paused ? error ? '重试播放' : '继续播放' : '暂停'}
      </button>
      <button id="sound" aria-pressed={music} onClick={() => {
        setError('')
        setMusic(!music)
        localStorage.setItem('nylos-body-background-v3', music ? 'off' : 'on')
      }}>{music ? '关闭背景音' : '开启背景音'}</button>
      {error && <p id="soundNote" role="status">{error}</p>}
    </footer>
    <audio onPlaying={onListen} ref={track} src={src}
      onTimeUpdate={e => setTime(e.currentTarget.currentTime)} onEnded={end} />
    <audio ref={ambient} src={background.src} loop />
  </>
}
