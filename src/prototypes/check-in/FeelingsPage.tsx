import { useRef, useState, type CSSProperties } from 'react'
import { category, extras, groups, orbInk, rgb } from './data'

export default function FeelingsPage({ back, save }: { back: () => void, save: (words: string[]) => void }) {
  const [active, open] = useState(-1)
  const [words, select] = useState<string[]>([])
  const [draft, write] = useState('')
  const [editing, edit] = useState('')
  const intent = useRef(new Set<string>())
  const start = useRef(0)
  const input = useRef<HTMLInputElement>(null)
  const tray = useRef<HTMLDivElement>(null)
  const overview = active < 0
  const labels = overview ? groups.slice(0,4).map(g => g[0]) : [groups[active][0], ...groups[active][1].split(' ')]
  const text = draft.trim()
  const pending = [...new Set([...words.filter(w => w !== editing), text].filter(Boolean))]

  function update(next: string[]) {
    select(next)
    requestAnimationFrame(() => tray.current?.scrollTo({left: tray.current.scrollWidth}))
  }
  function toggle(w: string) {
    if (groups.slice(0,4).some(g => g[0] === w)) intent.current.add(w)
    update(words.includes(w) ? words.filter(t => t !== w) : [...words,w])
  }
  function commit() {
    if (text && groups.slice(0,4).some(g => g[0] === text)) intent.current.add(text)
    update(pending)
    edit('')
    write('')
    input.current?.blur()
  }
  return <>
    <button className="ci-back" aria-label="返回" onClick={() => overview ? back() : open(-1)}>‹</button>
    <h2>此刻，你有什么感受？</h2>
    <div className="ci-field" onTouchStart={e => { start.current = e.touches[0].clientX }}
      onTouchEnd={e => {
        const dx = start.current - e.changedTouches[0].clientX
        if (!overview && Math.abs(dx)>40) open(Math.max(0,Math.min(3,active+Math.sign(dx))))
      }}>
      {labels.map((w,i) => <button key={w} className={overview ? 'ci-parent' : 'ci-group'}
        style={{'--tone':rgb(w),'--ink':orbInk[category(w)],'--i':i} as CSSProperties}
        aria-pressed={words.includes(w)} onClick={() => {
          if (!overview || !intent.current.has(w)) toggle(w)
          if (overview) open(i)
        }}><span>{w}</span></button>)}
      {!overview && <div className="ci-dots">{groups.slice(0,4).map(([name],i) =>
        <button key={name} aria-label={'浏览'+name} aria-pressed={i===active} onClick={() => open(i)}>●</button>)}</div>}
    </div>
    <div className="ci-tray" ref={tray}>{words.filter(w => !extras.includes(w)).map(w => {
      const i = category(w)
      return <button key={w} style={{'--tag':groups[i][3],'--base':groups[i][4]} as CSSProperties}
        onClick={() => {
          if (i !== 5) return toggle(w)
          edit(w)
          write(w)
          input.current?.focus()
        }}>{w}</button>
    })}</div>
    <div className="ci-extras">{extras.map(w => <button key={w} aria-pressed={words.includes(w)} onClick={() => toggle(w)}>{w}</button>)}</div>
    <form onSubmit={e => { e.preventDefault(); commit() }}>
      <input ref={input} placeholder="写下自己的感受" value={draft} onChange={e => write(e.target.value)}
        onFocus={e => e.target.scrollIntoView({block:'center'})} />
      {editing && <button type="button" onClick={() => {toggle(editing); edit(''); write('')}}>删除</button>}
      {(editing || text) && <button>{editing ? '完成' : '添加'}</button>}
    </form>
    <button className="ci-save" disabled={!pending.length} onClick={() => save(pending)}>记录并继续</button>
    <button onClick={() => save([])}>暂时跳过</button>
  </>
}
