// File upload in the live box at the top: add, drop, reject, fail and retry, remove, focus.
import { readFileSync } from "node:fs"

const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const photo = readFileSync(new URL("../src/site/photos/cups.webp", import.meta.url))
const file = (name, mimeType = "application/pdf", buffer = Buffer.from("a")) => ({ name, mimeType, buffer })

export async function test(browser, url) {
  const bad = []
  const run = async (width) => {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    page.setDefaultTimeout(6000)
    page.on("pageerror", (e) => bad.push(`${width}: ${e.message}`))
    const ok = (yes, what) => yes || bad.push(`${width}: ${what}`)
    try {
      await page.goto(url, { timeout: 30000 })
      const live = page.locator("[data-state]").first()
      await live.waitFor()
      const input = live.locator("input[type=file]")
      const drops = live.getByRole("button", { name: /^Remove / })
      const count = async (n, what) => { for (let i = 0; i < 40; i++) { if ((await live.locator("li:not([inert]) [data-remove]").count()) === n) return; await wait(50) } bad.push(`${width}: ${what}, ${await drops.count()} left`) }
      const fire = (type, list, where = "[data-zone]") => page.evaluate(([type, list, where]) => {
        const data = new DataTransfer()
        list.forEach(([name, mime]) => data.items.add(new File(["a"], name, { type: mime })))
        const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data })
        document.querySelector("[data-state]").querySelector(where)?.dispatchEvent(event) ?? document.body.dispatchEvent(event)
        return event.defaultPrevented
      }, [type, list, where])

      // Drag in, then drag out
      await fire("dragover", [["a.pdf", "application/pdf"]])
      ok(await live.getByText("Let go to add them").first().isVisible().catch(() => false), "dragging over shows nothing")
      await fire("dragleave", [["a.pdf", "application/pdf"]])
      await wait(100)
      ok(!(await live.getByText("Let go to add them").count()), "the message stays after dragging out")
      ok(await fire("drop", [["a.pdf", "application/pdf"]], ".missing"), "a drop outside makes the browser open the file")

      // A good file is still taken when dropped together with a bad one
      await fire("drop", [["good.pdf", "application/pdf"], ["bad.exe", "application/x-msdownload"]])
      await live.getByText("bad.exe isn't a file type you can add here.").waitFor()
      await count(1, "dropping a good and a bad file together")

      // Fail, then retry
      await input.setInputFiles([file("fail-net.pdf"), file("pic.webp", "image/webp", photo)])
      await count(3, "adding two files")
      await live.getByText("bad.exe").waitFor({ state: "hidden", timeout: 1500 }).catch(() => bad.push(`${width}: the old rejection does not go away`))
      const retry = live.getByRole("button", { name: /^Try again/ }).first()
      await retry.waitFor()
      await live.getByText("1 failed", { exact: true }).waitFor()
      await retry.focus()
      await page.keyboard.press("Enter")
      ok((await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))) === "Remove fail-net.pdf", "focus is lost after pressing retry")
      await live.getByRole("status").getByText("3 of 3 uploaded").waitFor({ state: "attached", timeout: 15000 })

      // Removing by keyboard moves focus to the next file, or to the choose button when none is left
      const spot = () => page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent ?? "")
      await live.getByRole("button", { name: "Remove fail-net.pdf" }).focus()
      await page.keyboard.press("Enter")
      await count(2, "removing one file")
      ok((await spot()) === "Remove pic.webp", `after removing, focus is on "${await spot()}"`)
      await page.keyboard.press("Enter")
      await count(1, "removing the second file")
      ok((await spot()) === "Remove good.pdf", `after removing the last in the list, focus is on "${await spot()}"`)
      await page.keyboard.press("Enter")
      await count(0, "removing the last file")
      ok(/Choose files|Add files|Drop files/.test(await spot()), `no files left, focus is on "${await spot()}"`)
      await wait(600)
      ok(!(await drops.count()), "removed files are still in the page")

      // Pick the file just removed again, then add too many
      await input.setInputFiles([file("good.pdf")])
      await count(1, "picking the removed file again")
      await input.setInputFiles(Array.from({ length: 14 }, (_, i) => file(`doc-${i}.pdf`)))
      await live.getByText("You can add 12 at most.").waitFor()
      await count(12, "too many files")
      await live.getByText("doc-10", { exact: true }).waitFor()
      const seen = () => live.locator("li:not([inert])").last().evaluate((e) => { const a = e.getBoundingClientRect(), b = e.parentElement.getBoundingClientRect(); return a.bottom <= b.bottom + 6 })
      for (let i = 0; i < 40 && !(await seen()); i++) await wait(50)
      ok(await seen(), "the new files are out of view after adding many")
      ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "horizontal overflow")
    } catch (e) { bad.push(`${width}: ${e.message.split("\n")[0]}`) }
    await page.close()
  }
  await Promise.all([1440, 390].map(run))
  return bad
}
