import { remember, OrderId } from './Orders'
import { connected, placeOrder } from './api'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCart } from './Cart'
import { summarize } from './cartReducer'
import { price } from './products'
import './checkout.css'

const fields = [
  ['name','Full name','name'],
  ['email','Email','email'],
  ['phone','Mobile number','tel-national'],
  ['street','Street address','street-address'],
  ['city','City','address-level2'],
  ['state','State or union territory','address-level1'],
  ['pin','PIN code','postal-code']
] as const

export function validate(data: FormData) {
  const errors: Record<string,string> = {}
  for (const [key,label] of fields) {
    const value = String(data.get(key) ?? '').trim()
    if (!value) errors[key] = label + ' is required'
    else if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) errors[key] = 'Enter a valid email address'
    else if (key === 'phone' && !/^[6-9]\d{9}$/.test(value)) errors[key] = 'Enter a 10-digit Indian mobile number'
    else if (key === 'pin' && !/^[1-9]\d{5}$/.test(value)) errors[key] = 'Enter a 6-digit Indian PIN code'
  }
  return errors
}

type Receipt = { createdAt?:string, lines: {name:string, quantity:number, amount:number}[], total:number }

function Summary({lines,total}: Receipt) {
  return <aside>
    <h2>Order summary</h2>
    {lines.map(line => <p className="heading" key={line.name}>
      <span>{line.name}<br />{price(line.amount / line.quantity)} × {line.quantity}</span> <b>{price(line.amount)}</b>
    </p>)}
    <p className="heading">Delivery <b>Free</b></p>
    <strong className="heading">Total <span>{price(total)}</span></strong>
  </aside>
}

export function Checkout() {
  const {cart, dispatch} = useCart()
  const {lines,total} = summarize(cart)
  const navigate = useNavigate()
  const [errors,setErrors] = useState<Record<string,string>>({})
  const [busy,setBusy] = useState(false)
  const locked = useRef(false)
  const [message,setMessage] = useState('')
  if (!lines.length) return <article><h1>Your cart is empty</h1><Link to="/">Continue shopping</Link></article>

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (locked.current) return
    const form = event.currentTarget
    const data = new FormData(form)
    const invalid = validate(data)
    setErrors(invalid)
    setMessage('')
    const first = Object.keys(invalid)[0]
    if (first) {
      form.querySelector<HTMLInputElement>('#' + first)?.focus()
      return
    }
    locked.current = true
    setBusy(true)
    try {
      await new Promise(resolve => setTimeout(resolve,350))
      if (!form.isConnected) return
      if (data.get('payment') === 'decline') {
        setMessage('Mock payment declined. Choose success to retry.')
        return
      }
      let reference: string
      if (connected) {
        reference = await placeOrder(data,lines.map(({id,quantity}) => ({productId:id,quantity})),total)
      } else {
        reference = crypto.randomUUID()
        const receipt = {total, createdAt:new Date().toISOString(), lines: lines.map(({id,name,quantity,amount}) => ({productId:id,name,quantity,amount}))}
        sessionStorage.setItem('receipt.' + reference, JSON.stringify(receipt))
      }
      remember(reference)
      dispatch({type:'clear'})
      navigate('/order-confirmation/' + reference, {replace:true})
    } catch {
      setMessage(connected ? 'Order not confirmed. Refresh to check prices and retry with the same details.' : 'Check browser storage and retry.')
    } finally {
      setBusy(false)
      locked.current = false
    }
  }

  return <article className="basket">
    <Link to="/cart">← Edit cart</Link>
    <h1>Checkout</h1>
    <form noValidate onSubmit={submit} className="basket-layout checkout">
      <fieldset disabled={busy}>
        <h2>Contact &amp; delivery</h2>
        <p>India · Free delivery</p>
        {fields.map(([key,label,auto]) => <div key={key}>
          <label htmlFor={key}>{label}</label>
          <input required name={key} id={key} autoComplete={auto} maxLength={160}
            type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'}
            inputMode={key === 'pin' ? 'numeric' : undefined}
            aria-invalid={!!errors[key]} aria-describedby={key+'-error'} />
          <div id={key+'-error'} className="issue">{errors[key]}</div>
        </div>)}
      </fieldset>
      <section>
        <Summary lines={lines} total={total} />
        <aside>
          <label htmlFor="payment">Mock payment</label>
          <p>No real charge. {connected ? 'Use sample contact details. This order is saved in MongoDB.' : 'This demo receipt lasts for this tab only.'}</p>
          <select name="payment" id="payment" disabled={busy}>
            <option value="success">Simulate success</option>
            <option value="decline">Simulate decline</option>
          </select>
          {message && <p role="alert">{message}</p>}
          <button className="primary" disabled={busy}>{busy ? 'Processing…' : 'Place order'}</button>
        </aside>
      </section>
    </form>
  </article>
}

function readReceipt(reference: string): Receipt | null {
  try {
    const data = JSON.parse(sessionStorage.getItem('receipt.' + reference) ?? 'null')
    if (!Array.isArray(data?.lines) || !data.lines.length) return null
    let sum = 0
    for (const line of data.lines) {
      if (typeof line.name !== 'string' || !Number.isSafeInteger(line.quantity) || line.quantity < 1 ||
          !Number.isSafeInteger(line.amount) || line.amount < 0) return null
      sum += line.amount
    }
    return sum === data.total ? data : null
  } catch { return null }
}

export function Confirmation() {
  const {reference = ''} = useParams()
  const [remote,setRemote] = useState<Receipt | null | undefined>()
  const [failed,setFailed] = useState(false)
  useEffect(() => {
    if (!connected) return
    let active = true
    setRemote(undefined)
    setFailed(false)
    fetch('/api/orders/' + encodeURIComponent(reference))
      .then(response => {
        if (response.status === 404) return null
        if (!response.ok) throw new Error()
        return response.json()
      })
      .then(value => { if (active) setRemote(value) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  },[reference])
  if (failed) return <article>Receipt unavailable. Refresh to try again.</article>
  if (connected && remote === undefined) return <article>Loading order…</article>
  const receipt = connected ? remote : readReceipt(reference)
  return <article className="basket receipt">
    {receipt ? <>
      <h1>Order confirmed</h1>
      <p>Mock payment successful. No money was charged.</p>
      <OrderId reference={reference} />
      <Summary {...receipt} />
      <div className="receipt-actions">
        <Link className="primary" to={'/track/'+reference}>Track order</Link>
        <Link to="/orders">My orders</Link>
      </div>
    </> : <h1>Order not found</h1>}
    <Link to="/">Continue shopping</Link>
  </article>
}
