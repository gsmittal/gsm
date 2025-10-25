
'use client'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import CalendarHeader from './CalendarHeader'
import MonthView from './MonthView'
import WeekView from './WeekView'
import DayView from './DayView'
import EventModal, { EventDraft } from './EventModal'

export default function CalendarPage() {
  const sp = useSearchParams()
  const view = sp.get('view') ?? 'month'
  const dateStr = sp.get('date')
  const baseDate = dateStr ? new Date(dateStr) : new Date()

  const [ids, setIds] = useState<{ userId: string, calendarId: string } | null>(null)
  const [open, setOpen] = useState(false)
  const [initial, setInitial] = useState<Partial<EventDraft> | undefined>(undefined)

  useEffect(()=>{ fetch('/api/bootstrap').then(r=>r.json()).then(setIds) }, [])

  const onCreate = () => {
    const start = new Date(); const end = new Date(start.getTime()+60*60*1000)
    setInitial({ title: '', startUtc: start.toISOString(), endUtc: end.toISOString(), allDay: false })
    setOpen(true)
  }

  const onOpenEvent = (ev: any) => {
    setInitial({ id: ev.id, title: ev.title, startUtc: ev.startUtc, endUtc: ev.endUtc, allDay: ev.allDay })
    setOpen(true)
  }

  const save = async (draft: EventDraft) => {
    if (!ids) return
    if (draft.id) {
      await fetch(`/api/events/${draft.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: draft.title, startUtc: draft.startUtc, endUtc: draft.endUtc, allDay: draft.allDay }) })
    } else {
      await fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ calendarId: ids.calendarId, ownerId: ids.userId, title: draft.title, startUtc: draft.startUtc, endUtc: draft.endUtc, allDay: draft.allDay }) })
    }
  }

  const del = async (id: string) => { await fetch(`/api/events/${id}`, { method: 'DELETE' }) }

  return (
    <main className="h-screen flex flex-col">
      <CalendarHeader />
      {view==='month' && <MonthView baseDate={baseDate} onOpenEvent={onOpenEvent} />}
      {view==='week' && <WeekView baseDate={baseDate} onOpenEvent={onOpenEvent} />}
      {view==='day' && <DayView baseDate={baseDate} />}

      <button onClick={onCreate} className="fixed bottom-6 right-6 rounded-full bg-blue-600 text-white px-4 py-3 shadow-lg">+ New event</button>

      <EventModal open={open} onClose={()=>setOpen(false)} onSave={save} onDelete={del} initial={initial} />
    </main>
  )
}
