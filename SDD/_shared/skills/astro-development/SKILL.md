---
name: astro-development
description: Defines how to look up Astro documentation, write code that passes the strict type and lint checks, run the dev server, and verify changes in this portfolio. ALWAYS load before creating, editing, debugging, or answering questions about Astro pages, layouts, components, routing, middleware, content collections, images, styling, SCSS, Tailwind, i18n, React/Vue/Svelte components, environment variables, type or lint errors, the Astro, TypeScript, ESLint, Stylelint, or Prettier config, dependencies, or files under src/ or scripts/, and before starting, stopping, or inspecting the Astro dev server.
---

## Workflow

1. Look up the relevant Astro feature in the documentation. NEVER rely on memory for Astro APIs or config options.
2. Make the change.
3. Run `pnpm lint:fix`, which formats and lints, then `pnpm build`, which type-checks and builds. Fix what they report and rerun until both pass. While iterating, `pnpm astro check` runs only the type check.
4. For a visible change, check the affected page on the dev server.

## TypeScript

The strict checks that most often need different code:

- Indexed access such as `list[0]` can be `undefined`. Handle that case.
- Conditions must be explicit: write `title !== undefined`, not `title`, for an optional string.
- Every function except an inline callback needs an explicit return type.
- `enum`, `namespace`, and constructor parameter properties are errors. Use an `as const` object or a union type instead of an `enum`.
- Declare every environment variable in the `ImportMetaEnv` interface in `src/env.d.ts`, creating the file if needed.

## SCSS

- Put component styles in `<style lang="scss">`, global styles in `src/styles/*.scss`, and CSS modules in `*.module.scss`.
- Keep shared variables and mixins in partials such as `src/styles/_theme.scss`, and load them with `@use`, never `@import`.
- Size fonts in `rem` or `em`, write class names in full kebab-case instead of `&-suffix`, and nest at most 3 levels.
- Check for unused selectors by hand in a block that loads a relative file with `@use`. ESLint misses them there.

## Dependencies

- Keep `sass` on 1.x until the installed Vite lists 2.x in its peer dependencies.
- Keep `typescript` on 6.0 until both `@astrojs/check` and `typescript-eslint` list a newer version in theirs.
- If pnpm reports ignored build scripts, allow or refuse the package in `pnpm-workspace.yaml`. Until then, installs fail, including in CI.

## Documentation

Search with the `search_astro_docs` tool from the `astro-docs` MCP server. If it is unavailable, read the matching guide:

- [Pages and dynamic routes](https://docs.astro.build/en/guides/routing/)
- [Middleware](https://docs.astro.build/en/guides/middleware/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [React, Vue, Svelte, and other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Content collections](https://docs.astro.build/en/guides/content-collections/)
- [Images](https://docs.astro.build/en/guides/images/)
- [Styles and Tailwind](https://docs.astro.build/en/guides/styling/)
- [Multiple languages](https://docs.astro.build/en/guides/internationalization/)
- [`astro.config` options](https://docs.astro.build/en/reference/configuration-reference/)
- [Anything else](https://docs.astro.build)

## Dev server

ALWAYS run it in the background, so it does not block the session.

- Check for a running server first: `pnpm astro dev status`
- Start: `pnpm astro dev --background`
- Read logs: `pnpm astro dev logs`
- Stop: `pnpm astro dev stop`

Stop the server when the task is done, but only if you started it.
