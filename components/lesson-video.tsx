"use client"

import { useState } from "react"

export default function LessonVideo({ src, title }: { src: string; title: string }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div role="alert" className="flex aspect-video items-center justify-center rounded-md bg-purple-950 p-8 text-center text-white">
        This video couldn&apos;t be loaded. Try again later, or choose another lesson.
      </div>
    )
  }

  return (
    <video
      src={src}
      aria-label={title}
      controls
      playsInline
      preload="metadata"
      onError={() => setFailed(true)}
      className="aspect-video w-full rounded-md bg-black"
    />
  )
}
