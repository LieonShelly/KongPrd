import { useState } from 'react'
import { Link } from 'react-router-dom'
import { docs } from '../lib/docs'
import { statusTone } from '../lib/display'

export function DocsPage() {
  const [keyword, setKeyword] = useState('')

  const normalized = keyword.trim().toLowerCase()
  const filtered = normalized
    ? docs.filter((doc) =>
        [doc.title, doc.path, doc.excerpt, doc.frontmatter.owner, doc.frontmatter.tags?.join(' ')]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(normalized)),
      )
    : docs

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>产品文档</h1>
          <p>
            按更新时间排序。文档正文来自 <code>docs/prd/</code> 下的 Markdown 文件。
          </p>
        </div>
        <span className="count">{docs.length} 篇</span>
      </header>

      <div className="toolbar">
        <input
          className="search"
          type="search"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="搜索标题、负责人、标签或正文摘要"
          aria-label="搜索产品文档"
        />
      </div>

      {filtered.length > 0 ? (
        <div className="doc-list">
          {filtered.map((doc) => (
            <Link key={doc.slug} className="doc-row" to={`/docs/${encodeURIComponent(doc.slug)}`}>
              <div className="doc-row__main">
                <h2>{doc.title}</h2>
                <p>{doc.excerpt || '暂无摘要'}</p>
                <div className="doc-row__meta">
                  <span className={`chip chip--${statusTone(doc.frontmatter.status)}`}>
                    {doc.frontmatter.status ?? '未标注状态'}
                  </span>
                  {doc.frontmatter.owner ? <span>负责人：{doc.frontmatter.owner}</span> : null}
                  {doc.frontmatter.tags?.length ? <span>标签：{doc.frontmatter.tags.join(' / ')}</span> : null}
                </div>
              </div>
              <span className="doc-row__date">{doc.updated || '未标注日期'}</span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty">
          没有匹配的文档。换个关键词，或把新的 Markdown 放进 <code>docs/prd/</code>。
        </div>
      )}
    </div>
  )
}
