import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from './supabase'

export type Status = 'waiting' | 'in_service' | 'completed' | 'cancelled'

export interface Ticket {
  id: number
  status: Status
  created_at: string
  called_at: string | null
  completed_at: string | null
}

export const MINUTES_PER_TICKET = 5

export const ticketLabel = (id: number) => `A${String(id).padStart(3, '0')}`

export const minutesBetween = (from: string, to: string | number = Date.now()) =>
  Math.max(0, Math.round((new Date(to).getTime() - new Date(from).getTime()) / 60000))

export function estimateWait(rows: Ticket[], id: number) {
  const ahead = rows.filter((t) => t.status === 'waiting' && t.id < id).length
  const inService = rows.filter((t) => t.status === 'in_service').length
  // Illustrative: 5 min per waiting ticket ahead, plus 5 min allowance if someone is in service.
  const minutes = ahead * MINUTES_PER_TICKET + (inService > 0 ? MINUTES_PER_TICKET : 0)
  return { ahead, minutes }
}

export function startOfToday() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export function queueStats(rows: Ticket[]) {
  const today = startOfToday().getTime()
  const waiting = rows.filter((t) => t.status === 'waiting').length
  const inService = rows.filter((t) => t.status === 'in_service').length
  const completedToday = rows.filter(
    (t) => t.status === 'completed' && t.completed_at && new Date(t.completed_at).getTime() >= today,
  ).length
  const waits = rows
    .filter((t) => t.called_at && new Date(t.created_at).getTime() >= today)
    .map((t) => minutesBetween(t.created_at, t.called_at!))
  const avgWait = waits.length ? Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) : null
  return { waiting, inService, completedToday, avgWait }
}

export type Connection = 'connecting' | 'live' | 'offline'

/** Loads the recent queue and keeps it fresh via Supabase Realtime. */
export function useQueue() {
  const [rows, setRows] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [connection, setConnection] = useState<Connection>('connecting')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('queue')
      .select('id,status,created_at,called_at,completed_at')
      .order('id', { ascending: false })
      .limit(500)
    if (error) setError(error.message)
    else {
      setError(null)
      setRows((data as Ticket[]).reverse())
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
    const channel = supabase
      .channel(`queue-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'queue' }, () => {
        clearTimeout(timer.current)
        timer.current = setTimeout(load, 100)
      })
      .subscribe((s) => {
        if (s === 'SUBSCRIBED') {
          setConnection('live')
          load() // catch anything missed while connecting
        } else if (s === 'CLOSED' || s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') setConnection('offline')
      })
    // Light safety-net poll in case a realtime event is dropped.
    const poll = setInterval(load, 30000)
    return () => {
      clearTimeout(timer.current)
      clearInterval(poll)
      supabase.removeChannel(channel)
    }
  }, [load])

  return { rows, loading, error, connection, reload: load }
}

/** Re-render every `ms` so durations stay current. */
export function useTick(ms = 15000) {
  const [, set] = useState(0)
  useEffect(() => {
    const i = setInterval(() => set((n) => n + 1), ms)
    return () => clearInterval(i)
  }, [ms])
}

export const MY_TICKET_KEY = 'clinicflow.ticketId'
export const getSavedTicket = (): number | null => {
  try {
    const v = localStorage.getItem(MY_TICKET_KEY)
    return v ? Number(v) : null
  } catch {
    return null
  }
}
export const saveTicket = (id: number) => {
  try {
    localStorage.setItem(MY_TICKET_KEY, String(id))
  } catch {
    /* storage unavailable */
  }
}
export const clearSavedTicket = () => {
  try {
    localStorage.removeItem(MY_TICKET_KEY)
  } catch {
    /* ignore */
  }
}
