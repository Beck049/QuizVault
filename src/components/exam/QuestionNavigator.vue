<script setup lang="ts">
import { List } from '@lucide/vue'
import { nextTick, ref, watch } from 'vue'
import type { Question } from '@/types/exam'
import QuestionAnchor from './QuestionAnchor.vue'

const props = defineProps<{ questions: Question[]; activeQuestionId?: number | string }>()
const track = ref<HTMLElement>()

watch(
  () => props.activeQuestionId,
  async (id) => {
    await nextTick()
    const container = track.value
    const link = container?.querySelector<HTMLElement>(`[data-question-id="${id}"]`)
    if (!container || !link) return
    const bounds = container.getBoundingClientRect()
    const item = link.getBoundingClientRect()
    if (item.left < bounds.left) container.scrollLeft += item.left - bounds.left - 4
    else if (item.right > bounds.right) container.scrollLeft += item.right - bounds.right + 4
  },
)
</script>

<template>
  <nav class="question-nav" aria-label="題號導覽">
    <span class="question-nav-label"><List :size="19" aria-hidden="true" /> 題號</span>
    <div ref="track" class="question-track">
      <QuestionAnchor
        v-for="question in questions"
        :key="question.id"
        class="page-button"
        :question-id="question.id"
        :data-question-id="question.id"
        :aria-label="`前往第 ${question.position} 題`"
        :aria-current="question.id === activeQuestionId ? 'location' : undefined"
      >
        {{ question.position }}
      </QuestionAnchor>
    </div>
  </nav>
</template>
