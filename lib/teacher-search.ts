// Filters for the teacher list

import { LESSON_TYPES } from './lesson-pricing'
import type { LessonType, Teacher } from './types'

export interface TeacherFilters {
  area?: string
  lessonType?: string
  instrument?: string
  maxRate?: number
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

export function filterTeachers(teachers: Teacher[], filters: TeacherFilters): Teacher[] {
  const area = filters.area?.trim()
  const instrument = filters.instrument?.trim()
  const lessonType = LESSON_TYPES.includes(filters.lessonType as LessonType) ? (filters.lessonType as LessonType) : null
  const maxRate = filters.maxRate !== undefined && Number.isFinite(filters.maxRate) && filters.maxRate > 0 ? filters.maxRate : null

  return teachers.filter(
    teacher =>
      (!area || same(teacher.area ?? '', area)) &&
      (!lessonType || teacher.lessonTypes.includes(lessonType)) &&
      (!instrument || teacher.specialties.some(specialty => same(specialty, instrument))) &&
      (maxRate === null || (teacher.hourlyRate !== undefined && teacher.hourlyRate <= maxRate))
  )
}

// The choices to offer in the filters: only what some teacher actually has
export function searchOptions(teachers: Teacher[]): { areas: string[]; instruments: string[] } {
  const unique = (values: string[]) =>
    [...new Map(values.map(value => value.trim()).filter(Boolean).map(value => [value.toLowerCase(), value])).values()].sort(
      (a, b) => a.localeCompare(b)
    )
  return {
    areas: unique(teachers.map(teacher => teacher.area ?? '')),
    instruments: unique(teachers.flatMap(teacher => teacher.specialties)),
  }
}
