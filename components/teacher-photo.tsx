const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join("")
    .toUpperCase()

// The teacher's photo, or their initials until they add one
export default function TeacherPhoto({ name, avatar, className }: { name: string; avatar?: string; className: string }) {
  const shape = `shrink-0 rounded-full ring-2 ring-gold-400 ring-offset-2 ring-offset-background ${className}`

  if (avatar) return <img src={avatar} alt="" className={`object-cover ${shape}`} />

  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center bg-purple-100 font-display font-semibold text-purple-800 dark:bg-purple-900 dark:text-purple-100 ${shape}`}
    >
      {initials(name)}
    </div>
  )
}
