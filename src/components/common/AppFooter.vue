<script setup lang="ts">
import { BookOpen } from '@lucide/vue'
import { siteName } from '@/router'
</script>

<template>
  <footer class="site-footer">
    <div class="shell footer-inner">
      <span class="footer-brand"><BookOpen :size="17" aria-hidden="true" /> {{ siteName }}</span>
      <span>歷屆考卷題庫</span>
    </div>
  </footer>
</template>
