// The sign-in screen: mistakes, a wrong pair, other ways in, a new account with a code, a forgotten password, old links, no connection, leaving while waiting, few options.
const wait = (ms) => new Promise((done) => setTimeout(done, ms))

export async function test(browser, url) {
  const bad = []
  const base = url.replace(/#.*/, "")
  // Each situation opens its own page, so run only once.
  if (!url.includes("/signIn/light")) return bad
  const run = async (name, width, option, body) => {
    const page = await browser.newPage({ viewport: { width, height: 860 }, locale: "en-US" })
    page.setDefaultTimeout(6000)
    page.on("pageerror", (e) => bad.push(`${name} ${width}: ${e.message}`))
    page.on("console", (m) => m.type() === "error" && bad.push(`${name} ${width}: ${m.text().slice(0, 200)}`))
    const ok = (yes, what) => yes || bad.push(`${name} ${width}: ${what}`)
    const press = (label) => page.getByRole("button", { name: label, exact: true }), title = (text) => page.getByRole("heading", { level: 1, name: text }).waitFor()
    const main = page.locator("button[type=submit]"), email = page.getByLabel("Email"), password = page.getByLabel(/^(New p|P)assword$/), focused = () => page.evaluate(() => document.activeElement?.getAttribute("name"))
    try {
      await page.goto(`${base}#sign-in-screen/${option}/light`, { timeout: 30000 })
      await page.getByRole("heading", { level: 1 }).waitFor()
      await body({ page, ok, press, title, main, email, password, focused })
      ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "horizontal overflow")
    } catch (e) { bad.push(`${name} ${width}: ${e.message.split("\n").slice(0, 3).join(" ")}`) }
    await page.close()
  }
  const jobs = []
  const add = (...given) => jobs.push(() => run(...given))

  for (const width of [1440, 320]) add("signing in", width, "signIn", async ({ page, ok, press, title, main, email, password, focused }) => {
    ok((await email.getAttribute("autocomplete")) === "username" && (await password.getAttribute("autocomplete")) === "current-password", "a password manager cannot fill this in")
    await main.click(); await page.getByText("Enter an email like").waitFor(); await page.getByText("Enter your password.").waitFor(); await wait(50); ok((await focused()) === "email", "the cursor is not in the first wrong field")
    await email.fill(" mia@example.com "); await password.fill("wrong"); await page.keyboard.press("Enter")
    await page.getByText("don't match").waitFor(); await wait(400); ok((await focused()) === "password" && (await password.inputValue()) === "wrong", "what was typed is gone")
    await press("Show password").click(); ok((await password.getAttribute("type")) === "text", "the password stays hidden")
    await press("Google").click(); await wait(100); ok(await press("Google").isDisabled(), "nothing says that Google is opening"); await wait(700); ok(await press("Google").isEnabled() && !(await page.getByRole("status").innerText()), "closing the Google window leaves something behind")
    await press("GitHub").click(); await page.getByText("GitHub is not answering").waitFor()
    await press("Forgot your password?").click(); await title("Forgot your password?"); await wait(350); ok((await focused()) === "email" && (await email.inputValue()).includes("mia@example.com"), "the email is not kept")
    await main.click(); await title("Check your email"); await page.getByText("If mia@example.com has an account").waitFor(); ok(await page.getByRole("button", { name: /Send again in/ }).isDisabled(), "another email can be sent at once")
    await press("Back").click(); await title("Welcome back"); await password.fill("right"); await main.click(); await page.getByText("In as mia@example.com").waitFor()
  })
  for (const width of [1440, 390]) add("a new account", width, "signIn", async ({ page, ok, title, main, email, password, focused }) => {
    await email.fill("mia@example.com"); await page.getByRole("tab", { name: "Sign in" }).focus(); await page.keyboard.press("ArrowRight"); await title("Create your account"); await wait(400)
    ok(await page.evaluate(() => document.activeElement?.getAttribute("role") === "tab"), "the arrow keys lose their place in the tabs"); ok((await email.inputValue()) === "mia@example.com", "the email is not kept")
    ok((await password.getAttribute("autocomplete")) === "new-password", "a password manager does not offer a new one")
    await page.getByLabel("Name", { exact: true }).fill("Mia"); await password.fill("short")
    const at = async () => (await main.boundingBox()).y - (await page.locator("form").boundingBox()).y, before = await at()
    await main.click(); await page.getByText("Use at least 8").waitFor(); await wait(400); ok(Math.abs((await at()) - before) <= 4, "the button moves with an error")
    await password.fill("long enough"); await main.dblclick(); await title("Check your email"); await wait(400); ok((await focused()) === "code", "the cursor is not in the code")
    await page.keyboard.type("111111"); await page.getByText("isn't right").waitFor(); await page.keyboard.type("000000"); await page.getByText("has expired").waitFor()
    await main.click(); await wait(900); ok((await focused()) === "code", "the cursor leaves the code after pressing the button"); await page.keyboard.type("123456"); await page.getByText("In as mia@example.com").waitFor()
  })
  add("back from the code", 1440, "signUp", async ({ page, ok, press, title, main, email, password }) => {
    await page.getByLabel("Name", { exact: true }).fill("Mia"); await email.fill("mia@example.cm"); await password.fill("long enough"); await main.click(); await title("Check your email")
    await press("Back").click(); await title("Create your account"); ok((await email.inputValue()) === "mia@example.cm" && (await page.getByLabel("Name", { exact: true }).inputValue()) === "Mia", "a typo in the email means typing everything again")
  })
  add("leaving while waiting", 1440, "signIn", async ({ page, ok, press, title, main, email, password }) => {
    await email.fill("mia@example.com"); await password.fill("wrong"); await main.click(); await press("Forgot your password?").click(); await title("Forgot your password?"); await wait(900)
    ok(!(await page.getByText("don't match").count()) && (await main.isEnabled()), "a late answer shows up on another step")
  })
  add("a new password", 1440, "reset", async ({ page, ok, main, password }) => {
    ok((await page.locator("input[autocomplete=username]").inputValue()) === "mia.alvarez@example.com", "a password manager cannot tell whose password this is")
    await password.fill("short"); await main.click(); await page.getByText("Use at least 8").waitFor(); await password.fill("long enough"); await main.click(); await page.getByText("In as you").waitFor()
  })
  add("an old link", 390, "expired", async ({ page, title, main, email }) => { await page.getByText("used already").waitFor(); await email.fill("mia@example.com"); await main.click(); await title("Check your email") })
  add("no connection", 390, "offline", async ({ page, ok, main, email, password }) => {
    await email.fill("mia@example.com"); await password.fill("right one"); await main.click(); await page.getByText("Check your connection").waitFor(); ok((await password.inputValue()) === "right one" && (await main.isEnabled()), "cannot simply try again")
  })
  add("few options", 1440, "plain", async ({ page, ok }) => {
    ok(!(await page.getByRole("tab").count()), "tabs with nothing to choose"); ok(!(await page.getByText("Quên mật khẩu").count()), "a link that cannot work"); ok((await page.getByRole("button", { name: "Google" }).count()) === 1, "the other way in is missing")
  })
  await Promise.all(jobs.slice(0, 5).map((job) => job())); await Promise.all(jobs.slice(5).map((job) => job()))
  return bad
}
