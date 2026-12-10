import { Link } from 'react-router-dom'
import { Activity, Wifi, WifiOff } from 'lucide-react'
import type { Connection, Status } from '../lib/queue'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="ClinicFlow home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white shadow-sm">
        <Activity size={20} strokeWidth={2.6} />
      </span>
      <span className={`text-lg font-extrabold tracking-tight ${light ? 'text-white' : 'text-navy-950'}`}>ClinicFlow</span>
    </Link>
  )
}

const STATUS: Record<Status, { label: string; cls: string }> = {
  waiting: { label: 'Waiting', cls: 'bg-amber-50 text-amber-800 ring-amber-200' },
  in_service: { label: 'In service', cls: 'bg-brand-50 text-brand-700 ring-brand-100' },
  completed: { label: 'Completed', cls: 'bg-slate-100 text-slate-700 ring-slate-200' },
  cancelled: { label: 'Cancelled', cls: 'bg-rose-50 text-rose-700 ring-rose-200' },
}

export function StatusBadge({ status }: { status: Status }) {
  const s = STATUS[status]
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${s.cls}`}>{s.label}</span>
}

export function ConnectionPill({ state }: { state: Connection }) {
  const live = state === 'live'
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${
        live ? 'bg-brand-50 text-brand-700 ring-brand-100' : 'bg-amber-50 text-amber-800 ring-amber-200'
      }`}
    >
      {live ? <Wifi size={13} /> : <WifiOff size={13} />}
      {live ? 'Live' : state === 'connecting' ? 'Connecting…' : 'Reconnecting…'}
      {live && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />}
    </span>
  )
}

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-navy-500" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      {label}
    </div>
  )
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800 ring-1 ring-rose-200">
      {message}
    </div>
  )
}

export const checkInUrl = () => `${window.location.origin}/check-in`
