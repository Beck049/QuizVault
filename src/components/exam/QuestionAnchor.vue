<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { questionAnchorId, scrollToSection } from '@/utils/scroll'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ questionId: number | string }>()
const route = useRoute()
const anchorId = computed(() => questionAnchorId(props.questionId))
const hash = computed(() => `#${anchorId.value}`)

function revisitAnchor(event: MouseEvent) {
  if (
    route.hash !== hash.value ||
    event.button !== 0 ||
    event.defaultPrevented ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return false

  event.preventDefault()
  scrollToSection(anchorId.value, true)
  return true
}
</script>

<template>
  <RouterLink
    :to="{ path: route.path, query: route.query, hash }"
    custom
    v-slot="{ href, navigate }"
  >
    <a v-bind="$attrs" :href="href" @click="revisitAnchor($event) || navigate($event)">
      <slot />
    </a>
  </RouterLink>
</template>
