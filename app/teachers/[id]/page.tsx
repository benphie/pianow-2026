import Link from "next/link"
import { notFound } from "next/navigation"
import TeacherPhoto from "@/components/teacher-photo"
import { getTeachers } from "@/lib/supabase-db"

export const dynamic = "force-dynamic"

function Details({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null

  return (
    <section className="border-t-2 border-gold-400 pt-5">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <ul className="mt-3 space-y-2 leading-relaxed">
        {items.map(item => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

export default async function TeacherProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const teacher = (await getTeachers()).find(candidate => candidate.id === id)
  if (!teacher) notFound()

  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <Link
        href="/teachers"
        className="font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300"
      >
        All teachers
      </Link>

      <div className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-center">
        <TeacherPhoto name={teacher.name} avatar={teacher.avatar} className="h-32 w-32 text-4xl" />
        <h1 className="text-4xl font-semibold sm:text-5xl">{teacher.name}</h1>
      </div>

      <p className="mt-8 max-w-2xl whitespace-pre-line text-lg leading-relaxed">{teacher.bio}</p>

      <div className="mt-12 grid gap-10 md:grid-cols-3">
        <Details title="Teaches" items={teacher.specialties} />
        <Details title="Education" items={teacher.education} />
        <Details title="Certifications" items={teacher.certifications} />
      </div>
    </div>
  )
}
