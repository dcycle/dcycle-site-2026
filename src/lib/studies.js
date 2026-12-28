import { getCollection } from 'astro:content'

// The case studies which have at least one of the tags, or all of them if there
// are no tags, sorted by title in the given language.
export async function getStudies(lang, tags = []) {
  const studies = await getCollection(
    'studies',
    ({ data }) => tags.length === 0 || data.tags.some((tag) => tags.includes(tag))
  )
  return studies.sort((a, b) => a.data.title[lang].localeCompare(b.data.title[lang], lang))
}
