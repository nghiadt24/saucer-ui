// Test of the projects screen: create, rename, move to trash, undo, restore, delete forever, sort and keyboard use.
export async function test(browser, url) {
  const wrong = []
  const expect = (ok, message) => ok || wrong.push(message)
  const shot = (page, name) => page.screenshot({ path: `.shots/${url.split("#")[1].replaceAll("/", "-")}-${name}.png` })
  const run = async (name, options, body) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, ...options })
    page.setDefaultTimeout(4000)
    page.on("pageerror", (e) => wrong.push(`${name}: ${e.message}`))
    const button = (n) => page.getByRole("button", { name: n, exact: true })
    const card = (n) => page.getByRole("article").filter({ has: page.getByRole("button", { name: n, exact: true }) })
    const menu = async (n, item) => {
      await button(`Actions for ${n}`).click()
      await page.getByRole("menuitem", { name: item, exact: true }).click()
    }
    const tab = (n) => page.getByRole("tab", { name: n })
    const names = () => page.locator("[data-open]").allTextContents()
    try {
      await page.goto(url, { timeout: 30000 })
      await tab("Mine").waitFor()
      await page.waitForTimeout(700)
      await body({ page, button, card, menu, tab, names })
    } catch (e) {
      wrong.push(`${name}: ${e.message.split("\n")[0]}`)
    }
    await page.close()
  }
  const solid = (page) => page.locator("[data-state] button.bg-primary:visible").count()

  if (url.includes("/loading")) {
    const place = (l) => l.evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round) })
    await Promise.all([
      run("loading", {}, async ({ page, button, card }) => {
        const wait = page.getByRole("tabpanel").locator("[aria-busy=true] [aria-hidden] .grid > *").first()
        const before = await place(wait)
        const tabs = await place(page.getByRole("tablist"))
        await shot(page, "waiting")
        expect(!(await page.getByText("No projects yet").count()), "says there are no projects while loading")
        expect(await button("New project").isVisible(), "the create button is missing while loading")
        await card("Spring launch").waitFor()
        await page.waitForTimeout(1200)
        const after = await place(card("Spring launch"))
        expect(before.every((v, i) => Math.abs(v - after[i]) <= 2), `placeholder at ${before}, real card at ${after}`)
        expect((await place(page.getByRole("tablist"))).join() === tabs.join(), "the tab row moved when loading finished")
      }),
      run("search while loading", {}, async ({ page, card, names }) => {
        await page.getByRole("searchbox", { name: "Search projects" }).fill("eclair creme")
        await card("Éclair crème ad").waitFor()
        await page.waitForTimeout(700)
        expect((await names()).join() === "Éclair crème ad", "typed a search before loading finished and it was not applied")
      }),
      run("create while loading", {}, async ({ page, button, card, names }) => {
        await button("New project").click()
        await page.getByRole("dialog").getByLabel("Project name").fill("Book cover")
        await page.keyboard.press("Enter")
        await card("Book cover").waitFor()
        await page.waitForTimeout(700)
        expect((await names()).length === 6, "creating while loading lost projects")
      }),
      run("open an empty tab while loading", {}, async ({ page, tab }) => {
        await tab("Trash").click()
        await page.getByText("The trash is empty").waitFor()
        await page.waitForTimeout(700)
        expect(!(await page.locator("[aria-busy=true]").count()), "the empty trash still says it is loading")
      }),
    ])
    return wrong
  }

  if (url.includes("/offline")) {
    await run("offline", {}, async ({ page, button, card, menu, names }) => {
      // Base UI hides the error toast from screen readers until it is focused, because a separate copy is announced.
      const again = () => page.locator("[data-toast]").getByRole("button", { name: "Try again", includeHidden: true }).first().click()
      expect(await page.getByText("Projects didn't load").isVisible(), "loading failed without saying so")
      expect((await solid(page)) === 1, "the failed screen has more than one solid button")
      await button("Try again").click()
      await card("Product photos").waitFor()
      await page.waitForTimeout(1200)
      await menu("Product photos", "Move to trash")
      await page.getByText("Product photos wasn't changed").first().waitFor()
      await shot(page, "error")
      expect((await card("Product photos").count()) === 1, "the card vanished although trashing failed")
      await again()
      await page.getByText("Product photos moved to trash").waitFor()
      await button("Undo").click()
      await page.getByText("Product photos wasn't changed").first().waitFor()
      await again()
      await card("Product photos").waitFor()
      await button("New project").click()
      const box = page.getByRole("dialog")
      await box.getByLabel("Project name").fill("Book cover")
      await page.keyboard.press("Enter")
      await box.getByText("That didn't work. Check your connection and try again.").waitFor()
      expect((await box.getByLabel("Project name").inputValue()) === "Book cover", "the typed name was lost when creating failed")
      await box.getByRole("button", { name: "Create project" }).click()
      await card("Book cover").waitFor()
      await page.waitForTimeout(700)
      expect((await names()).length === 6, "wrong number of projects after retrying")
    })
    return wrong
  }

  if (url.includes("/empty")) {
    await Promise.all([
      run("first project", {}, async ({ page, button, card }) => {
        expect((await solid(page)) === 1, "the empty screen has more than one solid button")
        await button("New project").click()
        const box = page.getByRole("dialog")
        await page.waitForTimeout(450)
        await shot(page, "create-dialog")
        expect(await box.getByLabel("Project name").evaluate((e) => e === document.activeElement), "the dialog opened without focus in the name field")
        await page.keyboard.type("Book cover")
        await page.keyboard.press("Enter")
        await card("Book cover").waitFor()
        await page.waitForTimeout(700)
        await shot(page, "just-created")
        expect((await solid(page)) === 1, "there is a project but the create button in the header does not show")
        expect(await page.evaluate(() => document.activeElement !== document.body), "focus was lost after creating the first project")
      }),
      run("upload", {}, async ({ page, button, card }) => {
        const [picker] = await Promise.all([page.waitForEvent("filechooser"), button("Upload photos").click()])
        await picker.setFiles([{ name: "Café stall.svg", mimeType: "image/svg+xml", buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="6"><path d="M0 0h8v6H0z"/></svg>') }])
        await card("Café stall").waitFor()
      }),
      run("empty tabs", {}, async ({ page, tab }) => {
        for (const n of ["Shared with me", "Trash"]) {
          await tab(n).click()
          await page.waitForTimeout(500)
          await shot(page, n === "Trash" ? "trash" : "shared")
        }
      }),
    ])
    return wrong
  }

  await Promise.all([
    run("trash and undo", {}, async ({ page, button, card, menu, tab, names }) => {
      await menu("Product photos", "Move to trash")
      await page.waitForTimeout(700)
      await shot(page, "trashed")
      expect((await card("Product photos").count()) === 0, "the card is still there after trashing")
      expect((await tab("Trash").textContent()).includes("1"), "the trash shows no count")
      await button("Undo").click()
      await card("Product photos").waitFor()
      expect((await names())[1] === "Product photos", "undo did not put the card back in place")
    }),
    run("restore and delete", {}, async ({ page, card, menu, tab }) => {
      for (const n of ["Product photos", "Éclair crème ad"]) { await menu(n, "Move to trash"); await page.waitForTimeout(500) }
      await tab("Trash").click()
      await page.waitForTimeout(500)
      await menu("Product photos", "Restore")
      await page.waitForTimeout(500)
      await menu("Éclair crème ad", "Delete forever")
      await page.waitForTimeout(500)
      await shot(page, "confirm-delete")
      await page.getByRole("menuitem", { name: "Delete forever", exact: true }).click()
      await page.getByText("The trash is empty").waitFor()
      await tab("Mine").click()
      await card("Product photos").waitFor()
      expect((await card("Éclair crème ad").count()) === 0, "still there after deleting forever")
    }),
    run("rename", {}, async ({ page, card, menu }) => {
      await menu("New pricing page", "Rename")
      const field = page.getByRole("dialog").getByLabel("New name")
      await field.waitFor()
      await page.waitForTimeout(450)
      expect(await field.evaluate((e) => e === document.activeElement), "the rename dialog opened without focus in the field")
      await field.fill("Pricing 2027")
      await page.keyboard.press("Enter")
      await card("Pricing 2027").waitFor()
      await page.waitForTimeout(500)
      expect(await page.evaluate(() => document.activeElement !== document.body), "focus was lost after closing the rename dialog")
    }),
    run("search and filter", {}, async ({ page, button, card, tab, names }) => {
      const box = page.getByRole("searchbox", { name: "Search projects" })
      const filter = async (n) => {
        await page.getByRole("button", { name: /^Filter/ }).click()
        await page.getByRole("menuitemcheckbox", { name: n, exact: true }).click()
        await page.keyboard.press("Escape")
        await page.waitForTimeout(700)
      }
      await filter("Videos")
      await shot(page, "filtered")
      expect((await names()).join() === "Spring launch,Planning the year-end customer conference in Đà Nẵng", "the Videos filter shows the wrong cards")
      await tab("Shared with me").click()
      await page.waitForTimeout(700)
      expect(await page.getByText("No projects match").isVisible(), "a tab with projects, all filtered out, does not say nothing matches")
      await shot(page, "no-match")
      await button("Clear everything").click()
      await card("Monthly newsletter").waitFor()
      await tab("Mine").click()
      // Typed without accents, it must still find the accented name
      await box.fill("eclair creme")
      await card("Éclair crème ad").waitFor()
      await page.waitForTimeout(700)
      expect((await names()).join() === "Éclair crème ad", "searching without accents gives the wrong result")
      await button("New project").click()
      await page.getByRole("dialog").getByLabel("Project name").fill("Book cover")
      await page.keyboard.press("Enter")
      await card("Book cover").waitFor()
      expect((await box.inputValue()) === "", "created during a search and the new card can be hidden")
      await tab("Trash").click()
      await page.waitForTimeout(700)
      expect(!(await box.isVisible()), "the empty trash still shows the search box")
    }),
    run("sort", {}, async ({ page, names }) => {
      await page.getByRole("combobox", { name: "Sort by" }).click()
      await page.waitForTimeout(400)
      await shot(page, "sort")
      await page.getByRole("option", { name: "Name" }).click()
      await page.waitForTimeout(700)
      // The accented initial sorts as E, so it comes before New, Planning, Product and Spring
      expect((await names())[0] === "Éclair crème ad", "sorting by name is wrong")
    }),
    run("keyboard", {}, async ({ page, button }) => {
      await button("Spring launch").focus()
      await page.keyboard.press("Shift+Tab")
      await page.keyboard.press("Tab")
      await page.waitForTimeout(500)
      await shot(page, "keyboard")
      await button("Actions for Product photos").focus()
      await page.keyboard.press("Enter")
      await page.waitForTimeout(400)
      await page.keyboard.press("End")
      await page.keyboard.press("Enter")
      await page.waitForTimeout(700)
      expect(await page.evaluate(() => document.activeElement !== document.body), "focus was lost after trashing a card with the keyboard")
    }),
    run("phone", { viewport: { width: 390, height: 844 }, hasTouch: true }, async ({ page, button }) => {
      await button("Actions for Spring launch").tap()
      await page.waitForTimeout(500)
      await shot(page, "phone-menu")
      await page.getByRole("menuitem", { name: "Move to trash" }).tap()
      await page.waitForTimeout(700)
      await shot(page, "phone-trashed")
    }),
  ])
  return wrong
}
