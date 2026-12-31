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
- Types for `astro:` modules come from the generated `.astro/` folder, which Git ignores. `pnpm lint` and `pnpm lint:fix` run `astro sync` first to create it. Keep that step, or lint fails in CI and in fresh clones.
- Declare every environment variable in the `ImportMetaEnv` interface in `src/env.d.ts`, creating the file if needed.

ESLint checks a `<script>` in an `.astro` file without type information, so type-aware rules do not run there. `astro check` still type-checks it.

## SCSS

- Put component styles in `<style lang="scss">`, global styles in `src/styles/*.scss`, and CSS modules in `*.module.scss`.
- Keep shared variables and mixins in partials such as `src/styles/_theme.scss`, and load them with `@use`, never `@import`.
- Size fonts in `rem` or `em`, write class names in full kebab-case instead of `&-suffix`, and nest at most 3 levels.
- Check for unused selectors by hand in a block that loads a relative file with `@use`. ESLint misses them there.

## Translations

The site uses Astro's i18n routing and stays static, so every locale is built as its own HTML pages.

- `src/i18n/locales.ts` owns the locale list and the default locale. `astro.config.mjs` reads the list from it.
- Short text goes in one TypeScript dictionary per locale, such as `src/i18n/en.ts`. English defines the keys, and `Dictionary` makes a missing key in another locale a type error. Read it by key, as in `dictionaries[locale]['home.title']`.
- Long content, such as blog posts, goes in Markdown content collections with one folder per locale.
- Put every page under `src/pages/[...locale]/` and wrap it in `src/layouts/BaseLayout.astro`, which sets `lang` and the search engine links. NEVER copy a page per locale.
- Export `getLocalePaths` as `getStaticPaths`. If the route has another parameter, such as a post slug, write a `getStaticPaths` that adds it to each path from `getLocalePaths`.
- The default locale has no URL prefix. Every other locale does. NEVER redirect visitors by browser language.
- Build internal links with `getRelativeLocaleUrl` from `astro:i18n`.
- NEVER import a dictionary in a browser script, because that sends it to every visitor. Pass the needed strings through `data-` attributes.
- Format dates, numbers, and plurals with `Intl`.
- The canonical and `hreflang` links appear once `site` is set in `astro.config.mjs`. `hreflang` links also need a second locale.

To add a locale, add it to `locales`, create its dictionary with the type `Dictionary`, and add that to `dictionaries` in `src/i18n/index.ts`.

The `i18n-check` ESLint rule in `scripts/i18n-check.ts` reports hardcoded text under `src/`, except in `src/i18n/`. It ignores `Error` messages and can miss a single lowercase word in plain code, so check those by hand.

For text that must not be translated, such as a brand name, put a `No I18N` comment on the same line, or alone on the line above. Write it as `// No I18N` in code and `{/* No I18N */}` in markup. NEVER write it as an HTML comment, which is published with the page and does not work. An unused one is an error.

## Dependencies

- Keep `sass` on 1.x until the installed Vite lists 2.x in its peer dependencies.
- Keep `@typescript-eslint/utils` on the same version as `typescript-eslint`.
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
