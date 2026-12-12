import Link from "next/link"
import { Button } from "@/components/ui/button"
import TeacherPhoto from "@/components/teacher-photo"
import { getTeachers } from "@/lib/supabase-db"

export const dynamic = "force-dynamic"

const textLink = "font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300"

export default async function TeachersPage() {
  const teachers = await getTeachers().catch(error => {
    console.error("Could not load teachers:", error)
    return null
  })

  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <h1 className="text-4xl font-semibold sm:text-5xl">Teachers</h1>

      {teachers === null && (
        <p role="alert" className="mt-6 text-lg text-muted-foreground">
          Teachers couldn&apos;t be loaded. Refresh the page to try again.
        </p>
      )}

      {teachers?.length === 0 && (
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
