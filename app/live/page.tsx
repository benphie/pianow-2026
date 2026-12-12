import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function LivePage() {
  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <h1 className="text-4xl font-semibold sm:text-5xl">Live sessions</h1>

      <div className="mt-10 max-w-2xl border-t-2 border-gold-400 pt-8">
        <h2 className="text-2xl font-semibold sm:text-3xl">Nothing is scheduled yet</h2>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Live lessons and workshops will be listed here once they&apos;re planned. Until then, you can learn from the
          video lessons at your own pace.
        </p>
        <Button asChild size="lg" className="mt-8 h-12 px-6 text-base">
          <Link href="/lessons">Browse lessons</Link>
        </Button>
      </div>
    </div>
  )
}
