import Link from "next/link"
import AuditionChecklist from "@/components/audition-checklist"
import { CAREER_GUIDANCE_ARTICLES } from "@/lib/careers-data"

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="font-semibold">{title}</h3>
      <ul className="mt-2 list-disc space-y-2 pl-5 leading-relaxed">
        {items.map(item => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

export default function CareersPage() {
  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <h1 className="text-4xl font-semibold sm:text-5xl">Careers in music</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        Guides for working musicians, and a checklist to prepare for auditions.
      </p>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-3xl font-semibold">Guides</h2>
        <div className="mt-6">
          {CAREER_GUIDANCE_ARTICLES.map(guide => (
            <details key={guide.id} className="border-t-2 border-gold-400 py-5">
              <summary className="cursor-pointer font-display text-xl font-semibold sm:text-2xl">{guide.title}</summary>
              <div className="mt-4 space-y-6">
                <p className="leading-relaxed">{guide.summary}</p>
                <List title="What to aim for" items={guide.keyMilestones} />
                <List title="Useful gear" items={guide.toolsAndGear} />
                {guide.actionPlan.map(({ step, detail }) => (
                  <div key={step}>
                    <h3 className="font-semibold">{step}</h3>
                    <p className="mt-1 leading-relaxed">{detail}</p>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-16 max-w-3xl">
        <h2 className="text-3xl font-semibold">Audition checklist</h2>
        <AuditionChecklist />
      </section>

      <p className="mt-16 border-t border-border pt-8 text-muted-foreground">
        Do you teach an instrument?{" "}
        <Link href="/teachers/apply" className="font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300">
          Apply to teach
        </Link>
      </p>
    </div>
  )
}
