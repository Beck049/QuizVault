import { onScopeDispose, ref, watch, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import type { Question } from '@/types/exam'
import { questionAnchorId, scrollToSection } from '@/utils/scroll'

export function useQuestionNavigation(questions: Ref<Question[]>) {
  const route = useRoute()
  const activeQuestionId = ref<number | string>()
  let observer: IntersectionObserver | undefined

  watch(
    questions,
    (items) => {
      observer?.disconnect()
      activeQuestionId.value = items[0]?.id
      if (!items.length || typeof IntersectionObserver === 'undefined') return

      const anchors = items.flatMap(({ id }) => {
        const element = document.getElementById(questionAnchorId(id))
        return element ? [{ id, element }] : []
      })
      observer = new IntersectionObserver(
        (entries) => {
          // Pick the last card whose top has reached the reading line.
          const edge = entries[0]?.rootBounds?.bottom ?? window.innerHeight * 0.35
          const next = anchors.findIndex(
            ({ element }) => element.getBoundingClientRect().top > edge,
          )
          const current = next === -1 ? anchors.length - 1 : Math.max(0, next - 1)
          activeQuestionId.value = anchors[current]?.id
        },
        { rootMargin: `0px 0px -${Math.round(window.innerHeight * 0.65)}px 0px` },
      )
      anchors.forEach(({ element }) => observer?.observe(element))
    },
    { flush: 'post', immediate: true },
  )

  watch(
    [questions, () => route.hash],
    ([items, hash]) => {
      const question = items.find(({ id }) => hash === `#${questionAnchorId(id)}`)
      if (!question) return
      activeQuestionId.value = question.id
      scrollToSection(questionAnchorId(question.id), true)
    },
    { flush: 'post' },
  )

  onScopeDispose(() => observer?.disconnect())
  return { activeQuestionId }
}
