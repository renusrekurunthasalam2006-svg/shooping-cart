import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { progress } from './Orders'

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
test('tracking advances daily and stays delivered',()=>{
  const start = '2026-01-01T00:00:00Z'
  for(const d of [-1,0,0.9,1,2,3,4,99]) {
    expect(progress(start,Date.parse(start)+d*86400000)).toBe(Math.max(0,Math.min(4,Math.floor(d))))
  }
})
test('history rejects invalid references',async ()=>{
  const user=open('/orders')
  await user.type(screen.getByLabelText('Order reference'),'wrong')
  await user.click(screen.getByText('Track by reference'))
  expect(screen.getByRole('alert').textContent).toMatch(/complete order reference/)
})
