import { useState, type Ref } from 'react'
import { createPortal } from 'react-dom'
import { page } from './pages'
import RecordPreview, { type PreviewState } from './RecordPreview'

const recordPage = page('body-record')

export default function BodyRecord({ ref }: { ref: Ref<HTMLIFrameElement> }) {
  const [preview, setPreview] = useState<{ root: HTMLElement; state: PreviewState }>()
  function attach(frame: HTMLIFrameElement) {
    const doc = frame.contentDocument
    const root = doc?.getElementById('preview-root')
    if (!doc || !root) return
    doc.addEventListener('scan-preview', event => {
      setPreview({ root, state: (event as CustomEvent<PreviewState>).detail })
    })
  }
  return <main className="recording">
    <iframe ref={ref} className="record-frame" id="record" title="旋转身体并记录感受"
      srcDoc={recordPage} onLoad={event => attach(event.currentTarget)} />
    {preview && createPortal(<RecordPreview {...preview.state} />, preview.root)}
  </main>
}
