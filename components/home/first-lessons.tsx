import { youtubeLessons } from "@/lib/youtube-lessons"

// The first beginner lessons, as a place to start
const firstLessons = youtubeLessons.filter(lesson => lesson.level === "Beginner").slice(0, 3)

export default function FirstLessons() {
  return (
    <div className="grid gap-10 md:grid-cols-3 md:gap-8">
      {firstLessons.map(lesson => (
        <a
          key={lesson.id}
          href={`https://www.youtube.com/watch?v=${lesson.videoId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-muted"
        >
          <img
            src={lesson.thumbnail}
            alt=""
            width={1280}
            height={720}
            loading="lazy"
            className="aspect-video w-full rounded-md bg-purple-950 object-cover"
          />
          <p className="mt-4 text-sm text-muted-foreground">
            {lesson.channelName}, {lesson.duration}
          </p>
          <h3 className="mt-1 text-lg font-semibold leading-snug group-hover:text-purple-700 dark:group-hover:text-purple-300">
            {lesson.title}
            <span className="sr-only"> (opens YouTube)</span>
          </h3>
        </a>
      ))}
    </div>
  )
}
