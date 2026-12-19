import scan from './scan.css?raw'

// 保留旧版各独立页面的脚本作用域，媒体文件始终通过 URL 加载。
const parts = import.meta.glob<string>('./legacy/*/*', { query: '?raw', import: 'default', eager: true })
export function page(name: string, route = '') {
  if (name === 'body-flow') {
    return '<!doctype html><html lang="zh-CN"><head><style>' + scan + '</style></head><body class="body-flow"><script>window.reportScan = data => parent.postMessage(data, "*")</script></body></html>'
  }
  const dir = './legacy/' + name + '/'
  return parts[dir + 'page.html']
    .replace(/@@part:([\w.]+)@@/g, (_, file) => parts[dir + file])
    .replace(/@@shared:([\w.]+)@@/g, (_, file) => parts['./legacy/shared/' + file])
    .replaceAll('@@route@@', route)
}
