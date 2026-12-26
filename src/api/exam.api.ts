import { apiClient, invalidResponse } from './client'
import {
  isPageSize,
  type ExamDetail,
  type ExamListResponse,
  type ExamSearchParams,
  type ExamSummary,
  type Question,
} from '@/types/exam'

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object'
}

function isInteger(value: unknown, minimum: number): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= minimum
}

function isId(value: unknown): value is number | string {
  return isInteger(value, 1) || (typeof value === 'string' && /^[1-9]\d{0,18}$/.test(value))
}

function parseList(value: unknown): ExamListResponse {
  if (!isRecord(value) || !Array.isArray(value.data) || !isRecord(value.pagination))
    invalidResponse()
  const data: ExamSummary[] = value.data.map((item: unknown) => {
    if (!isRecord(item) || typeof item.name !== 'string') invalidResponse()
    const pid = isInteger(item.id, 0) ? String(item.id) : item.id
    if (typeof pid !== 'string' || !pid.trim()) invalidResponse()
    return { name: item.name, PID: pid }
  })
  const { page, pageCount, total, totalPages, hasNext, hasPrevious } = value.pagination
  if (
    !isInteger(page, 1) ||
    !isPageSize(pageCount) ||
    !isInteger(total, 0) ||
    !isInteger(totalPages, 0) ||
    typeof hasNext !== 'boolean' ||
    typeof hasPrevious !== 'boolean'
  )
    invalidResponse()

  // Check the contract while preserving the server's metadata verbatim.
  const lastPage = Math.max(totalPages, 1)
  if (
    totalPages !== Math.ceil(total / pageCount) ||
    hasNext !== page < totalPages ||
    hasPrevious !== (totalPages > 0 && page > 1) ||
    data.length > Math.min(total, pageCount) ||
    new Set(data.map(({ PID }) => PID)).size !== data.length ||
    (page > lastPage && data.length > 0)
  )
    invalidResponse()

  return { data, pagination: { page, pageCount, total, totalPages, hasNext, hasPrevious } }
}

export async function getExams(
  params: ExamSearchParams,
  signal?: AbortSignal,
): Promise<ExamListResponse> {
  const { data } = await apiClient.get<unknown>('/exams/all', { params, signal })
  return parseList(data)
}

export async function getExamById(id: string | number, signal?: AbortSignal): Promise<ExamDetail> {
  const { data } = await apiClient.get<unknown>(`/exams/${encodeURIComponent(id)}`, { signal })
  if (!isRecord(data)) invalidResponse()
  const { name, description, question_count } = data
  if (
    !isId(data.id) ||
    typeof name !== 'string' ||
    typeof description !== 'string' ||
    !isInteger(question_count, 0) ||
    !Array.isArray(data.questions)
  )
    invalidResponse()
  const questions: Question[] = data.questions.map((item: unknown) => {
    if (!isRecord(item)) invalidResponse()
    const { id, position, question_md, answer_md, points } = item
    if (
      !isId(id) ||
      !isInteger(position, 1) ||
      typeof question_md !== 'string' ||
      typeof answer_md !== 'string' ||
      typeof points !== 'number' ||
      !Number.isFinite(points) ||
      points < 0
    )
      invalidResponse()
    return { id, position, question_md, answer_md, points }
  })
  if (
    questions.length !== question_count ||
    new Set(questions.map(({ id }) => String(id))).size !== questions.length
  )
    invalidResponse()
  return { id: data.id, name, description, question_count, questions }
}
