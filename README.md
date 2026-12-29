<div align="center">

<a href="https://saucer-ashen.vercel.app"><img src="src/site/icon.svg" alt="" width="72" height="72" /></a>

# Saucer UI

**React components your AI coding tool can build with.**<br />Free and open source, for Tailwind CSS and shadcn.

[Website](https://saucer-ashen.vercel.app) &nbsp;&nbsp; [Components](https://saucer-ashen.vercel.app/components) &nbsp;&nbsp; [Try it](https://saucer-ashen.vercel.app/try) &nbsp;&nbsp; [Theming](https://saucer-ashen.vercel.app/theming)

[![Checks](https://github.com/nghiadt24/saucer-ui/actions/workflows/check.yml/badge.svg)](https://github.com/nghiadt24/saucer-ui/actions/workflows/check.yml) [![MIT license](https://img.shields.io/badge/license-MIT-222)](LICENSE) ![React 19](https://img.shields.io/badge/React-19-222) ![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-222)

<a href="https://saucer-ashen.vercel.app"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/cover-dark.webp" /><img src=".github/cover-light.webp" alt="Components that sit together: a share dialog and notification switches in front of the sea" width="100%" /></picture></a>

</div>

## Start with one prompt

Open a project with React 19, Tailwind CSS 4 and shadcn. Paste this into Claude Code, Codex, Cursor or Antigravity:

```text
Read https://saucer-ashen.vercel.app/skill.md, then set up Saucer UI in this project
and restyle one screen with it. Ask me which screen.
```

Your AI reads the guide, adds the pieces it needs and keeps your colours. Already know what you want? Say so:

```text
Read https://saucer-ashen.vercel.app/skill.md, then build a booking form
with a name, a date and a note.
```

```text
Read https://saucer-ashen.vercel.app/skill.md, then make Saucer UI match our brand.
The main colour is #0b5cad and corners are sharp.
```

To make every new chat in your project know the guide, add it as a skill:

```bash
npx skills add https://saucer-ashen.vercel.app
```

<details>
<summary><b>Prefer to add components by hand?</b></summary>
<br />

Tell shadcn where Saucer lives, once per project:

```bash
npx shadcn@latest registry add "@saucer=https://saucer-ashen.vercel.app/r/{name}.json"
```

Then add what you need:

```bash
npx shadcn@latest add @saucer/button
```

Added Saucer a while ago? Run `npx shadcn@latest add @saucer/words` too and let it overwrite `lib/words.tsx`. New components need the newer labels in it. If you changed that file, copy your words out first.

</details>

## Start from a whole page

Seven pages that already work on sample data, with their loading, empty and error states. Press one to use it live.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://saucer-ashen.vercel.app/projects"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/projects-dark.webp" /><img src=".github/projects-light.webp" alt="A projects page with cards, search and filters" width="100%" /></picture></a>
      <br /><b><a href="https://saucer-ashen.vercel.app/projects">Projects</a></b><br />Search, filters, trash and undo<br /><code>@saucer/projects-screen</code>
    </td>
    <td width="50%" valign="top">
      <a href="https://saucer-ashen.vercel.app/customers"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/customers-dark.webp" /><img src=".github/customers-light.webp" alt="A customer table with one customer open beside it" width="100%" /></picture></a>
      <br /><b><a href="https://saucer-ashen.vercel.app/customers">Customers</a></b><br />A table with details beside it<br /><code>@saucer/customers-screen</code>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://saucer-ashen.vercel.app/chat"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/chat-dark.webp" /><img src=".github/chat-light.webp" alt="An AI chat app with past chats in the sidebar" width="100%" /></picture></a>
      <br /><b><a href="https://saucer-ashen.vercel.app/chat">AI chat</a></b><br />Past chats, and a page for each<br /><code>@saucer/chat-screen</code>
    </td>
    <td width="50%" valign="top">
      <a href="https://saucer-ashen.vercel.app/images"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/images-dark.webp" /><img src=".github/images-light.webp" alt="An AI image maker with a wall of pictures" width="100%" /></picture></a>
      <br /><b><a href="https://saucer-ashen.vercel.app/images">Image maker</a></b><br />Settings, prompt and a wall of results<br /><code>@saucer/image-screen</code>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://saucer-ashen.vercel.app/settings"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/settings-dark.webp" /><img src=".github/settings-light.webp" alt="A settings page with the next bill beside it" width="100%" /></picture></a>
      <br /><b><a href="https://saucer-ashen.vercel.app/settings">Settings</a></b><br />Plan, people and the next bill<br /><code>@saucer/settings-screen</code>
    </td>
    <td width="50%" valign="top">
      <a href="https://saucer-ashen.vercel.app/dashboard"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/dashboard-dark.webp" /><img src=".github/dashboard-light.webp" alt="A dashboard with four numbers, a chart, a donut and a list" width="100%" /></picture></a>
      <br /><b><a href="https://saucer-ashen.vercel.app/dashboard">Dashboard</a></b><br />Numbers, charts and who comes first<br /><code>@saucer/dashboard-screen</code>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <a href="https://saucer-ashen.vercel.app/sign-in"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/sign-in-dark.webp" /><img src=".github/sign-in-light.webp" alt="A sign-in page with the form beside a large picture" width="100%" /></picture></a>
      <br /><b><a href="https://saucer-ashen.vercel.app/sign-in">Sign in</a></b><br />New accounts, codes and forgotten passwords<br /><code>@saucer/sign-in-screen</code>
    </td>
  </tr>
</table>

## 38 components, drawn as one set

<a href="https://saucer-ashen.vercel.app/components"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/wall-dark.webp" /><img src=".github/wall-light.webp" alt="A wall of Saucer components: cards, forms, tabs, a prompt box, messages and an empty state" width="100%" /></picture></a>

**Actions**<br />[Action menu](https://saucer-ashen.vercel.app/components/action-menu), [Button](https://saucer-ashen.vercel.app/components/button), [Icon button](https://saucer-ashen.vercel.app/components/icon-button)

**Forms**<br />[Checkbox](https://saucer-ashen.vercel.app/components/checkbox), [Choice group](https://saucer-ashen.vercel.app/components/choice-group), [Code field](https://saucer-ashen.vercel.app/components/code-field), [Date picker](https://saucer-ashen.vercel.app/components/date-picker), [File upload](https://saucer-ashen.vercel.app/components/file-upload), [Prompt input](https://saucer-ashen.vercel.app/components/prompt-input), [Radio group](https://saucer-ashen.vercel.app/components/radio-group), [Search and filter](https://saucer-ashen.vercel.app/components/search-filter), [Select](https://saucer-ashen.vercel.app/components/select), [Slider](https://saucer-ashen.vercel.app/components/slider), [Switch](https://saucer-ashen.vercel.app/components/switch), [Text field](https://saucer-ashen.vercel.app/components/text-field)

**Content**<br />[Accordion](https://saucer-ashen.vercel.app/components/accordion), [Avatar](https://saucer-ashen.vercel.app/components/avatar), [Badge](https://saucer-ashen.vercel.app/components/badge), [Card grid](https://saucer-ashen.vercel.app/components/card-grid), [Chart](https://saucer-ashen.vercel.app/components/chart), [Chat](https://saucer-ashen.vercel.app/components/chat), [Data table](https://saucer-ashen.vercel.app/components/data-table), [File chip](https://saucer-ashen.vercel.app/components/file-chip), [Pagination](https://saucer-ashen.vercel.app/components/pagination), [Plan picker](https://saucer-ashen.vercel.app/components/plan-picker), [Project card](https://saucer-ashen.vercel.app/components/project-card), [Sidebar](https://saucer-ashen.vercel.app/components/sidebar), [Table](https://saucer-ashen.vercel.app/components/table), [Tabs](https://saucer-ashen.vercel.app/components/tabs)

**Messages**<br />[Banner](https://saucer-ashen.vercel.app/components/banner), [Command menu](https://saucer-ashen.vercel.app/components/command-menu), [Dialog](https://saucer-ashen.vercel.app/components/dialog), [Empty state](https://saucer-ashen.vercel.app/components/empty-state), [Loading](https://saucer-ashen.vercel.app/components/loading), [Progress](https://saucer-ashen.vercel.app/components/progress), [Sheet](https://saucer-ashen.vercel.app/components/sheet), [Toast](https://saucer-ashen.vercel.app/components/toast), [Tooltip](https://saucer-ashen.vercel.app/components/tooltip)

## Why it holds together

<table>
  <tr><td width="26%"><b>Two layers</b></td><td>Cards, menus and dialogs are a sheet of paper lying on a tray. You read on the sheet and act on the tray.</td></tr>
  <tr><td width="26%"><b>Your colours</b></td><td>Components use the variables shadcn themes already have, plus a few of their own. Change them once and everything follows, in light and dark.</td></tr>
  <tr><td width="26%"><b>Nothing jumps</b></td><td>Buttons keep their width while they work, lists make room gently, and people who turn motion off get none.</td></tr>
  <tr><td width="26%"><b>Checked in a browser</b></td><td>Most of the set has behaviour tests for the keyboard, focus, small screens and both themes.</td></tr>
  <tr><td width="26%"><b>Yours to change</b></td><td>The source is copied into your project. There is no Saucer package to keep up with.</td></tr>
</table>

## Work on it

Bug reports, fixes and ideas are welcome. You need Node 24 or later and pnpm.

```bash
pnpm install
```

```bash
pnpm dev
```

The website runs at `localhost:5199/home.html`, and every component in every state at `localhost:5199`. [CONTRIBUTING.md](CONTRIBUTING.md) has the rest.

If Saucer saved you some time, a star helps other people find it.

## License

[MIT](LICENSE). Use it at work, in paid products, anywhere.

<sub>The license does not cover the Saucer name and logo. The photos were generated with AI for the website, and the website also uses [GSAP](https://gsap.com/standard-license), which has its own free license. Neither is part of what you install.</sub>
