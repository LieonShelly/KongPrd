import { useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import { ProtoPage } from '../../components/PrototypeKit'
import { page } from './pages'
import Scan from './Scan'
import './styles.css'

type Target = { frame: HTMLIFrameElement; fromChat: boolean }

export default function BodyScan() {
  const [target, setTarget] = useState<Target>()
  const attach = useCallback((host: HTMLIFrameElement | null) => {
    if (!host || host.hasAttribute('srcdoc')) return
    Object.assign(host, {
      page,
      mountScan(frame: HTMLIFrameElement, payload: { fromChat?: boolean }) {
        setTarget({ frame, fromChat: !!payload.fromChat })
      },
    })
    host.srcdoc = page('shell')
  }, [])
  return <div className="scan-preview">
    <ProtoPage title="身体扫描">
      <iframe ref={attach} title="身体扫描与觉察记录" />
      {target?.frame.contentDocument?.body && createPortal(
        <Scan {...target} />, target.frame.contentDocument.body
      )}
    </ProtoPage>
  </div>
}
