// Notification Management Utility
export interface NotificationItem {
  id: string
  type: "lesson" | "purchase" | "promotion" | "message" | "system" | "application"
  title: string
  message: string
  time: string
  read: boolean
  href: string
  createdAt?: string
}

const NOTIFICATIONS_STORAGE_KEY = "pianow_notifications"

// Earlier versions gave everyone the same invented notifications, numbered notif-1 to notif-5
const OLD_SAMPLE_ID = /^notif-\d$/

export function getStoredNotifications(): NotificationItem[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter(item => !OLD_SAMPLE_ID.test(item.id)) : []
  } catch (e) {
    return []
  }
}

export function saveNotifications(notifications: NotificationItem[]) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications))
    window.dispatchEvent(new CustomEvent("pianow_notifications_updated", { detail: notifications }))
  } catch (e) {
    console.error("Failed to save notifications to localStorage", e)
  }
}

export function markNotificationAsRead(id: string): NotificationItem[] {
  const current = getStoredNotifications()
  const updated = current.map(item => item.id === id ? { ...item, read: true } : item)
  saveNotifications(updated)
  return updated
}

export function markAllNotificationsAsRead(): NotificationItem[] {
  const current = getStoredNotifications()
  const updated = current.map(item => ({ ...item, read: true }))
  saveNotifications(updated)
  return updated
}

export function deleteNotification(id: string): NotificationItem[] {
  const current = getStoredNotifications()
  const updated = current.filter(item => item.id !== id)
  saveNotifications(updated)
  return updated
}

export function addNotification(notification: Omit<NotificationItem, "id" | "read" | "time"> & { time?: string }): NotificationItem[] {
  const current = getStoredNotifications()
  const newItem: NotificationItem = {
    ...notification,
    id: `notif-${Date.now()}`,
    read: false,
    time: notification.time || "Just now",
    createdAt: new Date().toISOString()
  }
  const updated = [newItem, ...current]
  saveNotifications(updated)
  return updated
}
