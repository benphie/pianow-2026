import { beforeEach, describe, expect, it, vi } from 'vitest'
import { addToCart, getStoredCart } from '@/lib/cart'
import { addNotification, getStoredNotifications } from '@/lib/notifications'
import { addPracticeSession, calculatePracticeStats, getStoredPracticeSessions, minutesByDay } from '@/lib/practice'

let storage: Map<string, string>

beforeEach(() => {
  storage = new Map()
  vi.stubGlobal('window', { dispatchEvent: () => true })
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  })
})

const session = (date: string, duration = 30) => ({ id: date, date, duration, instrument: 'Piano', lesson: 'Scales' })

describe('someone visiting for the first time', () => {
  it('has an empty cart, no notifications and no practice history', () => {
    expect(getStoredCart()).toEqual([])
    expect(getStoredNotifications()).toEqual([])
    expect(getStoredPracticeSessions()).toEqual([])
  })

  it('has no practice streak', () => {
    expect(calculatePracticeStats([]).streak).toBe(0)
  })
})

// Earlier versions saved the same invented entries in every browser
describe('a browser that still holds the old sample entries', () => {
  it('keeps only the products the visitor added', () => {
    storage.set('pianow_cart', JSON.stringify([
      { id: 'yamaha-p125', name: 'Yamaha P-125 Digital Piano', price: 899, quantity: 1 },
      { id: 'ath-m50x', name: 'Audio-Technica ATH-M50x Headphones', price: 169, quantity: 1 },
      { id: 4, name: 'Roland FP-30X', price: 799, quantity: 2 },
    ]))

    expect(getStoredCart().map(item => item.id)).toEqual([4])

    addToCart({ id: 5, name: 'Korg', price: 10 })
    expect(JSON.parse(storage.get('pianow_cart')!).map((item: { id: unknown }) => item.id)).toEqual([4, 5])
  })

  it('keeps only notifications about things that happened', () => {
    storage.set('pianow_notifications', JSON.stringify([{ id: 'notif-1' }, { id: 'notif-2' }, { id: 'notif-5' }]))
    expect(getStoredNotifications()).toEqual([])

    addNotification({ type: 'system', title: 'Practice Session Logged', message: 'Scales', href: '/lessons/tracker' })
    expect(getStoredNotifications().map(item => item.title)).toEqual(['Practice Session Logged'])
  })

  it('keeps only practice the member logged', () => {
    storage.set('pianow_practice_sessions', JSON.stringify([{ ...session('2026-01-01'), id: 'ps-1' }, { ...session('2026-01-02'), id: 'ps-4' }]))
    expect(getStoredPracticeSessions()).toEqual([])

    addPracticeSession({ date: '2026-01-03', duration: 20, instrument: 'Piano', lesson: 'Hanon' })
    expect(getStoredPracticeSessions().map(item => item.lesson)).toEqual(['Hanon'])
  })
})

describe('practice minutes by day', () => {
  it('covers the last seven days, adding up sessions on the same day', () => {
    const sessions = [session('2026-03-10', 20), session('2026-03-10', 25), session('2026-03-07', 15), session('2026-03-03', 60)]

    expect(minutesByDay(sessions, new Date(2026, 2, 10))).toEqual([
      { day: 'Wed', minutes: 0 },
      { day: 'Thu', minutes: 0 },
      { day: 'Fri', minutes: 0 },
      { day: 'Sat', minutes: 15 },
      { day: 'Sun', minutes: 0 },
      { day: 'Mon', minutes: 0 },
      { day: 'Tue', minutes: 45 },
    ])
  })
})
