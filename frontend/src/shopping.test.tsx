import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { remember } from './Orders'

afterEach(()=>{cleanup();localStorage.clear();sessionStorage.clear()})
function open(path:string) {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  return userEvent.setup()
}
test('combined filters include exact boundaries and sort by selling price',async ()=>{
  const user=open('/?min=3499&max=3999&discount=30&rating=4.5&offer=save&sort=high&category=Electronics')
  expect(screen.getByRole('status').textContent).toBe('2 results')
  expect(document.querySelector('.card h2')?.textContent).toBe('Focus Headphones')
  await user.selectOptions(screen.getByLabelText('Sort by'),'low')
  expect(document.querySelector('.card h2')?.textContent).toBe('Studio Wireless')
  await user.selectOptions(screen.getByLabelText('Discount'),'50')
  expect(screen.getByText(/No products found/)).toBeTruthy()
  await user.click(screen.getByText('Clear filters'))
  expect(screen.getByRole('status').textContent).toBe('16 results')
})
test('wishlist toggles without navigating and persists across remount',async ()=>{
  const user=open('/')
  await user.click(screen.getByLabelText('Save Studio Wireless'))
  cleanup()
  open('/?saved=1')
  expect(screen.getByRole('status').textContent).toBe('1 result')
  await user.click(screen.getByLabelText('Save Studio Wireless'))
  expect(screen.getByText(/Save products with/)).toBeTruthy()
})
test('old orders stay placed and repeated ID saves produce one history entry',async ()=>{
  const id='aeba1324-7632-4745-91c6-42f8859ba302'
  sessionStorage.setItem('receipt.'+id,JSON.stringify({
    createdAt:'2020-01-01T00:00:00Z',lines:[{name:'Test',quantity:2,amount:600}],total:600
  }))
  remember(id)
  remember(id)
  const user=open('/orders')
  expect(await screen.findByText(id)).toBeTruthy()
  await user.click(screen.getByText('Track order'))
  expect(await screen.findByText(/Order placed ·/)).toBeTruthy()
  expect(screen.getAllByText(/· Pending/)).toHaveLength(4)
})
test('history rejects invalid references',async ()=>{
  const user=open('/orders')
  await user.type(screen.getByLabelText('Order ID'),'wrong')
  await user.click(screen.getByText('Track by ID'))
  expect(screen.getByRole('alert').textContent).toMatch(/complete order ID/)
})
