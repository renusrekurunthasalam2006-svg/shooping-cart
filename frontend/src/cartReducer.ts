import { products } from './products'

export type Cart = Record<string, number>
export type Action = { type: 'clear' } | { type: 'add' | 'decrease' | 'remove', id: string }
export const limit = 99
export const storageKey = 'viora.cart.v1'

export function restore(raw: string | null): Cart {
  try {
    const saved = JSON.parse(raw ?? '{}')
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {}
    const valid: Cart = {}
    for (const { id } of products) {
      const quantity = saved[id]
      if (Number.isInteger(quantity) && quantity >= 1 && quantity <= limit) valid[id] = quantity
    }
    return valid
  } catch {
    return {}
  }
}

export function reducer(cart: Cart, action: Action): Cart {
  if (action.type === 'clear') return {}
  const { type, id } = action
  if (!products.some(p => p.id === id)) return cart
  const quantity = cart[id] ?? 0
  if (type === 'add') return { ...cart, [id]: Math.min(limit, quantity + 1) }
  if (!quantity) return cart
  if (type === 'decrease') return { ...cart, [id]: Math.max(1, quantity - 1) }
  const next = { ...cart }
  delete next[id]
  return next
}

export function summarize(cart: Cart) {
  const lines = products.filter(p => cart[p.id]).map(p => ({
    ...p, quantity: cart[p.id], amount: p.priceInPaise * cart[p.id]
  }))
  return {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    total: lines.reduce((sum, line) => sum + line.amount, 0)
  }
}
