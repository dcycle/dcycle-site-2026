import { getCollection } from 'astro:content'

// All pages in ./src/content/pages, making sure each id is used only once.
async function getPages() {
  const pages = await getCollection('pages')
  const ids = pages.map((page) => page.data.id)
  const duplicate = ids.find((id, i) => ids.indexOf(id) !== i)
  if (duplicate) {
    throw new Error(`Several files in src/content/pages have the id "${duplicate}".`)
  }
  return pages
}

// The page with a given id.
export async function getPage(id) {
  const page = (await getPages()).find((page) => page.data.id === id)
  if (!page) {
    throw new Error(`No file in src/content/pages has the id "${id}".`)
  }
  return page
}

// Menu items ready to display in one language. An item which has only an id
// gets its name and path from the page with that id.
export async function resolveMenu(menu, lang) {
  return Promise.all(
    menu.map(async (item) => {
      if (item[lang]) return { id: item.id, ...item[lang] }
      const { data } = await getPage(item.id)
      return { id: item.id, name: data.title[lang], path: data.path[lang] }
    })
  )
}

// One route per page in ./src/content/pages and per language, except for pages
// which have their own file in ./src/pages; and the redirects from the old blog's
// addresses.
export async function getPageStaticPaths() {
  const pages = await getPages()
  return pages
    .filter((page) => !page.data.custom_route)
    .flatMap((page) => [
      ...Object.entries(page.data.path).map(([lang, path]) => ({
        params: { path: path.replace(/^\/+|\/+$/g, '') || undefined },
        props: { page, lang },
      })),
      ...page.data.redirect_from.map((path) => ({
        params: { path: path.replace(/^\/+|\/+$/g, '') },
        props: { redirectTo: page.data.path.en },
      })),
    ])
}
