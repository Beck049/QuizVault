import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../client'
import { getExams } from '../exam.api'

const params = { q: '', page: 1, pageCount: 10 }
const pagination = {
  page: 1,
  pageCount: 10,
  total: 32,
  totalPages: 4,
  hasNext: true,
  hasPrevious: false,
}

afterEach(() => vi.restoreAllMocks())

describe('getExams', () => {
  it('normalizes numeric IDs and preserves string IDs and pagination', async () => {
    const data = [
      { name: '資料結構期中考', id: 1 },
      { name: '演算法期中考', id: '002' },
    ]
    vi.spyOn(apiClient, 'get').mockResolvedValue({ data: { data, pagination } })

    await expect(getExams(params)).resolves.toEqual({
      data: data.map(({ name, id }) => ({ name, PID: String(id) })),
      pagination,
    })
  })

  it('rejects duplicate IDs after normalization', async () => {
    const data = [
      { name: '資料結構期中考', id: 1 },
      { name: '演算法期中考', id: '1' },
    ]
    vi.spyOn(apiClient, 'get').mockResolvedValue({ data: { data, pagination } })

    await expect(getExams(params)).rejects.toMatchObject({ kind: 'invalid-response' })
  })

  it.each([null, '', ' ', -1, 1.5, Number.MAX_SAFE_INTEGER + 1])(
    'rejects invalid IDs (%s)',
    async (PID) => {
      const data = [{ name: '資料結構期中考', id: PID }]
      vi.spyOn(apiClient, 'get').mockResolvedValue({ data: { data, pagination } })

      await expect(getExams(params)).rejects.toMatchObject({ kind: 'invalid-response' })
    },
  )
})
