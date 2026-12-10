import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { CheckCheck, Clock, Lightbulb, LogOut, Megaphone, Monitor, ShieldAlert, Timer, Users, X, Stethoscope } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useSession } from '../lib/auth'
import { ConnectionPill, ErrorBox, Logo, Spinner, StatusBadge, checkInUrl } from '../components/ui'
import { minutesBetween, queueStats, ticketLabel, useQueue, useTick, type Ticket } from '../lib/queue'

function Login({ denied }: { denied: boolean }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError('Sign-in failed. Check your email and password.')
    setBusy(false)
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-brand-50 to-white px-5">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <form onSubmit={submit} className="card animate-rise space-y-4 p-7">
          <h1 className="text-xl font-extrabold text-navy-950">Staff sign in</h1>
          {denied && (
            <div role="alert" className="flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
              <ShieldAlert size={18} className="shrink-0" />
              This account is not authorized as clinic staff.
            </div>
          )}
          {error && <ErrorBox message={error} />}
          <label className="block text-sm font-medium">
            Email
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border-0 px-3 py-2.5 ring-1 ring-navy-100 focus:ring-2 focus:ring-brand-600" />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border-0 px-3 py-2.5 ring-1 ring-navy-100 focus:ring-2 focus:ring-brand-600" />
          </label>
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="mt-4 text-center text-xs text-navy-500">Authorized clinic staff only. Demo prototype with synthetic data.</p>
      </div>
    </div>
  )
}

function Stat({ icon: Icon, label, value, hint }: { icon: typeof Users; label: string; value: string | number; hint?: string }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 text-sm font-medium text-navy-500"><Icon size={16} className="text-brand-600" />{label}</div>
      <p className="mt-2 text-3xl font-extrabold text-navy-950">{value}</p>
      {hint && <p className="text-xs text-navy-500">{hint}</p>}
    </div>
  )
}

/** Transparent rule-based insights (not AI). */
function insights(rows: Ticket[], s: ReturnType<typeof queueStats>) {
  const out: string[] = []
  if (s.waiting >= 8) out.push(`Queue is congested: ${s.waiting} patients waiting. Consider opening another service room.`)
  else if (s.waiting >= 4) out.push(`Moderate queue (${s.waiting} waiting). Watch for growth over the next 15 minutes.`)
  else out.push(`Queue is light (${s.waiting} waiting).`)
  if (s.avgWait !== null) {
    out.push(`Average wait today is ${s.avgWait} min${s.avgWait > 20 ? ': above a 20-minute comfort target. Consider adding capacity.' : '.'}`)
  }
  const oldest = rows.filter((t) => t.status === 'waiting').map((t) => minutesBetween(t.created_at))[0]
  if (oldest !== undefined && oldest > 20) out.push(`Longest current wait is ${oldest} min. Prioritise calling the next patient.`)
  if (s.inService > 1) out.push(`${s.inService} patients marked in service. Complete finished visits to keep the board accurate.`)
  out.push(`Throughput: ${s.completedToday} patient${s.completedToday === 1 ? '' : 's'} completed today.`)
  return out
}

function Console({ email }: { email?: string }) {
  const { rows, loading, error, connection, reload } = useQueue()
  const [busy, setBusy] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  useTick(15000)

  const stats = queueStats(rows)
  const active = useMemo(() => rows.filter((t) => t.status === 'waiting' || t.status === 'in_service'), [rows])
  const recent = useMemo(() => rows.filter((t) => t.status === 'completed' || t.status === 'cancelled').slice(-5).reverse(), [rows])

  async function act(key: string, fn: () => PromiseLike<{ ok: boolean; text: string }>) {
    setBusy(key)
    setMsg(await fn())
    setBusy(null)
    reload()
  }

  const callNext = () =>
    act('next', async () => {
      const { data, error } = await supabase.rpc('call_next')
      if (error) return { ok: false, text: `Could not call next patient: ${error.message}` }
      const t = (Array.isArray(data) ? data[0] : data) as Ticket | null
      return t?.id ? { ok: true, text: `Called ${ticketLabel(t.id)}.` } : { ok: false, text: 'No patients are waiting.' }
    })

  const update = (t: Ticket, status: 'completed' | 'cancelled') =>
    act(`${status}-${t.id}`, async () => {
      const patch = status === 'completed' ? { status, completed_at: new Date().toISOString() } : { status }
      const { data, error } = await supabase.from('queue').update(patch).eq('id', t.id).select('id')
      if (error || !data?.length) return { ok: false, text: `Update refused for ${ticketLabel(t.id)}. Staff permission required.` }
      return { ok: true, text: `${ticketLabel(t.id)} ${status === 'completed' ? 'completed' : 'cancelled'}.` }
    })

  const row = (t: Ticket, actions: boolean) => (
    <tr key={t.id} className="border-t border-navy-100">
      <td className="py-3 pl-5 font-bold text-navy-950">{ticketLabel(t.id)}</td>
      <td className="py-3 text-navy-700">{new Date(t.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</td>
      <td className="py-3 text-navy-700">
        {t.status === 'waiting' ? `${minutesBetween(t.created_at)} min` : t.called_at ? `${minutesBetween(t.created_at, t.called_at)} min` : '—'}
      </td>
      <td className="py-3"><StatusBadge status={t.status} /></td>
      <td className="py-3 pr-5 text-right">
        {actions && (
          <div className="flex justify-end gap-2">
            {t.status === 'in_service' && (
              <button className="btn-secondary !px-3 !py-1.5" disabled={!!busy} onClick={() => update(t, 'completed')}>
                <CheckCheck size={15} /> Complete
              </button>
            )}
            <button className="btn-danger !px-3 !py-1.5" disabled={!!busy} onClick={() => update(t, 'cancelled')} aria-label={`Cancel ${ticketLabel(t.id)}`}>
              <X size={15} /> Cancel
            </button>
          </div>
        )}
      </td>
    </tr>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-navy-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <Logo />
          <div className="flex items-center gap-3">
            <ConnectionPill state={connection} />
            <Link to="/display" className="btn-secondary !py-2"><Monitor size={16} /><span className="hidden sm:inline">Waiting-room display</span></Link>
            <button className="btn-secondary !py-2" onClick={() => supabase.auth.signOut()} title={email}><LogOut size={16} /><span className="hidden sm:inline">Sign out</span></button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-950">Waiting room</h1>
            <p className="text-sm text-navy-500">Live queue. Updates instantly across every connected screen.</p>
          </div>
          <button className="btn-primary px-6 py-3.5 text-base" disabled={!!busy || stats.waiting === 0} onClick={callNext}>
            <Megaphone size={18} /> {busy === 'next' ? 'Calling…' : 'Call next patient'}
          </button>
        </div>

        {msg && (
          <div role="status" className={`animate-rise rounded-xl px-4 py-3 text-sm font-medium ring-1 ${msg.ok ? 'bg-brand-50 text-brand-700 ring-brand-100' : 'bg-rose-50 text-rose-800 ring-rose-200'}`}>
            {msg.text}
          </div>
        )}
        {error && <ErrorBox message={`Could not load the queue: ${error}`} />}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat icon={Users} label="Waiting" value={stats.waiting} />
          <Stat icon={Stethoscope} label="In service" value={stats.inService} />
          <Stat icon={CheckCheck} label="Completed today" value={stats.completedToday} />
          <Stat icon={Timer} label="Avg. actual wait" value={stats.avgWait === null ? '—' : `${stats.avgWait} min`} hint="check-in → called, today" />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="card overflow-hidden lg:col-span-2">
            <div className="flex items-center gap-2 px-5 py-4 font-bold text-navy-950"><Clock size={18} className="text-brand-600" /> Live queue</div>
            {loading ? <Spinner /> : active.length === 0 ? (
              <div className="px-5 pb-10 pt-4 text-center text-navy-500">
                <Users className="mx-auto mb-2" size={32} />
                <p className="font-semibold text-navy-700">The waiting room is clear</p>
                <p className="text-sm">New check-ins appear here instantly. Scan the QR code to try it.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="text-xs uppercase tracking-wide text-navy-500">
                    <tr><th className="pb-2 pl-5">Ticket</th><th className="pb-2">Checked in</th><th className="pb-2">Wait</th><th className="pb-2">Status</th><th /></tr>
                  </thead>
                  <tbody>{active.map((t) => row(t, true))}</tbody>
                  {recent.length > 0 && (
                    <tbody className="bg-slate-50/60 text-navy-500">
                      <tr><td colSpan={5} className="px-5 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide">Recently closed</td></tr>
                      {recent.map((t) => row(t, false))}
                    </tbody>
                  )}
                </table>
              </div>
            )}
          </section>

          <div className="space-y-6">
            <section className="card p-5 text-center">
              <p className="font-bold text-navy-950">Patient check-in QR</p>
              <div className="mx-auto mt-3 w-fit rounded-xl bg-white p-3 ring-1 ring-navy-100"><QRCodeSVG value={checkInUrl()} size={160} fgColor="#10264a" /></div>
              <p className="mt-2 break-all text-xs text-navy-500">{checkInUrl()}</p>
            </section>
            <section className="card p-5">
              <p className="flex items-center gap-2 font-bold text-navy-950"><Lightbulb size={18} className="text-brand-600" /> Operations insights</p>
              <p className="mb-2 text-xs text-navy-500">Rule-based summary (not AI)</p>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-navy-700">{insights(rows, stats).map((i) => <li key={i}>{i}</li>)}</ul>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function Dashboard() {
  const { session, ready, staff } = useSession()
  if (!ready) return <Spinner />
  if (!session || !staff) return <Login denied={!!session && !staff} />
  return <Console email={session.user.email} />
}
