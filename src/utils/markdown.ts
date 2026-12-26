import MarkdownIt from 'markdown-it'
import { katex } from '@mdit/plugin-katex'
import DOMPurify from 'dompurify'
import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import c from 'highlight.js/lib/languages/c'
import cpp from 'highlight.js/lib/languages/cpp'
import java from 'highlight.js/lib/languages/java'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import python from 'highlight.js/lib/languages/python'
import sql from 'highlight.js/lib/languages/sql'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'

for (const [name, language] of Object.entries({
  bash,
  c,
  cpp,
  java,
  javascript,
  json,
  python,
  sql,
  typescript,
  xml,
})) {
  hljs.registerLanguage(name, language)
}

const markdown = new MarkdownIt({
  html: false,
  highlight(code, language) {
    if (!language || !hljs.getLanguage(language)) return ''
    return hljs.highlight(code, { language, ignoreIllegals: true }).value
  },
}).use(katex, {
  trust: false,
  throwOnError: false,
  maxExpand: 500,
  maxSize: 20,
})

const renderImage = markdown.renderer.rules.image
markdown.renderer.rules.image = (tokens, index, options, env, renderer) => {
  const token = tokens[index]
  if (!token) return ''
  const source = String(token.attrGet('src') ?? '')
  try {
    const base = new URL(
      import.meta.env.VITE_MARKDOWN_IMAGE_BASE_URL || '/',
      window.location.origin,
    )
    const url = new URL(source, base)
    if (url.protocol === 'https:' || url.protocol === 'http:') token.attrSet('src', url.href)
    else token.attrSet('src', '')
  } catch {
    token.attrSet('src', '')
  }
  token.attrSet('loading', 'lazy')
  token.attrSet('decoding', 'async')
  return renderImage?.(tokens, index, options, env, renderer) ?? ''
}

markdown.renderer.rules.table_open = () =>
  '<div class="table-scroll" tabindex="0" role="region" aria-label="題目表格"><table>'
markdown.renderer.rules.table_close = () => '</table></div>'

export function renderMarkdown(content: string) {
  return DOMPurify.sanitize(markdown.render(content), {
    USE_PROFILES: { html: true, mathMl: true, svg: true },
    ADD_ATTR: ['loading', 'decoding'],
  })
}
