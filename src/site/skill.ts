import { catalog } from "./catalog"
import { pages } from "./docs/pages"
import { screens } from "./docs/screens"
import { brand, origin, register } from "./seo"

export const skillAbout = `Use when building, restyling or theming React screens with ${brand}, a set of components for Tailwind CSS 4 and shadcn. Covers setup, picking a component, the two-layer layout, brand colours and checks.`

/** Guide for coding tools: Claude Code, Codex, Cursor, Antigravity. One shared file, generated from the catalog so it stays in step with the kit. */
export const skill = () => `---
name: saucer-ui
description: ${skillAbout}
---

# ${brand}

${catalog.length} free, open source React components for Tailwind CSS 4 and shadcn, drawn as one set. The source is copied into the project, so read it, use it and change it like the project's own code.

## 1. Look at the project first

- It needs React 19, Tailwind CSS 4 and a \`components.json\`. If React or Tailwind is older, say so and stop. Do not upgrade them unasked.
- Read the global CSS file for the colours, corners and font already in use. Keep them unless the user asks for a new look.
- If that file says \`--font-sans: var(--font-sans)\`, which some versions of shadcn init leave in Next.js, it points at itself and the text falls back to a serif. Point it at the real font.
- Use the import alias from \`components.json\`. Examples here use \`@/\`.

No \`components.json\`? Set up shadcn first, with the user's agreement because it edits their CSS file:

1. In a Vite project add the alias before anything else, or the next step stops. Put \`"paths": { "@/*": ["./src/*"] }\` in \`compilerOptions\` of both \`tsconfig.json\` and \`tsconfig.app.json\`, and \`resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } }\` in \`vite.config.ts\`. Next.js has it already.
2. \`npx shadcn@latest init -b base -t vite -d\`, or \`-t next\`.
3. Undo what it changed in their look. It sets \`--font-sans\` to Geist and \`--primary\` to near black: put their colours back, set \`--font-sans\` to the font the page used before, also when that was a plain \`font-family\` on \`body\`, and remove the font package if nothing uses it. It also leaves a \`components/ui/button.tsx\` that Saucer does not need.

## 2. Add only what the screen needs

Once per project:

\`\`\`bash
${register}
\`\`\`

Then name every component the screen uses in one command:

\`\`\`bash
npx shadcn@latest add @saucer/button @saucer/text-field
\`\`\`

- This edits the global CSS file too: it adds variables for shadows, motion, corners and states, and leaves existing colours alone. Look at the diff for two things. \`--signal\` is blue, for ticks and focus: section 5 says how to match it to the brand. The \`corner-shape\` rule softens every rounded corner in the app: remove it if only the new parts should change.
- Files land in \`components/<name>/<name>.tsx\`, and shared helpers in \`lib\`. They do not replace files in \`components/ui\`.
- If the CLI asks to overwrite a file, such as \`lib/utils.ts\`, keep the user's version. Never pass \`--overwrite\` without asking.
- One exception: \`lib/words.tsx\` grows with every new component. If the project has an older copy, add the entries it lacks from ${origin}/r/words.json, in \`en\` and \`vi\`, and keep the words they changed. Without them the new component does not build.
- In the Next.js App Router, a page that keeps state needs \`"use client"\`. Saucer files already have it.
- Read the installed file before using it. Its exported types are the truth about props.

## 3. Pick the component

Open the guide of each one you use. It has working code, props and keyboard notes.

| Component | Good for | Guide |
| --- | --- | --- |
${catalog.map((c) => `| \`@saucer/${c.id}\` | ${(pages[c.id].use?.[0] ?? pages[c.id].lead).replaceAll("|", "\\|")} | ${origin}/components/${c.id}.md |`).join("\n")}

A long note is \`text-field\` with \`multiline\`.

### Whole screens

If the user wants one of these, start from it and change it. Each has loading, empty and error states, works on a phone and runs on sample data. Read its guide first: it has every prop and, for customers, chat, settings, dashboard and sign-in, a whole page connected to a server. Render the page file, then replace the sample data hook with the project's own data and requests.

| Screen | What it does | Render first | Replace | Guide | Live |
| --- | --- | --- | --- | --- | --- |
${screens.map((s) => `| \`@saucer/${s.id}\` | ${s.does} | \`${s.page}\` | \`${s.demo}\` | ${origin}/screens/${s.id}.md | ${origin}${s.live} |`).join("\n")}

They land in \`components/<screen>/\`. All but the projects screen fill the height of their container.

## 4. Compose with two layers

A card, form or panel is a sheet lying on a tray. People read on the sheet and act on the tray.

Use \`<form>\` as the outer element when it sends something.

\`\`\`tsx
<section className="rounded-tray border bg-muted p-1 shadow-2">
  <div className="flex flex-col gap-4 rounded-field bg-card p-5 text-card-foreground shadow-1">
    <h2 className="text-lg font-semibold tracking-tight">Book a room</h2>
    {/* fields and text */}
  </div>
  <div className="flex items-center justify-end gap-2 p-2">
    {/* links and side actions first, main button last */}
  </div>
</section>
\`\`\`

- No buttons and no side note? Drop the tray and use one sheet: \`rounded-field border bg-card p-5 shadow-1\`.
- One solid button per block: \`<Button tone="solid">\`. The others stay plain.
- Dialog, Sheet, Banner, Table, Data table, File upload, Prompt input, Command menu, Action menu, Accordion, Select, Date picker, Chart, Plan picker and Toast already have their layers. Do not wrap them again.
- Sidebar and Chat fill their parent, so give that parent a height such as \`h-dvh\`.
- If the app has global keyboard shortcuts, make them ignore inputs and \`[role=combobox]\`, \`[role=listbox]\`, \`[role=menu]\`, \`[role=checkbox]\`, \`[role=radio]\` and \`[role=switch]\`.
- Keep one Command menu per page, near the root of the app.
- Do not put a tray inside a tray. Use space or a thin line between groups.
- Keep the layout still when something loads, fails or opens. If a Text field can show an error, give it a \`hint\`: the error then takes the place of the hint. When restyling a form that has no hints, do not invent one. The error then opens below the field.
- Select has no visible label of its own, \`label\` is only for screen readers. Put the name beside it: \`<div className="flex items-center justify-between gap-4"><label htmlFor="room" className="font-medium">Room</label><Select id="room" label="Room" className="border bg-muted" … /></div>\`. The border and \`bg-muted\` make it match a Text field. Text field, Checkbox and Radio group do show theirs. Date picker works like Select here.
- Date picker speaks in text like \`"2027-01-05"\`, and \`DateRangePicker\` from the same file in \`{ from, to }\`. Send that text to the server as it is. \`new Date("2027-01-05")\` is midnight UTC, which is the day before in America.
- Chart, \`DonutChart\` and \`StatChart\` come from one file, \`@/components/chart/chart\`. They need no chart library. Do not give each series a colour: one is blue, the rest are grey on purpose. From a server component, pass \`format\` as options, \`{ style: "currency", currency: "USD" }\`, because a function cannot cross to the browser.
- Plan picker shows prices exactly as you write them, so format the money first and take the real prices from the project. Never invent a discount, a crossed-out price or a countdown. \`onChoose\` gives you the plan id and \`"month"\` or \`"year"\`: send those, and let the server look up the amount.
- An error about one field goes in that field's \`error\`. An error about the whole form is a line at the bottom of the sheet: \`<p role="alert" className="text-sm text-destructive">\`. Success is a toast. It is read out to screen readers and closes by itself after 4 seconds. If a test or a person relies on a line that stays, keep that line.
- A Button with \`busy\` shows a spinner in place of its text and cannot be pressed twice. There is no need for a "Saving…" text.
- Toast needs its provider once, around the app: \`<Toaster>\` from \`@/components/toast/toast\`. Then call \`const toast = useToast()\`.

## 5. Make it theirs

Change variables in the global CSS file first. Edit component files only for what a variable cannot do.

| To change | Set |
| --- | --- |
| Main button | \`--primary\`, \`--primary-foreground\`, \`--primary-hover\` |
| Ticks, switches, counters and focus | \`--signal\`, \`--signal-foreground\`, \`--signal-ink\`, \`--ring\` |
| Corners of buttons and fields | \`--corner-control\`, 12px at the start |
| Corners of ticks, menu rows and other small things | \`--radius\`, the shadcn one |
| Corners of sheets, trays follow | \`--corner-field\`, 20px at the start |
| Edges of empty checkboxes, radios and switches | \`--input\`. The shadcn one is very pale, 3 to 1 with \`--card\` is easier to see |
| Surfaces and lines | \`--background\`, \`--card\`, \`--muted\`, \`--border\` |

From one brand colour, work in OKLCH and keep its hue. Do this for \`:root\` and again for \`.dark\`:

1. \`--primary\` is the brand colour. Move only its lightness, as little as you can, until it has a contrast of 3 to 1 with \`--card\`. In \`.dark\` that usually means lighter.
2. \`--primary-foreground\` is \`oklch(0.985 0 0)\` or \`oklch(0.205 0 0)\`, whichever reaches 4.5 to 1.
3. \`--primary-hover\` is worked out from \`--primary\` when you install. Keep that if its text still reaches 4.5 to 1. If not, set it to \`--primary\` with its lightness moved by 0.07, away from the lightness of its text.
4. \`--signal\` and \`--ring\` are the brand colour at 3 to 1 with \`--background\`, \`--card\` and \`--muted\`.
5. \`--signal-ink\` is the same hue used as text, so it needs 4.5 to 1 with those three and \`--accent\`.

Calculate the contrast, do not guess it. A person can also do this at ${origin}/theming and paste the result to you.

Dark colours apply inside \`class="dark"\`. To follow the system, in Next.js use \`next-themes\` with \`attribute="class"\`. Elsewhere put this in the \`<head>\`, before the app, so the page never flashes, and add \`:root { color-scheme: light } .dark { color-scheme: dark }\` to the CSS:

\`\`\`html
<script>
  const dark = matchMedia("(prefers-color-scheme: dark)")
  const apply = () => document.documentElement.classList.toggle("dark", dark.matches)
  apply()
  dark.addEventListener("change", apply)
</script>
\`\`\`

- \`npx shadcn@latest add @saucer/theme\` brings the greys and typeface of the ${brand} site. It replaces the project's own, so ask first.
- Use these names in classes (\`bg-card\`, \`text-muted-foreground\`, \`rounded-field\`), never raw colours.

## 6. When you restyle a screen that exists

1. List what it does now: data, validation, loading, errors, links, analytics, test ids.
2. Swap the look and keep that list working. Do not change routes, requests or wording unless asked. Where section 4 and the old screen disagree, such as the order of the buttons, the new layout wins, and you tell the user what moved.
3. Saucer fields hand you values, not events: \`onValueChange={(value) => …}\`. Check each handler you move.
   - Button is \`type="button"\` unless you say otherwise. Give the one that sends a form \`type="submit"\`.
   - Select is a button with a list, not a native \`<select>\`. Check global keyboard shortcuts, see section 4.
   - Fields take \`name\`, \`id\` and \`data-testid\`. On Select, Date picker and Checkbox they are not on a native control, so a test that calls \`selectOption\` has to press and pick instead. Tell the user.
4. Do one screen, show it, then carry on with the rest.

## 7. Before you say it is done

- Run the project's type check and build. In a Vite project the root \`tsconfig.json\` may check nothing, so use \`npx tsc -b\`. If it has a lint command, run that too.
- Look at the screen in light and dark, and at 390px wide. Nothing should scroll sideways.
- Go through it with the keyboard only.
- Tell the user which components were added and which files changed.

Everything is under the MIT license: ${origin}/license.txt
`
