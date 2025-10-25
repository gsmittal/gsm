
# Google Calendar Clone (High-Fidelity)

A fullstack, high-interaction calendar app that closely replicates Google Calendar’s UI/UX and core logic: month/week/day views, inline event creation, drag-to-move/resize (scaffolded), recurring events with exceptions, and smooth transitions.

## Tech Stack

- Next.js 14 (App Router) + React 18 + TypeScript
- Tailwind CSS (utility-first styling)
- Framer Motion (animations)
- TanStack Query (data fetching + optimistic updates) — optional enhancement
- Prisma ORM + SQLite (switchable to Postgres)

## Getting Started

~~~bash
# 1. Install deps
npm i

# 2. DB setup
npx prisma migrate dev --name init
npx prisma db seed

# 3. Run
npm run dev
~~~

Open http://localhost:3000.

## Architecture

- **Data**: `Event` stores UTC start/end + `eventTimezone`, supports recurrence via `RecurrenceRule`, exceptions via `ExceptionDate`, detached edits via child events.
- **API**: `GET /api/events?start=&end=` returns expanded occurrences in range; `POST` create; `PATCH` update/detach; `DELETE` remove.
- **UI**:
  - Month/Week/Day views with grid-based layout
  - Event blocks in Week/Day stack with lane computation to handle overlaps
  - Basic modal to create/edit events (can be extended with reminders, attendees)

## Business Logic & Edge Cases

- **Recurrence**: Supports DAILY/WEEKLY/MONTHLY with `interval`, `count`, `until`, `byWeekday` (e.g., "MO,WE,FR"); exceptions per date.
- **Edits**:
  - *This event*: detaches this instance by creating a child event and adding an exception to the parent series.
  - *This and following*: split the series (not fully wired in UI yet; API-ready).
- **Conflicts**: Visual stacking using lane computation; no hidden overlaps.
- **Timezones**: Persist UTC, render with `eventTimezone`. All-day events normalized.
- **Animations**: Framer Motion hooks are included; polish can be expanded.

## Project Structure

~~~text
app/
  calendar/
    page.tsx
    MonthView.tsx
    WeekView.tsx
    DayView.tsx
    CalendarHeader.tsx
    utils/
      date.ts
      recurrence.ts
      conflicts.ts
  api/events/
    route.ts
    [id]/route.ts
  api/bootstrap/route.ts
lib/prisma.ts
prisma/schema.prisma
prisma/seed.js
~~~

## API Examples

~~~http
GET /api/events?start=2025-01-01T00:00:00.000Z&end=2025-02-01T00:00:00.000Z
~~~

~~~http
POST /api/events
Content-Type: application/json
{
  "calendarId": "<calendar-id>",
  "ownerId": "<user-id>",
  "title": "Standup",
  "startUtc": "2025-01-10T17:00:00.000Z",
  "endUtc": "2025-01-10T17:15:00.000Z",
  "recurrence": { "freq": "WEEKLY", "byWeekday": "MO,TU,WE,TH,FR" }
}
~~~

## Notes on Fidelity

The visual layout, colors, and interactions intentionally echo Google Calendar for educational purposes. No proprietary assets are used.

## Future Enhancements

- Google OAuth / multi-user sharing + ACLs
- ICS import/export
- Reminders (email/push) and notifications
- Real-time collaboration (Socket.IO)
- Full RFC 5545 RRULE support (`rrule` package)
- Mobile gesture support (long press to create)

## Deploy

- Vercel for frontend + API route handlers.
- Neon/Render/Fly.io for Postgres (optional) — update `datasource` URL in `schema.prisma` and set `DATABASE_URL` in env.

## GitHub

~~~bash
# Initialize repo and push
git init
git add .
git commit -m "Initial commit: calendar clone"
# Create a repo on GitHub, then:
git branch -M main
git remote add origin https://github.com/<your-username>/google-calendar-clone.git
git push -u origin main
~~~
