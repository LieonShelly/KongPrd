import { useEffect, useRef, useState } from 'react'
import type { Route } from './data'

export default function Complete({ card, record, chat, route }: {
  card: boolean; record?: { marks: unknown[] }; chat: boolean; route: Route
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [share, setShare] = useState(false)
  const [saved, setSaved] = useState(!!record)
  useEffect(() => {
    if (card && !dialog.current?.open) dialog.current?.showModal()
    const timer = setTimeout(() => setSaved(false), 1800)
    return () => clearTimeout(timer)
  }, [card])
  return <main><section id="done">
    <dialog ref={dialog} id="awareness-card" aria-labelledby="doneTitle">
      {saved && <div id="saved-feedback" role="status">本次身体记录已保存</div>}
      <div className="finish-halo" aria-hidden="true" />
      <h1 id="doneTitle"><span>恭喜你，</span><span>对自己的身体</span><span>又多了一份觉察。</span></h1>
      <button className="primary" id="awareness-continue" onClick={() => dialog.current?.close()}>继续</button>
    </dialog>
    <h1 id="finish-prompt">接下来，<br/>你想做什么？</h1>
    <div id="finish-actions" className="actions">
      <button className="primary" onClick={() => route(chat ? 'return-body' : 'talk', {
        ...(!chat && { newConversation: true }), ...(share && { bodyRecord: record }),
      })}>{chat ? '继续刚才的对话' : '聊聊刚才的感受'}</button>
      {!!record?.marks?.length && <label id="share-body-label">
        <input type="checkbox" id="share-body" checked={share} onChange={e => setShare(e.target.checked)} /> 将本次身体感受带入对话
      </label>}
      {!chat && <button className="secondary" onClick={() => route('sound')}>听会儿声音</button>}
      <button className="secondary" onClick={() => route('home')}>返回主页</button>
    </div>
    <button id="finish-session" onClick={() => route('end-session')}>结束本次使用</button>
  </section></main>
}
