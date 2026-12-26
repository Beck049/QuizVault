import { computed, onMounted, onScopeDispose, ref, watchEffect } from 'vue'

export type ThemeMode = 'light' | 'dark' | 'system'

export function useTheme() {
  const root = document.documentElement
  const savedMode = root.dataset.themeMode
  const mode = ref<ThemeMode>(savedMode === 'dark' || savedMode === 'light' ? savedMode : 'system')
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
  const prefersDark = ref(systemTheme.matches)
  const theme = computed(() =>
    mode.value === 'system' ? (prefersDark.value ? 'dark' : 'light') : mode.value,
  )

  watchEffect(() => {
    root.dataset.themeMode = mode.value
    root.dataset.theme = theme.value
    const background = getComputedStyle(root).getPropertyValue('--background').trim()
    if (background)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background)
  })

  function updateSystemTheme() {
    prefersDark.value = systemTheme.matches
  }

  onMounted(() => {
    systemTheme.addEventListener('change', updateSystemTheme)
    updateSystemTheme()
  })
  onScopeDispose(() => systemTheme.removeEventListener('change', updateSystemTheme))

  function setMode(value: ThemeMode) {
    mode.value = value
    try {
      localStorage.setItem('quiz-vault:theme', value)
    } catch {
      // The selection still applies when browser storage is unavailable.
    }
  }

  return { mode, setMode }
}
