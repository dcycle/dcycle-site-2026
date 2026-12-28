// A markdown body can contain several languages. "<!-- lang: fr -->" starts a
// French part, which runs until the next marker. Anything before the first
// marker is for every language.
const marker = /<!--\s*lang:\s*(\w+)\s*-->/

// Keeps only the parts of some rendered markdown meant for one language.
export function filterLanguage(html, lang) {
  const [common, ...parts] = html.split(marker)
  let result = common
  for (let i = 0; i < parts.length; i += 2) {
    if (parts[i] === lang) result += parts[i + 1]
  }
  return result
}

// Whether a markdown body has a part in a given language.
export const hasLanguage = (body, lang) =>
  new RegExp(marker.source.replace('(\\w+)', lang)).test(body)
