
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    create: { email: 'demo@example.com', name: 'Demo User' },
    update: {},
  })

  let cal = await prisma.calendar.findFirst({ where: { ownerId: user.id } })
  if (!cal) cal = await prisma.calendar.create({ data: { name: 'My Calendar', color: '#4285F4', ownerId: user.id } })

  const now = new Date()
  const start = new Date(now)
  start.setHours(13, 0, 0, 0)
  const end = new Date(now)
  end.setHours(14, 0, 0, 0)

  const exist = await prisma.event.findFirst({ where: { title: 'Seed Event' } })
  if (!exist) {
    await prisma.event.create({
      data: {
        calendarId: cal.id,
        ownerId: user.id,
        title: 'Seed Event',
        startUtc: start,
        endUtc: end,
        eventTimezone: 'UTC',
        allDay: false,
      }
    })
  }
}

main().finally(async () => { await prisma.$disconnect() })
