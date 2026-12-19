import { narration, type Voice } from './audio'

export default function Guide({ voice, setVoice, start, record }: {
  voice: Voice; setVoice: (voice: Voice) => void; start: () => void; record: () => void
}) {
  const seconds = Math.floor(narration[voice].duration)
  return <main><section id="intro">
      <h1>身体扫描</h1><p>将注意力聚焦在此刻，增强与自己身体的连接感。</p>
      <p id="voice-duration">真人语音引导 · {Math.floor(seconds / 60)}分{seconds % 60}秒</p>
      <fieldset className="voice-choice" aria-label="选择真人声线">
        {(['male', 'female'] as const).map(value => <label key={value}>
          <input type="radio" name="body-voice" value={value} checked={voice === value} onChange={() => {
            setVoice(value)
            localStorage.setItem('nylos-body-voice', value)
          }} /><span>{value === 'male' ? '男声' : '女声'}</span>
        </label>)}
      </fieldset>
      <p id="light-demo-note">草稿 · 字幕时间与界面仍在调整</p>
      <div className="actions"><button className="primary" id="start" onClick={start}>开始语音引导</button></div>
      <button id="skip-intro" onClick={record}>跳过引导，直接记录</button>
    </section></main>
}
