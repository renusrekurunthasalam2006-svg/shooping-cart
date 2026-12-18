import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'

const server = await createServer({server:{host:'127.0.0.1'}})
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
      await page.getByRole('link',{name:'Cart 2'}).click()
      await page.reload()
      await page.locator('.line').waitFor()
      assert.equal(await page.locator('.line').count(),1)
      assert.equal(await page.locator('output').innerText(),'2')
      assert.equal(await page.locator('aside strong span').innerText(),'₹6,998')
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await page.getByLabel('Remove Studio Wireless').click()
      await page.getByText('Your cart is empty').waitFor()
      console.log(width,'passed')
    }
  } finally { await browser.close() }
} finally { await server.close() }
