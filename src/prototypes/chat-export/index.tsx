import { useRef, useState } from 'react'
import { ProtoPill } from '../../components/PrototypeKit'
import { session, sessions, shareTargets } from './data'
import './styles.css'

type Phase = 'idle' | 'generating' | 'share'
type View = 'detail' | 'list'

export default function ChatExport() {
  const [view, setView] = useState<View>('detail')
  const [internal, setInternal] = useState(true)
  const [empty, setEmpty] = useState(false)
  const [fail, setFail] = useState(false)
  const [menu, setMenu] = useState(false)
  const [phase, setPhase] = useState<Phase>('idle')
  const [toast, setToast] = useState('')
  const [batch, setBatch] = useState<string[] | null>(null)
  const [selecting, setSelecting] = useState(false)
  const [picked, setPicked] = useState<string[]>([])
  const timer = useRef<number | null>(null)

  const messages = empty ? [] : session.messages
  const stamp = '20261231-1030'
  const files = batch
    ? [`chat-export_batch_${stamp}.json`, `chat-export_batch_${stamp}.md`]
    : [`chat-export_${session.id.slice(5, 13)}_${stamp}.json`, `chat-export_${session.id.slice(5, 13)}_${stamp}.md`]

  function flash(text: string) {
    setToast(text)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(''), 2000)
  }

  function startExport(ids?: string[]) {
    if (ids) {
      if (ids.length > 20) {
        flash('最多选择 20 个会话')
        return
      }
      setBatch(ids)
    } else {
      setBatch(null)
      if (!messages.length) {
        flash('暂无可导出的聊天记录')
        return
      }
    }
    setPhase('generating')
    window.setTimeout(() => {
      if (fail) {
        setPhase('idle')
        flash('导出失败，请重试')
      } else {
        setPhase('share')
      }
    }, 700)
  }

  function pickShare(target: string) {
    setPhase('idle')
    setBatch(null)
    setSelecting(false)
    setPicked([])
    flash(`已通过${target}分享`)
  }

  function cancelShare() {
    setPhase('idle')
    setBatch(null)
    setSelecting(false)
    setPicked([])
  }

  function togglePick(id: string) {
    setPicked(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  return (
    <div className="ce">
      <header className="ce-nav">
        <button
          type="button"
          className="ce-nav__btn"
          aria-label={view === 'detail' ? '返回我的对话' : '返回'}
          onClick={() => {
            if (selecting) {
              setSelecting(false)
              setPicked([])
              return
            }
            setView(view === 'detail' ? 'list' : 'detail')
            setMenu(false)
          }}
        >
          ‹
        </button>
        <span className="ce-nav__title">{view === 'detail' ? '对话' : '我的对话'}</span>
        {view === 'detail' ? (
          <button type="button" className="ce-nav__btn" aria-label="更多" onClick={() => setMenu(true)}>
            ⋯
          </button>
        ) : (
          <button
            type="button"
            className="ce-nav__btn ce-nav__text"
            onClick={() => {
              setSelecting(!selecting)
              setPicked([])
            }}
          >
            {selecting ? '取消' : '选择'}
          </button>
        )}
      </header>

      <div className="ce-demo">
        <span className="ce-demo__label">演示控制</span>
        <label>
          <input type="checkbox" checked={internal} onChange={e => setInternal(e.target.checked)} />
          内部构建
        </label>
        <label>
          <input type="checkbox" checked={empty} onChange={e => setEmpty(e.target.checked)} />
          空会话
        </label>
        <label>
          <input type="checkbox" checked={fail} onChange={e => setFail(e.target.checked)} />
          模拟失败
        </label>
      </div>

      {view === 'detail' ? (
        <div className="ce-body">
          <div className="ce-meta">
            <h2>{session.title}</h2>
            <p>
              {session.entryMode} · {session.time} · <ProtoPill tone={session.status === '已完成' ? 'success' : 'neutral'}>{session.status}</ProtoPill>
            </p>
          </div>
          {messages.length ? (
            messages.map(m => (
              <div key={m.id} className={`ce-msg ce-msg--${m.role}`}>
                <p>{m.content}</p>
                <time>{m.time}</time>
              </div>
            ))
          ) : (
            <div className="ce-empty">
              <p>还没有对话</p>
              <span>开始聊一句，记录会出现在这里。</span>
            </div>
          )}
        </div>
      ) : (
        <div className="ce-body ce-list">
          {sessions.map(s => (
            <button
              key={s.id}
              type="button"
              className={`ce-item${selecting ? ' is-selecting' : ''}`}
              onClick={() => {
                if (selecting) togglePick(s.id)
                else setView('detail')
              }}
            >
              {selecting ? <span className={`ce-check${picked.includes(s.id) ? ' is-on' : ''}`}>{picked.includes(s.id) ? '✓' : ''}</span> : null}
              <span className="ce-item__main">
                <strong>{s.title}</strong>
                <small>
                  {s.entryMode} · {s.time}
                </small>
              </span>
            </button>
          ))}
        </div>
      )}

      {selecting ? (
        <div className="ce-actionbar">
          <button
            type="button"
            className="ce-primary"
            disabled={!picked.length}
            onClick={() => {
              if (picked.length > 20) {
                flash('最多选择 20 个会话')
                return
              }
              startExport(picked)
            }}
          >
            导出{picked.length ? `（${picked.length}）` : ''}
          </button>
        </div>
      ) : null}

      {menu ? (
        <div className="ce-sheet" role="dialog" aria-label="更多操作">
          <button type="button" className="ce-sheet__item" onClick={() => setMenu(false)}>
            重命名
          </button>
          <button type="button" className="ce-sheet__item" onClick={() => setMenu(false)}>
            删除
          </button>
          {internal ? (
            <button
              type="button"
              className="ce-sheet__item ce-sheet__item--accent"
              onClick={() => {
                setMenu(false)
                startExport()
              }}
            >
              导出记录
            </button>
          ) : null}
          <button type="button" className="ce-sheet__item ce-sheet__item--cancel" onClick={() => setMenu(false)}>
            取消
          </button>
        </div>
      ) : null}

      {menu || phase === 'share' ? <div className="ce-mask" onClick={() => (phase === 'share' ? cancelShare() : setMenu(false))} /> : null}

      {phase === 'generating' ? (
        <div className="ce-loading">
          <span className="ce-spinner" />
          <p>正在生成导出文件…</p>
        </div>
      ) : null}

      {phase === 'share' ? (
        <div className="ce-sheet ce-share" role="dialog" aria-label="分享导出文件">
          <p className="ce-share__title">{batch ? `已生成 ${batch.length} 个会话的导出文件` : '已生成导出文件'}</p>
          <ul className="ce-share__files">
            {files.map(f => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <div className="ce-share__grid">
            {shareTargets.map(t => (
              <button key={t} type="button" className="ce-share__target" onClick={() => pickShare(t)}>
                <span className="ce-share__icon" aria-hidden="true">⇪</span>
                {t}
              </button>
            ))}
          </div>
          <button type="button" className="ce-sheet__item ce-sheet__item--cancel" onClick={cancelShare}>
            取消
          </button>
        </div>
      ) : null}

      {toast ? <div className="ce-toast">{toast}</div> : null}
    </div>
  )
}
