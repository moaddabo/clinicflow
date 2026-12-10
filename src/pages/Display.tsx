import { QRCodeSVG } from 'qrcode.react'
import { ConnectionPill, Logo, checkInUrl } from '../components/ui'
import { queueStats, ticketLabel, useQueue } from '../lib/queue'

export default function Display() {
  const { rows, connection } = useQueue()
  const stats = queueStats(rows)
  const serving = rows.filter((t) => t.status === 'in_service')
  const upcoming = rows.filter((t) => t.status === 'waiting').slice(0, 8)

  return (
    <div className="flex min-h-screen flex-col bg-navy-950 p-8 text-white lg:p-12">
      <header className="flex items-center justify-between">
        <Logo light />
        <ConnectionPill state={connection} />
      </header>
      <div className="mt-8 grid flex-1 gap-8 lg:grid-cols-3">
        <section className="flex flex-col rounded-3xl bg-gradient-to-br from-brand-600 to-emerald-600 p-10 lg:col-span-2">
          <p className="text-xl font-semibold uppercase tracking-widest text-brand-100">Now serving</p>
          <div className="flex flex-1 flex-wrap content-center items-center gap-x-12 gap-y-4">
            {serving.length ? serving.map((t) => (
              <span key={t.id} className="animate-rise text-[8rem] font-extrabold leading-none tracking-tight lg:text-[11rem]">{ticketLabel(t.id)}</span>
            )) : <span className="text-5xl font-bold text-brand-100">Please wait for your number</span>}
          </div>
          <div className="mt-6 border-t border-white/20 pt-6">
            <p className="text-lg font-semibold uppercase tracking-widest text-brand-100">Up next</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {upcoming.length ? upcoming.map((t) => (
                <span key={t.id} className="rounded-2xl bg-white/15 px-6 py-3 text-4xl font-bold">{ticketLabel(t.id)}</span>
              )) : <span className="text-2xl text-brand-100">No one is waiting</span>}
            </div>
          </div>
        </section>
        <aside className="flex flex-col items-center justify-center gap-6 rounded-3xl bg-white p-8 text-center text-navy-900">
          <div>
            <p className="text-6xl font-extrabold text-navy-950">{stats.waiting}</p>
            <p className="text-lg font-semibold text-navy-500">in the queue</p>
          </div>
          <div className="rounded-2xl p-3 ring-1 ring-navy-100"><QRCodeSVG value={checkInUrl()} size={220} fgColor="#10264a" /></div>
          <p className="text-xl font-bold">Scan to check in</p>
          <p className="text-sm text-navy-500">Less waiting. More caring.</p>
        </aside>
      </div>
    </div>
  )
}
