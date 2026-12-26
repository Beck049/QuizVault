<script setup lang="ts">
import { ArrowDownRight, BookOpen } from '@lucide/vue'
import { useRoute } from 'vue-router'
import { listLocation, siteName } from '@/router'
import { scrollToSection } from '@/utils/scroll'
import ThemeSwitcher from './ThemeSwitcher.vue'

const route = useRoute()

function browse(event: MouseEvent) {
  if (route.name !== 'home' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return
  event.preventDefault()
  scrollToSection('exam-search', true)
}
</script>

<template>
  <header class="site-header">
    <div class="shell header-inner">
      <RouterLink
        class="brand"
        :to="{ name: 'home', query: route.name === 'home' ? route.query : undefined }"
        @click="route.name === 'home' && scrollToSection('home-intro')"
      >
        <span class="brand-icon"><BookOpen :size="20" aria-hidden="true" /></span>
        <span>{{ siteName }}</span>
      </RouterLink>
      <div class="header-actions">
        <nav aria-label="網站導覽">
          <RouterLink class="header-link" :to="listLocation()" @click="browse">
            考卷搜尋 <ArrowDownRight :size="17" aria-hidden="true" />
          </RouterLink>
        </nav>
        <ThemeSwitcher />
      </div>
    </div>
  </header>
</template>
