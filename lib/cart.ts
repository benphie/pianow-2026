// Unified Cart Management Utility for Pianow
export interface CartProduct {
  id: string | number
  name: string
  price: number
  quantity: number
  image?: string
  brand?: string
  category?: string
}

const CART_STORAGE_KEY = "pianow_cart"

// Earlier versions put these two products in every new visitor's cart
const OLD_SAMPLE_IDS = ["yamaha-p125", "ath-m50x"]

export function getStoredCart(): CartProduct[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter(item => !OLD_SAMPLE_IDS.includes(String(item.id))) : []
  } catch (e) {
    return []
  }
}

export function saveCart(items: CartProduct[]) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    window.dispatchEvent(new CustomEvent("pianow_cart_updated", { detail: items }))
  } catch (e) {
    console.error("Failed to save cart to localStorage", e)
  }
}

export interface CartInput {
  id: string | number
  name: string
  price: number
  quantity?: number
  image?: string
  brand?: string
  category?: string
}

export function addToCart(product: CartInput): CartProduct[] {
  const current = getStoredCart()
  const qtyToAdd = product.quantity && product.quantity > 0 ? product.quantity : 1
  const existingIndex = current.findIndex(item => String(item.id) === String(product.id))

  let updated: CartProduct[]
  if (existingIndex > -1) {
    updated = [...current]
    updated[existingIndex] = {
      ...updated[existingIndex],
      quantity: updated[existingIndex].quantity + qtyToAdd
    }
  } else {
    updated = [
      ...current,
      {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: qtyToAdd,
        image: product.image || "/placeholder.svg",
        brand: product.brand,
        category: product.category
      }
    ]
  }

  saveCart(updated)
  return updated
}

export function updateCartQuantity(id: string | number, newQuantity: number): CartProduct[] {
  const current = getStoredCart()
  let updated: CartProduct[]

  if (newQuantity <= 0) {
    updated = current.filter(item => String(item.id) !== String(id))
  } else {
    updated = current.map(item =>
      String(item.id) === String(id) ? { ...item, quantity: newQuantity } : item
    )
  }

  saveCart(updated)
  return updated
}

export function removeFromCart(id: string | number): CartProduct[] {
  const current = getStoredCart()
  const updated = current.filter(item => String(item.id) !== String(id))
  saveCart(updated)
  return updated
}

export function clearCart(): CartProduct[] {
  saveCart([])
  return []
}

export function getCartTotalQuantity(items?: CartProduct[]): number {
  const list = items || getStoredCart()
  return list.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
}
