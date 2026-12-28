# Saucer UI

This is the source of Saucer UI. If you came to use it in another project, read https://saucer-ashen.vercel.app/skill.md instead.

Read [CONTRIBUTING.md](CONTRIBUTING.md) before you change anything. In short:

- Style with tokens from `src/styles/tokens.css` only.
- Run `pnpm typecheck` and `pnpm check`, then `pnpm shots <id>` for each component you touched, and look at the screenshots in `.shots`.
- Changed a prop? Update `src/site/docs/pages.ts`. Changed how the set is installed or used? Update `src/site/skill.ts`.
