// Try page: pieces switch on and off, the sample screen works and the copied command matches what is on.
import { catalog } from "../src/site/catalog.ts"

export async function test(browser, origin) {
  const wrong = []
  await Promise.all([[1440, "light"], [1440, "dark"], [768, "light"], [360, "dark"]].map(async ([width, look]) => {
    const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: look, locale: "en-US", permissions: ["clipboard-read", "clipboard-write"] })
    const page = await context.newPage(), at = `${width} ${look}`
    page.setDefaultTimeout(6000)
    // These pages run at once and share one system clipboard, so read back what this page itself copied.
    await page.addInitScript(() => { const write = navigator.clipboard.writeText.bind(navigator.clipboard); navigator.clipboard.writeText = async (text) => { await write(text); window.copied = text } })
    const expect = (ok, what) => ok || wrong.push(`${at}: ${what}`)
    page.on("pageerror", (e) => wrong.push(`${at}: ${e.message}`))
    page.on("console", (m) => m.type() === "error" && wrong.push(`${at}: ${m.text()}`))
    const wide = async (when) => expect((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `horizontal overflow at ${when}`)
    try {
      await page.goto(`${origin}/home.html`, { timeout: 30000 })
      await page.getByRole("banner").getByRole("link", { name: "Try it free" }).click()
      await page.waitForURL(/\/try$/)
      const command = page.getByRole("region", { name: "Prompt for your AI" }), screen = page.getByRole("region", { name: "Your screen" }), pieces = page.getByRole("region", { name: "Pieces" })
      const box = (name) => pieces.getByRole("checkbox", { name, exact: true })
      const listed = async () => (await command.innerText()).match(/@saucer\/[\w-]+/g).map((n) => n.slice(8))
      await command.waitFor(); await page.waitForTimeout(1200)
      await wide("first load"); await page.screenshot({ path: `.shots/try-start-${width}-${look}.png` })
      if (width === 1440) { const b = await page.getByRole("button", { name: "Copy prompt" }).boundingBox(); expect(b.y + b.height <= 900, `the install command is below the fold, at ${Math.round(b.y)}`) }
      const names = await pieces.getByRole("checkbox").evaluateAll((all) => all.map((e) => document.getElementById(e.getAttribute("aria-labelledby")).textContent))
      // Turn everything off, then back on one by one: the screen holds up and the command always matches.
      for (const name of names) if (await box(name).isChecked()) await box(name).click()
      expect((await listed()).join() === "button", "the command keeps extra pieces after turning all off")
      await screen.getByRole("button", { name: "Save changes" }).click(); await screen.getByRole("button", { name: "Saved" }).waitFor()
      for (const name of names) await box(name).click()
      await page.waitForTimeout(500)
      const now = await listed()
      expect(now.length === names.length + 1 && now.every((id) => catalog.some((c) => c.id === id)), `the command lists the wrong pieces: ${now}`)
      await wide("all on"); await page.screenshot({ path: `.shots/try-full-${width}-${look}.png`, fullPage: true })

      await screen.getByRole("textbox", { name: "Name" }).fill("")
      await screen.getByRole("heading", { name: "Untitled project" }).waitFor()
      await screen.getByRole("textbox", { name: "Name" }).fill("A very long project name that keeps going well past the edge of the screen")
      await wide("long name")
      await screen.getByRole("textbox", { name: "Name" }).fill("Autumn film")
      for (const file of ["brief.pdf", "logo.svg"]) await screen.getByRole("button", { name: `Remove ${file}` }).click()
      await screen.getByRole("button", { name: "Bring them back" }).click(); await screen.getByText("logo.svg").waitFor()
      await screen.getByRole("combobox", { name: "Owner" }).click(); await page.getByRole("option", { name: "Jonas Weber" }).click()
      await screen.getByRole("button", { name: "Save changes" }).click(); await page.getByText("Changes saved").first().waitFor()
      await screen.getByRole("button", { name: /Autumn film/ }).click(); await page.getByRole("menuitem", { name: "Duplicate" }).click(); await page.getByText("Project duplicated").first().waitFor()
      await screen.getByRole("button", { name: "Delete", exact: true }).click()
      const ask = page.getByRole("alertdialog"); await ask.getByRole("button", { name: "Delete" }).click()
      await screen.getByRole("heading", { name: "Spring launch" }).waitFor()
      await page.waitForTimeout(400)
      await page.getByRole("button", { name: "Copy command" }).click()
      await page.getByText("Paste it into the terminal").first().waitFor()
      const [first, second] = (await page.evaluate(() => window.copied)).split("\n")
      expect(/registry add "@saucer=https:/.test(first) && (await listed()).every((id) => second.includes(`@saucer/${id}`)), "the copied command is wrong")
      await page.getByRole("button", { name: "Copy prompt" }).click(); await page.getByText("Prompt copied").first().waitFor()
      expect((await page.evaluate(() => window.copied)) === (await command.innerText()).trim(), "the copied prompt is wrong")
    } catch (e) { wrong.push(`${at}: ${e.message.split("\n").slice(0, 2).join(" ")}`) }
    await context.close()
  }))
  return wrong
}
