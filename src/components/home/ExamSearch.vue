<script setup lang="ts">
import { Search, X } from '@lucide/vue'
import { ref } from 'vue'

defineProps<{ keyword: string }>()
const emit = defineEmits<{ input: [value: string]; search: []; clear: [] }>()
const input = ref<HTMLInputElement>()

function clear() {
  input.value?.focus()
  emit('clear')
}
</script>

<template>
  <form class="search-form" role="search" aria-label="考卷搜尋" @submit.prevent="$emit('search')">
    <div class="search-field">
      <Search :size="21" aria-hidden="true" />
      <input
        ref="input"
        :value="keyword"
        type="search"
        aria-label="考卷名稱或關鍵字"
        autocomplete="off"
        placeholder="輸入考卷名稱或關鍵字..."
        @input="$emit('input', ($event.target as HTMLInputElement).value)"
      />
      <button
        v-if="keyword"
        class="clear-search"
        type="button"
        aria-label="清除搜尋"
        @click="clear"
      >
        <X :size="18" aria-hidden="true" />
      </button>
    </div>
    <button class="button button-primary search-submit" type="submit">搜尋</button>
  </form>
</template>
