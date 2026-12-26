<script setup lang="ts">
import { LoaderCircle } from '@lucide/vue'
defineProps<{ label: string }>()
</script>

<template>
  <p class="loading-status" role="status">
    <LoaderCircle class="spinner" :size="18" aria-hidden="true" /> {{ label }}
  </p>
</template>
