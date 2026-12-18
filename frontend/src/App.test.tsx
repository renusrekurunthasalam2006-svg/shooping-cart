import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App'

afterEach(cleanup)
function openPage(path = '/') {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
  return userEvent.setup()
}

test('combines category and partial case-insensitive search and resets', async () => {
  const user = openPage()
  await user.type(screen.getByRole('searchbox'),'  wAtCh ')
  expect(screen.getByText('Orbit Smartwatch')).toBeTruthy()
  await user.click(screen.getByRole('button',{name:/Fashion/}))
  expect(screen.getByText(/No products found/)).toBeTruthy()
  await user.click(screen.getByText('Clear filters'))
  expect(screen.getByRole('status').textContent).toBe('16 results')
})

test('returns from details with search intact', async () => {
  const user = openPage('/?q=studio')
  await user.click(screen.getByText('Studio Wireless'))
  expect(screen.getByText(/Over-ear/)).toBeTruthy()
  await user.click(screen.getByText(/Back to products/))
  expect(screen.getByRole('status').textContent).toBe('1 result')
})

test('unknown product', () => {
  openPage('/products/999')
  expect(screen.getByText('Product not found')).toBeTruthy()
})
