<script setup lang="ts">
import type { Question } from '@/types/exam'
import QuestionCard from './QuestionCard.vue'
defineProps<{ questions: Question[] }>()
</script>

<template>
  <section class="question-list" aria-labelledby="question-list-title">
    <h2 id="question-list-title">考卷題目</h2>
    <QuestionCard v-for="question in questions" :key="question.id" :question="question" />
  </section>
</template>
