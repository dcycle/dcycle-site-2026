// Shared metadata for every component under src/components, used by both the
// EN and FR "components" listing/detail pages so their slug logic stays in sync.
export function getComponentFiles() {
  const files = import.meta.glob('/src/components/*.astro', { eager: true })

  return Object.entries(files)
    .map(([path, mod]) => {
      const name = path.split('/').pop()
      const slug = name.replace('.astro', '')
      return {
        name,
        slug,
        title: mod.title ?? null,
        description: mod.description ?? null,
      }
    })
    .sort((a, b) => a.slug.localeCompare(b.slug))
}
