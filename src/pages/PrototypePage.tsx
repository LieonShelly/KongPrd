import { lazy, Suspense, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { prototypes } from '../prototypes/registry'

export function PrototypePage() {
  const params = useParams()
  const slug = params.slug ?? ''
  const meta = prototypes.find((prototype) => prototype.slug === slug)

  const LazyPrototype = useMemo(
    () => (meta ? lazy(meta.load) : null),
    [meta],
  )

  if (!meta || !LazyPrototype) {
    return (
      <div className="page">
        <div className="notice">
          <h2>没有找到这个原型</h2>
          <p>
            请确认 <code>src/prototypes/registry.ts</code> 中已登记{' '}
            <code>{slug || '（空 slug）'}</code>，且目录为{' '}
            <code>src/prototypes/{slug || '<slug>'}/index.tsx</code>。
          </p>
          <Link className="btn btn--primary" to="/prototypes">
            返回原型列表
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="prototype-shell">
      <div className="prototype-topbar">
        <Link className="back-link" to="/prototypes">
          ← 原型列表
        </Link>
        <div className="prototype-topbar__title">
          <h1>{meta.title}</h1>
          <p>{meta.summary}</p>
        </div>
        <span className="chip">{meta.slug}</span>
      </div>

      <ErrorBoundary key={meta.slug} title={`原型「${meta.title}」加载失败`}>
        <Suspense fallback={<div className="prototype-loading">正在加载原型…</div>}>
          <div className="prototype-canvas">
            <div className="prototype-viewport">
              <LazyPrototype />
            </div>
          </div>
        </Suspense>
      </ErrorBoundary>
    </div>
  )
}
