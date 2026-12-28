// Run by ./scripts/end-to-end.sh.
import { expect } from 'chai'
import puppeteer from 'puppeteer'

const { BASE_URL, HOST_RULES } = process.env

describe('Warning on out of date blog posts', function () {
  this.timeout(60000)
  let browser

  before(async () => {
    browser = await puppeteer.launch({
      args: ['--no-sandbox', ...(HOST_RULES ? [`--host-resolver-rules=${HOST_RULES}`] : [])],
    })
  })

  after(async () => browser?.close())

  // The text of the warning, or a description of the problem if it does not
  // appear within a few seconds.
  const warning = async (page) => {
    try {
      const element = await page.waitForSelector('.out-of-date', { visible: true, timeout: 5000 })
      return await element.evaluate(({ textContent }) => textContent.replace(/\s+/g, ' ').trim())
    } catch (error) {
      if (error.name !== 'TimeoutError') throw error
      return '(no visible warning)'
    }
  }

  it('is translated when changing the language, without refreshing the page', async () => {
    const page = await browser.newPage()
    await page.setViewport({ width: 1280, height: 800 })
    await page.goto(`${BASE_URL}/en/blog/2022-06-14/docker-docker-compose-ubuntu`)
    expect(await warning(page), 'warning in English').to.match(
      /^This post is more than \d+ years old and may be out of date\.$/
    )

    // There is a second menu, which is only visible after scrolling.
    let clicked = false
    for (const link of await page.$$('nav a[href*="/fr/blogue/2022-06-14/"]')) {
      if (await link.isIntersectingViewport()) {
        await link.click()
        clicked = true
        break
      }
    }
    expect(clicked, 'a visible link to the French version').to.equal(true)
    await page.waitForFunction(
      () => location.pathname.includes('/fr/blogue/') && document.documentElement.lang === 'fr'
    )

    expect(await warning(page), 'warning after clicking on "fr"').to.match(
      /^Cet article est vieux de plus de \d+ ans et pourrait ne pas être à jour\.$/
    )
  })
})
