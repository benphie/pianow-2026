// Practice Session and Practice Studio Utilities
export interface PracticeSessionItem {
  id: string
  date: string // YYYY-MM-DD
  duration: number // minutes
  instrument: string
  lesson: string // Piece / Lesson title
  section?: string // e.g. "Measures 12-24, left hand"
  bpm?: number // Tempo achieved
  targetBpm?: number
  techniques?: string[] // e.g. ["Scales", "Arpeggios", "Sight-reading", "Pedaling"]
  notes?: string
  rating?: number // 1 - 5 stars
  createdAt?: string
}

export interface PracticeGoal {
  id: string
  title: string
  targetMinutesPerWeek: number
  targetDaysPerWeek: number
}

const PRACTICE_STORAGE_KEY = "pianow_practice_sessions"

// Earlier versions gave everyone the same four invented sessions, numbered ps-1 to ps-4
const OLD_SAMPLE_ID = /^ps-\d$/

export function getStoredPracticeSessions(): PracticeSessionItem[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(PRACTICE_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter(session => !OLD_SAMPLE_ID.test(session.id)) : []
  } catch (e) {
    return []
  }
}

export function savePracticeSessions(sessions: PracticeSessionItem[]) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(sessions))
    window.dispatchEvent(new CustomEvent("pianow_practice_updated", { detail: sessions }))
  } catch (e) {
    console.error("Failed to save practice sessions", e)
  }
}

export function addPracticeSession(
  session: Omit<PracticeSessionItem, "id" | "createdAt">
): PracticeSessionItem[] {
  const current = getStoredPracticeSessions()
  const newSession: PracticeSessionItem = {
    ...session,
    id: `ps-${Date.now()}`,
    createdAt: new Date().toISOString()
  }
  const updated = [newSession, ...current]
  savePracticeSessions(updated)
  return updated
}

export function deletePracticeSession(id: string): PracticeSessionItem[] {
  const current = getStoredPracticeSessions()
  const updated = current.filter(s => s.id !== id)
  savePracticeSessions(updated)
  return updated
}

export function calculatePracticeStats(sessions: PracticeSessionItem[]) {
  const totalMinutes = sessions.reduce((sum, s) => sum + (Number(s.duration) || 0), 0)

  // Current week (starting Monday)
  const now = new Date()
  const dayOfWeek = (now.getDay() + 6) % 7 // Monday = 0
  const monday = new Date(now)
  monday.setDate(now.getDate() - dayOfWeek)
  monday.setHours(0, 0, 0, 0)

  const thisWeekSessions = sessions.filter(s => {
    const d = new Date(s.date + "T00:00:00")
    return d >= monday
  })
  const thisWeekMinutes = thisWeekSessions.reduce((sum, s) => sum + (Number(s.duration) || 0), 0)

  // Calculate practice streak (consecutive days with at least one session up to today/yesterday)
  const uniqueDates = Array.from(new Set(sessions.map(s => s.date))).sort().reverse()
  let streak = 0
  const todayStr = new Date().toISOString().split("T")[0]
  const yesterdayDate = new Date(Date.now() - 86400000)
  const yesterdayStr = yesterdayDate.toISOString().split("T")[0]

  let checkDate = uniqueDates.includes(todayStr) ? new Date() : (uniqueDates.includes(yesterdayStr) ? yesterdayDate : null)

  if (checkDate) {
    while (true) {
      const dateStr = checkDate.toISOString().split("T")[0]
      if (uniqueDates.includes(dateStr)) {
        streak++
        checkDate.setDate(checkDate.getDate() - 1)
      } else {
        break
      }
    }
  }

  return {
    totalMinutes,
    totalHours: (totalMinutes / 60).toFixed(1),
    thisWeekMinutes,
    thisWeekHours: (thisWeekMinutes / 60).toFixed(1),
    streak,
    totalSessions: sessions.length
  }
}

// Minutes practised on each of the seven days up to and including `today`
export function minutesByDay(sessions: PracticeSessionItem[], today = new Date()) {
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + index)
    const date = [day.getFullYear(), day.getMonth() + 1, day.getDate()].map(part => String(part).padStart(2, "0")).join("-")

    return {
      day: day.toLocaleDateString("en-US", { weekday: "short" }),
      minutes: sessions.filter(s => s.date === date).reduce((sum, s) => sum + (Number(s.duration) || 0), 0),
    }
  })
}
