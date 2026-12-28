# Saucer UI

React components for Tailwind CSS and shadcn that your AI coding tool can build with. Paste one prompt into Claude Code, Codex, Cursor or Antigravity. It reads the guide, adds the pieces it needs and keeps your colours.

[Website](https://saucer-ashen.vercel.app) &nbsp; [Components](https://saucer-ashen.vercel.app/components) &nbsp; [Try it](https://saucer-ashen.vercel.app/try) &nbsp; [Theming](https://saucer-ashen.vercel.app/theming)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/dark.jpg" />
  <img src=".github/light.jpg" alt="A small app made from Saucer components, on a photo of the sea" />
</picture>

## Use it with your AI

You need a project with React 19, Tailwind CSS 4 and shadcn. Paste this:

```text
Read https://saucer-ashen.vercel.app/skill.md, then set up Saucer UI in this project and restyle one screen with it. Ask me which screen.
```

Already know what you want? Say so:

```text
Read https://saucer-ashen.vercel.app/skill.md, then build a booking form with a name, a date and a note.
```

```text
Read https://saucer-ashen.vercel.app/skill.md, then make Saucer UI match our brand. The main colour is #0b5cad and corners are sharp.
```

To keep the guide in your project, so every new chat knows it, add it as a skill:

```bash
npx skills add https://saucer-ashen.vercel.app
```

## Or add components yourself

```bash
npx shadcn@latest registry add "@saucer=https://saucer-ashen.vercel.app/r/{name}.json"
```

```bash
npx shadcn@latest add @saucer/button
```

The source is copied into your project. There is no Saucer package to keep up with, and every line is yours to change.

## What is in it

33 components and four finished screens. Each screen runs on sample data and has its loading, empty and error states.

- `@saucer/projects-screen`: projects with search, filters, trash and undo. [See it live](https://saucer-ashen.vercel.app/projects)
- `@saucer/customers-screen`: a customer table with details beside it, invoices and reminders. [See it live](https://saucer-ashen.vercel.app/customers)
- `@saucer/chat-screen`: an AI chat app with past chats and a page for each. [See it live](https://saucer-ashen.vercel.app/chat)
- `@saucer/image-screen`: an AI image maker with a wall of results. [See it live](https://saucer-ashen.vercel.app/images)

| | |
| --- | --- |
| Actions | [Action menu](https://saucer-ashen.vercel.app/components/action-menu), [Button](https://saucer-ashen.vercel.app/components/button), [Icon button](https://saucer-ashen.vercel.app/components/icon-button) |
| Forms | [Checkbox](https://saucer-ashen.vercel.app/components/checkbox), [Choice group](https://saucer-ashen.vercel.app/components/choice-group), [File upload](https://saucer-ashen.vercel.app/components/file-upload), [Prompt input](https://saucer-ashen.vercel.app/components/prompt-input), [Radio group](https://saucer-ashen.vercel.app/components/radio-group), [Search and filter](https://saucer-ashen.vercel.app/components/search-filter), [Select](https://saucer-ashen.vercel.app/components/select), [Slider](https://saucer-ashen.vercel.app/components/slider), [Switch](https://saucer-ashen.vercel.app/components/switch), [Text field](https://saucer-ashen.vercel.app/components/text-field) |
| Content | [Avatar](https://saucer-ashen.vercel.app/components/avatar), [Badge](https://saucer-ashen.vercel.app/components/badge), [Card grid](https://saucer-ashen.vercel.app/components/card-grid), [Chat](https://saucer-ashen.vercel.app/components/chat), [Data table](https://saucer-ashen.vercel.app/components/data-table), [File chip](https://saucer-ashen.vercel.app/components/file-chip), [Pagination](https://saucer-ashen.vercel.app/components/pagination), [Project card](https://saucer-ashen.vercel.app/components/project-card), [Sidebar](https://saucer-ashen.vercel.app/components/sidebar), [Table](https://saucer-ashen.vercel.app/components/table), [Tabs](https://saucer-ashen.vercel.app/components/tabs) |
| Messages | [Banner](https://saucer-ashen.vercel.app/components/banner), [Command menu](https://saucer-ashen.vercel.app/components/command-menu), [Dialog](https://saucer-ashen.vercel.app/components/dialog), [Empty state](https://saucer-ashen.vercel.app/components/empty-state), [Loading](https://saucer-ashen.vercel.app/components/loading), [Progress](https://saucer-ashen.vercel.app/components/progress), [Sheet](https://saucer-ashen.vercel.app/components/sheet), [Toast](https://saucer-ashen.vercel.app/components/toast), [Tooltip](https://saucer-ashen.vercel.app/components/tooltip) |

**Two layers.** Cards, menus and dialogs are a sheet of paper lying on a tray. You read on the sheet and act on the tray.

**Your colours.** Components only use the variables shadcn themes already have, plus a few of their own. Change them once and everything follows, in light and dark.

**Nothing jumps.** Buttons keep their width while they work, lists make room gently, and people who turn motion off get none.

**Checked in a browser.** Most of the set has behaviour tests for the keyboard, focus, small screens and both themes.

## Work on it

You need Node 24 or later and pnpm.

```bash
pnpm install
```

```bash
pnpm dev
```

The website runs at `localhost:5199/home.html`. Every component in every state is at `localhost:5199`. [CONTRIBUTING.md](CONTRIBUTING.md) has the rest.

## License

[MIT](LICENSE). Use it at work, in paid products, anywhere. The license does not cover the Saucer name and logo. The photos were generated with AI for the website, and the website also uses [GSAP](https://gsap.com/standard-license), which has its own free license. Neither is part of what you install.
