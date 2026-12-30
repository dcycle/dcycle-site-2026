import { getCollection } from 'astro:content'

// The images which components import themselves are left out, because Astro would
// also publish their original files.
const files = import.meta.glob([
  '../assets/images/**/*.{jpg,jpeg,png,webp,avif}',
  '!../assets/images/*.*',
  '!../assets/images/hand-drawn-random-objects/**',
  '!../assets/images/patent-5996743/**',
])

// The image in ./src/content/images with a given id: everything in its front
// matter, and what <Image> of astro:assets needs to display it: "src" (the
// imported file) and "alt" (its description in the given language).
export async function getImageById(id, lang) {
  const images = (await getCollection('images')).filter(({ data }) => data.id === id)
  if (images.length === 0) {
    throw new Error(`No file in src/content/images has the id "${id}".`)
  }
  if (images.length > 1) {
    throw new Error(`Several files in src/content/images have the id "${id}".`)
  }
  const [{ id: name, data }] = images
  const load = files[data.file.replace(/^src\//, '../')]
  if (!load) {
    throw new Error(`src/content/images/${name} refers to ${data.file}, which does not exist or is not a supported image.`)
  }
  return {
    ...data,
    src: (await load()).default,
    alt: data.description[lang],
  }
}
