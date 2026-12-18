import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { validate } from './Checkout'

afterEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear() })

test('empty cart blocks direct checkout', () => {
  render(<MemoryRouter initialEntries={['/checkout']}><App /></MemoryRouter>)
  expect(screen.getByText('Your cart is empty')).toBeTruthy()
  expect(screen.queryByText('Place order')).toBeNull()
})

test('rejects missing details, whitespace, malformed email, mobile and PIN', () => {
  const data = new FormData()
  expect(Object.keys(validate(data))).toHaveLength(7)
  for (const [k,v] of Object.entries({name:'  ',email:'a@',phone:'1234567890',pin:'012345',street:'Main Road',city:'Delhi',state:'Delhi'})) data.set(k,v)
  expect(Object.keys(validate(data))).toEqual(['name','email','phone','pin'])
})

test.each([null,'{','{"lines":[null]}'])('invalid confirmation data %s', raw => {
  if (raw) sessionStorage.setItem('receipt.fake',raw)
  render(<MemoryRouter initialEntries={['/order-confirmation/fake']}><App /></MemoryRouter>)
  expect(screen.getByText('Order not found')).toBeTruthy()
})
