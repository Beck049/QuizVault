<script setup lang="ts">
import { nextTick, onBeforeUnmount, watch } from 'vue'
import HeroSection from '@/components/home/HeroSection.vue'
import ExamSearch from '@/components/home/ExamSearch.vue'
import ExamList from '@/components/home/ExamList.vue'
import Pagination from '@/components/common/Pagination.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { useExamSearch } from '@/composables/useExamSearch'
import { homeResultsReady } from '@/router'
import { scrollToSection } from '@/utils/scroll'

const {
  keyword,
  exams,
  pagination,
  isLoading,
  error,
  hasPreviousResults,
  updateKeyword,
  search,
  clearSearch,
  goToPage,
  changePageSize,
  retry,
} = useExamSearch(async () => {
  await nextTick()
  scrollToSection('exam-results', true)
})

watch(
  isLoading,
  (loading) => {
    if (!loading) homeResultsReady()
  },
  { flush: 'post' },
)
onBeforeUnmount(homeResultsReady)
</script>

<template>
  <HeroSection />
  <section
    id="exam-search"
    tabindex="-1"
    class="search-section shell"
    aria-labelledby="search-title"
  >
    <h2 id="search-title">搜尋考卷</h2>
    <ExamSearch :keyword="keyword" @input="updateKeyword" @search="search" @clear="clearSearch" />

    <div id="exam-results" tabindex="-1" class="exam-results">
      <p v-if="pagination" class="result-count" aria-live="polite">
        共找到 <strong>{{ pagination.total }}</strong> 份考卷
      </p>
      <LoadingSpinner
        v-if="isLoading"
        :label="pagination ? '正在更新考卷，以下為上次載入的結果。' : '正在載入考卷…'"
      />
      <ErrorState v-if="error" :message="error" retryable @retry="retry" />
      <p v-if="error && hasPreviousResults" class="previous-note">以下為上次成功載入的結果。</p>

      <div :aria-busy="isLoading">
        <div v-if="!pagination && isLoading" class="skeleton-list" aria-hidden="true">
          <div v-for="row in 3" :key="row" class="skeleton-row"><span></span><span></span></div>
        </div>
        <template v-if="pagination">
          <EmptyState
            v-if="pagination.total === 0"
            title="找不到符合條件的考卷"
            description="請嘗試其他關鍵字。"
          />
          <ExamList v-else :exams="exams" />
          <Pagination
            :pagination="pagination"
            :is-loading="isLoading"
            @page-change="goToPage"
            @page-size-change="changePageSize"
          />
        </template>
      </div>
    </div>
  </section>
</template>
