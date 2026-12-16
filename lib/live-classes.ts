// Free live classes held on YouTube Live, Google Meet or similar. Admins schedule them;
// members reserve a seat to get the link.

import { randomUUID } from 'crypto'
import { supabaseAdmin as supabase, isSupabaseConfigured } from './supabase'

export interface LiveClass {
  id: string
  title: string
  description?: string
  hostName: string
  startsAt: string
  durationMinutes: number
  joinUrl: string
  capacity: number | null
  cancelled: boolean
  createdBy: string
  createdAt: string
}

export type NewLiveClass = Omit<LiveClass, 'id' | 'cancelled' | 'createdAt'>

// Only used when no database is configured
const globalStore = globalThis as unknown as {
  __mockLiveClasses?: Map<string, LiveClass>
  __mockLiveClassSeats?: Map<string, Set<string>>
}
const memoryClasses = (globalStore.__mockLiveClasses ??= new Map())
const memorySeats = (globalStore.__mockLiveClassSeats ??= new Map())

function toLiveClass(row: any): LiveClass {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    hostName: row.host_name,
    startsAt: new Date(row.starts_at).toISOString(),
    durationMinutes: row.duration_minutes,
    joinUrl: row.join_url,
    capacity: row.capacity ?? null,
    cancelled: row.cancelled,
    createdBy: row.created_by,
    createdAt: row.created_at,
  }
}

const endsAt = (liveClass: LiveClass) => Date.parse(liveClass.startsAt) + liveClass.durationMinutes * 60_000

export async function createLiveClass(input: NewLiveClass): Promise<LiveClass> {
  if (!isSupabaseConfigured) {
    const saved: LiveClass = { ...input, id: randomUUID(), cancelled: false, createdAt: new Date().toISOString() }
    memoryClasses.set(saved.id, saved)
    return saved
  }

  const { data, error } = await supabase
    .from('live_classes')
    .insert({
      title: input.title,
      description: input.description ?? null,
      host_name: input.hostName,
      starts_at: input.startsAt,
      duration_minutes: input.durationMinutes,
      join_url: input.joinUrl,
      capacity: input.capacity,
      created_by: input.createdBy,
    })
    .select('*')
    .single()
  if (error) throw new Error(`Failed to save live class: ${error.message}`)
  return toLiveClass(data)
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function getLiveClass(id: string): Promise<LiveClass | null> {
  if (!isSupabaseConfigured) return memoryClasses.get(id) ?? null
  // The database refuses an ID that isn't a UUID instead of finding nothing
  if (!UUID.test(id)) return null

  const { data, error } = await supabase.from('live_classes').select('*').eq('id', id).maybeSingle()
  if (error) throw new Error(`Failed to read live class: ${error.message}`)
  return data ? toLiveClass(data) : null
}

// Classes that are not cancelled and have not finished, soonest first
export async function listUpcomingLiveClasses(now = Date.now()): Promise<LiveClass[]> {
  let classes: LiveClass[]
  if (!isSupabaseConfigured) {
    classes = [...memoryClasses.values()].filter(liveClass => !liveClass.cancelled)
  } else {
    // Longest class allowed is 4 hours, so anything that started earlier than that has finished
    const { data, error } = await supabase
      .from('live_classes')
      .select('*')
      .eq('cancelled', false)
      .gte('starts_at', new Date(now - 4 * 60 * 60_000).toISOString())
    if (error) throw new Error(`Failed to read live classes: ${error.message}`)
    classes = (data ?? []).map(toLiveClass)
  }
  return classes
    .filter(liveClass => endsAt(liveClass) > now)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
}

export async function cancelLiveClass(id: string): Promise<boolean> {
  if (!isSupabaseConfigured) {
    const liveClass = memoryClasses.get(id)
    if (!liveClass) return false
    memoryClasses.set(id, { ...liveClass, cancelled: true })
    return true
  }
  if (!UUID.test(id)) return false

  const { data, error } = await supabase.from('live_classes').update({ cancelled: true }).eq('id', id).select('id')
  if (error) throw new Error(`Failed to cancel live class: ${error.message}`)
  return (data ?? []).length > 0
}

// For each class, who has a seat
export async function seatHolders(classIds: string[]): Promise<Map<string, Set<string>>> {
  const holders = new Map(classIds.map(id => [id, new Set<string>()]))
  if (classIds.length === 0) return holders

  if (!isSupabaseConfigured) {
    for (const id of classIds) holders.set(id, new Set(memorySeats.get(id) ?? []))
    return holders
  }

  const { data, error } = await supabase.from('live_class_seats').select('class_id, user_id').in('class_id', classIds)
  if (error) throw new Error(`Failed to read seats: ${error.message}`)
  for (const row of data ?? []) holders.get(row.class_id)?.add(row.user_id)
  return holders
}

// Gives the person a seat if there is one left. Reserving again keeps the seat they have.
export async function reserveSeat(liveClass: LiveClass, userId: string): Promise<'reserved' | 'full'> {
  const taken = (await seatHolders([liveClass.id])).get(liveClass.id)!
  if (taken.has(userId)) return 'reserved'
  if (liveClass.capacity !== null && taken.size >= liveClass.capacity) return 'full'

  if (!isSupabaseConfigured) {
    memorySeats.set(liveClass.id, new Set([...taken, userId]))
    return 'reserved'
  }

  const { error } = await supabase
    .from('live_class_seats')
    .upsert({ class_id: liveClass.id, user_id: userId }, { onConflict: 'class_id,user_id', ignoreDuplicates: true })
  if (error) throw new Error(`Failed to reserve seat: ${error.message}`)
  return 'reserved'
}

export async function releaseSeat(classId: string, userId: string): Promise<void> {
  if (!isSupabaseConfigured) {
    memorySeats.get(classId)?.delete(userId)
    return
  }

  const { error } = await supabase.from('live_class_seats').delete().eq('class_id', classId).eq('user_id', userId)
  if (error) throw new Error(`Failed to give up seat: ${error.message}`)
}
