import Link from "next/link"
import { Metronome } from "@/components/practice/metronome"
import { SongKeyboard } from "@/components/practice/song-keyboard"

export const metadata = { title: "Practice | Pianow" }

export default function PracticePage() {
  return (
    <div className="container mx-auto px-4 py-12 lg:py-16">
      <h1 className="text-4xl font-semibold sm:text-5xl">Practice</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        Learn a tune one key at a time, and keep steady time with the metronome. Turn your sound on.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <SongKeyboard />
        <Metronome />
      </div>

      <p className="mt-10">
        <Link href="/lessons/tracker" className="font-semibold text-purple-700 underline-offset-4 hover:underline dark:text-purple-300">
          Log today&apos;s practice
        </Link>
      </p>
    </div>
  )
}
