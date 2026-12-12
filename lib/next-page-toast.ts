import { toast } from '@/hooks/use-toast'

const STORAGE_KEY = 'pianow_next_page_toast'

interface Message {
  title: string
  description: string
}

// Logging in ends with a full page load, which would wipe out a message shown before it
export function toastOnNextPage(message: Message) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(message))
  } catch {
    // Without storage the message is lost, but logging in still works
  }
}

export function showWaitingToast() {
  try {
    const message = sessionStorage.getItem(STORAGE_KEY)
    if (!message) return
    sessionStorage.removeItem(STORAGE_KEY)
    toast(JSON.parse(message) as Message)
  } catch {
    // Nothing worth interrupting the page for
  }
}
