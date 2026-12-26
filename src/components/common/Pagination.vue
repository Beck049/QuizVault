<script setup lang="ts">
import { ChevronDown, ChevronLeft, ChevronRight } from '@lucide/vue'
import { computed, onMounted, onScopeDispose, ref } from 'vue'
import { pageSizeOptions as sizes, type PaginationMetadata } from '@/types/exam'
import { getPaginationItems } from '@/utils/pagination'
import PageSizeMenu from './PageSizeMenu.vue'

const props = withDefaults(
  defineProps<{
    pagination: PaginationMetadata
    isLoading?: boolean
    pageSizeOptions?: readonly number[]
  }>(),
  { isLoading: false, pageSizeOptions: () => sizes },
)

const emit = defineEmits<{
  'page-change': [page: number]
  'page-size-change': [pageCount: number]
}>()

const compact = ref(false)
const items = computed(() =>
  getPaginationItems(props.pagination.page, props.pagination.totalPages, compact.value ? 5 : 7),
)
let media: MediaQueryList | undefined

function updateLayout() {
  compact.value = media?.matches ?? false
}

onMounted(() => {
  media = window.matchMedia('(max-width: 767px)')
  updateLayout()
  media.addEventListener('change', updateLayout)
})
onScopeDispose(() => media?.removeEventListener('change', updateLayout))

function selectPage(page: number) {
  if (
    !props.isLoading &&
    page !== props.pagination.page &&
    page >= 1 &&
    page <= props.pagination.totalPages
  ) {
    emit('page-change', page)
  }
}

function selectPageSize(size: number) {
  if (
    !props.isLoading &&
    props.pageSizeOptions.includes(size) &&
    size !== props.pagination.pageCount
  ) {
    emit('page-size-change', size)
  }
}
</script>

<template>
  <div class="pagination">
    <div v-if="compact" class="page-size">
      每頁
      <PageSizeMenu
        :value="pagination.pageCount"
        :options="pageSizeOptions"
        :disabled="isLoading"
        @select="selectPageSize"
      />
      筆
    </div>
    <label v-else class="page-size">
      每頁
      <span class="page-size-select">
        <select
          :value="pagination.pageCount"
          :disabled="isLoading"
          aria-label="每頁考卷數量"
          @change="selectPageSize(Number(($event.currentTarget as HTMLSelectElement).value))"
        >
          <option v-for="size in pageSizeOptions" :key="size" :value="size">{{ size }}</option>
        </select>
        <ChevronDown :size="15" aria-hidden="true" />
      </span>
      筆
    </label>
    <nav v-if="pagination.totalPages > 0" class="page-nav" aria-label="考卷分頁">
      <div class="page-buttons">
        <button
          type="button"
          class="page-button"
          aria-label="上一頁"
          :disabled="isLoading || !pagination.hasPrevious"
          @click="selectPage(pagination.page - 1)"
        >
          <ChevronLeft :size="18" aria-hidden="true" />
        </button>
        <template v-for="item in items" :key="item">
          <button
            v-if="typeof item === 'number'"
            type="button"
            class="page-button"
            :aria-current="item === pagination.page ? 'page' : undefined"
            :aria-label="`前往第 ${item} 頁`"
            :disabled="isLoading"
            @click="selectPage(item)"
          >
            {{ item }}
          </button>
          <span v-else class="page-gap" aria-hidden="true">…</span>
        </template>
        <button
          type="button"
          class="page-button"
          aria-label="下一頁"
          :disabled="isLoading || !pagination.hasNext"
          @click="selectPage(pagination.page + 1)"
        >
          <ChevronRight :size="18" aria-hidden="true" />
        </button>
      </div>
      <p>第 {{ pagination.page }} / {{ pagination.totalPages }} 頁</p>
    </nav>
    <span class="sr-only">共找到 {{ pagination.total }} 份考卷</span>
  </div>
</template>
