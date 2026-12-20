import { useRef, useState } from 'react'
import ScoresPage from './ScoresPage'
import FeelingsPage from './FeelingsPage'
import FusionPage from './FusionPage'
import HomePage from './HomePage'
import type { Entry, Scores } from './data'
import './styles.css'

export default function CheckIn() {
  const hour = new Date().getHours()
  const [slot, setSlot] = useState(hour < 5 || hour >= 18 ? 3 : hour < 11 ? 0 : hour < 14 ? 1 : 2)
  const invited = useRef(new Set([slot]))
  const records = useRef<Entry[]>([])
  const [manual, setManual] = useState(false)
  const [values, change] = useState<Scores>([null,null])
  const [scores, confirm] = useState<Scores>([null,null])
  const [page, show] = useState<'scores'|'feel'|'fusion'|'home'>('feel')
  const [visit, reset] = useState(0)

  function save(words:string[]) {
    if (words.length || scores.some(v => v !== null)) {
      records.current.push({words,scores,slot,manual,createdAt:new Date().toISOString()})
    }
    show(words.length ? 'fusion' : 'home')
  }

  return <div className="ci">
    {page === 'scores' && <ScoresPage values={values} change={change} next={v => {
      confirm(v)
      if (!v.includes(null)) change(v)
      show('feel')
    }}/>}
    <div key={visit} className="ci-feel" hidden={page !== 'feel'}>
      <FeelingsPage back={() => show('scores')} save={save}/>
    </div>
    {page === 'fusion' && <FusionPage words={records.current.at(-1)!.words}
      full={!manual && records.current.filter(r => !r.manual && r.words.length).length === 1}
      done={() => show('home')}/>}
    {page === 'home' && <HomePage count={records.current.length} invited={invited.current} start={i => {
      setManual(i === undefined)
      if (i !== undefined) {
        invited.current.add(i)
        setSlot(i)
      }
      reset(visit+1)
      change([null,null])
      confirm([null,null])
      show('scores')
    }}/>}
  </div>
}
