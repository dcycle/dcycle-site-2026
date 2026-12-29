import { getCollection } from 'astro:content'
import { getPosts, postPath } from './blog.js'

// Each file in ./src/content/tutorials is a page of the tutorial introduced by
// a blog post. Its address is (address of the post)/(name of the file).
export const tutorialPath = async (page, post, lang) =>
  `${await postPath(post, lang)}/${page.slug}`

export const tutorialTitle = (page, lang) => page.data.title[lang]

// One route per page and per language, and a redirect from the page's address on
// the old blog, where it was only in English.
export async function getTutorialStaticPaths() {
  const pages = await getCollection('tutorials')
  const posts = await getPosts()
  const routes = await Promise.all(
    pages.map(async (page) => {
      const post = posts.find((post) => post.data.id === page.data.post)
      if (!post) {
        throw new Error(`src/content/tutorials/${page.id} uses the post "${page.data.post}", which does not exist.`)
      }
      const steps = pages
        .filter(({ data }) => data.post === page.data.post && data.step !== undefined)
        .sort((a, b) => a.data.step - b.data.step)
      const i = steps.indexOf(page)
      const props = {
        tutorialPage: page,
        post,
        previous: i > 0 ? steps[i - 1] : undefined,
        next: i >= 0 ? steps[i + 1] : undefined,
      }
      const paths = { en: await tutorialPath(page, post, 'en'), fr: await tutorialPath(page, post, 'fr') }
      return [
        ...Object.entries(paths).map(([lang, path]) => ({
          params: { path: path.slice(1) },
          props: { ...props, lang },
        })),
        { params: { path: page.data.permalink.slice(1) }, props: { redirectTo: paths.en } },
      ]
    })
  )
  return routes.flat()
}
