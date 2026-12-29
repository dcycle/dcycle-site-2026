import { getPage } from './pages.js'
import { allSections } from './sections.js'

// The style guide has one page per section and per language, which displays only
// that section, with the arguments in the "examples" which it exports.
export async function getStyleGuideStaticPaths() {
  const styleGuide = await getPage('style-guide')
  return allSections.flatMap(({ id, name, examples }) => {
    const title = name.replace('.astro', '')
    const path = Object.fromEntries(
      Object.entries(styleGuide.data.path).map(([lang, base]) => [lang, `${base}/${title}`])
    )
    const page = {
      ...styleGuide,
      // For error messages.
      file: `The "examples" of src/components/sections/${name}`,
      data: {
        id: 'style-guide-section',
        title: { en: title, fr: title },
        path,
        sections: [{ structure: id, ...examples }],
      },
    }
    return Object.entries(path).map(([lang, path]) => ({
      params: { path: path.slice(1) },
      props: { page, lang },
    }))
  })
}
