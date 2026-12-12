import Link from "next/link"
import { notFound } from "next/navigation"
import LessonVideo from "@/components/lesson-video"
import { lessons } from "@/lib/lesson-catalog"

// Any other lesson address is not found
export const dynamicParams = false
export const generateStaticParams = () => lessons.map(lesson => ({ id: String(lesson.id) }))

const textLink = "font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300"

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const index = lessons.findIndex(lesson => String(lesson.id) === id)
  if (index === -1) notFound()

  const lesson = lessons[index]
  const nextLessons = [...lessons.slice(index + 1), ...lessons.slice(0, index)].slice(0, 3)

  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <Link href="/lessons" className={textLink}>
        All lessons
      </Link>

      <div className="mt-8 grid gap-12 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <LessonVideo key={lesson.id} src={lesson.videoUrl} title={lesson.title} />
          <h1 className="mt-8 text-3xl font-semibold sm:text-4xl">{lesson.title}</h1>
          <p className="mt-2 text-muted-foreground">
            {lesson.level}, {lesson.duration}
          </p>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed">{lesson.description}</p>
          <Link href="/lessons/tracker" className={`mt-6 inline-block ${textLink}`}>
            Log your practice
          </Link>
        </div>

        <section>
          <h2 className="text-2xl font-semibold">More lessons</h2>
          <ul className="mt-6 space-y-6">
            {nextLessons.map(next => (
              <li key={next.id} className="border-t-2 border-gold-400 pt-4">
                <Link href={`/lessons/${next.id}`} className={textLink}>
                  {next.title}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">
                  {next.level}, {next.duration}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
