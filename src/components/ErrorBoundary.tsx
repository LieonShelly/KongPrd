import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  title?: string
}

type State = {
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('原型加载失败', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="notice notice--error">
          <h3>{this.props.title ?? '原型加载失败'}</h3>
          <p>{this.state.error.message}</p>
          <p>
            请检查 <code>src/prototypes/registry.ts</code> 中的登记是否与目录、文件名一致。
          </p>
        </div>
      )
    }
    return this.props.children
  }
}
