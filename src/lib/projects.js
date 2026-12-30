import { getCollection } from 'astro:content'

// Base path of the projects section in each language. The slug is the same in
// all languages, because each project is a single markdown file.
export const projectsPath = {
  en: '/en/projects',
  fr: '/fr/projets',
}

// Links to the same page in the other languages, for the navbar.
export const otherLanguages = (lang, slug = '') =>
  Object.keys(projectsPath)
    .filter((other) => other !== lang)
    .map((other) => ({ lang: other, path: `${projectsPath[other]}/${slug}` }))

export async function getProjects() {
  const projects = await getCollection('projects')
  return projects.sort((a, b) => a.data.title.localeCompare(b.data.title))
}

// The tags of these projects, the most used first.
export function getTags(projects) {
  const counts = new Map()
  for (const tag of projects.flatMap(({ data }) => data.tags)) {
    counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a) || a.localeCompare(b))
}

// Shared by the EN and FR [slug].astro pages.
export async function getProjectStaticPaths() {
  return (await getProjects()).map((project) => ({
    params: { slug: project.slug },
    props: { project },
  }))
}
