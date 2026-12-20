import { useRef } from 'react'
import { dimensions, type Scores } from './data'

export default function ScoresPage({ values, change, next }: {
  values: Scores
  change: (values: Scores) => void
  next: (scores: Scores) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const confirmed = values.map(v => v ?? 5)
  return <>
    <h2>此刻，你感觉怎么样？</h2>
    <div className="ci-scales">
      {dimensions.map(([id, name, low, high], i) => {
        const update = (value: number) => change(values.map((v,j) => j === i ? value : v))
        return <label key={id}>
          <span>{name}<output>{confirmed[i]} / 10</output></span>
          <input type="range" min="0" max="10" value={confirmed[i]}
            onClick={e => update(+e.currentTarget.value)} onChange={e => update(+e.target.value)} />
          <span>{low}<small>{high}</small></span>
        </label>
      })}
    </div>
    <button className="ci-save" onClick={() => values.includes(null) ? dialog.current?.showModal() : next(values)}>记录并继续</button>
    <button onClick={() => next([null,null])}>暂时跳过</button>
    <dialog ref={dialog}>
      <button aria-label="返回调整" onClick={() => dialog.current?.close()}>×</button>
      {dimensions.map(([id,name],i) => <p key={id}>{name}　{confirmed[i]} / 10</p>)}
      <button className="ci-save" onClick={() => next(confirmed)}>确认并继续</button>
      <button onClick={() => next(values)}>暂时跳过</button>
    </dialog>
  </>
}
