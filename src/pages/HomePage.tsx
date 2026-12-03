import { Link } from 'react-router-dom'
import { docs } from '../lib/docs'
import { statusTone } from '../lib/display'
import { prototypes } from '../prototypes/registry'

export function HomePage() {
  const recentDocs = docs.slice(0, 5)
  const latest = docs[0]?.updated

  return (
    <div className="page">
      <section className="hero">
        <span className="chip chip--accent">产品团队共用</span>
        <h1 className="hero-title">产品文档与原型，一处维护，处处同步</h1>
        <p className="hero-desc">
          PRD 直接写成 Markdown，原型直接用 React 页面。产品同事更新后提交，研发执行一次
          <code>git pull</code> 就能拿到最新版本，不再重复传文件。
        </p>
        <div className="hero-actions">
          <Link className="btn btn--primary" to="/docs">
            浏览产品文档
          </Link>
          <Link className="btn btn--ghost" to="/prototypes">
            打开原型
          </Link>
        </div>
      </section>

      <section className="stat-grid" aria-label="仓库概览">
        <div className="stat-card">
          <span className="stat-value">{docs.length}</span>
          <span className="stat-label">篇产品文档</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{prototypes.length}</span>
          <span className="stat-label">个可交互原型</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{latest ?? '—'}</span>
          <span className="stat-label">最近更新</span>
        </div>
      </section>

      <section>
        <div className="section-head">
          <h2>最近更新</h2>
          <Link className="section-link" to="/docs">
            全部文档 →
          </Link>
        </div>
        {recentDocs.length > 0 ? (
          <div className="recent-list">
            {recentDocs.map((doc) => (
              <Link key={doc.slug} className="recent-item" to={`/docs/${encodeURIComponent(doc.slug)}`}>
                <span className="recent-item__title">{doc.title}</span>
                <span className={`chip chip--${statusTone(doc.frontmatter.status)}`}>
                  {doc.frontmatter.status ?? '未标注状态'}
                </span>
                <span className="recent-item__date">{doc.updated || '未标注日期'}</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty">
            还没有文档。把 Markdown 放进 <code>docs/prd/</code> 即可自动出现。
          </div>
        )}
      </section>

      <section>
        <div className="section-head">
          <h2>原型入口</h2>
          <Link className="section-link" to="/prototypes">
            全部原型 →
          </Link>
        </div>
        <div className="prototype-grid">
          {prototypes.map((prototype) => (
            <Link
              key={prototype.slug}
              className="prototype-card"
              to={`/prototypes/${encodeURIComponent(prototype.slug)}`}
            >
              <h3>{prototype.title}</h3>
              <p>{prototype.summary}</p>
              <span className="prototype-card__go">打开原型 →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="howto">
        <h2>怎么用</h2>
        <div className="howto-grid">
          <div>
            <span className="howto-step">1</span>
            <h3>拉取最新内容</h3>
            <p>在仓库目录执行 <code>git pull</code>，拿到产品同事刚提交的文档与原型。</p>
          </div>
          <div>
            <span className="howto-step">2</span>
            <h3>改文档或让 AI 写原型</h3>
            <p>PRD 放到 <code>docs/prd/</code>；原型按 <code>AGENTS.md</code> 的约束新增 React 页面。</p>
          </div>
          <div>
            <span className="howto-step">3</span>
            <h3>本地预览后提交</h3>
            <p>运行 <code>npm run dev</code> 预览，确认无误后 commit 并 push。</p>
          </div>
        </div>
      </section>
    </div>
  )
}
