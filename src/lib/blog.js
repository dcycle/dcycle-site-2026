import { getCollection } from 'astro:content'
import { getPage } from './pages.js'

// Each post is available in every language, at (path of the blog page in that
// language)/(id)/(slug). The slug is the last part of the post's permalink.
export const postSlug = (post) => post.data.permalink.split('/').filter(Boolean).pop()

export async function postPath(post, lang) {
  const blog = await getPage('blog')
  return `${blog.data.path[lang]}/${post.data.id}/${postSlug(post)}`
}

// The title in a given language: "title" is in the post's original language.
export const postTitle = (post, lang) =>
  lang === post.data.lang ? post.data.title : post.data.translated_title ?? post.data.title

// Snippets are less important than other posts, so they are displayed more simply.
export const isSnippet = (post) => post.data.tags.includes('snippet')

// The date is the one in the front matter or, failing that, in the file name.
export const postDate = (post) => post.data.date ?? new Date(post.id.slice(0, 10))

// The date of a post's update or, failing that, its date.
export const lastUpdate = (post) => post.data.updated ?? postDate(post)

// The posts which have at least one of the tags, or every post if there are no
// tags, the most recently written or updated first.
export async function getPosts(tags = []) {
  const posts = await getCollection('blog')
  const ids = posts.map((post) => post.data.id)
  const duplicate = ids.find((id, i) => ids.indexOf(id) !== i)
  if (duplicate) {
    throw new Error(`Several files in src/content/blog have the id "${duplicate}".`)
  }
  return posts
    .filter(({ data }) => tags.length === 0 || data.tags.some((tag) => tags.includes(tag)))
    .sort(
      (a, b) =>
        lastUpdate(b) - lastUpdate(a) || postDate(b) - postDate(a) || b.id.localeCompare(a.id)
    )
}

// Route parameter for a path: no slashes at the beginning or end.
const trim = (path) => path.replace(/^\/+|\/+$/g, '')

// One route per post and per language, and the redirects from the old blog's
// addresses to the post in its original language.
export async function getBlogStaticPaths() {
  const posts = await getPosts()
  const routes = []
  const redirects = new Map()
  const redirect = (from, to) => {
    if (!redirects.has(trim(from))) redirects.set(trim(from), to)
  }

  for (const post of posts) {
    for (const lang of ['en', 'fr']) {
      const path = await postPath(post, lang)
      routes.push({ params: { path: trim(path) }, props: { post, lang } })
    }
  }

  // The addresses based on ids go first, so that they win over any other
  // post's redirect_from.
  for (const post of posts) {
    const to = await postPath(post, post.data.lang)
    redirect(`/blog/${post.data.id}`, to)
    redirect(`/blog/${post.data.id}/${postSlug(post)}`, to)
  }
  for (const post of posts) {
    const to = await postPath(post, post.data.lang)
    for (const from of [post.data.permalink, ...post.data.redirect_from]) {
      redirect(from, to)
    }
  }

  return [
    ...routes,
    ...[...redirects].map(([path, redirectTo]) => ({
      params: { path },
      props: { redirectTo },
    })),
  ]
}
