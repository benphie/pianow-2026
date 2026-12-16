import { permanentRedirect } from "next/navigation"

// The lessons page now lists the YouTube lessons
export default function YouTubeLessonsPage() {
  permanentRedirect("/lessons")
}
