import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { products, price } from './products'

type Product = typeof products[number]
// Sample list prices in rupees and ratings. Selling prices always come from the catalogue.
const samples: Record<string,[number,number]> = {
  1:[4999,4.8], 2:[3999,4.3], 3:[5999,4.6], 4:[4999,4.1],
  5:[1699,3.9], 6:[999,4.5], 7:[3399,4.2], 8:[59999,4.7],
  9:[8999,4.6], 10:[999,4.1], 11:[2999,4.4], 12:[5999,4.9],
  13:[1999,3.8], 14:[799,4.3], 15:[3299,4.2], 16:[7999,4.5]
}

export function describe(p:Product) {
  const [rupees,rating] = samples[p.id] ?? [0,0]
  const list = Math.max(rupees*100,p.priceInPaise)
  const discount = list ? Math.floor(100*(list-p.priceInPaise)/list) : 0
  return {...p,list,discount,rating}
}

export function Catalogue() {
  const [params,setParams] = useSearchParams()
  const [warning,setWarning] = useState(false)
  const [saved,setSaved] = useState<string[]>(()=>{
    try {
      const ids = JSON.parse(localStorage.getItem('viora.saved') || '[]')
      return products.filter(p=>Array.isArray(ids) && ids.includes(p.id)).map(p=>p.id)
    } catch {return []}
  })
  function toggle(id:string) {
    const ids = saved.includes(id) ? saved.filter(item=>item!==id) : [...saved,id]
    setSaved(ids)
    try {localStorage.setItem('viora.saved',JSON.stringify(ids))}
    catch {setWarning(true)}
  }
  function update(key:string,value:string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key,value)
    else next.delete(key)
    setParams(next,{replace:true})
  }
  const get = (key:string) => params.get(key) || ''
  const query = get('q')
  const selected = get('category') || 'All'
  const onlySaved = get('saved')==='1'
  const min = Number(get('min'))*100
  const max = get('max') ? Number(get('max'))*100 : Infinity
  const visible = products.map(describe).filter(p =>
    (!onlySaved || saved.includes(p.id)) &&
    (selected==='All' || p.category===selected) &&
    p.name.toLowerCase().includes(query.trim().toLowerCase()) &&
    p.priceInPaise>=min && p.priceInPaise<=max &&
    p.rating>=Number(get('rating')) && p.discount>=Number(get('discount')) &&
    (get('offer')!=='sale' || p.discount>0) &&
    (get('offer')!=='save' || p.list-p.priceInPaise>=100000)
  )
  switch(get('sort')) {
    case 'low': visible.sort((a,b)=>a.priceInPaise-b.priceInPaise); break
    case 'high': visible.sort((a,b)=>b.priceInPaise-a.priceInPaise); break
    case 'rating': visible.sort((a,b)=>b.rating-a.rating); break
    case 'deal': visible.sort((a,b)=>b.discount-a.discount); break
  }
  function select(key:string,title:string,options:string[][]) {
    return <label>{title}
      <select aria-label={title} value={get(key)} onChange={e=>update(key,e.target.value)}>
        {options.map(([value,label])=><option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  }
  return <main className="catalogue">
    <aside>
      <label htmlFor="search">Search</label>
      <input id="search" type="search" placeholder="Search products…" value={query} onChange={e=>update('q',e.target.value)} />
      <h2>Categories</h2>
      <div className="options">{['All',...new Set(products.map(p=>p.category))].map(c=>
        <button key={c} aria-pressed={selected===c} onClick={()=>update('category',c==='All'?'':c)}>
          {c}<span>{c==='All'?products.length:products.filter(p=>p.category===c).length}</span>
        </button>)}</div>
      <details open={typeof matchMedia==='undefined'||matchMedia('(min-width:761px)').matches}>
        <summary>Price, rating &amp; offers</summary>
        <div className="bounds">{['min','max'].map(k=><label key={k}>{k==='min'?'Min ₹':'Max ₹'}
          <input type="number" min="0" placeholder={k==='min'?'0':'Any'} value={get(k)}
            onChange={e=>update(k,e.target.value)} />
        </label>)}</div>
        {select('rating','Rating',[['','Any rating'],['4.5','4.5 ★ & up'],['4','4 ★ & up'],['3','3 ★ & up']])}
        {select('discount','Discount',[['','Any discount'],...['10','20','30','40','50'].map(n=>[n,n+'% or more'])])}
        {select('offer','Offers',[['','All products'],['sale','On sale'],['save','Save ₹1,000 or more']])}
      </details>
      <button className="clear" onClick={()=>setParams({})}>Clear filters</button>
    </aside>
    <section>
      <div className="heading">
        <div><h1>{onlySaved?'Wishlist':selected+' products'}</h1>
          <span role="status">{visible.length} {visible.length===1?'result':'results'}</span>
        </div>
        {select('sort','Sort by',[['','Featured'],['low','Price: low to high'],['high','Price: high to low'],['rating','Top rated'],['deal','Biggest discount']])}
      </div>
      {warning && <p role="alert">Browser storage unavailable. Your wishlist may be lost.</p>}
      {min>max ? <p>Minimum price must be below or equal to maximum price.</p> :
        !visible.length && <p>{onlySaved && !saved.length?'Save products with the heart button to see them here.':'No products found. Try a different search or clear filters.'}</p>}
      <div className="grid">{visible.map(p=>{
        const liked = saved.includes(p.id)
        return <div className="tile" key={p.id}>
          <Link className="card" to={'/products/'+p.id+(params.size?'?'+params:'')}>
            <img alt="" src={p.image} />
            <small>{p.category}</small>
            <h2>{p.name}</h2>
            <div className="deal"><b>{price(p.priceInPaise)}</b>
              {p.discount>0 && <><del>{price(p.list)}</del><em>{p.discount}% off</em></>}
            </div>
            {p.rating>0 && <div className="stars">★ {p.rating.toFixed(1)} <span>· Free delivery</span></div>}
          </Link>
          <button className="heart" aria-label={'Save '+p.name} aria-pressed={liked} onClick={()=>toggle(p.id)}>{liked?'♥':'♡'}</button>
        </div>
      })}</div>
      <p className="sample-note">Sample ratings and list prices · Discounts already included</p>
    </section>
  </main>
}
