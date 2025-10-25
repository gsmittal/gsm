
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const user = await prisma.user.upsert({ where: { email: 'demo@example.com' }, create: { email: 'demo@example.com', name: 'Demo User' }, update: {} })
  let cal = await prisma.calendar.findFirst({ where: { ownerId: user.id } })
  if (!cal) cal = await prisma.calendar.create({ data: { name: 'My Calendar', color: '#4285F4', ownerId: user.id } })
  return NextResponse.json({ userId: user.id, calendarId: cal.id })
}
