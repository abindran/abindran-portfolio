# AI Root

Entry point for AI agents working in this repository. All paths are relative to the repository root.

## SDD-anchored development

`SDD/` is the source of truth for how this repository is developed, and the code must always match it. Every task follows these steps:

1. **Read:** before acting, and again when the scope changes, read the full `SKILL.md` of every match in [Skills](#skills), and the [design file](#design) when it applies. Load files it references only when needed.
2. **Change:** follow what you read. If the request conflicts with `SDD/`, or `SDD/` and the code already disagree, tell the user and let them decide.
3. **Sync:** in the same change, update every statement in `SDD/` that is now wrong or incomplete. Record lasting decisions from the user too. State each rule once, in the file that owns it.
4. **Verify:** run `pnpm lint`. It catches invalid commands, paths, and skill headers in `SDD/`, and a design file that breaks the DESIGN.md format or does not match the styles, but not outdated meaning, so review that yourself.

A task is not done until `SDD/` is in sync, without exception.

## Hard rules

- NEVER write code comments, except TSDoc, which is required on every export except those Astro defines, such as `getStaticPaths`, and allowed nowhere else. Tool directives such as `// @ts-check` are not comments. The only other exception is the `No I18N` comment, which may silence only the `i18n-check` rule.
- NEVER wrap lines for readability, in code or Markdown. Break a line only where the syntax needs it.
- NEVER hardcode text that visitors see. Take it from the dictionaries in `src/i18n/`.
- ALWAYS use `pnpm`. NEVER use `npm`, `npx`, or `yarn`, or commit their lockfiles.
- ALWAYS write TypeScript. NEVER add JavaScript files; `astro.config.mjs` is the only exception.
- ALWAYS write SCSS. NEVER add `.css` files or a `<style>` block without `lang="scss"`.
- NEVER silence a type or lint error with `any`, a disable comment, or a looser TypeScript, ESLint, or Stylelint config. Fix the cause.
- ALWAYS add, change, or remove an MCP server in both `.mcp.json` (Claude Code) and `.cursor/mcp.json` (Cursor). NEVER put a secret in either.
- Updating `wiki/`, the GitHub wiki source written for people, is optional. Write its instructions for macOS only. NEVER treat it as a source of rules.

## Design

`SDD/design/DESIGN.md` owns how the site looks, behaves, and sounds. Read it before any change to layout, styles, components, motion, or text that visitors see, and before choosing a color, font, or size.

## Skills

- `SDD/_shared/skills/astro-development/SKILL.md`: any Astro work, files under `src/` or `scripts/`, dependencies, the Astro, TypeScript, ESLint, Stylelint, or Prettier config, or the dev server.
- `SDD/_shared/skills/git/SKILL.md`: any branch, commit, rebase, push, pull request, tag, or release work.

To add a skill, create `SDD/_shared/skills/<skill-name>/SKILL.md` in the [Agent Skills format](https://agentskills.io/specification) and list it above with a one-line trigger. If `SDD/` mentions a path that is only an example, add it to `examplePaths` in `scripts/check-sdd.ts`.
