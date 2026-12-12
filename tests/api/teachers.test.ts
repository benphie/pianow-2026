import { expect, it } from 'vitest'
import { GET as listTeachers, POST as createTeacher } from '@/app/api/teachers/route'
import { apiRequest, makeUser } from '../helpers'

async function teachers() {
  return (await (await listTeachers(apiRequest('/api/teachers'))).json()).teachers
}

it('lists only teachers who were really added, without an invented rating or photo', async () => {
  expect(await teachers()).toEqual([])

  const { token } = await makeUser('admin')
  const { user } = await makeUser('teacher')
  const body = { userId: user.id, name: 'Ada Obi', bio: 'Gospel pianist.', specialties: ['Gospel'] }
  const created = await createTeacher(apiRequest('/api/teachers', { method: 'POST', token, body }))
  expect(created.status).toBe(201)

  const listed = await teachers()
  expect(listed).toHaveLength(1)
  expect(listed[0]).toMatchObject({ ...body, rating: 0, totalStudents: 0 })
  expect(listed[0].avatar).toBeUndefined()
})
