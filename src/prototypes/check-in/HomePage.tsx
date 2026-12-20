import { ProtoButton } from '../../components/PrototypeKit'
import { slotDefs } from './data'

export default function HomePage({ count, invited, start }: {
  count: number, invited: Set<number>, start: (slot?:number)=>void
}) {
  return <div className="ci-home">
    <img src="./prototypes/check-in/images/home.png" alt="即时舒缓"/>
    <details open>
      <summary>模拟时段 · 已记录 {count} 次</summary>
      <ProtoButton onClick={() => start()}>主动记录</ProtoButton>
      {slotDefs.map(([name,time],i) => <button key={name} disabled={invited.has(i)}
        onClick={() => start(i)}>{name} {time} {invited.has(i) && '已邀请'}</button>)}
    </details>
  </div>
}
