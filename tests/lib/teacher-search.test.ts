import { describe, expect, it } from 'vitest'
import { filterTeachers, searchOptions } from '@/lib/teacher-search'
import { Teacher } from '@/lib/types'

const teacher = (overrides: Partial<Teacher>): Teacher => ({
  id: 'teacher',
  userId: 'user',
  name: 'Teacher',
  bio: '',
  specialties: ['Piano'],
  education: [],
  certifications: [],
  rating: 0,
  totalStudents: 0,
  lessonTypes: [],
  travelFee: 0,
  acceptingBookings: false,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  ...overrides,
})

const ntinda = teacher({ id: 'a', area: 'Ntinda', lessonTypes: ['home', 'online'], hourlyRate: 40_000, specialties: ['Piano', 'Voice'] })
const entebbe = teacher({ id: 'b', area: 'Entebbe', lessonTypes: ['studio'], hourlyRate: 70_000, specialties: ['Guitar'] })
const unset = teacher({ id: 'c' })
const all = [ntinda, entebbe, unset]
const ids = (teachers: Teacher[]) => teachers.map(found => found.id)

describe('finding a teacher', () => {
  it('shows everyone when nothing is chosen', () => {
    expect(ids(filterTeachers(all, {}))).toEqual(['a', 'b', 'c'])
  })

  it('matches the area without minding capitals or spaces', () => {
    expect(ids(filterTeachers(all, { area: ' ntinda ' }))).toEqual(['a'])
  })

  it('matches the lesson type', () => {
    expect(ids(filterTeachers(all, { lessonType: 'studio' }))).toEqual(['b'])
  })

  it('matches the instrument', () => {
    expect(ids(filterTeachers(all, { instrument: 'voice' }))).toEqual(['a'])
  })

  it('leaves out teachers above the highest rate, and those with no rate', () => {
    expect(ids(filterTeachers(all, { maxRate: 50_000 }))).toEqual(['a'])
  })

  it('ignores filter values it does not understand', () => {
    expect(ids(filterTeachers(all, { lessonType: 'moon', maxRate: Number.NaN }))).toEqual(['a', 'b', 'c'])
  })

  it('offers each area and instrument once, in order', () => {
    expect(searchOptions(all)).toEqual({ areas: ['Entebbe', 'Ntinda'], instruments: ['Guitar', 'Piano', 'Voice'] })
  })
})
