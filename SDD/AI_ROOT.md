# AI Root

Entry point for AI agents working in this repository. All paths are relative to the repository root.

## Hard rules

- NEVER write code comments, except TSDoc, which is required on every export and allowed nowhere else. Tool directives such as `// @ts-check` are not comments.
- NEVER wrap lines for readability, in code or Markdown. Break a line only where the syntax needs it.
- ALWAYS use `pnpm`. NEVER use `npm`, `npx`, or `yarn`, or commit their lockfiles.
- ALWAYS write TypeScript. NEVER add JavaScript files; `astro.config.mjs` is the only exception.
- ALWAYS write SCSS. NEVER add `.css` files or a `<style>` block without `lang="scss"`.
- NEVER silence a type or lint error with `any`, a disable comment, or a looser TypeScript, ESLint, or Stylelint config. Fix the cause.

## Skills

Before each task, and again when its scope changes, check this list. ALWAYS read the full `SKILL.md` of every match before acting, then follow it. Load files it references only when needed.

- `SDD/_shared/skills/astro-development/SKILL.md`: any Astro work, files under `src/`, the Astro, TypeScript, ESLint, Stylelint, or Prettier config, or the dev server.
- `SDD/_shared/skills/git/SKILL.md`: any branch, commit, rebase, push, pull request, tag, or release work.

To add a skill, create `SDD/_shared/skills/<skill-name>/SKILL.md` in the [Agent Skills format](https://agentskills.io/specification) and list it above with a one-line trigger.
