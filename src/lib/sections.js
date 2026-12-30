// The sections a page can be made of are the files in
// ./src/components/sections. To add one, create a file there containing:
//
//   export const id = 'my_section'
//
// Pages in ./src/content/pages can then use "- structure: my_section". Anything
// else set there is passed to the section, along with "lang", "current" (the
// title of the page) and "page" (the page itself). A section can also export "args", a zod schema, to have
// what the page sets checked, and "examples", the arguments used to display it in the
// style guide; see IntroText.astro. A
// section which exports "isHeader" as true, such as "hero", replaces the usual
// title if it is the first of a page. On these pages, a section which exports
// "fullWidth" as true is not limited to the width of the text. If the header
// exports "alignsContent" as true, or as 'wide' (see ContentMargins.astro), the
// sections under it get the same margins as it, except those which export "hasMargins" as true because they have their own.
const files = import.meta.glob('../components/sections/*.astro', { eager: true })

const sections = {}
for (const [file, { id, args, examples = {}, fullWidth = false, isHeader = false, alignsContent = false, hasMargins = false, default: Section }] of Object.entries(files)) {
  const name = file.split('/').pop()
  if (!id) {
    throw new Error(`src/components/sections/${name} needs a line such as: export const id = 'my_section'`)
  }
  if (sections[id]) {
    throw new Error(`Both ${sections[id].name} and ${name} in src/components/sections have the id "${id}".`)
  }
  sections[id] = { id, name, args, examples, fullWidth, isHeader, alignsContent, hasMargins, Section }
}

export const allSections = Object.values(sections)

// The sections of a page, each with its component and its arguments.
export function getSections(page) {
  return page.data.sections.map(({ structure, ...args }) => {
    const where = page.file ?? `src/content/pages/${page.id}`
    const section = sections[structure]
    if (!section) {
      const known = Object.keys(sections).sort().join(', ')
      throw new Error(`${where} uses the section "${structure}", but no file in src/components/sections has that id. Known ids: ${known}.`)
    }
    const { Section, fullWidth, isHeader, alignsContent, hasMargins } = section
    if (!section.args) return { Section, fullWidth, isHeader, alignsContent, hasMargins, args }
    const result = section.args.safeParse(args)
    if (!result.success) {
      const problems = result.error.issues.map(({ path, message }) => `${path.join('.')}: ${message}`).join('; ')
      throw new Error(`${where} has a problem in its section "${structure}": ${problems}`)
    }
    return { Section, fullWidth, isHeader, alignsContent, hasMargins, args: result.data }
  })
}
