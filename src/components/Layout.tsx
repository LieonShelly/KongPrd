import { useEffect, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/', label: '首页', end: true },
  { to: '/docs', label: '产品文档', end: false },
  { to: '/prototypes', label: '原型', end: false },
]

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__inner">
          <Link className="brand" to="/">
            <span className="brand-mark" aria-hidden="true" />
            <span className="brand-text">
              空在产品文档
              <small>PRD &amp; Prototypes</small>
            </span>
          </Link>

          <nav className="app-nav" aria-label="主导航">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link${isActive ? ' nav-link--active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="app-main">{children}</main>

      <footer className="app-footer">
        <div className="app-footer__inner">
          <span>产品内容与原型由产品团队维护</span>
          <span>更新后执行 git pull 即可同步</span>
        </div>
      </footer>
    </div>
  )
}
