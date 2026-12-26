<script setup lang="ts">
import { CircleAlert, RotateCcw } from '@lucide/vue'
defineProps<{ message: string; retryable?: boolean }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="error-state">
    <p role="alert"><CircleAlert :size="20" aria-hidden="true" /> {{ message }}</p>
    <button v-if="retryable" class="button button-outline" type="button" @click="$emit('retry')">
      <RotateCcw :size="16" aria-hidden="true" /> 重新載入
    </button>
    <slot />
  </div>
</template>
