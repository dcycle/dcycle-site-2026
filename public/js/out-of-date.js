// Displays the warning in ./src/components/OutOfDateWarning.astro if the post is
// too old. This is done in the browser because a post can become out of date
// long after the site was built.

// The date a number of months after another one.
const addMonths = (date, months) => {
  const result = new Date(date)
  result.setUTCMonth(result.getUTCMonth() + months)
  return result
}

const displayWarnings = () => {
  document.querySelectorAll('.out-of-date').forEach((element) => {
    const { date, freshMonths, text } = element.dataset
    const now = new Date()
    if (now <= addMonths(date, Number(freshMonths))) return

    // Rounded down, because the text says "more than".
    let years = 0
    while (addMonths(date, (years + 1) * 12) < now) years++
    const age = new Intl.NumberFormat(element.lang, {
      style: 'unit',
      unit: 'year',
      unitDisplay: 'long',
    }).format(years)

    element.textContent = text.replace('{age}', age)
    element.hidden = false
  })
}

displayWarnings()
// This script only runs once, but links within the site replace the content of
// the page without reloading it.
document.addEventListener('astro:after-swap', displayWarnings)
