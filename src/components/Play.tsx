import { useEffect, useState } from 'react'
import { Brain, Play as PlayIcon, Square, Wind } from 'lucide-react'

function Zen() {
  const [on, setOn] = useState(false)
  const [phase, setPhase] = useState<'Breathe in' | 'Breathe out'>('Breathe in')
  useEffect(() => {
    if (!on) return
    setPhase('Breathe in')
    const i = setInterval(() => setPhase((p) => (p === 'Breathe in' ? 'Breathe out' : 'Breathe in')), 4000)
    return () => clearInterval(i)
  }, [on])
  return (
    <div className="rounded-2xl bg-slate-50 p-5 text-center">
      <p className="flex items-center justify-center gap-2 font-bold text-navy-950"><Wind size={18} className="text-brand-600" /> Zen Zone</p>
      <div className="grid h-40 place-items-center">
        <div className={`grid h-28 w-28 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-emerald-500 text-sm font-semibold text-white ${on ? 'animate-breathe' : 'scale-75'}`}
          aria-live="polite">{on ? phase : 'Ready?'}</div>
      </div>
      <button className={on ? 'btn-secondary !py-2' : 'btn-primary !py-2'} onClick={() => setOn(!on)}>
        {on ? <><Square size={14} /> Stop</> : <><PlayIcon size={14} /> Start breathing</>}
      </button>
    </div>
  )
}

const EMOJI = ['🌱', '🌸', '☀️', '🦋', '🍀', '🐝', '🌈', '🍃']
const deal = () => [...EMOJI, ...EMOJI].map((e, i) => ({ e, k: i })).sort(() => Math.random() - 0.5)

function Memory() {
  const [cards, setCards] = useState(deal)
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [moves, setMoves] = useState(0)
  const won = matched.length === EMOJI.length

  function flip(i: number) {
    if (open.length === 2 || open.includes(i) || matched.includes(cards[i].e)) return
    const next = [...open, i]
    setOpen(next)
    if (next.length === 2) {
      setMoves((m) => m + 1)
      if (cards[next[0]].e === cards[next[1]].e) {
        setMatched((m) => [...m, cards[next[0]].e])
        setOpen([])
      } else setTimeout(() => setOpen([]), 700)
    }
  }
  const restart = () => { setCards(deal()); setOpen([]); setMatched([]); setMoves(0) }

  return (
    <div className="rounded-2xl bg-slate-50 p-5">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 font-bold text-navy-950"><Brain size={18} className="text-brand-600" /> Brain Break</p>
        <span className="text-sm text-navy-500">Moves: <b>{moves}</b></span>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {cards.map((c, i) => {
          const show = open.includes(i) || matched.includes(c.e)
          return (
            <button key={c.k} onClick={() => flip(i)} aria-label={show ? c.e : 'Hidden card'}
              className={`aspect-square rounded-xl text-2xl transition ${show ? 'bg-white shadow-sm ring-1 ring-brand-100' : 'bg-brand-600 hover:bg-brand-700'}`}>
              {show ? c.e : ''}
            </button>
          )
        })}
      </div>
      {won && <p role="status" className="mt-3 text-center font-semibold text-brand-700">🎉 All matched in {moves} moves!</p>}
      <button className="btn-secondary mt-3 w-full !py-2" onClick={restart}>Restart</button>
    </div>
  )
}

/** Remounted by the parent's `key` so activities reset; replaced entirely when the patient is called. */
export function Play() {
  return (
    <section className="animate-rise space-y-3">
      <h2 className="text-center text-lg font-extrabold text-navy-950">Make Waiting Worthwhile</h2>
      <Zen />
      <Memory />
    </section>
  )
}
