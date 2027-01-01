# AI Root

Entry point for AI agents working in this repository. All paths are relative to the repository root.

## SDD-anchored development

`SDD/` is the source of truth for how this repository is developed, and the code must always match it. Every task follows these steps:

1. **Read:** before acting, and again when the scope changes, load every match in [Skills](#skills), and read the [design file](#design) and [specs](#specs) when they apply. Load a skill with your skill tool if you have one that lists it, or else read its full `SKILL.md`. NEVER do both, or load a skill again while its text is still in your context. Load files it references only when needed.
2. **Change:** follow what you read. If the request conflicts with `SDD/`, or `SDD/` and the code already disagree, tell the user and let them decide.
3. **Sync:** in the same change, update every statement in `SDD/` that is now wrong or incomplete. Record lasting decisions from the user too. State each rule once, in the file that owns it.
4. **Verify:** run `pnpm lint`. It catches invalid commands, paths, and skill headers in `SDD/`, skills that are not linked, a spec that does not match its schema, a criterion that has no test and is not `planned` or `manual`, and a design file that breaks the DESIGN.md format or does not match the styles, but not outdated meaning, so review that yourself.

A task is not done until `SDD/` is in sync, without exception.

## Feature flow

A new feature or page, or a change to how one behaves, goes through these stages in order. NEVER start a stage before the one above it is done.

1. **Use cases and acceptance criteria:** user stories that say who needs what and why, and how the feature must behave. Use the `sdd-feature-spec` skill. The user approves them.
2. **Layout:** the wireframes, only if a page or its layout changes. Use the `sdd-page-design` skill. The user approves them.
3. **Tests:** at least one for each criterion, failing because the code is missing.
4. **Code:** written until the tests pass.

A bug fix that restores the approved behavior starts at stage 3, with a test that fails because of the bug. A change that affects no behavior, such as a refactor or a color, skips the first two stages, but not the rule on tests below.

## Hard rules

- ALWAYS deliver every implementation with its tests, in the same change. Cover each acceptance criterion and all new or changed logic. Before a change that keeps behavior the same, make sure that tests cover the behavior. If something cannot be tested automatically, tell the user why and how you checked it. NEVER report the work as done without this. Documentation-only changes need no tests.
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

`SDD/design/pages/<page>.md` owns the approved layout of one page, and `SDD/design/pages/shared.md` that of the parts every page repeats. Read both, where they exist, before changing a page. Change them only through the `sdd-page-design` skill.

## Specs

`SDD/specs/<feature>.yml` owns the use cases of one feature and their acceptance criteria: how it must behave, in ways that a visitor or the owner would notice. Read it before changing the feature. Change it only through the `sdd-feature-spec` skill.

## Skills

- `SDD/_shared/skills/astro-development/SKILL.md`: any Astro work, files under `src/`, `cms/`, `worker/`, `scripts/`, or `SDD/_shared/scripts/`, dependencies, the Astro, TypeScript, ESLint, Stylelint, or Prettier config, hosting, or the dev server.
- `SDD/_shared/skills/git/SKILL.md`: any branch, commit, rebase, push, pull request, tag, or release work.
- `SDD/_shared/skills/sdd-feature-spec/SKILL.md`: planning or building a new feature or page, changing how one behaves, or any change to a use case or acceptance criterion. The user can also start it with `/sdd-feature-spec <feature>`.
- `SDD/_shared/skills/sdd-page-design/SKILL.md`: designing, redesigning, or planning the layout of a page or a shared part, such as the header, or building a page that has no page file. The user can also start it with `/sdd-page-design <page>`.

To add a skill, create `SDD/_shared/skills/<skill-name>/SKILL.md` in the [Agent Skills format](https://agentskills.io/specification) and list it above with a one-line trigger. Then run `node SDD/_shared/scripts/link-skills.ts`, which links every skill from `.claude/skills/`, so that Claude Code finds it and the user can start it as a slash command. Run it again after renaming or deleting a skill, and commit the links. NEVER edit that folder by hand or put a copy there. If `SDD/` mentions a path that is only an example, add it to `examplePaths` in `scripts/check-sdd.ts`.
