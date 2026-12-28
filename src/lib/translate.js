import translations from '../translations.json'

// The text with a given key in ./src/translations.json, for example
// t('updated', 'fr').
export function t(key, lang) {
  const text = translations[key]?.[lang]
  if (text === undefined) {
    throw new Error(`"${key}" has no "${lang}" text in src/translations.json.`)
  }
  return text
}
