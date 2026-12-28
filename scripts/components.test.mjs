// Docs pages: every page runs and its examples work.
import { catalog } from "../src/site/catalog.ts"

/** Change page the way the browser's back and forward buttons do. */
const visit = (to) => { history.pushState(null, "", to === "start" ? "/components" : `/components/${to}`); dispatchEvent(new PopStateEvent("popstate")) }

export async function test(browser, url) {
  const wrong = []
  const expect = (ok, what) => ok || wrong.push(what)
  const open = async (width, look, path = "") => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: look, locale: "en-US" })
    page.setDefaultTimeout(5000)
    page.on("pageerror", (e) => wrong.push(`${width} ${look}: ${e.message}`))
    page.on("console", (m) => m.type() === "error" && wrong.push(`${width} ${look}: ${m.text()}`))
    await page.goto(url + path, { timeout: 30000 })
    await page.getByRole("heading", { level: 1 }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    return page
  }
  const guard = (name, body) => body().catch((e) => wrong.push(`${name}: ${e.message.split("\n")[0]}`))

  await Promise.all([
    ...[[1440, "light"], [1440, "dark"], [390, "light"], [390, "dark"]].map(([width, look]) => guard(`${width} ${look}`, async () => {
      const page = await open(width, look)
      for (const id of ["start", ...catalog.map((c) => c.id)]) {
        await page.evaluate(visit, id)
        const name = catalog.find((c) => c.id === id)?.name ?? "Getting started"
        await page.getByRole("heading", { level: 1, name, exact: true }).waitFor()
        await page.waitForTimeout(450)
        const at = `${id} at ${width} ${look}`
        expect((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `${at}: horizontal overflow`)
        expect((await page.evaluate(() => scrollY)) === 0, `${at}: changing page does not return to the top`)
        expect((await page.title()).toLowerCase().includes(id === "start" ? "react components" : name.toLowerCase()), `${at}: wrong browser tab title`)
        const spill = await page.evaluate(() => [...document.querySelectorAll("[data-example] > div:first-child")].filter((s) => s.scrollWidth > s.clientWidth + 1).length)
        expect(!spill, `${at}: ${spill} examples spill out of their frame`)
        const odd = (await page.locator("main").first().innerText()).match(/\S*[\u00E0-\u1EF9\u2014\u00B7]\S*/)
        expect(!odd, `${at}: found "${odd?.[0]}"`)
        await page.screenshot({ path: `.shots/docs-${id}-${width}-${look}.png`, fullPage: true })
      }
      await page.close()
    })),
    guard("all pages", async () => {
      const page = await open(1280, "light")
      const nav = page.getByRole("navigation", { name: "Components", exact: true })
      expect((await nav.locator("a[href]").count()) === catalog.length + 1, "the list is missing pages")
      // Components whose examples have to really work.
      const demo = page.locator("[data-example] > div:first-child")
      await page.evaluate(visit, "prompt-input")
      await demo.first().getByRole("textbox").fill("Plan the fair"); await page.keyboard.press("Enter")
      await demo.first().getByRole("button", { name: "Stop" }).waitFor()
      await demo.last().getByRole("button", { name: "Try again" }).click(); await page.waitForTimeout(500)
      expect(!(await demo.last().getByRole("alert").isVisible().catch(() => false)), "the error line stays after retrying")
      await page.evaluate(visit, "search-filter")
      await demo.getByRole("searchbox", { name: "Find a file" }).fill("teaser"); await page.waitForTimeout(300)
      expect((await demo.getByRole("listitem").allInnerTexts()).filter((t) => /Blossom|Bottle/.test(t)).length === 0, "searching does not filter the list")
      await page.evaluate(visit, "card-grid")
      await demo.getByRole("button", { name: "Add one" }).click(); await demo.getByText("Price list").waitFor()
      await demo.getByRole("button", { name: "Remove Flat tour" }).click(); await page.waitForTimeout(600)
      expect(!(await demo.getByText("Flat tour").count()), "the card stays after removing it")
      await page.evaluate(visit, "data-table")
      await demo.first().getByRole("checkbox", { name: /Chloe Martin/ }).click()
      await demo.first().getByRole("button", { name: "Archive" }).click(); await page.waitForTimeout(900)
      expect(!(await demo.first().getByText("Chloe Martin").count()), "the archived row is still in the table")
      expect(!(await demo.last().getByRole("button", { name: /Filter/ }).count()), "a table without filters shows the filter button")
      await page.evaluate(visit, "sidebar")
      await demo.getByRole("button", { name: "Settings", exact: true }).click()
      await demo.getByText("Plan and billing").click()
      await demo.getByText("Plan and billing").nth(1).waitFor()
      await page.evaluate(visit, "chat")
      await demo.first().getByRole("textbox").fill("Write the invitation"); await page.keyboard.press("Enter")
      await demo.first().getByText("Keep it to one screen").waitFor()
      await demo.last().getByRole("button", { name: "A meeting invite" }).click()
      await demo.last().getByText("Who is it for?").waitFor()
      await page.evaluate(visit, "file-upload")
      await demo.getByRole("button", { name: /Try again|Retry/ }).click()
      expect(!(await demo.getByText("Connection lost").count()), "the file still says it failed after Try again")
      await page.evaluate(visit, "command-menu")
      await page.keyboard.press("ControlOrMeta+k"); await page.waitForFunction(() => document.activeElement?.getAttribute("role") === "combobox")
      await page.keyboard.type("dark"); await page.waitForTimeout(200); await page.keyboard.press("Enter")
      await page.getByText("Picked: Dark").waitFor()
      await page.close()
    }),
    guard("addresses", async () => {
      const page = await open(1280, "light", "#tooltip")
      await page.getByRole("heading", { level: 1, name: "Tooltip", exact: true }).waitFor()
      expect(new URL(page.url()).pathname === "/components/tooltip", `the old address does not redirect, still at ${page.url()}`)
      await page.evaluate(() => { window.same = true })
      await page.getByRole("navigation", { name: "Components", exact: true }).getByRole("link", { name: "Tabs", exact: true }).click()
      await page.getByRole("heading", { level: 1, name: "Tabs", exact: true }).waitFor()
      expect(new URL(page.url()).pathname === "/components/tabs" && await page.evaluate(() => window.same), "clicking the list reloads the page or gives the wrong address")
      await page.goBack()
      await page.getByRole("heading", { level: 1, name: "Tooltip", exact: true }).waitFor()
      await page.close()
    }),
    guard("current item", async () => {
      const page = await open(1280, "light", "/tooltip")
      const seen = await page.getByRole("navigation", { name: "Components", exact: true }).evaluate((nav) => { const [n, i] = [nav, nav.querySelector("[aria-current=page]")].map((e) => e.getBoundingClientRect()); return i.top >= n.top && i.bottom <= Math.min(n.bottom, innerHeight) })
      expect(seen, "opening the last page directly leaves its item hidden in the list")
      await page.close()
    }),
    guard("try it", async () => {
      const page = await open(1280, "light", "/button")
      await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
      await page.getByRole("button", { name: "Copy code" }).first().click()
      expect((await page.evaluate(() => navigator.clipboard.readText())).includes("tone=\"solid\""), "the copy button does not copy the code")
      const go = (id) => page.evaluate(visit, id)
      // What the Keyboard section says has to be true.
      await go("switch")
      const knob = page.getByRole("switch").first()
      await knob.focus()
      for (const key of ["Space", "Enter"]) {
        const before = await knob.getAttribute("aria-checked")
        await page.keyboard.press(key)
        await page.waitForTimeout(80)
        expect((await knob.getAttribute("aria-checked")) !== before, `the docs say ${key} toggles the switch, but it does not`)
      }
      await go("action-menu")
      await page.getByRole("button", { name: "Actions for Spring launch" }).focus()
      await page.keyboard.press("ArrowDown")
      await page.getByRole("menuitem", { name: "Rename" }).waitFor()
      await page.keyboard.press("Escape")
      await go("tooltip")
      await page.getByRole("button", { name: "Copy code" }).first().focus()
      await page.keyboard.press("Shift+Tab")
      await page.keyboard.press("Shift+Tab")
      await page.getByText("⌘K", { exact: true }).waitFor()
      await go("text-field")
      await page.getByRole("button", { name: "Send invite" }).click()
      await page.locator("[data-example] > div:first-child").getByText("Add the part after @").waitFor()
      await go("choice-group")
      await page.getByRole("button", { name: "Save days" }).click()
      await page.locator("[data-example] > div:first-child").getByText("Pick at least one day.").waitFor()
      await go("toast")
      await page.getByRole("button", { name: "Show an error" }).click()
      await page.locator("[data-toast]").getByRole("button", { name: "Try again", includeHidden: true }).click()
      await page.getByText("Invite sent").first().waitFor()
      await go("dialog")
      await page.getByRole("button", { name: "Publish", exact: true }).click()
      await page.getByRole("dialog").getByRole("button", { name: "Publish" }).click()
      await page.getByText("Not published.").first().waitFor()
      await page.close()
    }),
    guard("page picker on phones", async () => {
      const page = await open(390, "light")
      await page.getByRole("combobox", { name: "Page" }).click()
      await page.getByRole("option", { name: "Tabs", exact: true }).click()
      await page.getByRole("heading", { level: 1, name: "Tabs" }).waitFor()
      await page.close()
    }),
  ])
  return wrong
}
