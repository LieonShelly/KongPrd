type PreviewItem = {
  index: number
  location: string
  description: string
  degree: string
  words: string[]
  valid: boolean
  x: number | null
}

export type PreviewState = {
  items: PreviewItem[]
  leave: () => void
  edit: (index: number) => void
  review: () => void
  crop: (target: HTMLCanvasElement, index: number) => void
}

export default function RecordPreview({ items, leave, edit, review, crop }: PreviewState) {
  const count = items.filter(item => item.valid).length
  return <>
    <div className="preview-title">本次身体记录</div>
    <section className="preview-list" aria-label="保存前预览">
      <div className="preview-count">身体记录详情<span>共 {items.length} 处</span></div>
      {items.map((item, order) =>
        <button key={item.index} className={'scan-card' + (item.x === null ? ' no-point' : '')}
          data-degree={item.degree} onClick={() => edit(item.index)}>
          <span className="scan-copy">
            <b>{order + 1}</b>
            <strong>{item.location || '待填写部位'}</strong>
            <em>{[item.degree, ...item.words, !item.valid && '待补充'].filter(Boolean).join(' · ')}</em>
            {item.description && <span>{item.description}</span>}
          </span>
          {item.x !== null && <span className="scan-crop">
            <canvas width="356" height="232" ref={node => { if (node) crop(node, item.index) }} />
          </span>}
        </button>
      )}
    </section>
    <div className="preview-controls">
      <button onClick={leave}>＋ 继续添加</button>
      <button className="primary" onClick={review}>查看并保存（{count}处）</button>
    </div>
  </>
}
