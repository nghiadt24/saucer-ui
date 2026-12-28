// The Projects screen in English, as installed. projects-screen.test.mjs covers the deeper flows of the same screen.
export async function test(browser, url) {
  const wrong = []
  const expect = (ok, message) => ok || wrong.push(message)
  await Promise.all([[1440, "light"], [1440, "dark"], [390, "light"], [390, "dark"]].map(async ([width, look]) => {
    const at = `${width} ${look}`
    const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: look, locale: "en-US" })
    page.setDefaultTimeout(5000)
    page.on("pageerror", (e) => wrong.push(`${at}: ${e.message}`))
    page.on("console", (m) => m.type() === "error" && wrong.push(`${at}: ${m.text()}`))
    const card = (n) => page.getByRole("article").filter({ has: page.getByRole("button", { name: n, exact: true }) })
    // Visible text and screen reader text both have to be English.
    const english = async (where) => {
      const text = await page.evaluate(() => document.body.innerText + [...document.querySelectorAll("[aria-label], [placeholder]")].map((e) => ` ${e.ariaLabel ?? ""} ${e.getAttribute("placeholder") ?? ""}`).join(""))
      const odd = text.match(/\S*[\u00C0-\u1EF9\u2014\u00B7]\S*/)
      expect(!odd, `${at}, ${where}: found "${odd?.[0]}"`)
    }
    const shot = (name) => page.screenshot({ path: `.shots/projects-${width}-${look}-${name}.png` })
    try {
      await page.goto(url, { timeout: 30000 })
      await card("Spring launch").waitFor()
      await page.waitForTimeout(900)
      await english("first load")
      await shot("mine")
      expect((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `${at}: horizontal overflow`)
      expect(await page.getByText("Edited yesterday").isVisible(), `${at}: the edited date has the wrong words`)
      await page.getByRole("button", { name: "Actions for Product photos" }).click()
      await english("menu")
      await page.getByRole("menuitem", { name: "Move to trash" }).click()
      await page.getByText("Product photos moved to trash").waitFor()
      await english("moved to trash")
      await page.getByRole("button", { name: "Undo" }).click()
      await card("Product photos").waitFor()
      await page.getByText("Product photos restored").waitFor()
      await page.getByRole("tab", { name: "Shared with me" }).click()
      await page.getByText("Shared by Ana").waitFor()
      await english("shared with me")
      await page.waitForTimeout(500)
      await shot("shared")
      await page.getByRole("tab", { name: "Trash" }).click()
      await page.getByText("The trash is empty").waitFor()
      await english("trash")
      await page.getByRole("tab", { name: "Mine" }).click()
      await page.getByRole("button", { name: "New project" }).click()
      const box = page.getByRole("dialog")
      await box.getByLabel("Project name").fill("Book cover")
      await english("create dialog")
      await page.waitForTimeout(450)
      await shot("new")
      await page.keyboard.press("Enter")
      await card("Book cover").waitFor()
      await page.getByRole("searchbox").fill("cover zzz")
      await page.getByText("No projects match").waitFor()
      await english("no match")
    } catch (e) {
      wrong.push(`${at}: ${e.message.split("\n")[0]}`)
    }
    await page.close()
  }))
  return wrong
}
