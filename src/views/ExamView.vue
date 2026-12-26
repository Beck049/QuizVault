<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import EmptyState from '@/components/common/EmptyState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import ExamHeader from '@/components/exam/ExamHeader.vue'
import QuestionList from '@/components/exam/QuestionList.vue'
import QuestionNavigator from '@/components/exam/QuestionNavigator.vue'
import { useExamDetail } from '@/composables/useExamDetail'
import { useQuestionNavigation } from '@/composables/useQuestionNavigation'
import { listLocation, siteName } from '@/router'

const route = useRoute()
const id = computed(() => String(route.params.id ?? ''))
const { exam, sortedQuestions, totalPoints, isLoading, error, notFound, retry } = useExamDetail(id)
const { activeQuestionId } = useQuestionNavigation(sortedQuestions)

watch(exam, (value) => {
  if (value) document.title = `${value.name}｜${siteName}`
})
</script>

<template>
  <div class="shell exam-view" :class="{ 'with-navigator': sortedQuestions.length }">
    <RouterLink class="back-link" :to="listLocation()"
      ><ArrowLeft :size="18" aria-hidden="true" /> 返回考卷列表</RouterLink
    >

    <template v-if="isLoading">
      <LoadingSpinner label="正在載入考卷與題目…" />
      <div class="exam-skeleton" aria-hidden="true">
        <div class="skeleton-title"><span></span><span></span></div>
        <div class="skeleton-question"><span></span><span></span><span></span></div>
      </div>
    </template>
    <ErrorState v-else-if="error" :message="error" :retryable="!notFound" @retry="retry" />
    <template v-else-if="exam">
      <ExamHeader :exam="exam" :total-points="totalPoints" />
      <template v-if="sortedQuestions.length">
        <QuestionList :key="id" :questions="sortedQuestions" />
        <QuestionNavigator :questions="sortedQuestions" :active-question-id="activeQuestionId" />
      </template>
      <EmptyState v-else title="此考卷目前沒有題目。" />
    </template>
  </div>
</template>
