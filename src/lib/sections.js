// The sections a page can be made of are the files in
// ./src/components/sections. To add one, create a file there containing:
//
//   export const id = 'my_section'
//
// Pages in ./src/content/pages can then use "- structure: my_section". Anything
// else set there is passed to the section, along with "lang", "current" (the
// title of the page) and "page" (the page itself). A section can also export "args", a zod schema, to have
// what the page sets checked; see IntroText.astro for an example.
const files = import.meta.glob('../components/sections/*.astro', { eager: true })

const sections = {}
for (const [file, { id, args, default: Section }] of Object.entries(files)) {
  const name = file.split('/').pop()
  if (!id) {
    throw new Error(`src/components/sections/${name} needs a line such as: export const id = 'my_section'`)
  }
  if (sections[id]) {
    throw new Error(`Both ${sections[id].name} and ${name} in src/components/sections have the id "${id}".`)
  }
  sections[id] = { name, args, Section }
}

// The sections of a page, each with its component and its arguments.
export function getSections(page) {
  return page.data.sections.map(({ structure, ...args }) => {
    const where = `src/content/pages/${page.id}`
    const section = sections[structure]
    if (!section) {
      const known = Object.keys(sections).sort().join(', ')
      throw new Error(`${where} uses the section "${structure}", but no file in src/components/sections has that id. Known ids: ${known}.`)
    }
    if (!section.args) return { Section: section.Section, args }
    const result = section.args.safeParse(args)
    if (!result.success) {
      const problems = result.error.issues.map(({ path, message }) => `${path.join('.')}: ${message}`).join('; ')
      throw new Error(`${where} has a problem in its section "${structure}": ${problems}`)
    }
    return { Section: section.Section, args: result.data }
  })
}
