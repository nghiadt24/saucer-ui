// Home page: no overflow and the main behaviour works. Runs with `pnpm shots`.
export async function test(browser, url) {
  const wrong = []
  const expect = (ok, what) => ok || wrong.push(what)
  const open = async (width, look, extra = {}) => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: look, ...extra })
    page.on("pageerror", (e) => wrong.push(`${width} ${look}: ${e.message}`))
    page.on("console", (m) => m.type() === "error" && wrong.push(`${width} ${look}: ${m.text()}`))
    await page.goto(url)
    await page.locator("[data-part=app]").waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(700)
    return page
  }

  await Promise.all([[1440, "light"], [1440, "dark"], [768, "light"], [390, "light"], [390, "dark"], [1600, "dark"]].map(async ([width, look]) => {
    const page = await open(width, look)
    const at = `${width} ${look}`
    expect((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `${at}: horizontal overflow`)
    expect((await page.evaluate(() => scrollY)) === 0, `${at}: the page scrolls by itself on load`)
    expect((await page.evaluate(() => document.documentElement.classList.contains("dark"))) === (look === "dark"), `${at}: does not follow the system theme`)
    expect(!(await page.getByText("right here").count()), `${at}: the section for trying 20 components belongs on the docs page`)
    // Scroll the whole page with motion on: no horizontal overflow on the way, and everything is in place at the end.
    const tall = await page.evaluate(() => document.documentElement.scrollHeight)
    let wide = 0
    for (let y = 0; y <= tall; y += 450) { await page.evaluate((to) => scrollTo({ top: to, behavior: "instant" }), y); await page.waitForTimeout(60); wide = Math.max(wide, await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) }
    expect(wide <= 0, `${at}: ${wide}px of horizontal overflow while scrolling`)
    await page.waitForTimeout(1300)
    const loose = await page.evaluate(() => [...document.querySelectorAll("[data-grow=last], [data-end-title]")].filter((e) => { const c = getComputedStyle(e); return !["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(c.transform) || /[1-9]/.test(c.clipPath.replace(/round.*/, "").replace("none", "")) }).length)
    expect(!loose, `${at}: ${loose} things are still out of place at the bottom`)
    // GSAP may only touch the page's own layer. A data attribute shared with a component would let it clip the component.
    const touched = await page.evaluate(() => [...document.querySelectorAll("article *, [role] *, form *")].filter((e) => e.tagName !== "INPUT").filter((e) => e.style.clipPath || e.style.translate === "none").length)
    expect(!touched, `${at}: GSAP touches ${touched} elements inside components`)
    // Turning motion off midway returns the page to its still version, which is also the one screenshotted.
    await page.emulateMedia({ colorScheme: look, reducedMotion: "reduce" })
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }))
    await page.waitForTimeout(400)
    expect(!(await page.evaluate(() => document.querySelectorAll(".pin-spacer, .rise-line").length)), `${at}: GSAP wrappers remain after turning motion off`)
    await page.screenshot({ path: `.shots/home-${width}-${look}.png`, fullPage: true })
    await page.close()
  }))

  // The star count sits in the header and in the block that asks for one, and disappears when GitHub does not answer.
  const starred = await open(1280, "light")
  expect(await starred.getByRole("banner").getByRole("link", { name: "GitHub, 1.2K stars" }).isVisible(), "the header does not show the star count")
  expect(await starred.getByText("1.2K stars on GitHub").isVisible(), "the star block does not show the count")
  await starred.evaluate(() => localStorage.clear())
  await starred.route("https://api.github.com/**", (route) => route.fulfill({ json: { stargazers_count: 0 } }))
  await starred.reload(); await starred.waitForTimeout(700)
  expect(await starred.getByRole("banner").getByRole("link", { name: "GitHub", exact: true }).isVisible(), "with no stars the header link should just say GitHub")
  expect(await starred.getByText("Give it a star").isVisible(), "with no stars the block should not show a number")
  await starred.close()

  const page = await open(1440, "light")
  // Ask AI: plays through when scrolled to, switching jobs does not move what is below, and the prompt always points to the guide.
  const install = page.locator("[data-part=install]"), holes = () => install.locator("[data-piece][inert]").count()
  expect((await holes()) === 3, "the sample screen is assembled before you scroll to it")
  await page.evaluate(() => document.querySelector("[data-part=install]").scrollIntoView({ block: "center", behavior: "instant" }))
  await page.waitForTimeout(4200)
  expect((await holes()) === 0, "the sample screen does not finish assembling when scrolled to")
  await page.screenshot({ path: ".shots/home-install.png" })
  const deep = await install.evaluate((e) => e.offsetHeight)
  for (const [name, says] of [["Restyle", "Keep everything it does today"], ["Your brand", "brand colour #0b5cad"], ["New screen", "booking a room"]]) {
    await install.getByRole("tab", { name }).click(); await page.waitForTimeout(3600)
    const words = await install.getByRole("tabpanel").innerText()
    expect(words.includes(says) && words.includes("/skill.md"), `the ${name} tab is missing the prompt "${says}"`)
    expect((await install.evaluate((e) => e.offsetHeight)) === deep, `the ${name} tab shifts the page`)
    expect((await holes()) === 0, `the ${name} tab finishes but the sample screen does not`)
    await page.screenshot({ path: `.shots/home-ask-ai-${name.toLowerCase().replace(" ", "-")}.png` })
  }

  // Sample app: all four screens really work, switching does not shift the page and work in progress is kept.
  const app = page.locator("[data-part=app]"), told = page.getByRole("region", { name: /Notifications/ })
  const visit = async (name) => { await app.getByRole("navigation", { name: "Screens" }).getByRole("button", { name }).click(); await page.waitForTimeout(700); await page.screenshot({ path: `.shots/home-app-${name.toLowerCase()}.png` }) }
  const tallApp = () => app.evaluate((e) => e.offsetHeight)
  const kept = await tallApp()
  await app.scrollIntoViewIfNeeded()
  await app.getByRole("button", { name: "Send", exact: true }).click()
  await app.getByText("draft-1.pdf").waitFor({ timeout: 6000 }).catch(() => expect(false, "the assistant does not reply to a message"))
  await visit("Files")
  const shelf = () => app.locator("ul[aria-label=Files] > li:not([inert])").evaluateAll((all) => all.map((e) => e.innerText.split("\n")[0]))
  const full = await shelf()
  await app.getByRole("button", { name: "Actions for Blossom, morning" }).click()
  await page.getByRole("menuitem", { name: "Delete" }).click(); await page.waitForTimeout(500); await page.getByRole("menuitem", { name: "Delete" }).last().click(); await page.waitForTimeout(500)
  expect(!(await shelf()).includes("Blossom, morning"), "the file is still there after deleting it")
  await told.getByRole("button", { name: "Undo" }).last().click(); await page.waitForTimeout(700)
  expect((await shelf()).join() === full.join(), `undo does not put the file back in place: ${await shelf()}`)
  await app.getByRole("searchbox", { name: "Find a file" }).fill("bottle"); await page.waitForTimeout(700)
  expect((await shelf()).join() === "Bottle on stone", `file search returns ${await shelf()}`)
  await visit("Members")
  await app.getByRole("button", { name: "Invite", exact: true }).click(); await page.waitForTimeout(500)
  expect(await app.getByText("Enter a full email address.").isVisible(), "no message for an incomplete email")
  await app.getByRole("textbox", { name: "Invite by email" }).fill("leo@example.com"); await page.keyboard.press("Enter"); await page.waitForTimeout(500)
  expect(await app.getByText("This person is already here.").isVisible(), "no message for inviting someone already here")
  await app.getByRole("textbox", { name: "Invite by email" }).fill("kim@example.com"); await page.keyboard.press("Enter"); await page.waitForTimeout(500)
  expect(await app.getByText("kim@example.com", { exact: true }).last().isVisible(), "the new person does not appear after inviting")
  await visit("Settings")
  const saveApp = app.getByRole("button", { name: "Save changes" })
  expect(await saveApp.isDisabled(), "the save button is on before anything changes")
  await app.getByRole("radio", { name: "Only me" }).click(); await saveApp.click(); await page.waitForTimeout(400)
  expect(await saveApp.isDisabled(), "the save button stays on after saving")
  await visit("Assistant")
  expect(await app.getByText("draft-1.pdf").isVisible(), "the conversation is lost after switching screens and back")
  expect((await tallApp()) === kept, "switching screens changes the height of the app frame")

  // Lift the sheet: the sheet goes up and the buttons in the tray stay put.
  const lift = page.locator("[data-part=lift]")
  const publish = lift.getByRole("button", { name: "Publish" })
  // This section is pinned: once you scroll past the pin, the sheet rests on the tray.
  const pinEnd = await page.evaluate(() => { const s = document.querySelector(".pin-spacer"); return s ? s.getBoundingClientRect().bottom + scrollY - innerHeight / 2 - s.firstElementChild.offsetHeight / 2 : -1 })
  expect(pinEnd > 0, "the two-layer section is not pinned")
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), pinEnd)
  await page.waitForTimeout(1200)
  expect(await page.locator("[data-sheet]").evaluate((e) => ["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(getComputedStyle(e).transform)), "the sheet has not settled by the end of the pin")
  const before = await publish.boundingBox()
  await page.getByRole("switch", { name: "Lift the sheet" }).click()
  await page.waitForTimeout(800)
  await lift.screenshot({ path: ".shots/home-lift.png" })
  expect(Math.abs((await publish.boundingBox()).y - before.y) < 1, "lifting the sheet moves the button in the tray")
  expect((await lift.getByText("Tray, for actions").evaluate((e) => getComputedStyle(e).opacity)) === "1", "the tray does not show when the sheet is lifted")

  // Pick a place on the first screen and paste your own colour further down: the buttons must really change colour, with readable labels in both themes.
  const hero = page.locator("[data-hero]"), own = page.locator("[data-part=paint]").locator("..")
  const look = (button) => button.evaluate((el) => {
    const lum = (color) => {
      const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
      ctx.fillStyle = color
      ctx.fillRect(0, 0, 1, 1)
      const [r, g, b] = [...ctx.getImageData(0, 0, 1, 1).data].map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const s = getComputedStyle(el)
    const [a, b] = [lum(s.color), lum(s.backgroundColor)].sort((x, y) => y - x)
    return [(a + 0.05) / (b + 0.05), s.backgroundColor]
  })
  const seen = new Set()
  for (const side of ["light", "dark"]) {
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }))
    if (side === "dark") await page.getByRole("button", { name: "Use dark theme" }).click()
    // Go round with the arrow keys, like someone without a mouse.
    await hero.getByRole("radio", { name: "Clay", exact: true }).click()
    for (const [i, name] of ["Clay", "Ink", "Plum", "Moss"].entries()) {
      if (i) await page.keyboard.press("ArrowRight")
      const pick = hero.getByRole("radio", { name, exact: true })
      expect((await pick.getAttribute("aria-checked")) === "true", `the arrow keys do not reach ${name}`)
      await page.waitForTimeout(1100)
      const [ratio, bg] = await look(hero.getByRole("button", { name: "Publish" }))
      seen.add(bg)
      expect(ratio >= 4.5, `place ${name} ${side}: button text contrast is only ${ratio.toFixed(2)}`)
      const shown = await hero.locator("[data-photo] img:visible").last().evaluate((e) => [getComputedStyle(e).opacity, e.naturalWidth])
      expect(shown[0] === "1" && shown[1] > 0, `place ${name} ${side}: the photo is not fully shown, ${shown}`)
      await page.screenshot({ path: `.shots/hero-${name.toLowerCase()}-${side}.png` })
    }
    const save = own.getByRole("button", { name: "Save changes" }), field = own.getByRole("textbox", { name: "Your brand colour" })
    for (const colour of ["#e0a100", "7b2a72", "#ffffff"]) {
      await field.fill(colour)
      await page.waitForTimeout(350)
      const [ratio, bg] = await look(save)
      seen.add(bg)
      expect(ratio >= 4.5, `colour ${colour} ${side}: button text contrast is only ${ratio.toFixed(2)}`)
    }
    await field.fill("#12")
    expect(await own.getByText("Use six digits").count(), "no message for an invalid colour")
    await field.fill("0AF"); await page.waitForTimeout(450)
    expect(!(await own.getByText("Use six digits").isVisible()) && (await own.locator("input[type=color]").inputValue()) === "#00aaff", "a three digit colour code is not accepted")
    await field.fill("#0b5cad"); await page.waitForTimeout(700)
    await own.screenshot({ path: `.shots/home-paint-${side}.png` })
  }
  expect(seen.size === 14, `fourteen colour choices gave only ${seen.size} button colours`)
  await page.reload()
  expect(await page.evaluate(() => document.documentElement.classList.contains("dark")), "the dark theme is forgotten after reload")

  await page.close()

  // The wall: search and filter work, the cards below stay put and no card repeats the first screen.
  const second = await open(1600, "light", { reducedMotion: "reduce" })
  const wall = second.locator("[data-part=wall]"), files = wall.getByRole("list", { name: "Files" })
  for (const title of ["Share Spring launch", "Tell me about"]) expect((await second.getByRole("heading", { name: title }).count()) === 1, `the ${title} card is repeated`)
  await wall.scrollIntoViewIfNeeded()
  const under = () => wall.locator("[data-column]").first().locator("article").first().evaluate((e) => Math.round(e.getBoundingClientRect().top + scrollY))
  const spot = await under()
  await wall.getByRole("textbox", { name: "Find a file" }).or(wall.getByRole("searchbox", { name: "Find a file" })).first().fill("flat")
  await second.waitForTimeout(500)
  expect((await files.innerText()).includes("Flat tour") && (await files.getByRole("listitem").count()) === 1, "searching the wall does not find the right item")
  expect(Math.abs((await under()) - spot) <= 1, "searching the wall makes the cards below jump")
  await wall.getByRole("searchbox", { name: "Find a file" }).fill("")
  await wall.getByRole("button", { name: /Filter/ }).first().click()
  for (const kind of ["Photos", "Films", "Pages"]) {
    await second.getByRole("menuitemcheckbox", { name: kind }).click()
    await second.waitForTimeout(450)
    expect(Math.abs((await under()) - spot) <= 1, `filtering by ${kind} makes the cards below jump`)
  }
  await second.keyboard.press("Escape")
  await second.screenshot({ path: ".shots/home-wall-filter.png" })
  await wall.getByRole("tab", { name: /Next/ }).first().click()
  await wall.getByText("Check print proofs").waitFor()
  await wall.screenshot({ path: ".shots/home-wall-1600.png" })
  // Every button on the wall has to respond while the other cards stay put.
  const said = (text) => second.getByRole("region", { name: /Notifications/ }).getByText(text).first().waitFor({ timeout: 3000 }).catch(() => expect(false, `clicked but "${text}" did not appear`))
  const tall = () => wall.locator("[data-column]").evaluateAll((all) => all.slice(0, 3).map((e) => e.offsetHeight).join())
  const size = await tall()
  await wall.getByRole("button", { name: "Send invite" }).click(); await second.waitForTimeout(400)
  expect(await wall.getByText("Enter a full email address.").isVisible(), "an invite without an email is still sent")
  expect((await tall()) === size, "the email error shifts the wall")
  await wall.getByRole("textbox", { name: "Email" }).fill("mai@example.com"); await second.keyboard.press("Enter"); await said("Invite sent")
  await wall.getByRole("button", { name: "Undo" }).click(); await wall.getByRole("button", { name: "Move again" }).waitFor()
  await wall.getByRole("button", { name: "New project" }).click(); await said("New project created")
  await wall.getByRole("article").filter({ hasText: "New project" }).waitFor()
  await wall.getByRole("button", { name: "Product photos", exact: true }).click(); await said("Product photos opened")
  await wall.getByRole("button", { name: "Try again" }).focus(); await second.keyboard.press("Enter"); await said("Invite sent")
  expect((await tall()) === size, "clicking a button on the wall shifts the cards")
  await second.screenshot({ path: ".shots/home-wall-used.png" })
  await second.close()

  // Questions: pinned on wide screens, sheets stack as you scroll and clicking a name jumps to it. On narrow screens they stack without pinning.
  const asked = await open(1440, "light"), ask = asked.locator("[data-ask]"), list = asked.getByRole("navigation", { name: "Questions" })
  const top = () => ask.evaluate((e) => Math.round(e.getBoundingClientRect().top))
  const start = await ask.evaluate((e) => e.parentElement.getBoundingClientRect().top + scrollY - (innerHeight - e.offsetHeight) / 2)
  const spots = []
  for (const way of [0.1, 0.5, 0.9]) {
    await asked.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), start + way * 900 * 0.42 * 7); await asked.waitForTimeout(1000)
    spots.push(await top()); await asked.screenshot({ path: `.shots/home-ask-${way}.png` })
  }
  expect(Math.max(...spots) - Math.min(...spots) <= 2, `the questions section moves while pinned: ${spots}`)
  for (const [i, name] of [[7, "Can I translate it?"], [0, "What is Saucer UI?"], [4, "How do I use it with AI?"]]) {
    await list.getByRole("button", { name }).click(); await asked.waitForTimeout(1900)
    expect((await list.getByRole("button", { name }).getAttribute("aria-current")) === "true", `clicking "${name}" does not highlight its row`)
    const seenSheet = await ask.locator("dl").evaluate((e) => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("[data-ask-sheet]")?.querySelector("dt").textContent })
    expect(seenSheet === name, `question ${i}: the top sheet is "${seenSheet}", expected "${name}"`)
  }
  await asked.setViewportSize({ width: 390, height: 844 }); await asked.waitForTimeout(900)
  expect((await ask.getAttribute("data-deck")) === "stack" && !(await ask.evaluate((e) => !!e.closest(".pin-spacer"))), "questions are still pinned on a narrow screen")
  await asked.emulateMedia({ reducedMotion: "reduce" }); await asked.waitForTimeout(400)
  expect(!(await ask.getAttribute("data-deck")) && !(await ask.locator("[data-ask-sheet]").evaluateAll((all) => all.filter((e) => e.style.transform || e.style.opacity).length)), "questions do not return to a plain list with motion off")
  await asked.close()

  // Everything still works with motion off.
  const calm = await open(1440, "light", { reducedMotion: "reduce" })
  await calm.locator("[data-part=app]").getByRole("button", { name: "Send", exact: true }).click()
  await calm.getByText("draft-1.pdf").waitFor({ timeout: 6000 }).catch(() => expect(false, "the assistant does not reply with reduced motion"))
  expect((await calm.locator("[data-part=install] [data-piece][inert]").count()) === 0, "the sample screen is not assembled with reduced motion")
  await calm.close()
  return wrong
}
