// Test the AI chat screen: switch chats while the AI is answering, keep drafts, failed send, delete the open chat, go back to the right card.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  if (!url.includes("/full/light")) return bad
  const base = url.replace(/#.*/, "")
  const run = async (name, width, hash, body) => {
    const page = await browser.newPage({ viewport: { width, height: 860 } })
    page.setDefaultTimeout(9000)
    page.on("pageerror", (e) => bad.push(`${name} ${width}: ${e.message}`))
    const ok = (yes, what) => yes || bad.push(`${name} ${width}: ${what}`)
    const box = page.locator("textarea:visible").first()
    const back = async () => { await page.getByRole("button", { name: "All chats" }).click(); await page.getByRole("heading", { name: "What are we doing today?" }).waitFor(); await wait(400) }
    const t = {
      page, ok, box, back,
      pane: page.locator("[data-pane]:not([inert])"),
      say: (text) => page.getByText(text).locator("visible=true").first().waitFor(),
      open: async (title) => { await page.getByRole("button", { name: new RegExp(`^Open ${title}`) }).click(); await wait(450) },
      ask: async (text) => { await box.fill(text); await box.press("Enter") },
    }
    try {
      await page.goto(`${base}#chat-screen/${hash}/light`, { timeout: 30000 })
      await page.locator("[data-state]").waitFor(); await wait(500)
      await body(t)
      ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "horizontal overflow")
    } catch (e) { bad.push(`${name} ${width}: ${e.message.split("\n").slice(0, 3).join(" ")}`) }
    await page.close()
  }
  const both = (name, body) => Promise.all([1440, 390].map((w) => run(name, w, "full", body)))
  await both("switch chats", async ({ page, ok, box, back, open, say, ask }) => {
    await box.fill("home page idea")
    await open("A function that strips accents"); await say("Write a function that strips")
    ok((await box.inputValue()) === "", "the home page draft leaked into the chat")
    await box.fill("half typed line"); await back()
    ok((await box.inputValue()) === "home page idea", "going back lost the home page draft")
    ok(await page.evaluate(() => document.activeElement?.getAttribute("data-card") === "slug"), "going back did not focus the card just opened")
    await open("Reply to a customer asking for an exchange"); await say("Say sorry first")
    ok((await box.inputValue()) === "", "the draft leaked into another chat")
    // Send and leave right away: that chat must still finish answering without pulling the user back.
    await ask("What if customers ask too much?"); await say("Reading the request"); await back()
    await page.getByRole("button", { name: "Open Reply to a customer asking for an exchange, Answering" }).waitFor()
    await open("A function that strips accents")
    ok((await box.inputValue()) === "half typed line", "coming back lost the draft")
    await wait(4500)
    ok(await page.getByRole("heading", { name: "A function that strips accents", exact: true }).isVisible(), "got pulled over when the other chat finished")
    await back(); await page.getByRole("button", { name: "Open Reply to a customer asking for an exchange, New answer" }).click(); await say("Put them on the product page")
    await back(); await page.getByRole("button", { name: "Open Reply to a customer asking for an exchange", exact: true }).waitFor()
  })
  await both("new question, many results, rename, delete", async ({ page, ok, pane, box, back, say, ask }) => {
    // Pressing Enter twice in a row must create only one chat.
    await box.fill("Write a meeting email"); await box.press("Enter"); await box.press("Enter"); await say("I kept it short")
    ok((await pane.getByRole("heading", { name: "Write a meeting email" }).count()) === 1, "the question shows twice")
    await pane.getByRole("button", { name: "Download" }).waitFor()
    ok(!(await page.getByRole("button", { name: "Made here" }).count()), "a jump button with only one result")
    await wait(300); await ask("Make it shorter"); await pane.getByRole("button", { name: "Download" }).nth(1).waitFor(); await wait(500)
    await page.getByRole("button", { name: "Made here" }).click(); await page.getByRole("menuitem", { name: "Year-end meeting email" }).click(); await wait(1000)
    ok(await pane.getByRole("heading", { name: "Write a meeting email" }).evaluate((e) => { const y = e.getBoundingClientRect().top; return y > 60 && y < 400 }), "picking a made item did not scroll to it")
    await pane.getByRole("button", { name: "Download" }).first().click(); await say("Downloaded Year-end meeting email")
    await page.getByRole("button", { name: "Actions for Write a meeting email" }).locator("visible=true").click()
    await page.getByRole("menuitem", { name: "Rename" }).click()
    const form = page.getByRole("dialog", { name: "Rename chat" })
    await form.getByLabel("Name").fill("Invite note"); await form.getByRole("button", { name: "Save" }).click(); await form.waitFor({ state: "detached" })
    await page.getByRole("heading", { name: "Invite note" }).first().waitFor()
    await back(); ok((await page.getByRole("button", { name: /^Open Invite note/ }).count()) === 1, "one chat has several cards")
    ok((await box.inputValue()) === "", "the home page still has the old text after sending")
    await page.getByRole("button", { name: /^Open Invite note/ }).click(); await wait(450)
    await page.getByRole("button", { name: "Actions for Invite note" }).locator("visible=true").click()
    await page.getByRole("menuitem", { name: "Delete" }).click(); await page.getByRole("menuitem", { name: "Delete", exact: true }).click()
    await say("Chat deleted"); await say("What are we doing today?"); await wait(400)
    ok(!(await page.getByText("Invite note", { exact: true }).count()), "deleted but the name is still there")
    ok(await page.evaluate(() => document.activeElement !== document.body), "focus was lost after deleting")
  })
  await Promise.all([
    run("find and show more", 1440, "full", async ({ page, ok, say, back }) => {
      ok((await page.locator("[data-card]").count()) === 12, "the home page does not stop at 12 chats")
      await page.getByRole("button", { name: "Show more" }).click(); await wait(300)
      ok(await page.locator("li:has([data-card=rooms])").evaluate((li) => li.querySelector("h3").getBoundingClientRect().right <= [...li.querySelectorAll("button")].at(-1).getBoundingClientRect().left), "a long name covers the three-dot button")
      ok((await page.locator("[data-card]").count()) === 14, "show more did not show every chat")
      ok(await page.evaluate(() => document.activeElement?.getAttribute("data-card") === "gifts"), "after show more, focus is not on the new card")
      await page.keyboard.press("Meta+k"); await page.getByRole("combobox").last().fill("cafe"); await page.keyboard.press("Enter")
      await say("There are two main charges"); await wait(450); await back()
    }),
    run("offline", 1440, "offline", async ({ page, ok, box, pane, ask, say, open, back }) => {
      await ask("Schedule next week"); await page.getByRole("alert").waitFor()
      ok((await box.inputValue()) === "Schedule next week", "a failed send lost the text")
      ok(!(await page.locator("[data-card]").count()), "a failed send still added a chat to history")
      await page.getByRole("alert").getByRole("button", { name: "Try again" }).click()
      await pane.getByRole("heading", { name: "Schedule next week" }).waitFor(); await wait(450); await back()
      ok((await box.inputValue()) === "", "the text stays in the box after resending")
      await say("Chats didn't load"); await page.getByRole("button", { name: "Try again" }).click()
      await open("Explain taxes for a small café"); await say("This chat didn't load")
      await page.evaluate(() => { document.body.dataset.trips = "" })
      await pane.getByRole("button", { name: "Try again" }).click(); await say("There are two main charges")
      ok((await page.evaluate(() => document.body.dataset.trips.match(/load-/g).length)) === 1, "trying again fetches the chat twice")
    }),
    run("out of quota", 1440, "no-quota", async ({ ok, box, say, open }) => {
      ok(await box.isDisabled(), "can still type with no quota")
      await open("A function that strips accents"); await say("Split the accents off")
    }),
    run("slow, text only", 1440, "slow", async ({ page, ok, box, pane, ask, say }) => {
      ok(!(await page.getByRole("button", { name: "Attach files" }).count()), "a text only model still offers files")
      await ask("Plan the party"); await page.getByRole("button", { name: "Stop" }).locator("visible=true").click(); await wait(2300)
      ok((await box.inputValue()) === "Plan the party", "stopping before it was sent lost the text")
      ok(!(await page.getByRole("alert").locator("visible=true").count()), "stopping shows an error")
      await box.press("Enter"); await pane.getByRole("heading", { name: "Plan the party" }).waitFor(); await wait(500)
      ok(await page.evaluate(() => document.activeElement?.tagName === "TEXTAREA"), "after sending from the home page the caret is not in the composer")
      await say("Start with what customers ask most"); await pane.getByRole("button", { name: "Answer again" }).waitFor()
      await wait(3000); await ask("And then?"); await page.getByRole("button", { name: "Stop" }).locator("visible=true").click()
      ok((await box.inputValue()) === "And then?", "stopping inside a chat lost the text")
    }),
    run("dead link", 390, "gone", async ({ page, ok, say }) => {
      await say("This chat is gone")
      ok(await page.evaluate(() => document.activeElement === document.body), "opening by link stole focus")
      await page.getByRole("button", { name: "New chat" }).click(); await say("What are we doing today?")
    }),
  ])
  return bad
}
