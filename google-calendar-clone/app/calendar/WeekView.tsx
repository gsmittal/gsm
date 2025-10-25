
'use client'
import { useEffect, useMemo, useState } from 'react'
import { computeLanes } from './utils/conflicts'

async function fetchEvents(start: Date, end: Date) {
  const url = `/api/events?start=${start.toISOString()}&end=${end.toISOString()}`
  const res = await fetch(url)
  return res.json()
}

export default function WeekView({ baseDate, onOpenEvent }: { baseDate: Date, onOpenEvent: (ev: any) => void }) {
  const start = useMemo(() => {
    const d = new Date(baseDate); const day = d.getDay(); const diff = (day+6)%7; d.setDate(d.getDate()-diff); d.setHours(0,0,0,0); return d
  }, [baseDate])
  const end = useMemo(() => { const d = new Date(start); d.setDate(d.getDate()+7); return d }, [start])
  const days = [...Array(7)].map((_,i)=> new Date(start.getFullYear(), start.getMonth(), start.getDate()+i))

  const [events, setEvents] = useState<any[]>([])
  useEffect(()=>{ fetchEvents(start, end).then(setEvents) }, [start.toISOString(), end.toISOString()])

  return (
    <div className="flex flex-col h-[calc(100vh-64px)]">
      <div className="grid" style={{ gridTemplateColumns: '64px repeat(7, 1fr)' }}>
        <div></div>
        {days.map((d,i)=> (
          <div key={i} className={`p-2 border-b text-center ${isToday(d)?'text-blue-600 font-semibold':''}`}>{d.toLocaleDateString(undefined,{ weekday:'short', day:'numeric'})}</div>
        ))}
      </div>
      <div className="flex flex-1 overflow-auto">
        <div className="w-16 border-r text-xs text-right pr-1">
          {Array.from({length:24}).map((_,h)=> (
            <div key={h} className="h-16 border-b">{h.toString().padStart(2,'0')}:00</div>
          ))}
        </div>
        {days.map((d,di)=> (
          <DayColumn key={di} date={d} allEvents={events.filter(e=>new Date(e.startUtc).getDay()===d.getDay())} onOpenEvent={onOpenEvent} />
        ))}
      </div>
    </div>
  )
}

function DayColumn({ date, allEvents, onOpenEvent }: { date: Date, allEvents: any[], onOpenEvent: (ev: any)=>void }) {
  const startOfDay = new Date(date); startOfDay.setHours(0,0,0,0)
  const endOfDay = new Date(date); endOfDay.setHours(24,0,0,0)
  const events = allEvents.filter(e => new Date(e.startUtc) < endOfDay && new Date(e.endUtc) > startOfDay)
  const layout = computeLanes(events.map(e=>({ id: e.id, startUtc: new Date(e.startUtc), endUtc: new Date(e.endUtc) })))

  return (
    <div className="relative flex-1 border-r time-grid">
      {events.map(ev=>{
        const s = new Date(ev.startUtc), e = new Date(ev.endUtc)
        const top = ((s.getHours()*60 + s.getMinutes())/60)*64
        const height = (((e.getHours()*60 + e.getMinutes()) - (s.getHours()*60 + s.getMinutes()))/60)*64
        const laneInfo = layout.get(ev.id) || { lane: 0, total: 1 }
        const widthPct = 100 / laneInfo.total
        const leftPct = laneInfo.lane * widthPct
        return (
          <button key={ev.id} onClick={()=>onOpenEvent(ev)} className="event cursor-pointer text-left" style={{ top, height, left: `${leftPct}%`, width: `${widthPct}%`, backgroundColor: ev.color ?? '#4285F4' }} title={ev.title}>
            <div className="px-2 py-1 truncate">{ev.title}</div>
          </button>
        )
      })}
    </div>
  )
}

function isToday(d: Date) { const t = new Date(); return d.getFullYear()===t.getFullYear() && d.getMonth()===t.getMonth() && d.getDate()===t.getDate() }
