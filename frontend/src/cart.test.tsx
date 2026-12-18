import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { reducer, restore, storageKey, summarize } from './cartReducer'

afterEach(() => {
  cleanup()
  localStorage.clear()
})

test('integer paise totals include all units', () => {
  const result = summarize({'1':2, '3':1})
  expect(result.total).toBe(1129700)
  expect(result.count).toBe(3)
  expect(summarize({}).total).toBe(0)
})

test('bounds, unknown IDs and immutable updates', () => {
  const before = Object.freeze({'1':1})
  expect(reducer(before,{type:'decrease',id:'1'})).toEqual(before)
  expect(reducer(before,{type:'add',id:'missing'})).toEqual(before)
  expect(reducer({'1':99},{type:'add',id:'1'})).toEqual({'1':99})
  expect(reducer(before,{type:'remove',id:'1'})).toEqual({})
})

test('rejects damaged storage and keeps only valid product quantities', () => {
  for (const raw of ['{','null','[0,3]','false']) expect(restore(raw)).toEqual({})
  for (const quantity of [0,-1,1.5,100,'2',null]) {
    expect(restore(JSON.stringify({'1':quantity,'2':99,'999':2}))).toEqual({'2':99})
  }
})

test('duplicate adds share one row, changes persist and removal empties cart', async () => {
  const user = userEvent.setup()
  render(<MemoryRouter initialEntries={['/products/1']}><App /></MemoryRouter>)
  await user.dblClick(screen.getByText('Add to cart'))
  await user.click(screen.getByRole('link',{name:'Cart 2'}))
  expect(screen.getAllByText('Studio Wireless')).toHaveLength(1)
  expect(screen.getByRole('status').textContent).toBe('2')
  await user.click(screen.getByLabelText('Increase Studio Wireless'))
  expect(restore(localStorage.getItem(storageKey))).toEqual({'1':3})
  await user.dblClick(screen.getByLabelText('Decrease Studio Wireless'))
  expect(screen.getByLabelText('Decrease Studio Wireless').hasAttribute('disabled')).toBe(true)
  await user.click(screen.getByLabelText('Remove Studio Wireless'))
  expect(screen.getByText('Your cart is empty')).toBeTruthy()
  expect(restore(localStorage.getItem(storageKey))).toEqual({})
})
