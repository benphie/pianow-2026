"use client"

import { useEffect, useState } from "react"
import { AUDITION_EPK_CHECKLIST } from "@/lib/careers-data"

const STORAGE_KEY = "pianow_epk_checklist"

// Ticks are remembered in this browser only
export default function AuditionChecklist() {
  const [checked, setChecked] = useState<Record<number, boolean>>({})

  useEffect(() => {
    try {
      setChecked(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") ?? {})
    } catch {}
  }, [])

  const toggle = (index: number) => {
    const updated = { ...checked, [index]: !checked[index] }
    setChecked(updated)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    } catch {}
  }

  return (
    <ul className="mt-8 space-y-6">
      {AUDITION_EPK_CHECKLIST.map((item, index) => (
        <li key={item.title} className="flex gap-4">
          <input
            id={`audition-${index}`}
            type="checkbox"
            checked={Boolean(checked[index])}
            onChange={() => toggle(index)}
            className="mt-1 h-5 w-5 shrink-0 accent-purple-700"
          />
          <div>
            <label htmlFor={`audition-${index}`} className="font-semibold">
              {item.title}
            </label>
            <p className="mt-1 leading-relaxed text-muted-foreground">{item.description}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
