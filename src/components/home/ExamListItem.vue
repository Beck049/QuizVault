<script setup lang="ts">
import { ChevronRight, FileText } from '@lucide/vue'
import type { ExamSummary } from '@/types/exam'
defineProps<{ exam: ExamSummary }>()
</script>

<template>
  <li>
    <RouterLink class="exam-row" :to="{ name: 'exam', params: { id: exam.PID } }">
      <span class="file-icon"><FileText :size="21" aria-hidden="true" /></span>
      <span>{{ exam.name }}</span>
      <ChevronRight class="row-arrow" :size="20" aria-hidden="true" />
    </RouterLink>
  </li>
</template>
