// Action menu test: open, delete, keys, locked action, screen edges, motion.
export async function test(browser, url) {
  const wrong = []
  const expect = (ok, message) => ok || wrong.push(message)
  const shot = (name) => `.shots/${url.split("#")[1].replace("/", "-")}-open-${name}.png`
  const run = async (name, options, body, theme = "light") => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options })
    page.setDefaultTimeout(4000)
    page.on("pageerror", (e) => wrong.push(`${name}: ${e.message}`))
    try {
      await page.goto(url, { timeout: 30000 })
      const root = page.locator(`[data-theme=${theme}]`)
      const button = root.getByRole("button", { name: "Actions for Spring launch", exact: true })
      await button.waitFor()
      await page.waitForTimeout(300)
      const item = (label) => page.getByRole("menuitem", { name: label, exact: true })
      await body(page, { root, button, item, menu: page.getByRole("menu") })
    } catch (e) {
      wrong.push(`${name}: ${e.message.split("\n")[0]}`)
    }
    await page.close()
  }
  const row = (root) => root.getByText("Spring launch", { exact: true })
  const focused = (page) => page.evaluate(() => document.activeElement?.textContent)
  const lit = (page) => page.evaluate(() => [...document.querySelectorAll("[data-highlighted]")].map((el) => el.textContent).join())
  const asked = async (page, menu) => {
    await page.waitForTimeout(500)
    expect((await menu.count()) > 0, "pressing Delete closed the menu without asking")
  }

  await Promise.all([
    ...[["light", 1440], ["dark", 1440], ["light", 390]].map(([theme, width]) =>
      run(`open ${theme} ${width}`, { viewport: { width, height: 900 } }, async (page, { button, item, menu }) => {
        await button.click()
        await page.waitForTimeout(600)
        const box = await menu.boundingBox()
        expect(box.x >= 0 && box.x + box.width <= width, `${width}: menu overflows the screen`)
        expect(await menu.evaluate((el, t) => el.closest("[data-theme]")?.dataset.theme === t, theme), `${theme}: menu opened outside the theme area`)
        await page.screenshot({ path: shot(`${theme}-${width}`), clip: { x: Math.max(0, box.x - 60), y: Math.max(0, box.y - 60), width: Math.min(width, 380), height: 380 } })
        await item("Delete").click()
        await asked(page, menu)
        const after = await menu.boundingBox()
        expect(Math.abs(after.x - box.x) < 1 && Math.abs(after.y - box.y) < 1, `${width}: menu jumped when turning over`)
        await page.screenshot({ path: shot(`ask-${theme}-${width}`), clip: { x: Math.max(0, box.x - 60), y: Math.max(0, box.y - 60), width: Math.min(width, 380), height: 380 } })
      }, theme),
    ),
    run("delete", {}, async (page, { root, button, item, menu }) => {
      await button.click()
      await item("Delete").click()
      await asked(page, menu)
      expect(await row(root).isVisible(), "deleted before any answer")
      expect((await focused(page)).includes("Cancel"), "question appeared but focus is not on the way back")
      await item("Cancel").click()
      await page.waitForTimeout(400)
      expect((await item("Edit").count()) === 1, "cancelling did not return to the list")
      expect((await lit(page)) === "Delete", "after cancelling by mouse the highlighted row is not Delete")
      await item("Delete").click()
      await page.waitForTimeout(400)
      await item("Delete").click()
      await page.waitForTimeout(500)
      expect((await menu.count()) === 0, "menu did not close after deleting")
      expect((await row(root).count()) === 0, "row still there after deleting")
    }),
    run("duplicate", {}, async (page, { root, button, item }) => {
      await button.click()
      await item("Duplicate").click()
      await page.waitForTimeout(400)
      expect((await root.getByText("Spring launch, copy").count()) === 1, "duplicating did not add a row")
    }),
    run("keys", {}, async (page, { button, menu }) => {
      await button.focus()
      await page.keyboard.press("Enter")
      await page.waitForTimeout(400)
      expect((await focused(page)) === "Edit", "opened by keyboard but focus is not on the first action")
      await page.keyboard.press("ArrowDown")
      expect((await focused(page)) === "Duplicate", "arrow down did not move to the next action")
      await page.keyboard.press("End")
      expect((await focused(page)) === "Delete", "End did not reach the last action")
      await page.keyboard.press("Enter")
      await asked(page, menu)
      await page.keyboard.press("ArrowRight")
      expect((await focused(page)).includes("Delete"), "right arrow did not move to the Delete button")
      await page.keyboard.press("ArrowLeft")
      await page.keyboard.press("Enter")
      await page.waitForTimeout(400)
      expect((await focused(page)) === "Delete", "after cancelling by keyboard focus did not return to the Delete row")
      expect((await lit(page)) === "Delete", "after cancelling by keyboard the highlighted row is not Delete")
      await page.keyboard.press("ArrowUp")
      expect((await focused(page)) === "Move to folder", "after cancelling, arrow up did not start from the Delete row")
    }),
    run("Escape", {}, async (page, { button, menu }) => {
      await button.click()
      await page.waitForTimeout(400)
      await page.keyboard.press("Escape")
      await page.waitForTimeout(400)
      expect((await menu.count()) === 0, "Escape did not close")
      expect(await button.evaluate((el) => el === document.activeElement), "focus lost after closing")
    }),
    run("close midway", {}, async (page, { root, button, item, menu }) => {
      await button.click()
      await item("Delete").click()
      await asked(page, menu)
      await page.keyboard.press("Escape")
      await page.waitForTimeout(400)
      expect((await menu.count()) === 0 && (await row(root).isVisible()), "Escape while asking must close without deleting")
      await button.click()
      await page.waitForTimeout(400)
      expect((await item("Edit").count()) === 1, "reopened but still stuck on the old question")
    }),
    run("long name", {}, async (page, { root, item, menu }) => {
      await root.getByRole("button", { name: /Actions for Year-end customer conference/ }).click()
      await item("Delete").click()
      await asked(page, menu)
      expect(await menu.evaluate((el) => el.scrollWidth <= el.clientWidth), "long name overflows the question")
      await menu.screenshot({ path: shot("long-name") })
    }),
    run("locked", {}, async (page, { root, item, menu }) => {
      await root.getByRole("button", { name: "Actions for Monthly news" }).click()
      await page.waitForTimeout(400)
      expect((await item("Move to folder").getAttribute("aria-disabled")) === "true", "locked action is not reported as locked")
      await item("Move to folder").click({ force: true })
      await page.waitForTimeout(300)
      expect((await menu.count()) === 1, "pressing a locked action closed the menu")
    }),
    run("reduced motion", { reducedMotion: "reduce" }, async (page, { button, item }) => {
      await button.click()
      await item("Delete").click()
      await page.waitForTimeout(60)
      expect((await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.target?.closest?.("[role=menu]")).length)) === 0, "reduced motion is on but the menu still animates")
    }),
  ])
  return wrong
}
