<script setup lang="ts">
import { ArrowDown, ArrowRight, BookOpen, Check, FileText } from '@lucide/vue'
import { siteName } from '@/router'
import { scrollToSection } from '@/utils/scroll'
</script>

<template>
  <section id="home-intro" class="hero" aria-labelledby="hero-title">
    <div class="hero-grid" aria-hidden="true"></div>
    <div class="hero-art hero-art-left" aria-hidden="true">
      <div class="paper-shadow"></div>
      <div class="paper">
        <span class="paper-icon"><FileText :size="26" :stroke-width="1.6" /></span>
        <span class="paper-line paper-line-blue"></span>
        <span class="paper-line"></span>
        <span class="paper-line paper-line-short"></span>
      </div>
    </div>
    <div class="hero-art hero-art-right" aria-hidden="true">
      <div class="paper-shadow"></div>
      <div class="paper checklist">
        <span v-for="line in 3" :key="line" class="checklist-row">
          <span class="paper-check"><Check :size="13" :stroke-width="2.3" /></span>
          <span class="paper-line"></span>
        </span>
      </div>
    </div>
    <div class="hero-content">
      <div class="hero-label"><BookOpen :size="16" aria-hidden="true" /> {{ siteName }}</div>
      <h1 id="hero-title">把做過的題，<br /><span>留給需要的人</span></h1>
      <p>希望這些陪我練習過的題，也能在你準備考試時派上用場。</p>
      <a
        class="button button-primary hero-cta"
        href="#exam-search"
        @click.prevent="scrollToSection('exam-search', true)"
      >
        開始探索考卷 <ArrowRight :size="19" aria-hidden="true" />
      </a>
    </div>
    <a
      class="hero-down"
      href="#exam-search"
      aria-label="捲動至考卷搜尋"
      @click.prevent="scrollToSection('exam-search', true)"
    >
      <ArrowDown :size="21" aria-hidden="true" />
    </a>
  </section>
</template>
