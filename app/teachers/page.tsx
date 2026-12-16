import Link from "next/link"
import { Button } from "@/components/ui/button"
import TeacherPhoto from "@/components/teacher-photo"
import { formatUgx, LESSON_TYPE_LABELS, LESSON_TYPES } from "@/lib/lesson-pricing"
import { RatingSummaryLine } from "@/components/star-rating"
import { getRatingSummaries, RatingSummary } from "@/lib/reviews"
import { getTeachers } from "@/lib/supabase-db"
import { filterTeachers, searchOptions } from "@/lib/teacher-search"
import type { Teacher } from "@/lib/types"

export const dynamic = "force-dynamic"

const textLink = "font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300"
const field = "h-11 w-full rounded-md border border-input bg-background px-3 text-base"

type Search = { area?: string; type?: string; instrument?: string; max?: string }

// Where, how and for how much a teacher gives private lessons, when they have said
function LessonSummary({ teacher }: { teacher: Teacher }) {
  const parts = [
    teacher.area,
    teacher.lessonTypes.map(type => LESSON_TYPE_LABELS[type]).join(", "),
    teacher.hourlyRate ? `${formatUgx(teacher.hourlyRate)} an hour` : "",
  ].filter(Boolean)
  if (parts.length === 0) return null
  return <p className="mt-1 text-sm font-medium">{parts.join(" · ")}</p>
}

function Filters({ teachers, search }: { teachers: Teacher[]; search: Search }) {
  const { areas, instruments } = searchOptions(teachers)
  return (
    <form method="get" action="/teachers" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
      <label className="text-sm font-medium">
        Area
        <select name="area" defaultValue={search.area ?? ""} className={`mt-1 ${field}`}>
          <option value="">Any area</option>
          {areas.map(area => (
            <option key={area}>{area}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium">
        Lesson type
        <select name="type" defaultValue={search.type ?? ""} className={`mt-1 ${field}`}>
          <option value="">Any type</option>
          {LESSON_TYPES.map(type => (
            <option key={type} value={type}>
              {LESSON_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium">
        Instrument
        <select name="instrument" defaultValue={search.instrument ?? ""} className={`mt-1 ${field}`}>
          <option value="">Any instrument</option>
          {instruments.map(instrument => (
            <option key={instrument}>{instrument}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium">
        Most per hour (UGX)
        <input name="max" type="number" min="0" step="1000" defaultValue={search.max ?? ""} className={`mt-1 ${field}`} />
      </label>
      <Button type="submit" className="h-11">
        Show teachers
      </Button>
    </form>
  )
}

export default async function TeachersPage({ searchParams }: { searchParams: Promise<Search> }) {
  const search = await searchParams
  const [allTeachers, ratings] = await Promise.all([
    getTeachers().catch(error => {
      console.error("Could not load teachers:", error)
      return null
    }),
    // Without ratings the list is still useful, so a failure here only hides them
    getRatingSummaries().catch(error => {
      console.error("Could not load teacher ratings:", error)
      return new Map<string, RatingSummary>()
    }),
  ])
  const teachers =
    allTeachers &&
    filterTeachers(allTeachers, {
      area: search.area,
      lessonType: search.type,
      instrument: search.instrument,
      maxRate: search.max ? Number(search.max) : undefined,
    })

  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <h1 className="text-4xl font-semibold sm:text-5xl">Teachers</h1>

      {teachers === null && (
        <p role="alert" className="mt-6 text-lg text-muted-foreground">
          Teachers couldn&apos;t be loaded. Refresh the page to try again.
        </p>
      )}

      {allTeachers && allTeachers.length > 0 && <Filters teachers={allTeachers} search={search} />}

      {allTeachers && allTeachers.length > 0 && teachers?.length === 0 && (
        <p className="mt-10 text-lg">
          No teachers match those choices.{" "}
          <Link href="/teachers" className={textLink}>
            Show all teachers
          </Link>
        </p>
      )}

      {allTeachers?.length === 0 && (
        <div className="mt-10 max-w-2xl border-t-2 border-gold-400 pt-8">
          <h2 className="text-2xl font-semibold sm:text-3xl">No teachers have joined yet</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            We&apos;re looking for our first teachers. If you teach an instrument, tell us about yourself and what you
            teach. In the meantime, you can learn from the video lessons.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <Link href="/teachers/apply">Apply to teach</Link>
            </Button>
            <Link href="/lessons" className={textLink}>
              Browse lessons
            </Link>
          </div>
        </div>
      )}

      {teachers && teachers.length > 0 && (
        <>
          <ul className="mt-10 grid gap-x-12 gap-y-12 md:grid-cols-2">
            {teachers.map(teacher => (
              <li key={teacher.id} className="flex gap-6">
                <TeacherPhoto name={teacher.name} avatar={teacher.avatar} className="h-20 w-20 text-2xl" />
                <div className="min-w-0">
                  <h2 className="text-2xl font-semibold">{teacher.name}</h2>
                  {teacher.specialties.length > 0 && (
                    <p className="mt-1 text-muted-foreground">{teacher.specialties.join(", ")}</p>
                  )}
                  <LessonSummary teacher={teacher} />
                  {ratings.get(teacher.id) && <RatingSummaryLine summary={ratings.get(teacher.id)!} className="mt-1 text-sm" starClassName="h-4 w-4" />}
                  <p className="mt-3 line-clamp-3 leading-relaxed">{teacher.bio}</p>
                  <Link href={`/teachers/${teacher.id}`} className={`mt-3 inline-block ${textLink}`}>
                    View profile<span className="sr-only"> of {teacher.name}</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-16 border-t border-border pt-8 text-muted-foreground">
            Do you teach an instrument?{" "}
            <Link href="/teachers/apply" className={textLink}>
              Apply to teach
            </Link>
          </p>
        </>
      )}
    </div>
  )
}
