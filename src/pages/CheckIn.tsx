import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ShieldCheck, UserRoundCheck } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { clearSavedTicket, getSavedTicket, saveTicket, ticketLabel } from '../lib/queue'
import { ErrorBox, Logo } from '../components/ui'

export default function CheckIn() {
  const nav = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [existing, setExisting] = useState<number | null>(getSavedTicket())

  async function checkIn() {
    if (busy) return
    setBusy(true)
    setError(null)
    const { data, error } = await supabase.from('queue').insert({}).select('id').single()
    if (error || !data) {
      setError('We could not check you in. Please try again or ask the front desk.')
      setBusy(false)
      return
    }
    saveTicket(data.id)
    nav(`/track/${data.id}?new=1`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 to-white">
      <header className="mx-auto flex max-w-md items-center justify-between px-5 py-5">
        <Logo />
      </header>
      <main className="mx-auto max-w-md px-5 pb-12">
        <div className="card animate-rise p-7 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <UserRoundCheck size={32} />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-navy-950">Welcome. Check in here.</h1>
          <p className="mt-2 text-navy-500">One tap. No forms. You'll get an anonymous ticket and a live view of your wait.</p>

          {existing ? (
            <div className="mt-6 space-y-3 text-left">
              <div className="rounded-xl bg-brand-50 p-4 ring-1 ring-brand-100">
                <p className="flex items-center gap-2 text-sm font-semibold text-brand-700">
                  <CheckCircle2 size={16} /> You're already checked in
                </p>
                <p className="mt-1 text-sm text-navy-700">Your ticket is <b>{ticketLabel(existing)}</b>.</p>
              </div>
              <Link to={`/track/${existing}`} className="btn-primary w-full">
                Track my ticket <ArrowRight size={16} />
              </Link>
              <button
                className="w-full text-center text-sm text-navy-500 underline"
                onClick={() => {
                  clearSavedTicket()
                  setExisting(null)
                }}
              >
                That's not me — check in again
              </button>
            </div>
          ) : (
            <div className="mt-7 space-y-4">
              {error && <ErrorBox message={error} />}
              <button onClick={checkIn} disabled={busy} className="btn-primary w-full py-4 text-base">
                {busy ? 'Checking you in…' : 'Check in now'}
              </button>
            </div>
          )}
        </div>
        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-navy-500">
          <ShieldCheck size={14} /> No name, health card or medical information is collected.
        </p>
      </main>
    </div>
  )
}
