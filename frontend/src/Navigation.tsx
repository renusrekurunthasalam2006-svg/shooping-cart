import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CartLink } from './Cart'
import { products } from './products'
import './navigation.css'

const paths = {
  Shop: 'M3 10v11h18V10M2 9l2-6h16l2 6a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0ZM9 21v-6h6v6',
  Wishlist: 'M12 21 3.7 12.6C-2 6.8 6-.7 12 5.8 18-.7 26 6.8 20.3 12.6Z',
  Orders: 'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4',
  Search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  Deals: 'M3 3h9l10 10-9 9L3 12ZM8 8h.01'
}

function Icon({name}:{name:keyof typeof paths}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
    <path d={paths[name]} />
  </svg>
}

function StoreSearch({query}:{query:string}) {
  const [term,setTerm] = useState(query)
  const [compact,setCompact] = useState(()=>window.innerWidth<620)
  useEffect(()=>{
    const resize = () => setCompact(window.innerWidth<620)
    window.addEventListener('resize',resize)
    return ()=>window.removeEventListener('resize',resize)
  },[])
  const navigate = useNavigate()
  const {pathname,search} = useLocation()
  useEffect(()=>setTerm(query),[query])
  const live = compact && pathname==='/'
  function change(value:string) {
    setTerm(value)
    if (!live) return
    const next = new URLSearchParams(search)
    if (value) next.set('q',value)
    else next.delete('q')
    navigate({search:next.toString()},{replace:true})
  }
  return <form className="store-search" role="search" onSubmit={event=>{
    event.preventDefault()
    const next = new URLSearchParams(pathname==='/' ? search : '')
    if (!live) next.delete('saved')
    const value = (live ? query : term).trim()
    if (value) next.set('q',value)
    else next.delete('q')
    navigate({pathname:'/',search:next.toString()})
  }}>
    <input type={live?'search':'text'} aria-label="Search the store" placeholder="Search Viora…" value={live?query:term} onChange={e=>change(e.target.value)} />
    <button aria-label="Submit search"><Icon name="Search" /></button>
  </form>
}

export function Navigation() {
  const {pathname,search} = useLocation()
  const params = new URLSearchParams(search)
  const query = params.get('q') || ''
  const saved = pathname==='/' && params.get('saved')==='1'
  const active = saved ? 'Wishlist' : /^\/(orders|track|order-confirmation)/.test(pathname)
    ? 'Orders' : pathname==='/cart' || pathname==='/checkout' ? 'Cart' : 'Shop'
  const category = params.get('category')
  const categories = [...new Set(products.map(p=>p.category))]
  return <header className="store">
    <nav aria-label="Store navigation">
      <Link className="wordmark" to="/" aria-label="Viora home">
        <svg aria-hidden="true" viewBox="0 0 44 44" width="40" height="40">
          <defs><linearGradient id="bag" x2="1" y2="1"><stop stopColor="#9cbcff"/><stop offset=".5" stopColor="#bc96ff"/><stop offset="1" stopColor="#ff95cd"/></linearGradient></defs>
          <path d="M14 16V11a8 8 0 0 1 16 0v5" stroke="#ecddff" strokeWidth="3" fill="none"/>
          <path d="M6 13Q6 11 9 11H35Q38 11 38 13L41 36Q41 42 35 42H9Q3 42 3 36Z" fill="url(#bag)" />
          <path d="M14 20l8 13 9-15" stroke="#1b1840" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>Viora
      </Link>
      <StoreSearch key={pathname} query={query} />
      <div className="store-actions">
        {(['Shop','Wishlist','Orders'] as const).map(name=>
          <Link key={name} to={name==='Shop'?'/':name==='Wishlist'?'/?saved=1':'/orders'}
            aria-current={active===name?'page':undefined}>
            <Icon name={name}/>{name}
          </Link>)}
        <CartLink />
      </div>
    </nav>
    {pathname==='/' && <div className="departments" role="navigation" aria-label="Browse departments">
      <div>
        <Link className="deals" to="/?offer=sale&sort=deal" aria-current={!saved && params.get('offer')==='sale'?'page':undefined}>
          <Icon name="Deals"/>Deals
        </Link>
        {categories.map(name=><Link key={name} to={'/?category='+encodeURIComponent(name)}
          aria-current={!saved && category===name?'page':undefined}>{name}</Link>)}
      </div>
    </div>}
  </header>
}
