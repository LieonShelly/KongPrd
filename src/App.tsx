import { Link, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { DocPage } from './pages/DocPage'
import { DocsPage } from './pages/DocsPage'
import { HomePage } from './pages/HomePage'
import { PrototypePage } from './pages/PrototypePage'
import { PrototypesPage } from './pages/PrototypesPage'

function NotFound() {
  return (
    <div className="page">
      <div className="notice">
        <h2>页面不存在</h2>
        <p>请从首页重新进入。</p>
        <Link className="btn btn--primary" to="/">
          返回首页
        </Link>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/docs" element={<DocsPage />} />
        <Route path="/docs/*" element={<DocPage />} />
        <Route path="/prototypes" element={<PrototypesPage />} />
        <Route path="/prototypes/:slug" element={<PrototypePage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  )
}
