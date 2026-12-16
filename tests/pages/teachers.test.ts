import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import TeacherProfilePage from '@/app/teachers/[id]/page'
import TeachersPage from '@/app/teachers/page'
import { getTeachers } from '@/lib/supabase-db'
import { Teacher } from '@/lib/types'

vi.mock('@/lib/supabase-db', () => ({ getTeachers: vi.fn() }))

const ada: Teacher = {
  id: 'teacher-ada',
  userId: 'user-ada',
  name: 'Ada Obi',
  bio: 'Gospel pianist and choir director.',
  specialties: ['Gospel', 'Sight reading'],
  education: ['BA Music, University of Lagos'],
  certifications: [],
  rating: 0,
  totalStudents: 0,
  lessonTypes: [],
  travelFee: 0,
  acceptingBookings: false,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
}

const listPage = async (search: Record<string, string> = {}) =>
  renderToStaticMarkup(await TeachersPage({ searchParams: Promise.resolve(search) }))

const booked: Teacher = {
  ...ada,
  id: 'teacher-joseph',
  name: 'Joseph Okello',
  specialties: ['Piano'],
  area: 'Ntinda',
  lessonTypes: ['home', 'online'],
  hourlyRate: 40_000,
  travelFee: 10_000,
  acceptingBookings: true,
}
const profilePage = async (id: string) =>
  renderToStaticMarkup(await TeacherProfilePage({ params: Promise.resolve({ id }) }))

beforeEach(() => {
  vi.mocked(getTeachers).mockReset()
})

describe('the teachers page', () => {
  it('shows a teacher who has joined and links to their profile', async () => {
    vi.mocked(getTeachers).mockResolvedValue([ada])

    const html = await listPage()

    expect(html).toContain('Ada Obi')
    expect(html).toContain('Gospel pianist and choir director.')
    expect(html).toContain('href="/teachers/teacher-ada"')
    expect(html).not.toContain('No teachers have joined yet')
  })

  it('says so when nobody has joined, and invites teachers to apply', async () => {
    vi.mocked(getTeachers).mockResolvedValue([])

    const html = await listPage()

    expect(html).toContain('No teachers have joined yet')
    expect(html).toContain('href="/teachers/apply"')
  })

  it('does not claim there are no teachers when they could not be loaded', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(getTeachers).mockRejectedValue(new Error('connection lost'))

    const html = await listPage()

    expect(html).toContain('Teachers couldn&#x27;t be loaded')
    expect(html).not.toContain('No teachers have joined yet')
  })
})

describe('finding a teacher on the teachers page', () => {
  it('shows where a teacher teaches, how and for how much', async () => {
    vi.mocked(getTeachers).mockResolvedValue([booked])

    const html = await listPage()

    expect(html).toContain('Ntinda')
    expect(html).toContain('UGX 40,000 an hour')
    expect(html).toContain("At the student&#x27;s home, Online video call")
  })

  it('shows only the teachers that match the chosen filters', async () => {
    vi.mocked(getTeachers).mockResolvedValue([ada, booked])

    const html = await listPage({ area: 'Ntinda', type: 'online', max: '50000' })

    expect(html).toContain('Joseph Okello')
    expect(html).not.toContain('Ada Obi')
  })

  it('says so when no teacher matches, with a way to clear the filters', async () => {
    vi.mocked(getTeachers).mockResolvedValue([ada, booked])

    const html = await listPage({ area: 'Gulu' })

    expect(html).toContain('No teachers match')
    expect(html).toContain('href="/teachers"')
  })
})

describe('a teacher profile', () => {
  it('offers a lesson booking when the teacher is taking bookings', async () => {
    vi.mocked(getTeachers).mockResolvedValue([booked])

    const html = await profilePage('teacher-joseph')

    expect(html).toContain('href="/lessons/book?teacher=teacher-joseph"')
    expect(html).toContain('UGX 40,000 an hour')
    expect(html).toContain('Travel fee for lessons at home: UGX 10,000')
  })

  it('offers no booking when the teacher is not taking bookings', async () => {
    vi.mocked(getTeachers).mockResolvedValue([ada])

    const html = await profilePage('teacher-ada')

    expect(html).not.toContain('/lessons/book')
  })

  it('shows the details of the teacher in the address', async () => {
    const other = { ...ada, id: 'teacher-other', name: 'Someone Else' }
    vi.mocked(getTeachers).mockResolvedValue([other, ada])

    const html = await profilePage('teacher-ada')

    expect(html).toContain('Ada Obi')
    expect(html).toContain('BA Music, University of Lagos')
    expect(html).not.toContain('Someone Else')
  })

  it('leaves out sections the teacher has not filled in, and shows no rating without reviews', async () => {
    vi.mocked(getTeachers).mockResolvedValue([ada])

    const html = await profilePage('teacher-ada')

    expect(html).not.toContain('Certifications')
    expect(html).not.toMatch(/review|rating/i)
  })

  it('is not found for a teacher who does not exist', async () => {
    vi.mocked(getTeachers).mockResolvedValue([ada])

    await expect(profilePage('1')).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/)
  })
})
