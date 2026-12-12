import { NextRequest, NextResponse } from 'next/server'
import { requireUser } from '@/lib/api-auth'
import {
  createTeacher,
  getTeacherApplicationById,
  getTeachers,
  getUserByEmail,
  getUserById,
  updateTeacherApplicationStatus,
  updateUserRole,
} from '@/lib/supabase-db'
import { applicationDecision, parseBody } from '@/lib/validation'

export const dynamic = 'force-dynamic'

const lines = (text?: string) => (text ?? '').split('\n').map(line => line.trim()).filter(Boolean)

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await requireUser(request, ['admin'])
    if (auth.response) return auth.response

    const parsed = await parseBody(request, applicationDecision)
    if (parsed.response) return parsed.response
    const { status } = parsed.data

    const application = await getTeacherApplicationById((await params).id)
    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }
    if (application.status === 'approved' || application.status === 'rejected') {
      return NextResponse.json({ error: 'This application has already been decided' }, { status: 409 })
    }

    if (status === 'approved') {
      const account = application.userId
        ? await getUserById(application.userId)
        : await getUserByEmail(application.email)
      if (!account) {
        return NextResponse.json(
          { error: `There is no PIANOW account for ${application.email}. Ask them to sign up with that email, then approve.` },
          { status: 409 }
        )
      }

      // The status is saved last, and finished steps are skipped, so approving again completes a half-done approval
      if (!(await getTeachers()).some(teacher => teacher.userId === account.id)) {
        await createTeacher({
          userId: account.id,
          name: `${application.firstName} ${application.lastName}`.trim(),
          bio: application.bio,
          specialties: application.instruments,
          education: lines(application.education),
          certifications: lines(application.certifications),
        })
      }
      if (account.role !== 'admin') await updateUserRole(account.id, 'teacher')
    }

    await updateTeacherApplicationStatus(application.id, status)

    return NextResponse.json({ application: { ...application, status } })
  } catch (error) {
    console.error('Teacher application decision error:', error)
    return NextResponse.json({ error: 'The decision could not be saved. Please try again.' }, { status: 500 })
  }
}
