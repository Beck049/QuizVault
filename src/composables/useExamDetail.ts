import { computed, onScopeDispose, ref, shallowRef, watch, type Ref } from 'vue'
import { ApiError, getErrorMessage, isCanceled } from '@/api/client'
import { getExamById } from '@/api/exam.api'
import type { ExamDetail } from '@/types/exam'

export function useExamDetail(id: Ref<string>) {
  const exam = shallowRef<ExamDetail>()
  const isLoading = ref(false)
  const notFound = ref(false)
  const error = ref<string | null>(null)
  const sortedQuestions = computed(() =>
    [...(exam.value?.questions ?? [])].sort((a, b) => a.position - b.position),
  )
  const totalPoints = computed(() =>
    sortedQuestions.value.reduce((sum, question) => sum + question.points, 0),
  )
  let controller: AbortController | undefined

  async function fetchExam() {
    controller?.abort()
    const current = new AbortController()
    controller = current
    exam.value = undefined
    isLoading.value = true
    notFound.value = false
    error.value = null

    try {
      const response = await getExamById(id.value, current.signal)
      if (controller === current) exam.value = response
    } catch (cause) {
      if (controller !== current || isCanceled(cause)) return
      notFound.value = cause instanceof ApiError && cause.status === 404
      error.value = notFound.value
        ? '找不到此考卷。'
        : getErrorMessage(cause, '無法取得考卷資料，請稍後再試。')
    } finally {
      if (controller === current) isLoading.value = false
    }
  }

  watch(id, () => void fetchExam(), { immediate: true })
  onScopeDispose(() => {
    controller?.abort()
    controller = undefined
  })

  return {
    exam,
    sortedQuestions,
    totalPoints,
    isLoading,
    error,
    notFound,
    fetchExam,
    retry: fetchExam,
  }
}
