import { nextTick } from 'vue'
import { createRouter, createWebHistory, type LocationQuery } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

export const siteName = 'Quiz Vault'
const homeLocationKey = 'exam-bank:home-location'
let homeQuery: LocationQuery | undefined
let resolveHomeScroll: (() => void) | undefined

export function listLocation() {
  let query = homeQuery
  if (!query) {
    try {
      const saved = sessionStorage.getItem(homeLocationKey)
      if (saved) {
        const location = router.resolve(saved)
        if (location.name === 'home') query = location.query
      }
    } catch {
      // A direct exam visit can still return to the default list.
    }
  }
  return { name: 'home', query, hash: '#exam-search' }
}

export function homeResultsReady() {
  resolveHomeScroll?.()
  resolveHomeScroll = undefined
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/exam/:id', name: 'exam', component: () => import('@/views/ExamView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  async scrollBehavior(to, from, savedPosition) {
    if (to.name === 'exam' && /^#question-\d+$/.test(to.hash)) return false
    if (savedPosition) {
      if (to.name === 'home' && from.name === 'exam' && savedPosition.top > window.innerHeight) {
        await new Promise<void>((resolve) => {
          resolveHomeScroll = resolve
        })
        await nextTick()
      }
      return savedPosition
    }
    if (to.hash === '#exam-search' && (from.name !== 'home' || to.hash !== from.hash)) {
      return { el: '#exam-search', top: 82 }
    }
    if (to.path !== from.path) return { top: 0 }
    return false
  },
})

router.beforeEach((to) => {
  if (to.name !== 'home') homeResultsReady()
})

router.afterEach((to, from, failure) => {
  if (failure) return
  if (to.name === 'home') {
    homeQuery = { ...to.query }
    try {
      sessionStorage.setItem(homeLocationKey, to.fullPath)
    } catch {
      // In-memory history still works when browser storage is unavailable.
    }
    document.title = `搜尋歷屆考卷｜${siteName}`
  } else if (to.path !== from.path) {
    document.title = `考卷｜${siteName}`
  }
})

export default router
