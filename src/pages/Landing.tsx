import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BellRing, ChartNoAxesCombined, Menu, Smartphone, X, Zap } from 'lucide-react'
import { Logo } from '../components/ui'
import { Confetti, Plant } from '../components/Plant'
import { FloSays } from '../components/Flo'

const START = 5

function Preview() {
  const [ahead, setAhead] = useState(START)
  const [called, setCalled] = useState(false)
  const growth = (START - ahead) / START
  const say = called ? "It's your turn! Look, it bloomed! 🌸" : ahead === 0 ? "You're next! Almost there…" : `${ahead} ahead of you. Watch me grow while you wait!`
  return (
    <div className="card mx-auto mt-12 max-w-md animate-rise p-6 text-center">
      {called && <Confetti />}
      <p className="text-xs font-semibold uppercase tracking-widest text-navy-500">Interactive preview · simulated queue</p>
      <div className="mt-2 flex justify-center"><Plant growth={growth} bloom={called} size={190} /></div>
      <div className="mt-1 flex justify-center"><FloSays mood={called ? 'cheer' : 'wave'}>{say}</FloSays></div>
      <div className="mt-4 flex items-center justify-center gap-3">
        <button className="btn-secondary !py-2" disabled={called || ahead === 0} onClick={() => setAhead(ahead - 1)}>Move up the queue</button>
        {ahead === 0 && !called && <button className="btn-primary !py-2" onClick={() => setCalled(true)}>Call patient</button>}
        {called && <button className="btn-secondary !py-2" onClick={() => { setCalled(false); setAhead(START) }}>Replay</button>}
      </div>
    </div>
  )
}

const benefits = [
  { icon: Smartphone, title: 'Check in with one tap', text: 'Patients scan a QR code and get an anonymous ticket. No forms, no app, no personal data.' },
  { icon: BellRing, title: 'Know the wait, live', text: 'A live tracker shows people ahead and an estimated wait, and alerts patients when they are called.' },
  { icon: ChartNoAxesCombined, title: 'Run a calmer front desk', text: 'Reception sees the whole waiting room in real time and calls the next patient in one click.' },
]

export default function Landing() {
  const [open, setOpen] = useState(false)
  return (
    <div className="min-h-screen bg-white">
      <nav className="sticky top-0 z-10 border-b border-navy-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <Logo />
          <div className="hidden items-center gap-3 sm:flex">
            <Link to="/display" className="px-3 text-sm font-medium text-navy-700 hover:text-brand-700">Waiting-room display</Link>
            <Link to="/dashboard" className="btn-secondary !py-2">Staff dashboard</Link>
            <Link to="/check-in" className="btn-primary !py-2">Patient check-in</Link>
          </div>
          <button className="sm:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
        </div>
        {open && (
          <div className="space-y-2 px-5 pb-4 sm:hidden">
            <Link to="/check-in" className="btn-primary w-full">Patient check-in</Link>
            <Link to="/dashboard" className="btn-secondary w-full">Staff dashboard</Link>
            <Link to="/display" className="btn-secondary w-full">Waiting-room display</Link>
          </div>
        )}
      </nav>

      <header className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white">
        <div className="mx-auto max-w-4xl px-5 pb-20 pt-16 text-center sm:pt-24">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm ring-1 ring-brand-100">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" /> Real-time check-in · grow a plant while you wait
          </span>
          <h1 className="mt-6 text-5xl font-extrabold tracking-tight text-navy-950 sm:text-7xl">
            Make waiting<br /><span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent">worthwhile.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-navy-700">
            Patients never know how long they'll wait, so they keep asking reception. ClinicFlow gives every patient a live view of their place in line and gives your team a real-time dashboard, so everyone can focus on care. And while patients wait, a little plant grows with every step forward.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/check-in" className="btn-primary px-7 py-4 text-base">Patient check-in <ArrowRight size={18} /></Link>
            <Link to="/dashboard" className="btn-secondary px-7 py-4 text-base">Staff dashboard</Link>
          </div>
          <Preview />
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="grid gap-5 md:grid-cols-3">
          {benefits.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-7 transition hover:-translate-y-0.5">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon size={22} /></span>
              <h2 className="mt-4 text-lg font-bold text-navy-950">{title}</h2>
              <p className="mt-2 text-navy-700">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 pb-20">
        <div className="mx-auto max-w-4xl rounded-3xl bg-navy-950 p-10 text-center text-white shadow-card sm:p-14">
          <Zap className="mx-auto text-brand-500" size={32} />
          <h2 className="mt-3 text-3xl font-extrabold">See it live in 30 seconds</h2>
          <p className="mx-auto mt-3 max-w-xl text-navy-100">Check in on your phone, then watch your ticket appear on the staff dashboard and update in real time.</p>
          <Link to="/check-in" className="btn-primary mt-7 px-7 py-4 text-base">Try the demo <ArrowRight size={18} /></Link>
        </div>
      </section>

      <footer className="border-t border-navy-100 py-8 text-center text-xs text-navy-500">
        ClinicFlow is a hackathon demonstration prototype using synthetic data. Not a production healthcare system. Built with Supabase.
      </footer>
    </div>
  )
}
