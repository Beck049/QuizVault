<script setup lang="ts">
import { computed } from 'vue'
import { renderMarkdown } from '@/utils/markdown'
import 'katex/dist/katex.min.css'
import 'highlight.js/styles/github.css'
import '@/assets/styles/markdown.css'

const props = defineProps<{ content: string }>()
const html = computed(() => renderMarkdown(props.content))
</script>

<template>
  <div class="markdown" v-html="html"></div>
</template>
