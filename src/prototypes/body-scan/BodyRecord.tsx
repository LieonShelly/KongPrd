import type { Ref } from 'react'
import { page } from './pages'

const recordPage = page('body-record')

// 保留原版的触控定位、标记编辑与记录格式，键盘弹出时由原编辑区滚动至输入框。
export default function BodyRecord({ ref }: { ref: Ref<HTMLIFrameElement> }) {
  return <main className="recording">
    <iframe ref={ref} className="record-frame" id="record" title="点选身体部位并记录感受" srcDoc={recordPage} />
  </main>
}
