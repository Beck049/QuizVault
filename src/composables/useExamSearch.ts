import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter, type LocationQuery, type LocationQueryRaw } from 'vue-router'
import { getErrorMessage, invalidResponse, isCanceled } from '@/api/client'
import { getExams } from '@/api/exam.api'
import { isPageSize, type ExamListResponse, type ExamSearchParams } from '@/types/exam'

function readParams(query: LocationQuery): ExamSearchParams {
  const page = typeof query.page === 'string' && /^\d+$/.test(query.page) ? Number(query.page) : 1
  const pageCount =
    typeof query.pageCount === 'string' && /^\d+$/.test(query.pageCount)
      ? Number(query.pageCount)
      : 10
  return {
    q: typeof query.q === 'string' ? query.q.trim() : '',
    pageCount: isPageSize(pageCount) ? pageCount : 10,
    page: Number.isSafeInteger(page) && page >= 1 ? page : 1,
  }
}

function toQuery(params: ExamSearchParams): LocationQueryRaw {
  return { q: params.q, pageCount: String(params.pageCount), page: String(params.page) }
}

function key(params: ExamSearchParams) {
  return JSON.stringify([params.q, params.pageCount, params.page])
}

export function useExamSearch(onPageLoaded: () => void) {
  const route = useRoute()
  const router = useRouter()
  const params = computed(() => readParams(route.query))
  const keyword = ref(params.value.q)
  const result = shallowRef<{ params: ExamSearchParams; response: ExamListResponse }>()
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const exams = computed(() => result.value?.response.data ?? [])
  const pagination = computed(() => result.value?.response.pagination ?? null)
  let controller: AbortController | undefined
  let activeKey: string | undefined
  let ignoredKey: string | undefined
  let failedParams: ExamSearchParams | undefined
  let scrollOnRetry = false
  let scrollForKey: string | undefined
  let debounce: ReturnType<typeof setTimeout> | undefined

  function cancelRequest() {
    controller?.abort()
    controller = undefined
    activeKey = undefined
    isLoading.value = false
  }

  function matchesQuery(target: ExamSearchParams) {
    return Object.entries(toQuery(target)).every(([name, value]) => route.query[name] === value)
  }

  async function syncQuery(target: ExamSearchParams) {
    if (route.name !== 'home' || matchesQuery(target)) return
    const targetKey = key(target)
    ignoredKey = targetKey
    try {
      await router.replace({ query: { ...route.query, ...toQuery(target) }, hash: route.hash })
    } finally {
      if (ignoredKey === targetKey) ignoredKey = undefined
    }
  }

  async function fetchExams(request: ExamSearchParams, force = false) {
    const requestKey = key(request)
    if (activeKey === requestKey) return
    cancelRequest()
    if (!force && result.value && key(result.value.params) === requestKey && !failedParams) return

    const current = new AbortController()
    controller = current
    activeKey = requestKey
    const shouldScroll = scrollForKey === requestKey
    scrollForKey = undefined
    let attempted = request
    isLoading.value = true
    error.value = null
    failedParams = undefined

    try {
      let response = await getExams(attempted, current.signal)
      if (controller !== current) return
      let { pagination: metadata } = response
      let lastPage = Math.max(metadata.totalPages, 1)
      if (
        metadata.page > lastPage ||
        (metadata.total > 0 && !response.data.length && attempted.page > lastPage)
      ) {
        attempted = { ...request, page: lastPage, pageCount: metadata.pageCount }
        response = await getExams(attempted, current.signal)
        if (controller !== current) return
        metadata = response.pagination
        lastPage = Math.max(metadata.totalPages, 1)
      }
      if (metadata.page > lastPage || (metadata.total > 0 && !response.data.length))
        invalidResponse()

      const accepted = { q: request.q, page: metadata.page, pageCount: metadata.pageCount }
      result.value = { params: accepted, response }
      await syncQuery(accepted)
      if (controller === current && shouldScroll) onPageLoaded()
    } catch (cause) {
      if (controller !== current || isCanceled(cause)) return
      failedParams = attempted
      scrollOnRetry = shouldScroll
      error.value = getErrorMessage(cause, '無法取得考卷資料，請稍後再試。')
      if (result.value) await syncQuery(result.value.params)
    } finally {
      if (controller === current) {
        controller = undefined
        activeKey = undefined
        isLoading.value = false
      }
    }
  }

  watch(
    () => [route.name, route.query.q, route.query.page, route.query.pageCount],
    () => {
      if (route.name !== 'home') return
      const target = params.value
      if (ignoredKey === key(target)) return
      clearTimeout(debounce)
      keyword.value = target.q
      if (!matchesQuery(target)) {
        void syncQuery(target)
      }
      void fetchExams(target)
    },
    { immediate: true, flush: 'sync' },
  )

  async function navigate(target: ExamSearchParams, scroll = false) {
    if (route.name !== 'home') return
    if (key(target) === key(params.value)) {
      if (error.value && key(target) === key(failedParams ?? target)) await retry()
      return
    }
    if (scroll) scrollForKey = key(target)
    await router.push({ query: { ...route.query, ...toQuery(target) }, hash: route.hash })
  }

  function search() {
    clearTimeout(debounce)
    const q = keyword.value.trim()
    const target = { ...params.value, q, page: q === params.value.q ? params.value.page : 1 }
    return navigate(target)
  }

  function updateKeyword(value: string) {
    keyword.value = value
    clearTimeout(debounce)
    debounce = setTimeout(() => void search(), 300)
  }

  function clearSearch() {
    clearTimeout(debounce)
    keyword.value = ''
    return navigate({ ...params.value, q: '', page: 1 })
  }

  async function goToPage(targetPage: number) {
    const current = result.value
    if (
      !current ||
      isLoading.value ||
      !Number.isSafeInteger(targetPage) ||
      targetPage < 1 ||
      targetPage > current.response.pagination.totalPages ||
      targetPage === current.params.page
    )
      return
    await navigate({ ...current.params, page: targetPage }, true)
  }

  function changePageSize(pageCount: number) {
    if (isLoading.value || !isPageSize(pageCount) || pageCount === params.value.pageCount) return
    return navigate({ ...params.value, pageCount, page: 1 }, true)
  }

  async function retry() {
    if (!failedParams || isLoading.value) return
    const target = failedParams
    await syncQuery(target)
    if (route.name !== 'home') return
    if (scrollOnRetry) scrollForKey = key(target)
    await fetchExams(target, true)
  }

  function nextPage() {
    if (pagination.value?.hasNext) return goToPage(pagination.value.page + 1)
  }

  function previousPage() {
    if (pagination.value?.hasPrevious) return goToPage(pagination.value.page - 1)
  }

  onScopeDispose(() => {
    clearTimeout(debounce)
    cancelRequest()
  })

  return {
    keyword,
    exams,
    pagination,
    isLoading,
    error,
    fetchExams,
    search,
    updateKeyword,
    clearSearch,
    goToPage,
    nextPage,
    previousPage,
    changePageSize,
    retry,
    cancelRequest,
    hasPreviousResults: computed(() => !!result.value && (isLoading.value || !!error.value)),
  }
}
