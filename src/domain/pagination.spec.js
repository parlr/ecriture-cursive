import { describe, expect, it } from 'vitest'
import { pageCount, pageItems, pageOf } from './pagination.js'

describe('pagination', () => {
  it('counts pages, with at least one', () => {
    expect(pageCount(62, 20)).toBe(4)
    expect(pageCount(20, 20)).toBe(1)
    expect(pageCount(0, 20)).toBe(1)
  })

  it('finds the page that holds an index', () => {
    expect(pageOf(0, 20)).toBe(0)
    expect(pageOf(19, 20)).toBe(0)
    expect(pageOf(20, 20)).toBe(1)
  })

  it('lists the items of a page with their index in the whole list', () => {
    expect(pageItems(['a', 'b', 'c', 'd', 'e'], 1, 2)).toEqual([
      { item: 'c', index: 2 },
      { item: 'd', index: 3 },
    ])
    expect(pageItems(['a', 'b', 'c'], 1, 2)).toEqual([{ item: 'c', index: 2 }])
  })
})
