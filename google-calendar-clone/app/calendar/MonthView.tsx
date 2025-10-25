
'use client'
import { useEffect, useState } from 'react'

async function fetchEvents(start: Date, end: Date) {
  const url = `/api/events?start=${start.toISOString()}&end=${end.toISOString()}`
  const res = await fetch(url)
  return res.json()
}

export default function MonthView({ baseDate, onOpenEvent }: { baseDate: Date, onOpenEvent: (ev: any) => void }) {
  const firstOfMonth = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1)
  const start = new Date(firstOfMonth); start.setDate(start.getDate() - ((start.getDay()+6)%7))
  const end = new Date(start); end.setDate(end.getDate() + 41); end.setHours(23,59,59,999)
  const days = [...Array(42)].map((_,i)=> new Date(start.getFullYear(), start.getMonth(), start.getDate()+i))
  const [events, setEvents] = useState<any[]>([])
  useEffect(()=>{ fetchEvents(start, end).then(setEvents) }, [start.toISOString(), end.toISOString()])

  return (
    <div className="grid grid-cols-7 border-t border-l" style={{ height: 'calc(100vh - 64px)' }}>
      {days.map((d,i)=> {
        const inMonth = d.getMonth()===baseDate.getMonth()
        const cellEvents = events.filter(e=> sameDay(new Date(e.startUtc), d))
        return (
          <div key={i} className={`border-b border-r p-1 ${inMonth? 'bg-white' : 'bg-gray-50'}`}>
            <div className={`text-xs mb-1 ${isToday(d)?'text-blue-600 font-semibold':''}`}>{d.getDate()}</div>
            <div className="space-y-1">
              {cellEvents.slice(0,3).map((ev:any)=>(
                <button key={ev.id} onClick={()=>onOpenEvent(ev)} className="w-full text-left text-xs rounded px-1 py-0.5 text-white" style={{ backgroundColor: ev.color ?? '#4285F4' }}>{ev.title}</button>
              ))}
              {cellEvents.length>3 && <div className="text-xs text-blue-600">+{cellEvents.length-3} more</div>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function sameDay(a: Date, b: Date) { return a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate() }
function isToday(d: Date) { const t = new Date(); return d.getFullYear()===t.getFullYear() && d.getMonth()===t.getMonth() && d.getDate()===t.getDate() }
