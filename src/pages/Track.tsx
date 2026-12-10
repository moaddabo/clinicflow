import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { BellRing, CheckCircle2, Clock, Hourglass, Users, XCircle } from 'lucide-react'
import { Confetti, Plant } from '../components/Plant'
import { FloSays } from '../components/Flo'
import { Play } from '../components/Play'
import { ConnectionPill, ErrorBox, Logo, Spinner, StatusBadge } from '../components/ui'
import { clearSavedTicket, estimateWait, getSavedTicket, ticketLabel, useQueue } from '../lib/queue'

export default function Track() {
  const id = Number(useParams().id)
  const [params] = useSearchParams()
  const { rows, loading, error, connection } = useQueue()
  const ticket = useMemo(() => rows.find((t) => t.id === id), [rows, id])
  const [dismissed, setDismissed] = useState(false)

  // Vibrate once when called.
  useEffect(() => {
    if (ticket?.status === 'in_service') navigator.vibrate?.([200, 100, 200])
  }, [ticket?.status])

  const { ahead, minutes } = ticket ? estimateWait(rows, id) : { ahead: 0, minutes: 0 }
  const maxAhead = useRef(0)
  maxAhead.current = Math.max(maxAhead.current, ahead)
  const progress = ticket?.status === 'waiting' ? Math.round(((maxAhead.current - ahead + 1) / (maxAhead.current + 1)) * 100) : 100

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 to-white">
      <header className="mx-auto flex max-w-md items-center justify-between px-5 py-5">
        <Logo />
        <ConnectionPill state={connection} />
      </header>
      <main className="mx-auto max-w-md space-y-4 px-5 pb-12">
        {loading && <Spinner label="Finding your ticket…" />}
        {error && <ErrorBox message="We're having trouble reaching the clinic. Retrying automatically…" />}

        {!loading && !ticket && !error && (
          <div className="card p-7 text-center">
            <XCircle className="mx-auto text-navy-500" size={36} />
            <h1 className="mt-3 text-xl font-bold">Ticket not found</h1>
            <p className="mt-1 text-navy-500">This ticket may be from an earlier day.</p>
            <Link to="/check-in" className="btn-primary mt-5 w-full">Check in</Link>
          </div>
        )}

        {ticket && (
          <>
            {params.get('new') && ticket.status === 'waiting' && (
              <div className="animate-rise rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700 ring-1 ring-brand-100">
                <CheckCircle2 className="mr-1.5 inline" size={16} />
                You're checked in. Keep this page open — it updates automatically.
              </div>
            )}

            {ticket.status === 'in_service' && !dismissed && <Confetti />}
            {ticket.status === 'in_service' && !dismissed && (
              <div role="alert" className="animate-ring rounded-2xl bg-brand-600 p-6 text-center text-white shadow-card">
                <BellRing className="mx-auto" size={36} />
                <p className="mt-2 text-2xl font-extrabold">It's your turn!</p>
                <p className="mt-1 text-brand-100">Please head to the front desk now.</p>
                <button className="mt-4 rounded-lg bg-white/15 px-4 py-1.5 text-sm font-semibold" onClick={() => setDismissed(true)}>
                  Got it
                </button>
              </div>
            )}

            <div className="card animate-rise p-7 text-center">
              <p className="text-sm font-semibold uppercase tracking-widest text-navy-500">Your ticket</p>
              <p className="mt-1 text-6xl font-extrabold tracking-tight text-navy-950">{ticketLabel(ticket.id)}</p>
              <div className="mt-3"><StatusBadge status={ticket.status} /></div>

              {ticket.status === 'waiting' && (
                <>
                  <div className="mt-6 grid grid-cols-2 gap-3 text-left">
                    <div className="rounded-xl bg-slate-50 p-4">
                      <Users size={18} className="text-brand-600" />
                      <p className="mt-2 text-3xl font-extrabold">{ahead}</p>
                      <p className="text-xs text-navy-500">{ahead === 1 ? 'person' : 'people'} ahead of you</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4">
                      <Clock size={18} className="text-brand-600" />
                      <p className="mt-2 text-3xl font-extrabold">{minutes === 0 ? '<5' : `~${minutes}`}</p>
                      <p className="text-xs text-navy-500">minutes (estimate)</p>
                    </div>
                  </div>
                  <div className="mt-5" aria-label="Queue progress">
                    <div className="h-2.5 overflow-hidden rounded-full bg-navy-100">
                      <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all duration-700" style={{ width: `${progress}%` }} />
                    </div>
                    <p className="mt-2 text-xs text-navy-500">{ahead === 0 ? "You're next!" : 'Moving up the queue'}</p>
                  </div>
                  <p className="mt-4 text-xs text-navy-500">Illustrative estimate (about 5 min per person ahead), not a guaranteed appointment time.</p>
                </>
              )}

              {ticket.status === 'in_service' && (
                <p className="mt-5 flex items-center justify-center gap-2 text-navy-700"><Hourglass size={18} /> You are being seen now.</p>
              )}
              {ticket.status === 'completed' && (
                <div className="mt-5">
                  <CheckCircle2 className="mx-auto text-brand-600" size={40} />
                  <p className="mt-2 font-semibold">Visit complete. Thank you!</p>
                  <p className="text-sm text-navy-500">Wishing you well.</p>
                </div>
              )}
              {ticket.status === 'cancelled' && (
                <p className="mt-5 text-navy-700">This ticket was cancelled. Please see the front desk if this is a mistake.</p>
              )}
            </div>

            {(ticket.status === 'waiting' || ticket.status === 'in_service') && (
              <div className="card animate-rise p-5 text-center">
                <div className="flex justify-center">
                  <Plant growth={Math.min(progress / 100, 0.95)} bloom={ticket.status === 'in_service'} size={170} />
                </div>
                <div className="flex justify-center">
                  <FloSays mood={ticket.status === 'in_service' ? 'cheer' : 'wave'}>
                    {ticket.status === 'in_service' ? "It's your turn! Your plant bloomed! 🌸"
                      : ahead === 0 ? "You're next! Almost there…"
                      : params.get('new') && progress <= 34 ? "Welcome! I'm Flo. Let's grow your plant together."
                      : `${ahead} to go. Your plant grows as the queue moves.`}
                  </FloSays>
                </div>
                <p className="mt-2 text-xs text-navy-500">Growth reflects your real place in the queue.</p>
              </div>
            )}

            {ticket.status === 'waiting' && <Play />}

            {(ticket.status === 'completed' || ticket.status === 'cancelled') && getSavedTicket() === id && (
              <Link to="/check-in" onClick={clearSavedTicket} className="btn-secondary w-full">Done</Link>
            )}
          </>
        )}
      </main>
    </div>
  )
}
