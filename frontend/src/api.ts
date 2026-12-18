/// <reference types="vite/client" />
export const connected = import.meta.env.MODE === 'connected'

export async function placeOrder(data: FormData, items: {productId:string,quantity:number}[], expectedTotal:number) {
  const value = (key:string) => String(data.get(key)).trim()
  const payload = JSON.stringify({
    customer:{name:value('name'),email:value('email'),phone:value('phone')},
    address:{street:value('street'),city:value('city'),state:value('state'),pin:value('pin')},
    paymentMethod:'mock',items,expectedTotal
  })
  // Keep a retry key across refreshes without saving the submitted contact details.
  const hash = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(payload))
  const slot = 'pending.' + Array.from(new Uint8Array(hash)).join('.')
  const key = sessionStorage.getItem(slot) ?? crypto.randomUUID()
  sessionStorage.setItem(slot,key)
  const response = await fetch('/api/orders',{
    method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:payload
  })
  if (response.status === 409) throw new Error('Review')
  if (!response.ok) throw new Error('Request failed')
  const {reference} = await response.json()
  sessionStorage.removeItem(slot)
  return reference as string
}
