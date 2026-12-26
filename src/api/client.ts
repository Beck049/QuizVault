import axios from 'axios'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 10_000,
  headers: { Accept: 'application/json' },
})

export class ApiError extends Error {
  constructor(
    public readonly kind: 'invalid-response' | 'timeout' | 'network' | 'http',
    public readonly status?: number,
  ) {
    super(kind)
  }
}

export function invalidResponse(): never {
  throw new ApiError('invalid-response')
}

export function isCanceled(error: unknown) {
  return axios.isCancel(error)
}

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (!axios.isAxiosError(error) || isCanceled(error)) throw error
    if (error.response) throw new ApiError('http', error.response.status)
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') throw new ApiError('timeout')
    throw new ApiError('network')
  },
)

export function getErrorMessage(error: unknown, fallback: string) {
  if (!(error instanceof ApiError)) return fallback
  if (error.kind === 'invalid-response') return '伺服器回傳的資料格式不正確，請稍後再試。'
  if (error.kind === 'timeout') return '連線逾時，請重新載入。'
  if (error.kind === 'network') return '無法連線至題庫，請確認網路後重試。'
  if (error.status === 400) return '伺服器無法處理這次請求，請確認搜尋條件後重試。'
  return fallback
}
