import { useEffect, useRef, useState } from 'react'
import Guide from './Guide'
import AfterPractice from './AfterPractice'
import BodyRecord from './BodyRecord'
import Practice from './Practice'
import Complete from './Complete'
import type { Route } from './data'
import type { Voice } from './audio'

type Step = 'intro' | 'practice' | 'listen-done' | 'record' | 'done'
type Result = { card: boolean; record?: { marks: unknown[] } }


export default function Scan({ frame, fromChat }: { frame: HTMLIFrameElement; fromChat: boolean }) {
  // 在原页面上下文内发送，外层只接受当前活动页面的消息。
  const owner = frame.contentWindow as Window & { reportScan: (data: object) => void }
  const [chat, setChat] = useState(fromChat)
  const [step, setStep] = useState<Step>('intro')
  const [voice, setVoice] = useState<Voice>(localStorage.getItem('nylos-body-voice') === 'female' ? 'female' : 'male')
  const [result, setResult] = useState<Result>({ card: false })
  const record = useRef<HTMLIFrameElement>(null)
  const listened = useRef(false)
  const route: Route = (route, payload = {}) => owner.reportScan({ type: 'nylos-route', route, payload })

  useEffect(() => {
    owner.reportScan({ type: 'nylos-feature-state', nav: 'home', immersive: true,
      sky: step === 'practice' ? 'body-breathing' : 'static' })
    if (step === 'done' && result.card) owner.reportScan({ type: 'nylos-completed' })
    function receive(event: MessageEvent) {
      const data = event.data
      if (event.source === owner.parent && data?.type === 'nylos-navigate') {
        setChat(!!data.payload?.fromChat)
        listened.current = false
        setStep('intro')
      }
      if (step !== 'record' || event.source !== record.current?.contentWindow) return
      if (data === 'nylos-body-back') setStep('intro')
      else if (data === 'nylos-body-empty' || data === 'nylos-body-discard' ||
        data?.type === 'nylos-body-discard' || data?.type === 'nylos-body-draft') {
        setResult({ card: !!(data.record || data.hasAwareness || listened.current), record: data.record })
        setStep('done')
      }
    }
    owner.addEventListener('message', receive)
    return () => owner.removeEventListener('message', receive)
  }, [owner, step, result.card])

  return <>
    {step !== 'record' && step !== 'done' && <header>
      <button id="bridge-back" onClick={() => step === 'intro' ? route('return-body') : setStep('intro')}>
        <svg className="ui-sign ui-sign-back" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg> 返回
      </button>
      <span>nylös / 身体扫描</span>
      <button id="exit" hidden={step !== 'practice'} onClick={() => setStep('listen-done')}>结束引导</button>
    </header>}
    {step === 'intro' && <Guide voice={voice} setVoice={setVoice} start={() => {
      setStep('practice')
    }} record={() => setStep('record')} />}
    {step === 'practice' && <Practice voice={voice} owner={owner} onListen={() => { listened.current = true }} end={() => setStep('listen-done')} />}
    {step === 'listen-done' && <AfterPractice record={() => setStep('record')} finish={() => {
      setResult({ card: listened.current })
      setStep('done')
    }} />}
    {step === 'record' && <BodyRecord ref={record} />}
    {step === 'done' && <Complete {...result} chat={chat} route={route} />}
  </>
}
