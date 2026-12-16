import { readFileSync } from 'fs'
import { expect, it } from 'vitest'
import { POST as apply } from '@/app/api/teachers/apply/route'
import { POST as logPractice } from '@/app/api/practice/route'
import { apiRequest, makeUser, uniqueEmail } from '../helpers'

// The live database keys these tables by UUID and refuses any other ID
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

it('gives a new teacher application a UUID', async () => {
  const body = { firstName: 'Ada', lastName: 'Obi', email: uniqueEmail('applicant'), phone: '+256700000000' }

  const res = await apply(apiRequest('/api/teachers/apply', { method: 'POST', body }))

  expect(res.status).toBe(201)
  expect((await res.json()).application.id).toMatch(UUID)
})

it('gives a logged practice session a UUID', async () => {
  const { token } = await makeUser()
  const body = { date: '2026-12-16', duration: 30, lesson: 'Scales' }

  const res = await logPractice(apiRequest('/api/practice', { method: 'POST', token, body }))

  expect(res.status).toBe(201)
  expect((await res.json()).session.id).toMatch(UUID)
})

it('keys applications, notifications and practice sessions by UUID in the schema, as the live database does', () => {
  const schema = readFileSync('supabase/schema.sql', 'utf8')

  for (const table of ['teacher_applications', 'notifications', 'practice_sessions']) {
    expect(schema).toMatch(new RegExp(`CREATE TABLE IF NOT EXISTS ${table} \\(\\s*id UUID PRIMARY KEY DEFAULT gen_random_uuid\\(\\)`))
  }
})
