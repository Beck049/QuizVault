<script setup lang="ts">
import { FileSearch } from '@lucide/vue'
defineProps<{ title: string; description?: string }>()
</script>

<template>
  <div class="empty-state">
    <span class="empty-icon"><FileSearch :size="27" aria-hidden="true" /></span>
    <h3>{{ title }}</h3>
    <p v-if="description">{{ description }}</p>
  </div>
</template>
