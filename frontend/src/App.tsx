import { Checkout, Confirmation } from './Checkout'
import { AddButton, CartLink, CartPage, CartProvider } from './Cart'
import { Link, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { products } from './products'
import { Catalogue } from './Catalogue'
import { Orders } from './Orders'
import './shopping.css'

function Details() {
  const { id } = useParams()
  const { search } = useLocation()
  const item = products.find(p => p.id === id)
  return <article>
    <Link to={'/' + search}>← Back to products</Link>
    {item ? <div className="detail">
      <img src={item.image} alt={item.name} />
      <section><small>{item.category}</small><h1>{item.name}</h1>
        <AddButton item={item} />
      </section>
    </div> : <h1>Product not found</h1>}
  </article>
}

export default function App() {
  return <CartProvider>
    <header><nav><Link to="/"><i aria-hidden="true">V</i>Viora</Link><Link to="/">Shop</Link><Link to="/?saved=1">Wishlist</Link><Link to="/orders">Orders</Link><CartLink /></nav></header>
    <Routes>
      <Route path="/orders" element={<Orders />} />
      <Route path="/track/:reference" element={<Orders />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/order-confirmation/:reference" element={<Confirmation />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/" element={<Catalogue />} />
      <Route path="/products/:id" element={<Details />} />
      <Route path="*" element={<article>Page not found · <Link to="/">Shop</Link></article>} />
    </Routes>
  </CartProvider>
}
