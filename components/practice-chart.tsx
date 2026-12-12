"use client"

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { minutesByDay, PracticeSessionItem } from "@/lib/practice"

export default function PracticeChart({ sessions }: { sessions: PracticeSessionItem[] }) {
  const week = minutesByDay(sessions)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Last seven days</CardTitle>
        <CardDescription>Minutes you practised each day</CardDescription>
      </CardHeader>
      <CardContent>
        {week.every(({ minutes }) => minutes === 0) ? (
          <p className="py-12 text-center text-muted-foreground">Log a practice session to see your week here.</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={week}>
              <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" />
              <YAxis
                allowDecimals={false}
                width={36}
                tickLine={false}
                axisLine={false}
                stroke="hsl(var(--muted-foreground))"
              />
              <Tooltip
                cursor={{ fill: "hsl(var(--muted))" }}
                contentStyle={{ background: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: 8 }}
              />
              <Bar
                dataKey="minutes"
                name="Minutes"
                fill="hsl(var(--primary))"
                radius={[4, 4, 0, 0]}
                maxBarSize={48}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
