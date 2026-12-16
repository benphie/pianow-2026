// What a member may see of a live class. The join link is only for people with a seat, and for admins.

import type { LiveClass } from '@/lib/live-classes'
import type { User } from '@/lib/types'

export function classView(liveClass: LiveClass, seats: Set<string>, user: User) {
  const reserved = seats.has(user.id)
  return {
    id: liveClass.id,
    title: liveClass.title,
    description: liveClass.description,
    hostName: liveClass.hostName,
    startsAt: liveClass.startsAt,
    durationMinutes: liveClass.durationMinutes,
    capacity: liveClass.capacity,
    seatsTaken: seats.size,
    reserved,
    joinUrl: reserved || user.role === 'admin' ? liveClass.joinUrl : undefined,
  }
}
