export function motionBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
}

export function questionAnchorId(id: number | string) {
  return `question-${id}`
}

export function scrollToSection(id: string, focus = false) {
  const element = document.getElementById(id)
  if (focus) element?.focus({ preventScroll: true })
  element?.scrollIntoView({ behavior: motionBehavior(), block: 'start' })
}
