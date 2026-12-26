<script setup lang="ts">
import { Check, Monitor, Moon, Sun } from '@lucide/vue'
import { computed, nextTick, onMounted, onScopeDispose, ref, useId } from 'vue'
import { useTheme, type ThemeMode } from '@/composables/useTheme'

const options = {
  light: { label: '淺色模式', icon: Sun },
  dark: { label: '深色模式', icon: Moon },
  system: { label: '跟隨系統', icon: Monitor },
}
const { mode, setMode } = useTheme()
const selected = computed(() => options[mode.value])
const menuId = useId()
const root = ref<HTMLElement>()
const trigger = ref<HTMLButtonElement>()
const isOpen = ref(false)

function close(restoreFocus = false) {
  if (restoreFocus && isOpen.value) trigger.value?.focus()
  isOpen.value = false
}

async function toggle() {
  isOpen.value = !isOpen.value
  await nextTick()
  if (isOpen.value) root.value?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus()
}

function select(value: ThemeMode) {
  setMode(value)
  close(true)
}

function handleOutside(event: Event) {
  const target = event instanceof FocusEvent ? event.relatedTarget : event.target
  if (target instanceof Node && !root.value?.contains(target)) close()
}

onMounted(() => document.addEventListener('pointerdown', handleOutside))
onScopeDispose(() => document.removeEventListener('pointerdown', handleOutside))
</script>

<template>
  <div
    ref="root"
    class="theme-switcher"
    @keydown.esc.prevent="close(true)"
    @focusout="handleOutside"
  >
    <button
      ref="trigger"
      type="button"
      class="theme-trigger"
      :aria-label="`外觀設定，目前為${selected.label}`"
      :aria-expanded="isOpen"
      :aria-controls="menuId"
      @click="toggle"
    >
      <component :is="selected.icon" :size="18" aria-hidden="true" />
    </button>
    <div v-show="isOpen" :id="menuId" class="theme-options" role="group" aria-label="外觀設定">
      <button
        v-for="(option, value) in options"
        :key="value"
        type="button"
        :aria-pressed="mode === value"
        @click="select(value)"
      >
        <component :is="option.icon" :size="17" aria-hidden="true" />
        <span>{{ option.label }}</span>
        <Check v-if="mode === value" :size="16" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>
