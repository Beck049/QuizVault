<script setup lang="ts">
import { Check, ChevronDown } from '@lucide/vue'
import { nextTick, onMounted, onScopeDispose, ref, useId, watch } from 'vue'

const props = defineProps<{
  value: number
  options: readonly number[]
  disabled: boolean
}>()
const emit = defineEmits<{ select: [size: number] }>()
const menuId = useId()
const root = ref<HTMLElement>()
const trigger = ref<HTMLButtonElement>()
const menu = ref<HTMLElement>()
const isOpen = ref(false)
const opensAbove = ref(false)

function close(restoreFocus = false) {
  if (restoreFocus && isOpen.value) trigger.value?.focus()
  isOpen.value = false
}

async function toggle() {
  if (props.disabled) return
  if (isOpen.value) {
    close()
    return
  }
  isOpen.value = true
  await nextTick()
  if (!isOpen.value || !trigger.value || !menu.value) return

  const box = trigger.value.getBoundingClientRect()
  const viewport = window.visualViewport
  const viewportTop = viewport?.offsetTop ?? 0
  const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight)
  const spaceBelow = viewportBottom - box.bottom
  opensAbove.value = spaceBelow < menu.value.offsetHeight + 4 && box.top - viewportTop > spaceBelow
  menu.value
    .querySelector<HTMLButtonElement>('[aria-pressed="true"]')
    ?.focus({ preventScroll: true })
}

function select(size: number) {
  close(true)
  emit('select', size)
}

function moveFocus(direction: number) {
  if (!isOpen.value) {
    void toggle()
    return
  }
  const options = Array.from(menu.value?.querySelectorAll('button') ?? [])
  if (!options.length) return
  const index = options.findIndex((option) => option === document.activeElement)
  const nextIndex = index < 0 ? 0 : (index + direction + options.length) % options.length
  options[nextIndex]?.focus({ preventScroll: true })
}

function handleOutside(event: PointerEvent) {
  if (event.target instanceof Node && !root.value?.contains(event.target)) close()
}

function handleFocusOut(event: FocusEvent) {
  if (event.relatedTarget instanceof Node && !root.value?.contains(event.relatedTarget)) close()
}

watch(
  () => props.disabled,
  (disabled) => {
    if (disabled) close()
  },
)
onMounted(() => document.addEventListener('pointerdown', handleOutside))
onScopeDispose(() => document.removeEventListener('pointerdown', handleOutside))
</script>

<template>
  <div
    ref="root"
    class="page-size-menu"
    @focusout="handleFocusOut"
    @keydown.esc.prevent="close(true)"
    @keydown.down.prevent="moveFocus(1)"
    @keydown.up.prevent="moveFocus(-1)"
  >
    <button
      ref="trigger"
      class="page-size-trigger"
      type="button"
      :disabled="disabled"
      :aria-label="`每頁考卷數量，目前每頁 ${value} 筆`"
      :aria-expanded="isOpen"
      :aria-controls="menuId"
      @click="toggle"
    >
      {{ value }} <ChevronDown :size="15" aria-hidden="true" />
    </button>
    <div
      v-show="isOpen"
      :id="menuId"
      ref="menu"
      class="page-size-options"
      :class="{ 'opens-above': opensAbove }"
      role="group"
      aria-label="每頁筆數選項"
    >
      <button
        v-for="size in options"
        :key="size"
        type="button"
        :aria-label="`每頁 ${size} 筆`"
        :aria-pressed="size === value"
        @click="select(size)"
      >
        {{ size }}
        <Check v-if="size === value" :size="15" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>
