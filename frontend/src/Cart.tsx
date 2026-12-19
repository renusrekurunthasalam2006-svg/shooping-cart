import { createContext, useContext, useEffect, useReducer, useState, type Dispatch, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { limit, reducer, restore, storageKey, summarize, type Action, type Cart } from './cartReducer'
import { price } from './products'

const Context = createContext<{cart: Cart, dispatch: Dispatch<Action>} | null>(null)

export function useCart() {
  const value = useContext(Context)
  if (!value) throw new Error('CartProvider is missing')
  return value
}

export function CartProvider({children}: {children: ReactNode}) {
  const [cart, dispatch] = useReducer(reducer, {}, () => {
    try { return restore(localStorage.getItem(storageKey)) }
    catch { return {} }
  })
  const [warning, setWarning] = useState(false)
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(cart))
      setWarning(false)
    } catch { setWarning(true) }
  }, [cart])
  return <Context.Provider value={{cart, dispatch}}>
    {warning && <p role="alert">Cart changes may be lost on refresh. Browser storage is unavailable.</p>}
    {children}
  </Context.Provider>
}

export function CartLink() {
  const {cart} = useCart()
  return <Link className="cart-link" to="/cart">
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M2 3h3l3 13h11l3-10H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>
    </svg>
    Cart <b>{summarize(cart).count}</b>
  </Link>
}

export function AddButton({item}: {item: {id:string, priceInPaise:number, description:string}}) {
  const {cart, dispatch} = useCart()
  const { id, priceInPaise, description } = item
  const line = summarize(cart).lines.find(entry => entry.id === id)
  return <>
    <strong aria-live="polite">{line ? price(line.amount) : price(priceInPaise)} {line ? "in cart" : "each"}</strong>
    {line && <div>{price(priceInPaise)} × {line.quantity} = {price(line.amount)}</div>}
    <p>{description}</p>
    <button className="primary" disabled={cart[id] === limit}
      onClick={() => dispatch({type:'add', id})}>
      {cart[id] === limit ? 'Limit reached (99)' : 'Add to cart'}
    </button>
    <p aria-live="polite">{cart[id] && <Link to="/cart">View cart · {cart[id]} of this item</Link>}</p>
  </>
}

export function CartPage() {
  const {cart, dispatch} = useCart()
  const {lines, count, total} = summarize(cart)
  return <article className="basket">
    <Link to="/">← Continue shopping</Link>
    <h1>{count ? 'Shopping cart' : 'Your cart is empty'}</h1>
    {count > 0 && <div className="basket-layout">
      <section>{lines.map(({id, name, image, quantity, amount, priceInPaise}) =>
        <div className="line" key={id}>
          <img src={image} alt="" />
          <div>
            <Link to={'/products/' + id}>{name}</Link>
            <div>{price(priceInPaise)} × {quantity} = {price(amount)}</div>
            <div className="controls">
              <button aria-label={'Decrease ' + name} disabled={quantity === 1}
                onClick={() => dispatch({type:'decrease', id})}>−</button>
              <output>{quantity}</output>
              <button aria-label={'Increase ' + name} disabled={quantity === limit}
                onClick={() => dispatch({type:'add', id})}>+</button>
              <button aria-label={'Remove ' + name} onClick={() => dispatch({type:'remove', id})}>Remove</button>
            </div>
          </div>
          <strong>{price(amount)}</strong>
        </div>
      )}</section>
      <aside>
        <h2>Order summary</h2>
        <p className="heading">Subtotal ({count}) <b>{price(total)}</b></p>
        <p className="heading">Delivery <b>Free</b></p>
        <strong className="heading">Total <span>{price(total)}</span></strong>
        <Link className="primary checkout-link" to="/checkout">Checkout</Link>
      </aside>
    </div>}
  </article>
}
