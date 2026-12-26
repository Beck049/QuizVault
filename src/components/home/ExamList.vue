<script setup lang="ts">
import type { ExamSummary } from '@/types/exam'
import ExamListItem from './ExamListItem.vue'
defineProps<{ exams: ExamSummary[] }>()
</script>

<template>
  <ul class="exam-list" aria-label="考卷列表">
    <ExamListItem v-for="exam in exams" :key="exam.PID" :exam="exam" />
  </ul>
</template>
