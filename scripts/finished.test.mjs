// The finished screens on the home page: each card opens its demo, copies the right prompt and lifts when pointed at.
import { demos } from "../src/site/demos.ts"

export async function test(browser, url) {
  const wrong = []
  for (const [width, look] of [[1280, "light"], [390, "dark"]]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: look, locale: "en-US" }), at = `${width} ${look}`
    page.setDefaultTimeout(8000)
    // Tests share one system clipboard, so read back what this page itself copied.
    await page.addInitScript(() => { navigator.clipboard.writeText = async (text) => { window.copied = text } })
    try {
      await page.goto(url, { timeout: 60000 })
      const part = page.locator("[data-part=finished]"), cards = part.locator("[data-finished]")
      if ((await cards.count()) !== demos.length) wrong.push(`${at}: ${await cards.count()} cards for ${demos.length} screens`)
      for (const [i, d] of demos.entries()) {
        const card = cards.nth(i), copy = card.getByRole("button", { name: `Copy prompt for the ${d.name}` })
        await copy.scrollIntoViewIfNeeded(); await page.waitForTimeout(700)
        await copy.click()
        const said = await page.evaluate(() => window.copied)
        if (!said?.includes(`@saucer/${d.block}.`) || !said.startsWith("Read https://")) wrong.push(`${at}: ${d.name} copies "${said}"`)
        const shown = await card.locator("img").evaluateAll((all) => all.filter((x) => x.checkVisibility()).map((x) => [x.currentSrc, x.naturalWidth]))
        if (shown.length !== 1 || !shown[0][1] || !shown[0][0].includes(look === "dark" ? "night" : "day")) wrong.push(`${at}: ${d.name} shows the wrong picture: ${shown}`)
        if ((await card.getByRole("link").getAttribute("href")) !== d.path) wrong.push(`${at}: ${d.name} links to the wrong page`)
      }
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) wrong.push(`${at}: horizontal overflow`)
      const sheet = cards.first().locator("[data-page]"), high = async () => (await sheet.evaluate((e) => e.getBoundingClientRect().top - e.parentElement.getBoundingClientRect().top))
      await sheet.scrollIntoViewIfNeeded(); await page.mouse.move(0, 0); await page.waitForTimeout(900)
      const rest = await high()
      await sheet.hover({ force: true }); await page.waitForTimeout(600)
      if (width > 1000 && (await high()) > rest - 4) wrong.push(`${at}: the sheet does not lift when pointed at`)
      // Pressing the picture is enough, not only the name.
      const box = await sheet.boundingBox(); await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await page.waitForURL((u) => u.pathname === demos[0].path)
    } catch (e) { wrong.push(`${at}: ${e.message.split("\n").slice(0, 2).join(" ")}`) }
    await page.close()
  }
  return wrong
}
