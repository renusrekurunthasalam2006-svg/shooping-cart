import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { connected } from './api'
import { price, products } from './products'

const key = 'viora.orderRefs.v1'
const valid = (ref:string) => /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(ref)
const storage = () => connected ? localStorage : sessionStorage
function references(): string[] {
  try {
    const list = JSON.parse(storage().getItem(key) || '[]')
    return Array.isArray(list) ? [...new Set<string>(list.filter(x => typeof x === 'string' && valid(x)))] : []
  } catch { return [] }
}

export function remember(ref:string) {
  try {
    if (valid(ref)) storage().setItem(key,JSON.stringify([ref,...references().filter(x=>x!==ref)]))
  } catch { /* Optional history must never block confirmation. */ }
}

type Shipment = {
  createdAt:string, total:number,
  lines:{productId?:string,name:string,quantity:number,amount:number}[]
}

const stages = ['Order placed','Packed','Shipped','Out for delivery','Delivered']
export function OrderId({reference}:{reference:string}) {
  const [feedback,setFeedback] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(reference)
      setFeedback('Copied')
    } catch { setFeedback('Select the ID to copy it manually.') }
  }
  return <div className="order-id">
    <b>Order ID</b>
    <code>{reference}</code>
    <button type="button" onClick={copy}>Copy ID</button>
    <span aria-live="polite">{feedback}</span>
  </div>
}

function date(time:number) {
  return new Date(time).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})
}

async function lookup(ref:string): Promise<Shipment> {
  if (!valid(ref)) throw Error('Enter the complete order ID.')
  if (connected) {
    const response = await fetch('/api/orders/'+ref+'/tracking')
    if (response.status === 404) throw Error('Order not found. Check the reference and server version.')
    if (!response.ok) throw Error('Tracking unavailable. Please retry.')
    return response.json()
  }
  const receipt = JSON.parse(sessionStorage.getItem('receipt.'+ref) || 'null')
  if (!receipt || !Array.isArray(receipt.lines) || !Number.isFinite(Date.parse(receipt.createdAt)))
    throw Error('Tracking is unavailable for this demo receipt.')
  return receipt
}

function OrderCard({reference,full=false,forget}:{reference:string,full?:boolean,forget?:()=>void}) {
  const [data,setData] = useState<Shipment>()
  const [message,setMessage] = useState('')
  const [retry,setRetry] = useState(0)
  useEffect(()=>{
    let active = true
    lookup(reference).then(result=>{
      if (!active) return
      setData(result)
      if (full) remember(reference)
    }).catch(error=>{ if (active) setMessage(error.message) })
    return ()=>{active=false}
  },[reference,full,retry])
  const remove = forget && <button className="quiet" onClick={forget}>Forget on this device</button>
  if (!data) return <aside>{message || 'Loading order…'}{message && <>
    <button onClick={()=>{setMessage('');setRetry(retry+1)}}>Retry</button>{remove}
  </>}</aside>
  const start = Date.parse(data.createdAt)
  return <aside className="order-panel">
    <div className="heading"><b>{date(start)}</b><em>{stages[0]}</em></div>
    <OrderId reference={reference} />
    {data.lines.map(line=>{
      const product = products.find(p=>p.id===line.productId)
      return <div className="purchase" key={line.productId ?? line.name}>
        {product && <img alt="" src={product.image} />}
        <div><b>{line.name}</b><div>{price(line.amount/line.quantity)} × {line.quantity}</div>
          {product && <Link to={'/products/'+product.id}>Buy again</Link>}
        </div>
        <b>{price(line.amount)}</b>
      </div>
    })}
    <strong>Total {price(data.total)}</strong>
    {full && <>
      <h2>Delivery progress</h2>
      <ol>{stages.map((label,i)=><li key={label} className={i===0?'done':''} aria-current={i===0?'step':undefined}>
        {label} · {i===0 ? date(start) : 'Pending'}
      </li>)}</ol>
    </>}
    <div className="order-actions">
      {!full && <Link to={'/track/'+reference}>Track order</Link>}
      <Link to={'/order-confirmation/'+reference}>View receipt</Link>{remove}
    </div>
  </aside>
}

export function Orders() {
  const [refs,setRefs] = useState(references)
  const [error,setError] = useState('')
  const navigate = useNavigate()
  const {reference} = useParams()
  return <article className="orders">
    {reference && <Link to="/orders">← My orders</Link>}
    <h1>{reference ? 'Track order' : 'My orders'}</h1>
    <p>Static demo tracking · No live courier updates.</p>
    {reference ? <OrderCard key={reference} reference={reference} full /> : <>
      <p>{connected ? 'History is saved in this browser. Anyone using this profile can see these receipts.' : 'Demo history is available in this tab only.'} New orders appear automatically. Use an order ID to look up an earlier purchase.</p>
      <form onSubmit={e=>{
        e.preventDefault()
        const ref = String(new FormData(e.currentTarget).get('reference')).trim().toLowerCase()
        if (valid(ref)) navigate('/track/'+ref)
        else setError('Enter the complete order ID from your receipt.')
      }}>
        <input aria-label="Order ID" name="reference" placeholder="Paste an order ID" required />
        <button className="primary">Track by ID</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {!refs.length && <aside>No saved orders yet. <Link to="/">Start shopping</Link></aside>}
      {refs.map(ref=><OrderCard reference={ref} key={ref} forget={()=>{
        const next = refs.filter(x=>x!==ref)
        try { storage().setItem(key,JSON.stringify(next)); setRefs(next) }
        catch { setError('Could not update browser storage.') }
      }} />)}
    </>}
  </article>
}
