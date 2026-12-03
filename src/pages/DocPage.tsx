import { Link, useParams } from 'react-router-dom'
import { Markdown } from '../components/Markdown'
import { attachmentsFor, getDoc } from '../lib/docs'
import { statusTone } from '../lib/display'

const ASSET_LABEL: Record<string, string> = {
  pdf: 'PDF 文件',
  html: 'HTML 原型',
  image: '图片',
  other: '附件',
}

export function DocPage() {
  const params = useParams()
  const rawSlug = params['*'] ?? ''
  const doc = getDoc(rawSlug)

  if (!doc) {
    return (
      <div className="page">
        <div className="notice">
          <h2>没有找到这篇文档</h2>
          <p>
            链接可能已过期，或文件已被移动。当前路径：<code>{rawSlug}</code>
          </p>
          <Link className="btn btn--primary" to="/docs">
            返回文档列表
          </Link>
        </div>
      </div>
    )
  }

  const attachments = attachmentsFor(doc)

  return (
    <div className="page page--doc">
      <nav className="breadcrumb" aria-label="面包屑">
        <Link to="/docs">产品文档</Link>
        <span>/</span>
        <span>{doc.path}</span>
      </nav>

      <header className="doc-head">
        <h1>{doc.title}</h1>
        <div className="doc-meta">
          <span className={`chip chip--${statusTone(doc.frontmatter.status)}`}>
            {doc.frontmatter.status ?? '未标注状态'}
          </span>
          {doc.frontmatter.owner ? <span>负责人：{doc.frontmatter.owner}</span> : null}
          <span>更新：{doc.updated || '未标注'}</span>
          {doc.frontmatter.tags?.map((tag) => (
            <span key={tag} className="chip">
              {tag}
            </span>
          ))}
        </div>
      </header>

      <Markdown source={doc.markdown} />

      {attachments.length > 0 ? (
        <section className="attachments">
          <h2>同目录附件</h2>
          <div className="attachment-list">
            {attachments.map((asset) => (
              <a key={asset.path} className="attachment" href={asset.url} target="_blank" rel="noreferrer">
                <span className="attachment__kind">{ASSET_LABEL[asset.kind]}</span>
                <span className="attachment__name">{asset.path}</span>
                <span className="attachment__go">打开 →</span>
              </a>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
