
'use client'
import { useEffect, useState } from 'react'

export type EventDraft = {
  id?: string
  title: string
  startUtc: string
  endUtc: string
  allDay: boolean
}

type Props = { open: boolean; onClose: () => void; onSave: (draft: EventDraft) => Promise<void>; onDelete?: (id: string) => Promise<void>; initial?: Partial<EventDraft> }

export default function EventModal({ open, onClose, onSave, onDelete, initial }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [start, setStart] = useState(initial?.startUtc ?? new Date().toISOString())
  const [end, setEnd] = useState(initial?.endUtc ?? new Date(Date.now()+60*60*1000).toISOString())
  const [allDay, setAllDay] = useState(initial?.allDay ?? false)

  useEffect(()=>{ if (open) { setTitle(initial?.title ?? ''); setStart(initial?.startUtc ?? new Date().toISOString()); setEnd(initial?.endUtc ?? new Date(Date.now()+60*60*1000).toISOString()); setAllDay(initial?.allDay ?? false) } }, [open])

  if (!open) return null
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-4">
        <h2 className="text-lg font-semibold mb-3">{initial?.id ? 'Edit Event' : 'Create Event'}</h2>
        <div className="space-y-3">
          <div>
            <label className="block text-sm mb-1">Title</label>
            <input className="w-full border rounded px-2 py-1" value={title} onChange={e=>setTitle(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm mb-1">Start</label>
              <input type="datetime-local" className="w-full border rounded px-2 py-1" value={toLocal(start)} onChange={e=>setStart(fromLocal(e.target.value))} />
            </div>
            <div>
              <label className="block text-sm mb-1">End</label>
              <input type="datetime-local" className="w-full border rounded px-2 py-1" value={toLocal(end)} onChange={e=>setEnd(fromLocal(e.target.value))} />
            </div>
          </div>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={allDay} onChange={e=>setAllDay(e.target.checked)} /> All day</label>
        </div>
        <div className="mt-4 flex justify-between">
          {initial?.id && onDelete ? (
            <button className="px-3 py-1 text-red-600" onClick={async ()=>{ await onDelete(initial.id!); onClose() }}>Delete</button>
          ) : <span />}
          <div className="flex gap-2">
            <button className="px-3 py-1 rounded border" onClick={onClose}>Cancel</button>
            <button className="px-3 py-1 rounded bg-blue-600 text-white" onClick={async ()=>{ await onSave({ id: initial?.id, title, startUtc: start, endUtc: end, allDay }); onClose() }}>Save</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function toLocal(iso: string) {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
function fromLocal(local: string) { return new Date(local).toISOString() }
