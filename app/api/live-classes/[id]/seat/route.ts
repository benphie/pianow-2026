import { NextRequest, NextResponse } from 'next/server'
import { requireUser } from '@/lib/api-auth'
import { getLiveClass, LiveClass, releaseSeat, reserveSeat, seatHolders } from '@/lib/live-classes'
import type { User } from '@/lib/types'
import { classView } from '../../view'

export const dynamic = 'force-dynamic'

const isOpen = (liveClass: LiveClass | null): liveClass is LiveClass =>
  liveClass !== null &&
  !liveClass.cancelled &&
  Date.parse(liveClass.startsAt) + liveClass.durationMinutes * 60_000 > Date.now()

// The class as the person now sees it
async function answer(liveClass: LiveClass, user: User) {
  const seats = (await seatHolders([liveClass.id])).get(liveClass.id)!
  return NextResponse.json({ liveClass: classView(liveClass, seats, user) })
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireUser(request)
    if (auth.response) return auth.response

    const liveClass = await getLiveClass((await params).id)
    if (!isOpen(liveClass)) return NextResponse.json({ error: 'This class is no longer on.' }, { status: 404 })

    if ((await reserveSeat(liveClass, auth.user.id)) === 'full') {
      return NextResponse.json({ error: 'This class is full.' }, { status: 409 })
    }
    return answer(liveClass, auth.user)
  } catch (error) {
    console.error('Reserve seat error:', error)
    return NextResponse.json({ error: 'Your seat could not be reserved. Please try again.' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireUser(request)
    if (auth.response) return auth.response

    const liveClass = await getLiveClass((await params).id)
    if (!liveClass) return NextResponse.json({ error: 'Class not found' }, { status: 404 })

    await releaseSeat(liveClass.id, auth.user.id)
    return answer(liveClass, auth.user)
  } catch (error) {
    console.error('Give up seat error:', error)
    return NextResponse.json({ error: 'Your seat could not be given up. Please try again.' }, { status: 500 })
  }
}
