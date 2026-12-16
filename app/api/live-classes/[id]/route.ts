import { NextRequest, NextResponse } from 'next/server'
import { requireUser } from '@/lib/api-auth'
import { cancelLiveClass } from '@/lib/live-classes'

export const dynamic = 'force-dynamic'

// Admins cancel a class. It stops being listed, and its seats can't be reserved.
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireUser(request, ['admin'])
    if (auth.response) return auth.response

    if (!(await cancelLiveClass((await params).id))) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }
    return NextResponse.json({ cancelled: true })
  } catch (error) {
    console.error('Cancel live class error:', error)
    return NextResponse.json({ error: 'The class could not be cancelled. Please try again.' }, { status: 500 })
  }
}
