import { createMarkdownProcessor } from '@astrojs/markdown-remark'

const MAX_LENGTH = 250
const markdown = createMarkdownProcessor({ syntaxHighlight: false })

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

// The text of some HTML, without its tags.
const plainText = (html) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&(\w+);/g, (entity, name) => entities[name] ?? entity)
    .replace(/\s+/g, ' ')
    .trim()

// The first sentences of the first paragraph of some markdown, as plain text.
// Headings, code and images before it are skipped. Empty if there is only code.
export async function firstSentences(body, lang) {
  const { code } = await (await markdown).render(body)
  const text = [...code.matchAll(/<p>(.*?)<\/p>/gs)].map(([, html]) => plainText(html)).find((text) => /\p{L}{2}/u.test(text)) ?? ''

  let result = ''
  for (const { segment } of new Intl.Segmenter(lang, { granularity: 'sentence' }).segment(text)) {
    if ((result + segment).trim().length > MAX_LENGTH) break
    result += segment
  }
  // The first sentence is too long: stop after a whole word.
  result = result.trim() || text.slice(0, MAX_LENGTH).replace(/\s+\S*$/, '')
  // For example "Here is how to do it:", which introduces something not shown.
  return !result || /[.!?…]["'»”)]*$/.test(result) ? result : `${result.replace(/[\s:;,]+$/, '')}…`
}
