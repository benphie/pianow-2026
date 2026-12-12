import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function BookLessonPage() {
  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <h1 className="text-4xl font-semibold sm:text-5xl">Book a private lesson</h1>

      <div className="mt-10 max-w-2xl border-t-2 border-gold-400 pt-8">
        <h2 className="text-2xl font-semibold sm:text-3xl">Booking isn&apos;t open yet</h2>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Private lessons will open here once teachers are taking bookings. Until then, you can learn from the video
          lessons at your own pace.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Button asChild size="lg" className="h-12 px-6 text-base">
            <Link href="/lessons">Browse lessons</Link>
          </Button>
          <Link
            href="/teachers"
            className="font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300"
          >
            See teachers
          </Link>
        </div>
      </div>
    </div>
  )
}
