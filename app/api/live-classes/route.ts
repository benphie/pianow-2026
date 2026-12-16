import { NextRequest, NextResponse } from 'next/server'
import { requireUser } from '@/lib/api-auth'
import { lessonStartsAt, todayInUganda } from '@/lib/lesson-pricing'
import { createLiveClass, listUpcomingLiveClasses, seatHolders } from '@/lib/live-classes'
import { liveClassInput, parseBody } from '@/lib/validation'
import { classView } from './view'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const auth = await requireUser(request)
    if (auth.response) return auth.response

    const classes = await listUpcomingLiveClasses()
    const seats = await seatHolders(classes.map(liveClass => liveClass.id))
    return NextResponse.json({
      classes: classes.map(liveClass => classView(liveClass, seats.get(liveClass.id)!, auth.user)),
    })
  } catch (error) {
    console.error('List live classes error:', error)
    return NextResponse.json({ error: 'Live classes could not be loaded. Please try again.' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireUser(request, ['admin'])
    if (auth.response) return auth.response

    const parsed = await parseBody(request, liveClassInput)
    if (parsed.response) return parsed.response
    const input = parsed.data

    // Dates and times are East Africa Time; a date like 31 February comes back as a different day
    const startsAt = lessonStartsAt(input.date, input.time)
    if (Number.isNaN(startsAt) || todayInUganda(startsAt) !== input.date) {
      return NextResponse.json({ error: 'Choose a date.' }, { status: 400 })
    }
    if (startsAt <= Date.now()) {
      return NextResponse.json({ error: 'Choose a time that has not passed yet.' }, { status: 400 })
    }

    const liveClass = await createLiveClass({
      title: input.title,
      description: input.description || undefined,
      hostName: input.hostName,
      startsAt: new Date(startsAt).toISOString(),
      durationMinutes: input.durationMinutes,
      joinUrl: input.joinUrl,
      capacity: input.capacity ?? null,
      createdBy: auth.user.id,
    })
    return NextResponse.json({ liveClass }, { status: 201 })
  } catch (error) {
    console.error('Schedule live class error:', error)
    return NextResponse.json({ error: 'The class could not be saved. Please try again.' }, { status: 500 })
  }
}
