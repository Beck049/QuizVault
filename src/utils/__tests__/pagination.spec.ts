import { describe, expect, it } from 'vitest'
import { getPaginationItems, type PaginationItem } from '../pagination'

describe('getPaginationItems', () => {
  it.each<[number, number, number, PaginationItem[]]>([
    [1, 0, 7, []],
    [1, 1, 7, [1]],
    [1, 4, 7, [1, 2, 3, 4]],
    [4, 7, 7, [1, 2, 3, 4, 5, 6, 7]],
    [1, 20, 7, [1, 2, 3, 4, 5, 'ellipsis-right', 20]],
    [10, 20, 7, [1, 'ellipsis-left', 9, 10, 11, 'ellipsis-right', 20]],
    [19, 20, 7, [1, 'ellipsis-left', 16, 17, 18, 19, 20]],
    [20, 20, 7, [1, 'ellipsis-left', 16, 17, 18, 19, 20]],
    [10, 20, 5, [1, 'ellipsis-left', 10, 'ellipsis-right', 20]],
    [1, 10000, 7, [1, 2, 3, 4, 5, 'ellipsis-right', 10000]],
  ])('renders page %i of %i with limit %i', (page, total, limit, expected) => {
    expect(getPaginationItems(page, total, limit)).toEqual(expected)
  })

  it.each([-1, 0, 2.5, 101, NaN, Infinity])('handles invalid current page %s', (page) => {
    const items = getPaginationItems(page, 20, 7)
    const numbers = items.filter((item) => typeof item === 'number')
    expect(numbers[0]).toBe(1)
    expect(numbers[numbers.length - 1]).toBe(20)
    expect(numbers.every((item) => Number.isInteger(item) && item >= 1 && item <= 20)).toBe(true)
    expect(new Set(items).size).toBe(items.length)
  })

  it.each([-3, 3.5, NaN, Infinity])('rejects invalid total pages %s', (total) => {
    expect(getPaginationItems(1, total)).toEqual([])
  })

  it('preserves the current page, endpoints and item limit for every page', () => {
    for (const limit of [5, 6, 7]) {
      for (let page = 1; page <= 50; page++) {
        const items = getPaginationItems(page, 50, limit)
        expect(items).toContain(page)
        expect(items[0]).toBe(1)
        expect(items[items.length - 1]).toBe(50)
        expect(items.length).toBeLessThanOrEqual(limit)
        expect(new Set(items).size).toBe(items.length)
      }
    }
  })
})
