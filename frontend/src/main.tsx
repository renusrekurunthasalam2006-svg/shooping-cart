import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { products } from './products'
import { connected } from './api'
import './style.css'
import './basket.css'

const root = createRoot(document.getElementById('root')!)
async function start() {
  if (connected) {
    root.render(<article>Loading products…</article>)
    try {
      const response = await fetch('/api/products')
      if (!response.ok) throw new Error()
      const data = await response.json()
      products.splice(0,products.length,...data.products)
    } catch {
      root.render(<article>Catalogue unavailable. Start the API and <a href="/">retry</a>.</article>)
      return
    }
  }
  const {default:App} = await import('./App')
  root.render(<BrowserRouter><App /></BrowserRouter>)
}
void start()
