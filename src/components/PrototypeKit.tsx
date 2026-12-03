import type { ReactNode } from 'react'

type Tone = 'default' | 'accent'

type ProtoPageProps = {
  title: string
  subtitle?: string
  children: ReactNode
}

/** 原型页面的统一容器：标题区 + 内容区。 */
export function ProtoPage({ title, subtitle, children }: ProtoPageProps) {
  return (
    <div className="proto-page">
      <header className="proto-page__head">
        <h2>{title}</h2>
        {subtitle ? <p>{subtitle}</p> : null}
      </header>
      <div className="proto-page__body">{children}</div>
    </div>
  )
}

export function ProtoSection({
  title,
  description,
  children,
}: {
  title?: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="proto-section">
      {title ? <h3>{title}</h3> : null}
      {description ? <p className="proto-section__desc">{description}</p> : null}
      {children}
    </section>
  )
}

export function ProtoCard({
  title,
  meta,
  children,
  tone = 'default',
}: {
  title?: string
  meta?: string
  children?: ReactNode
  tone?: Tone
}) {
  return (
    <article className={`proto-card${tone === 'accent' ? ' proto-card--accent' : ''}`}>
      {title ? <h3>{title}</h3> : null}
      {meta ? <span className="proto-card__meta">{meta}</span> : null}
      {children ? <div className="proto-card__body">{children}</div> : null}
    </article>
  )
}

export function ProtoButton({
  children,
  variant = 'primary',
  onClick,
}: {
  children: ReactNode
  variant?: 'primary' | 'ghost'
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      className={`proto-button proto-button--${variant}`}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

export function ProtoPill({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: 'neutral' | 'accent' | 'success' | 'warning'
}) {
  return <span className={`proto-pill proto-pill--${tone}`}>{children}</span>
}
