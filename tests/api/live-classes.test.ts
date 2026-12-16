import { describe, expect, it } from 'vitest'
import { DELETE as cancelClass } from '@/app/api/live-classes/[id]/route'
import { DELETE as giveUpSeat, POST as reserveSeat } from '@/app/api/live-classes/[id]/seat/route'
import { GET as listClasses, POST as scheduleClass } from '@/app/api/live-classes/route'
import { todayInUganda } from '@/lib/lesson-pricing'
import { createLiveClass } from '@/lib/live-classes'
import { apiRequest, makeUser, routeContext } from '../helpers'

const DAY = 24 * 60 * 60 * 1000
const inDays = (days: number) => todayInUganda(Date.now() + days * DAY)

const newClass = (overrides: Record<string, unknown> = {}) => ({
  title: `Playing by ear ${Math.random()}`,
  description: 'Find the chords of a hymn without sheet music.',
  hostName: 'Joseph Okello',
  date: inDays(3),
  time: '18:00',
  durationMinutes: 60,
  joinUrl: 'https://meet.google.com/abc-defg-hij',
  capacity: null,
  ...overrides,
})

const schedule = (token: string | undefined, body: unknown) =>
  scheduleClass(apiRequest('/api/live-classes', { method: 'POST', token, body }))

async function scheduled(overrides: Record<string, unknown> = {}) {
  const admin = await makeUser('admin')
  const res = await schedule(admin.token, newClass(overrides))
  expect(res.status).toBe(201)
  return (await res.json()).liveClass
}

async function listFor(token: string) {
  const { classes } = await (await listClasses(apiRequest('/api/live-classes', { token }))).json()
  return classes as Array<Record<string, any>>
}
const seen = async (token: string, id: string) => (await listFor(token)).find(found => found.id === id)!

const reserve = (id: string, token: string) =>
  reserveSeat(apiRequest(`/api/live-classes/${id}/seat`, { method: 'POST', token }), routeContext(id))
const leave = (id: string, token: string) =>
  giveUpSeat(apiRequest(`/api/live-classes/${id}/seat`, { method: 'DELETE', token }), routeContext(id))

describe('scheduling a live class', () => {
  it('is only for admins', async () => {
    const member = await makeUser()
    expect((await schedule(undefined, newClass())).status).toBe(401)
    expect((await schedule(member.token, newClass())).status).toBe(403)
  })

  it('saves the class with its start time in East Africa Time', async () => {
    const liveClass = await scheduled({ date: '2099-01-05', time: '18:00' })

    expect(liveClass).toMatchObject({ hostName: 'Joseph Okello', durationMinutes: 60, startsAt: '2099-01-05T15:00:00.000Z' })
  })

  it('needs a secure web link to join', async () => {
    const admin = await makeUser('admin')

    const res = await schedule(admin.token, newClass({ joinUrl: 'javascript:alert(1)' }))

    expect(res.status).toBe(400)
    expect((await res.json()).error).toBe('Enter the https:// link people use to join, such as a YouTube Live or Google Meet link.')
  })

  it('refuses a start time that has passed', async () => {
    const admin = await makeUser('admin')

    const res = await schedule(admin.token, newClass({ date: inDays(-1) }))

    expect(res.status).toBe(400)
    expect((await res.json()).error).toBe('Choose a time that has not passed yet.')
  })
})

describe('reserving a seat', () => {
  it('shows the join link only to people with a seat', async () => {
    const liveClass = await scheduled()
    const member = await makeUser()

    const before = await seen(member.token, liveClass.id)
    const res = await reserve(liveClass.id, member.token)
    const after = await seen(member.token, liveClass.id)

    expect(before).toMatchObject({ reserved: false, seatsTaken: 0 })
    expect(before.joinUrl).toBeUndefined()
    expect(res.status).toBe(200)
    expect(after).toMatchObject({ reserved: true, seatsTaken: 1, joinUrl: 'https://meet.google.com/abc-defg-hij' })
  })

  it('shows admins the join link without a seat', async () => {
    const liveClass = await scheduled()
    const admin = await makeUser('admin')

    expect((await seen(admin.token, liveClass.id)).joinUrl).toBe('https://meet.google.com/abc-defg-hij')
  })

  it('gives each person one seat however often they reserve', async () => {
    const liveClass = await scheduled()
    const member = await makeUser()

    await reserve(liveClass.id, member.token)
    await reserve(liveClass.id, member.token)

    expect((await seen(member.token, liveClass.id)).seatsTaken).toBe(1)
  })

  it('refuses a seat once the class is full', async () => {
    const liveClass = await scheduled({ capacity: 1 })
    await reserve(liveClass.id, (await makeUser()).token)

    const res = await reserve(liveClass.id, (await makeUser()).token)

    expect(res.status).toBe(409)
    expect((await res.json()).error).toBe('This class is full.')
  })

  it('lets a person give up their seat', async () => {
    const liveClass = await scheduled({ capacity: 1 })
    const member = await makeUser()
    await reserve(liveClass.id, member.token)

    await leave(liveClass.id, member.token)

    expect(await seen(member.token, liveClass.id)).toMatchObject({ reserved: false, seatsTaken: 0 })
    expect((await reserve(liveClass.id, (await makeUser()).token)).status).toBe(200)
  })
})

describe('which classes are listed', () => {
  it('leaves out cancelled classes, and their seats can no longer be reserved', async () => {
    const liveClass = await scheduled()
    const admin = await makeUser('admin')
    const member = await makeUser()

    const res = await cancelClass(apiRequest(`/api/live-classes/${liveClass.id}`, { method: 'DELETE', token: admin.token }), routeContext(liveClass.id))

    expect(res.status).toBe(200)
    expect(await seen(member.token, liveClass.id)).toBeUndefined()
    expect((await reserve(liveClass.id, member.token)).status).toBe(404)
  })

  it('only lets admins cancel a class', async () => {
    const liveClass = await scheduled()
    const member = await makeUser()

    const res = await cancelClass(apiRequest(`/api/live-classes/${liveClass.id}`, { method: 'DELETE', token: member.token }), routeContext(liveClass.id))

    expect(res.status).toBe(403)
  })

  it('leaves out classes that have finished, and lists the rest soonest first', async () => {
    const finished = await createLiveClass({
      title: 'Yesterday',
      hostName: 'Joseph',
      startsAt: new Date(Date.now() - DAY).toISOString(),
      durationMinutes: 60,
      joinUrl: 'https://meet.google.com/old',
      capacity: null,
      createdBy: (await makeUser('admin')).user.id,
    })
    const later = await scheduled({ date: inDays(5) })
    const sooner = await scheduled({ date: inDays(2) })
    const member = await makeUser()

    const ids = (await listFor(member.token)).map(found => found.id)

    expect(ids).not.toContain(finished.id)
    expect(ids.indexOf(sooner.id)).toBeLessThan(ids.indexOf(later.id))
  })
})
