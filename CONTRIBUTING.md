# Contributing

Bug reports, fixes and ideas are welcome. For a new component or a visible change, open an issue first so we can agree on it before you spend time.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/components/<id>` | One component, and `<id>.states.tsx` with every state the preview shows |
| `src/blocks` | Finished screens built from the components |
| `src/styles/tokens.css` | Every colour, corner and shadow, in light and dark |
| `src/drafts` | Your unfinished ideas, `<id>/a.tsx` to `c.tsx` with one `states.tsx`. The preview shows them, git ignores them |
| `src/site` | The website, the docs and the guide AI tools read (`skill.ts`) |
| `index.html` | The one HTML file. Every website page is made from it, and `src/site/shell.ts` lists them |
| `scripts` | Checks, tests, the registry and the site build |

## House rules

`pnpm check` enforces most of these.

- Colours, corners and shadows come from tokens. No hex values, no Tailwind palette colours, no `dark:`.
- A raised block is a `bg-card` sheet on a `bg-muted` tray. A tooltip is one sheet.
- Anything that moves also has a `motion-reduce:` version. Nothing on the page jumps when a state changes.
- `rounded-full` is for radios only.
- Built-in words live in `src/lib/words.tsx`, so people can translate them.
- Everything works from the keyboard. Enter must not submit while someone is still composing a character.

## Before you open a pull request

```bash
pnpm typecheck
```

```bash
pnpm check
```

Install the test browser once, then test the component you changed:

```bash
pnpm exec playwright install chromium
```

```bash
pnpm shots dialog
```

This opens the component in a real browser, tries its behaviour and leaves screenshots in `.shots`. Look at them. Use `pnpm shots` for everything. The tests measure motion, so run them on a quiet machine, and rerun a timing failure on its own before you trust it.

If you changed the website or the registry:

```bash
pnpm build:site
```

```bash
pnpm live
```

## Changing how it looks

The pictures on the home page and in the README are taken from the real thing. Take them again after a visible change. Both need `cwebp`.

```bash
pnpm covers
```

```bash
pnpm readme
```

## Changing props

Update the page in `src/site/docs/pages.ts` too. The check fails when the docs and the types disagree. If a change affects how an AI should use the set, update `src/site/skill.ts`.
