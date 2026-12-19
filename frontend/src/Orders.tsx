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
const day = 86400000
export function progress(createdAt:string, now=Date.now()) {
  return Math.max(0,Math.min(4,Math.floor((now-Date.parse(createdAt))/day)))
}
function date(time:number) {
  return new Date(time).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})
}

async function lookup(ref:string): Promise<Shipment> {
  if (!valid(ref)) throw Error('Enter the complete order reference.')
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
  const [now,setNow] = useState(Date.now)
  const [retry,setRetry] = useState(0)
  useEffect(()=>{
    let active = true
    const clock = setInterval(()=>setNow(Date.now()),60000)
    lookup(reference).then(result=>{
      if (!active) return
      setData(result)
      if (full) remember(reference)
    }).catch(error=>{ if (active) setMessage(error.message) })
    return ()=>{active=false; clearInterval(clock)}
  },[reference,full,retry])
  const remove = forget && <button className="quiet" onClick={forget}>Forget on this device</button>
  if (!data) return <aside>{message || 'Loading order…'}{message && <>
    <button onClick={()=>{setMessage('');setRetry(retry+1)}}>Retry</button>{remove}
  </>}</aside>
  const step = progress(data.createdAt,now)
  const start = Date.parse(data.createdAt)
  return <aside className="order-panel">
    <div className="heading"><b>{date(start)}</b><em>{stages[step]}</em></div>
    <p>Order · {reference}</p>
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
      <h2>{step===4 ? 'Delivered' : 'Estimated delivery'} · {date(start+4*day)}</h2>
      <ol>{stages.map((label,i)=><li key={label} className={i<=step?'done':''} aria-current={i===step?'step':undefined}>
        {label} · {date(start+i*day)}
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
    <p>Simulated delivery · One stage per day. No physical shipment.</p>
    {reference ? <OrderCard key={reference} reference={reference} full /> : <>
      <p>{connected ? 'History is saved in this browser. Anyone using this profile can see these receipts.' : 'Demo history is available in this tab only.'} Add an earlier order with its private reference.</p>
      <form onSubmit={e=>{
        e.preventDefault()
        const ref = String(new FormData(e.currentTarget).get('reference')).trim().toLowerCase()
        if (valid(ref)) navigate('/track/'+ref)
        else setError('Enter the complete order reference from your receipt.')
      }}>
        <input aria-label="Order reference" name="reference" placeholder="Order reference" required />
        <button className="primary">Track by reference</button>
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
