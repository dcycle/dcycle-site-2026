// Splits a plain text into paragraphs, one per non-empty line.
export const paragraphs = (text) =>
  text.split('\n').map((line) => line.trim()).filter(Boolean)

// Dates are in UTC, so that they do not depend on where the site is built.
export const formatDate = (date, lang) =>
  date.toLocaleDateString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
