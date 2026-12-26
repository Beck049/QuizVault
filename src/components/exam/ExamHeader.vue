<script setup lang="ts">
import { ClipboardList, Target } from '@lucide/vue'
import type { ExamDetail } from '@/types/exam'
defineProps<{ exam: ExamDetail; totalPoints: number }>()
</script>

<template>
  <header class="exam-header">
    <h1>{{ exam.name }}</h1>
    <p v-if="exam.description" class="exam-description">{{ exam.description }}</p>
    <dl class="exam-metadata">
      <div>
        <ClipboardList :size="18" aria-hidden="true" />
        <dt>題數</dt>
        <dd>{{ exam.question_count }} 題</dd>
      </div>
      <div>
        <Target :size="18" aria-hidden="true" />
        <dt>總分</dt>
        <dd>{{ totalPoints }} 分</dd>
      </div>
    </dl>
  </header>
</template>
