import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'

const api = process.argv.includes('--connected') ? await (await import('../backend/local.mjs')).launch() : null
const server = await createServer({
  mode:api ? 'connected' : 'development',
  server:{host:'127.0.0.1',proxy:api ? {'/api':api.url} : undefined}
})
await server.listen()
try {
  const browser = await chromium.launch({channel:'msedge'})
  try {
    for (const width of [1440,390]) {
      const page = await browser.newPage({viewport:{width,height:900}})
      await page.goto(server.resolvedUrls.local[0])
      await page.waitForSelector('.card')
      assert.equal(await page.locator('.card').count(),16)
      await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())))
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await page.getByRole('searchbox').fill('studio')
      await page.locator('.card').click()
      await page.reload()
      await page.getByText(/Over-ear/).waitFor()
      await page.getByText(/Back to products/).click()
      assert.equal(await page.getByRole('searchbox').inputValue(),'studio')
      await page.locator('.card').click()
      await page.getByText('Add to cart').dblclick()
      await page.getByText('₹3,499 × 2 = ₹6,998').waitFor()
      await page.getByRole('link',{name:'Cart 2'}).click()
      await page.reload()
      await page.locator('.line').waitFor()
      assert.equal(await page.locator('.line').count(),1)
      assert.equal(await page.locator('output').innerText(),'2')
      assert.equal(await page.locator('aside strong span').innerText(),'₹6,998')
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await page.getByLabel('Remove Studio Wireless').click()
      await page.getByText('Your cart is empty').waitFor()
      await page.goto(server.resolvedUrls.local[0]+'products/1')
      await page.getByText('Add to cart').click()
      await page.getByRole('link',{name:'Cart 1'}).click()
      await page.getByLabel('Increase Studio Wireless').click()
      await page.getByText('₹3,499 × 2 = ₹6,998').waitFor()
      await page.getByText('Checkout').click()
      assert.equal(await page.locator('aside strong span').innerText(),'₹6,998')
      const submit = page.getByText('Place order')
      await submit.click()
      await page.getByText('Full name is required').waitFor()
      const details = {name:'Test Buyer',email:'test@example.com',phone:'9876543210',street:'42 Example Road',city:'Delhi',state:'Delhi',pin:'110001'}
      for (const [key,value] of Object.entries(details)) await page.locator('#'+key).fill(value)
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await page.locator('#payment').selectOption('decline')
      await submit.click()
      await page.getByRole('alert').waitFor()
      await page.getByRole('link',{name:'Cart 2'}).waitFor()
      await page.locator('#payment').selectOption('success')
      await page.locator('form').evaluate(form => {form.requestSubmit(); form.requestSubmit()})
      await page.getByText('Order confirmed').waitFor()
      await page.reload()
      await page.getByText('Order confirmed').waitFor()
      await page.getByRole('link',{name:'Cart 0'}).waitFor()
      assert.equal(await page.locator('aside strong span').innerText(),'₹6,998')
      const receipts = await page.evaluate(() => Object.keys(sessionStorage).filter(k=>k.startsWith('receipt.')).map(k=>sessionStorage[k]))
      if (api) {
        assert.equal(receipts.length,0)
        const ref = new URL(page.url()).pathname.split('/').pop()
        const response = await fetch(api.url+'/api/orders/'+ref)
        assert.equal(response.status,200)
        const order = await response.json()
        assert.equal(order.total,699800)
        assert.equal(order.lines[0].unitPriceInPaise,349900)
        assert.equal(order.lines[0].quantity,2)
        assert.equal(order.lines[0].amount,699800)
        assert.equal(order.lines[0].productId,'1')
        assert.equal(order.customer,undefined)
      } else {
        assert.equal(receipts.length,1)
        for (const value of Object.values(details)) assert(!receipts[0].includes(value))
      }
      console.log(width,'passed')
    }
  } finally { await browser.close() }
} finally { await server.close(); await api?.close() }
