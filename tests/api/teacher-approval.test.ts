import { describe, expect, it } from 'vitest'
import { GET as currentUser } from '@/app/api/auth/me/route'
import { PATCH } from '@/app/api/teachers/apply/[id]/route'
import { POST as apply } from '@/app/api/teachers/apply/route'
import { GET as listTeachers } from '@/app/api/teachers/route'
import { getTeacherApplicationById } from '@/lib/supabase-db'
import { apiRequest, makeUser, routeContext, uniqueEmail } from '../helpers'

async function applyAs(applicant: { token?: string; email: string }) {
  const body = {
    firstName: 'Ada',
    lastName: 'Obi',
    email: applicant.email,
    phone: '+234 800 000 0000',
    instruments: ['Piano', 'Voice'],
    bio: 'Gospel pianist.',
    education: 'BA Music\nDiploma in Worship',
  }
  const res = await apply(apiRequest('/api/teachers/apply', { method: 'POST', token: applicant.token, body }))
  return (await res.json()).application.id as string
}

const decide = (id: string, status: unknown, token?: string) =>
  PATCH(apiRequest(`/api/teachers/apply/${id}`, { method: 'PATCH', token, body: { status } }), routeContext(id))

async function teachersOf(userId: string) {
  const { teachers } = await (await listTeachers(apiRequest('/api/teachers'))).json()
  return teachers.filter((teacher: { userId: string }) => teacher.userId === userId)
}

const roleOf = async (token: string) =>
  (await (await currentUser(apiRequest('/api/auth/me', { token }))).json()).user.role

describe('deciding on a teacher application', () => {
  it('is only for admins', async () => {
    const { user, token } = await makeUser()
    const teacher = await makeUser('teacher')
    const id = await applyAs({ email: user.email, token })

    expect((await decide(id, 'approved')).status).toBe(401)
    expect((await decide(id, 'approved', token)).status).toBe(403)
    expect((await decide(id, 'approved', teacher.token)).status).toBe(403)
    expect((await getTeacherApplicationById(id))?.status).toBe('pending')
  })

  it('makes an approved applicant a teacher with a public profile', async () => {
    const admin = await makeUser('admin')
    const { user, token } = await makeUser()
    const id = await applyAs({ email: user.email, token })

    expect((await decide(id, 'approved', admin.token)).status).toBe(200)

    expect((await getTeacherApplicationById(id))?.status).toBe('approved')
    expect(await roleOf(token)).toBe('teacher')
    const [profile, ...duplicates] = await teachersOf(user.id)
    expect(profile).toMatchObject({
      name: 'Ada Obi',
      bio: 'Gospel pianist.',
      specialties: ['Piano', 'Voice'],
      education: ['BA Music', 'Diploma in Worship'],
      certifications: [],
    })
    expect(duplicates).toEqual([])
    expect(JSON.stringify(profile)).not.toMatch(/800 000 0000|@test\.dev/)
  })

  it('gives a declined applicant no profile or role', async () => {
    const admin = await makeUser('admin')
    const { user, token } = await makeUser()
    const id = await applyAs({ email: user.email, token })

    expect((await decide(id, 'rejected', admin.token)).status).toBe(200)

    expect((await getTeacherApplicationById(id))?.status).toBe('rejected')
    expect(await roleOf(token)).toBe('user')
    expect(await teachersOf(user.id)).toEqual([])
  })

  it('finds the account of someone who applied before signing up', async () => {
    const admin = await makeUser('admin')
    const { user, token } = await makeUser()
    const id = await applyAs({ email: user.email })

    expect((await decide(id, 'approved', admin.token)).status).toBe(200)
    expect(await roleOf(token)).toBe('teacher')
  })

  it('waits when the applicant has no account', async () => {
    const admin = await makeUser('admin')
    const email = uniqueEmail()
    const id = await applyAs({ email })

    const res = await decide(id, 'approved', admin.token)

    expect(res.status).toBe(409)
    expect((await res.json()).error).toContain(email)
    expect((await getTeacherApplicationById(id))?.status).toBe('pending')
  })

  it('cannot be decided twice', async () => {
    const admin = await makeUser('admin')
    const { user, token } = await makeUser()
    const id = await applyAs({ email: user.email, token })
    await decide(id, 'approved', admin.token)

    expect((await decide(id, 'rejected', admin.token)).status).toBe(409)
    expect((await getTeacherApplicationById(id))?.status).toBe('approved')
  })

  it('keeps an existing profile and an admin role', async () => {
    const admin = await makeUser('admin')
    const first = await applyAs({ email: admin.user.email, token: admin.token })
    await decide(first, 'approved', admin.token)
    const second = await applyAs({ email: admin.user.email, token: admin.token })

    expect((await decide(second, 'approved', admin.token)).status).toBe(200)
    expect(await teachersOf(admin.user.id)).toHaveLength(1)
    expect(await roleOf(admin.token)).toBe('admin')
  })

  it('refuses other statuses and unknown applications', async () => {
    const { user, token } = await makeUser('admin')
    const id = await applyAs({ email: user.email, token })

    expect((await decide(id, 'pending', token)).status).toBe(400)
    expect((await decide('app-missing', 'approved', token)).status).toBe(404)
  })
})
