<script setup lang="ts">
import { ChevronDown, CircleCheck, Eye, EyeOff, Link } from '@lucide/vue'
import { ref } from 'vue'
import MarkdownRenderer from '@/components/common/MarkdownRenderer.vue'
import type { Question } from '@/types/exam'
import { questionAnchorId } from '@/utils/scroll'
import QuestionAnchor from './QuestionAnchor.vue'
defineProps<{ question: Question }>()
const isExpanded = ref(false)
</script>

<template>
  <article
    :id="questionAnchorId(question.id)"
    class="question-card"
    tabindex="-1"
    :aria-labelledby="`question-title-${question.id}`"
  >
    <header class="question-heading">
      <h3 :id="`question-title-${question.id}`">
        <QuestionAnchor class="question-title-link" :question-id="question.id">
          第 {{ question.position }} 題 <Link :size="15" aria-hidden="true" />
        </QuestionAnchor>
      </h3>
      <span>{{ question.points }} 分</span>
    </header>
    <MarkdownRenderer :content="question.question_md" />
    <button
      type="button"
      class="button button-outline answer-toggle"
      :aria-expanded="isExpanded"
      :aria-controls="`answer-${question.id}`"
      @click="isExpanded = !isExpanded"
    >
      <component :is="isExpanded ? EyeOff : Eye" :size="17" aria-hidden="true" />
      {{ isExpanded ? '隱藏解答' : '看解答' }}
      <ChevronDown :size="16" class="answer-chevron" aria-hidden="true" />
    </button>
    <div :id="`answer-${question.id}`">
      <Transition name="answer">
        <section
          v-if="isExpanded"
          class="answer-panel"
          :aria-labelledby="`answer-title-${question.id}`"
        >
          <h4 :id="`answer-title-${question.id}`">
            <CircleCheck :size="19" aria-hidden="true" /> 解答
          </h4>
          <MarkdownRenderer :content="question.answer_md" />
        </section>
      </Transition>
    </div>
  </article>
</template>
