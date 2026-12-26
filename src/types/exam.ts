export interface ExamSummary {
  name: string
  PID: string
}

export interface ExamSearchParams {
  q: string
  pageCount: number
  page: number
}

export interface PaginationMetadata {
  page: number
  pageCount: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrevious: boolean
}

export interface ExamListResponse {
  data: ExamSummary[]
  pagination: PaginationMetadata
}

export interface Question {
  id: number | string
  position: number
  question_md: string
  answer_md: string
  points: number
}

export interface ExamDetail {
  id: number | string
  name: string
  description: string
  question_count: number
  questions: Question[]
}

export const pageSizeOptions = [10, 20, 50] as const

export function isPageSize(value: unknown): value is (typeof pageSizeOptions)[number] {
  return pageSizeOptions.some((size) => size === value)
}
