import { Link } from 'react-router-dom'
import { prototypes } from '../prototypes/registry'

export function PrototypesPage() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>原型</h1>
          <p>
            每个原型都是一个独立 React 页面。登记信息在 <code>src/prototypes/registry.ts</code>。
          </p>
        </div>
        <span className="count">{prototypes.length} 个</span>
      </header>

      {prototypes.length > 0 ? (
        <div className="prototype-grid">
          {prototypes.map((prototype) => (
            <Link
              key={prototype.slug}
              className="prototype-card"
              to={`/prototypes/${encodeURIComponent(prototype.slug)}`}
            >
              <span className="chip chip--accent">{prototype.slug}</span>
              <h3>{prototype.title}</h3>
              <p>{prototype.summary}</p>
              <div className="prototype-card__foot">
                <span>{prototype.updated || '未标注日期'}</span>
                <span className="prototype-card__go">打开原型 →</span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty">
          还没有登记原型。按 <code>AGENTS.md</code> 的步骤新增后即可出现。
        </div>
      )}
    </div>
  )
}
