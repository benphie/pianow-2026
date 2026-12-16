import { beforeEach, describe, expect, it, vi } from 'vitest'

const email = vi.hoisted(() => ({
  isEmailConfigured: vi.fn(() => true),
  sendNoticeEmail: vi.fn(async (_notice: { to: string; subject: string; lines: string[]; link: string }) => {}),
}))
vi.mock('@/lib/email', () => email)

// Work the routes leave for after their answer; tests run it when they choose
const background = vi.hoisted(() => [] as Array<() => unknown>)
vi.mock('next/server', async original => ({
  ...(await original<typeof import('next/server')>()),
  after: (task: () => unknown) => {
    background.push(task)
  },
}))
async function finishBackgroundWork() {
  while (background.length) await background.shift()!()
}

import { GET as myBookings, POST as requestLesson } from '@/app/api/bookings/route'
import { PATCH as changeBooking } from '@/app/api/bookings/[id]/route'
import { GET as teachingPage, PUT as saveLessonDetails } from '@/app/api/teach/route'
import { createBooking } from '@/lib/bookings'
import { todayInUganda } from '@/lib/lesson-pricing'
import { apiRequest, makeTeacher, makeUser, routeContext } from '../helpers'

const DAY = 24 * 60 * 60 * 1000
const inDays = (days: number) => todayInUganda(Date.now() + days * DAY)

const details = {
  area: 'Ntinda',
  lessonTypes: ['home', 'online'],
  hourlyRate: 40_000,
  travelFee: 10_000,
  acceptingBookings: true,
}

const saveDetails = (token: string, body: unknown) => saveLessonDetails(apiRequest('/api/teach', { method: 'PUT', token, body }))

async function bookableTeacher(overrides: Partial<typeof details> = {}) {
  const teacher = await makeTeacher()
  const res = await saveDetails(teacher.token, { ...details, ...overrides })
  expect(res.status).toBe(200)
  return teacher
}

const lessonRequest = (teacherId: string, overrides: Record<string, unknown> = {}) => ({
  teacherId,
  lessonType: 'home',
  date: inDays(7),
  time: '10:00',
  durationMinutes: 60,
  address: 'Plot 4, Ntinda Road',
  contactPhone: '0700 123456',
  goal: 'Play hymns for church',
  ...overrides,
})

const ask = (token: string | undefined, body: unknown) =>
  requestLesson(apiRequest('/api/bookings', { method: 'POST', token, body }))

async function askFor(token: string, teacherId: string, overrides: Record<string, unknown> = {}) {
  const res = await ask(token, lessonRequest(teacherId, overrides))
  expect(res.status).toBe(201)
  return (await res.json()).booking
}

// A lesson saved straight to the store, for times the API would refuse
const pastLesson = (
  student: Awaited<ReturnType<typeof makeUser>>,
  teacher: Awaited<ReturnType<typeof makeTeacher>>
) => ({
  studentId: student.user.id,
  studentName: student.user.name,
  teacherId: teacher.profile.id,
  teacherName: teacher.profile.name,
  lessonType: 'online' as const,
  date: inDays(-1),
  time: '10:00',
  durationMinutes: 60,
  price: 40_000,
  contactPhone: '0700 123456',
  status: 'confirmed' as const,
})

const act = (id: string, token: string, action: string) =>
  changeBooking(apiRequest(`/api/bookings/${id}`, { method: 'PATCH', token, body: { action } }), routeContext(id))

beforeEach(() => {
  background.length = 0
  email.isEmailConfigured.mockReturnValue(true)
  email.sendNoticeEmail.mockReset()
  email.sendNoticeEmail.mockResolvedValue(undefined)
})

describe('a teacher setting up lessons', () => {
  it('saves the area, lesson types, rate and travel fee', async () => {
    const teacher = await bookableTeacher()

    const { teacher: saved } = await (await teachingPage(apiRequest('/api/teach', { token: teacher.token }))).json()

    expect(saved).toMatchObject(details)
  })

  it('needs an area, a lesson type and a rate before taking bookings', async () => {
    const teacher = await makeTeacher()

    const res = await saveDetails(teacher.token, { ...details, hourlyRate: null })

    expect(res.status).toBe(400)
    expect((await res.json()).error).toBe('To take bookings, set your area, at least one lesson type and your hourly rate.')
  })

  it('can be saved unfinished while not taking bookings', async () => {
    const teacher = await makeTeacher()

    const res = await saveDetails(teacher.token, { area: '', lessonTypes: [], hourlyRate: null, travelFee: 0, acceptingBookings: false })

    expect(res.status).toBe(200)
  })

  it('is only for people with a teacher profile', async () => {
    const student = await makeUser()

    expect((await saveDetails(student.token, details)).status).toBe(403)
    expect((await teachingPage(apiRequest('/api/teach', { token: student.token }))).status).toBe(403)
  })
})

describe('asking for a lesson', () => {
  it('saves a pending request with the price worked out by the server', async () => {
    const teacher = await bookableTeacher()
    const student = await makeUser()

    const booking = await askFor(student.token, teacher.profile.id, { price: 1 })

    expect(booking).toMatchObject({
      status: 'pending',
      price: 50_000,
      teacherId: teacher.profile.id,
      studentId: student.user.id,
      lessonType: 'home',
      address: 'Plot 4, Ntinda Road',
    })
  })

  it('emails the teacher about the request', async () => {
    const teacher = await bookableTeacher()
    const student = await makeUser()

    await askFor(student.token, teacher.profile.id)
    await finishBackgroundWork()

    expect(email.sendNoticeEmail).toHaveBeenCalledTimes(1)
    const notice = email.sendNoticeEmail.mock.calls[0][0]
    expect(notice.to).toBe(teacher.user.email)
    expect(notice.subject).toBe('New lesson request from Test user')
    expect(notice.link).toBe('http://localhost/teach')
  })

  it('needs a login', async () => {
    const teacher = await bookableTeacher()
    expect((await ask(undefined, lessonRequest(teacher.profile.id))).status).toBe(401)
  })

  it('refuses a teacher who is not taking bookings', async () => {
    const teacher = await bookableTeacher({ acceptingBookings: false })
    const student = await makeUser()

    const res = await ask(student.token, lessonRequest(teacher.profile.id))

    expect(res.status).toBe(409)
    expect((await res.json()).error).toBe("This teacher isn't taking bookings right now.")
  })

  it('refuses a lesson type the teacher does not offer', async () => {
    const teacher = await bookableTeacher()
    const student = await makeUser()

    const res = await ask(student.token, lessonRequest(teacher.profile.id, { lessonType: 'studio' }))

    expect(res.status).toBe(409)
    expect((await res.json()).error).toBe("This teacher doesn't offer that kind of lesson.")
  })

  it('needs an address for a lesson at home', async () => {
    const teacher = await bookableTeacher()
    const student = await makeUser()

    const res = await ask(student.token, lessonRequest(teacher.profile.id, { address: '  ' }))

    expect(res.status).toBe(400)
    expect((await res.json()).error).toBe('Enter the address where the lesson will be.')
  })

  it('refuses a time that has passed or is more than 90 days away', async () => {
    const teacher = await bookableTeacher()
    const student = await makeUser()

    const past = await ask(student.token, lessonRequest(teacher.profile.id, { date: inDays(-1) }))
    const far = await ask(student.token, lessonRequest(teacher.profile.id, { date: inDays(95) }))

    expect(past.status).toBe(400)
    expect((await past.json()).error).toBe('Choose a time that has not passed yet.')
    expect(far.status).toBe(400)
    expect((await far.json()).error).toBe('Choose a date within the next 90 days.')
  })

  it('refuses a lesson with yourself', async () => {
    const teacher = await bookableTeacher()

    const res = await ask(teacher.token, lessonRequest(teacher.profile.id))

    expect(res.status).toBe(400)
    expect((await res.json()).error).toBe("You can't book a lesson with yourself.")
  })

  it('allows at most 5 requests waiting for an answer', async () => {
    const teacher = await bookableTeacher()
    const student = await makeUser()
    for (let day = 1; day <= 5; day++) await askFor(student.token, teacher.profile.id, { date: inDays(day) })

    const res = await ask(student.token, lessonRequest(teacher.profile.id, { date: inDays(6) }))

    expect(res.status).toBe(429)
    expect((await res.json()).error).toBe(
      'You have 5 lesson requests waiting for an answer. Wait for a teacher to reply, or cancel one, before asking again.'
    )
  })

  it('does not count requests whose time passed without an answer', async () => {
    const teacher = await bookableTeacher()
    const student = await makeUser()
    for (let day = 1; day <= 5; day++) {
      await createBooking({ ...pastLesson(student, teacher), date: inDays(-day), status: 'pending' })
    }

    const res = await ask(student.token, lessonRequest(teacher.profile.id))

    expect(res.status).toBe(201)
  })

  it('lists only your own lessons', async () => {
    const teacher = await bookableTeacher()
    const student = await makeUser()
    const someoneElse = await makeUser()
    const booking = await askFor(student.token, teacher.profile.id)
    await askFor(someoneElse.token, teacher.profile.id)

    const { bookings } = await (await myBookings(apiRequest('/api/bookings', { token: student.token }))).json()

    expect(bookings.map((found: { id: string }) => found.id)).toEqual([booking.id])
  })
})

describe('answering a lesson request', () => {
  it('lets the teacher accept, and emails the student', async () => {
    const teacher = await bookableTeacher()
    const student = await makeUser()
    const booking = await askFor(student.token, teacher.profile.id)
    await finishBackgroundWork()
    email.sendNoticeEmail.mockClear()

    const res = await act(booking.id, teacher.token, 'accept')
    await finishBackgroundWork()

    expect(res.status).toBe(200)
    expect((await res.json()).booking.status).toBe('confirmed')
    const notice = email.sendNoticeEmail.mock.calls[0][0]
    expect(notice.to).toBe(student.user.email)
    expect(notice.subject).toBe('Test Teacher accepted your lesson')
    expect(notice.link).toBe('http://localhost/account/lessons')
  })

  it('shows the teacher who asked, with their email and phone', async () => {
    const teacher = await bookableTeacher()
    const student = await makeUser()
    await askFor(student.token, teacher.profile.id)

    const { bookings } = await (await teachingPage(apiRequest('/api/teach', { token: teacher.token }))).json()

    expect(bookings).toHaveLength(1)
    expect(bookings[0]).toMatchObject({ studentName: 'Test user', studentEmail: student.user.email, contactPhone: '0700 123456' })
  })

  it('lets the teacher decline', async () => {
    const teacher = await bookableTeacher()
    const student = await makeUser()
    const booking = await askFor(student.token, teacher.profile.id)

    const res = await act(booking.id, teacher.token, 'decline')

    expect((await res.json()).booking.status).toBe('declined')
  })

  it('does not let the student accept their own request', async () => {
    const teacher = await bookableTeacher()
    const student = await makeUser()
    const booking = await askFor(student.token, teacher.profile.id)

    const res = await act(booking.id, student.token, 'accept')

    expect(res.status).toBe(403)
  })

  it('hides the request from other teachers', async () => {
    const teacher = await bookableTeacher()
    const otherTeacher = await bookableTeacher()
    const student = await makeUser()
    const booking = await askFor(student.token, teacher.profile.id)

    expect((await act(booking.id, otherTeacher.token, 'accept')).status).toBe(404)
  })

  it('refuses to accept a time that clashes with a lesson already accepted', async () => {
    const teacher = await bookableTeacher()
    const first = await askFor((await makeUser()).token, teacher.profile.id, { time: '10:00' })
    const clash = await askFor((await makeUser()).token, teacher.profile.id, { time: '10:30' })
    await act(first.id, teacher.token, 'accept')

    const res = await act(clash.id, teacher.token, 'accept')

    expect(res.status).toBe(409)
    expect((await res.json()).error).toBe('You already have a lesson at that time.')
  })

  it('does not let someone without a teacher profile act for a teacher who has left', async () => {
    const student = await makeUser()
    const stranger = await makeUser()
    const orphan = await createBooking({
      ...pastLesson(student, await bookableTeacher()),
      teacherId: null as unknown as string,
      date: inDays(7),
      status: 'pending',
    })

    const res = await act(orphan.id, stranger.token, 'accept')

    expect(res.status).toBe(404)
  })

  it('refuses to answer a request twice', async () => {
    const teacher = await bookableTeacher()
    const booking = await askFor((await makeUser()).token, teacher.profile.id)
    await act(booking.id, teacher.token, 'decline')

    const res = await act(booking.id, teacher.token, 'accept')

    expect(res.status).toBe(409)
    expect((await res.json()).error).toBe('This lesson has changed since you opened the page. Refresh to see it.')
  })
})

describe('cancelling and finishing lessons', () => {
  it('lets the student cancel, and emails the teacher', async () => {
    const teacher = await bookableTeacher()
    const student = await makeUser()
    const booking = await askFor(student.token, teacher.profile.id)
    await act(booking.id, teacher.token, 'accept')
    await finishBackgroundWork()
    email.sendNoticeEmail.mockClear()

    const res = await act(booking.id, student.token, 'cancel')
    await finishBackgroundWork()

    expect((await res.json()).booking.status).toBe('cancelled')
    expect(email.sendNoticeEmail.mock.calls[0][0]).toMatchObject({
      to: teacher.user.email,
      subject: 'Test user cancelled a lesson',
    })
  })

  it('does not let a lesson be marked done before it starts', async () => {
    const teacher = await bookableTeacher()
    const booking = await askFor((await makeUser()).token, teacher.profile.id)
    await act(booking.id, teacher.token, 'accept')

    const res = await act(booking.id, teacher.token, 'complete')

    expect(res.status).toBe(409)
    expect((await res.json()).error).toBe('You can mark a lesson as done once it has started.')
  })

  it('lets the teacher mark a lesson done once it has started, and then it cannot be cancelled', async () => {
    const teacher = await bookableTeacher()
    const student = await makeUser()
    const booking = await createBooking({
      studentId: student.user.id,
      studentName: student.user.name,
      teacherId: teacher.profile.id,
      teacherName: teacher.profile.name,
      lessonType: 'online',
      date: inDays(-1),
      time: '10:00',
      durationMinutes: 60,
      price: 40_000,
      contactPhone: '0700 123456',
      status: 'confirmed',
    })

    const cancel = await act(booking.id, student.token, 'cancel')
    const done = await act(booking.id, teacher.token, 'complete')

    expect(cancel.status).toBe(409)
    expect((await cancel.json()).error).toBe('This lesson has already started, so it can no longer be cancelled.')
    expect((await done.json()).booking.status).toBe('completed')
  })
})
