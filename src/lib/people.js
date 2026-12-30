import { getCollection } from 'astro:content'
import { getImageById } from './images.js'

// The person in ./src/content/people with a given id: everything in the front
// matter, with the image itself (see images.js) instead of its id in "picture".
export async function getPersonById(id, lang) {
  const people = (await getCollection('people')).filter(({ data }) => data.id === id)
  if (people.length === 0) {
    throw new Error(`No file in src/content/people has the id "${id}".`)
  }
  if (people.length > 1) {
    throw new Error(`Several files in src/content/people have the id "${id}".`)
  }
  const [{ data }] = people
  return { ...data, picture: await getImageById(data.picture, lang) }
}
