import { Checkout, Confirmation } from './Checkout'
import { AddButton, CartLink, CartPage, CartProvider } from './Cart'
import { Link, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { products, price } from './products'

const categories = ['All', ...new Set(products.map(p => p.category))]

function Catalogue() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const selected = params.get('category') || 'All'
  const visible = products.filter(p =>
    (selected === 'All' || p.category === selected) &&
    p.name.toLowerCase().includes(query.trim().toLowerCase())
  )

  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  return <main>
    <aside>
      <label htmlFor="search">Search</label>
      <input id="search" type="search" placeholder="Search products…" value={query}
        onChange={e => update('q', e.target.value)} />
      <h2>Categories</h2>
      <div className="options">{categories.map(c =>
        <button key={c} aria-pressed={selected === c} onClick={() => update('category', c === 'All' ? '' : c)}>
          {c}<span>{c === 'All' ? products.length : products.filter(p => p.category === c).length}</span>
        </button>
      )}</div>
      <button className="clear" onClick={() => setParams({})}>Clear filters</button>
    </aside>
    <section>
      <div className="heading"><h1>{selected} products</h1><span role="status">{visible.length} {visible.length === 1 ? 'result' : 'results'}</span></div>
      {!visible.length && <p>No products found. Try a different search or clear filters.</p>}
      <div className="grid">{visible.map(p =>
        <Link className="card" key={p.id} to={'/products/' + p.id + locationSearch(params)}>
          <img alt="" src={p.image} />
          <small>{p.category}</small><h2>{p.name}</h2><strong>{price(p.priceInPaise)}</strong>
        </Link>
      )}</div>
    </section>
  </main>
}

function locationSearch(params: URLSearchParams) {
  return params.size ? '?' + params.toString() : ''
}

function Details() {
  const { id } = useParams()
  const { search } = useLocation()
  const item = products.find(p => p.id === id)
  return <article>
    <Link to={'/' + search}>← Back to products</Link>
    {item ? <div className="detail">
      <img src={item.image} alt={item.name} />
      <section><small>{item.category}</small><h1>{item.name}</h1>
        <strong>{price(item.priceInPaise)}</strong><p>{item.description}</p><AddButton id={item.id} />
      </section>
    </div> : <h1>Product not found</h1>}
  </article>
}

export default function App() {
  return <CartProvider>
    <header><nav><Link to="/"><i aria-hidden="true">V</i>Viora</Link><Link to="/">Shop</Link><CartLink /></nav></header>
    <Routes>
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/order-confirmation/:reference" element={<Confirmation />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/" element={<Catalogue />} />
      <Route path="/products/:id" element={<Details />} />
      <Route path="*" element={<article>Page not found · <Link to="/">Shop</Link></article>} />
    </Routes>
  </CartProvider>
}
