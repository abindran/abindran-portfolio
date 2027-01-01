---
name: astro-development
description: Defines how to look up Astro documentation, write code that passes the strict type and lint checks, run the dev server, and verify changes in this portfolio. ALWAYS load before creating, editing, debugging, or answering questions about Astro pages, layouts, components, routing, middleware, content collections, images, styling, SCSS, Tailwind, i18n, React/Vue/Svelte components, environment variables, type or lint errors, the Astro, TypeScript, ESLint, Stylelint, or Prettier config, dependencies, or hosting, Cloudflare, or files under src/, cms/, worker/, scripts/, or SDD/_shared/scripts/, and before starting, stopping, or inspecting the Astro dev server.
---

## Workflow

1. Look up the relevant Astro feature in the documentation. NEVER rely on memory for Astro APIs or config options.
2. Make the change.
3. Run `pnpm lint:fix`, which formats and lints, then `pnpm test`, then `pnpm build`, which type-checks and builds. Fix what they report and rerun until all pass. While iterating, `pnpm astro check` runs only the type check.
4. For a visible change, check the affected page on the dev server.

## TypeScript

The strict checks that most often need different code:

- Indexed access such as `list[0]` can be `undefined`. Handle that case.
- Conditions must be explicit: write `title !== undefined`, not `title`, for an optional string.
- Every function except an inline callback needs an explicit return type.
- `enum`, `namespace`, and constructor parameter properties are errors. Use an `as const` object or a union type instead of an `enum`.
- Types for `astro:` modules come from the generated `.astro/` folder, which Git ignores. `pnpm lint` and `pnpm lint:fix` run `astro sync` first to create it. Keep that step, or lint fails in CI and in fresh clones.
- Declare every environment variable in the `ImportMetaEnv` interface in `src/env.d.ts`, creating the file if needed.

`src/components/ThemeSwitch.astro` saves the chosen theme in `localStorage`. The inline script in `src/layouts/BaseLayout.astro` applies it before the page is drawn. Keep that script inline and in the `<head>`, or visitors see the wrong theme for a moment.

ESLint checks a `<script>` in an `.astro` file without type information, so type-aware rules do not run there. `astro check` still type-checks it.

## SCSS

- Put component styles in `<style lang="scss">`, global styles in `src/styles/*.scss`, and CSS modules in `*.module.scss`.
- Keep shared variables and mixins in partials such as `src/styles/_theme.scss`, and load them with `@use`, never `@import`.
- Take every color, text style, space, size, page width, corner radius, shadow, and motion from the CSS variables described in `SDD/design/DESIGN.md`. After changing a token, update the design file.
- ALWAYS generate styles with SCSS features first: maps, `@each`, functions, mixins, and the built-in `sass:` modules. Use TypeScript only when SCSS cannot do the job, such as reading a JavaScript package, and then only for that part.
- `src/styles/_colors.scss` and `src/styles/_tokens.scss` hold the tokens and write the variables. `src/styles/global.scss` includes both once for every page. NEVER include their `variables` mixins anywhere else, because that repeats every variable.
- `src/styles/_reset.scss` evens out browser defaults, such as margins and form fonts, and `src/styles/global.scss` loads it before every other rule. Keep only resets there, never the site's own look, and do not repeat them in components. It keeps list bullets on purpose.
- `src/styles/palettes.ts` only passes the palettes of `@ant-design/colors` to SCSS, as `theme:palettes`. That module exists only at build time, through `astro.config.mjs`.
- The title font is set in `src/styles/fonts.ts` and comes from the `@fontsource/source-serif-4` package through `fonts` in `astro.config.mjs`, with Latin letters only. When a locale needs other letters, add that subset there.
- ALWAYS reuse styles. Before writing any, look for the same or nearly the same styles in `src/styles/` and in the other components, and use the first of these that fits:
  1. A component that already looks and works this way, such as `PostList`.
  2. A mixin: `src/styles/_page.scss` has the page width, and `src/styles/_patterns.scss` has the rest, such as `caption`.
  3. A new mixin in `src/styles/_patterns.scss`, if another component already has these styles. Change that component to use it too, in the same change.
  4. New styles in the component, only if nothing else has them. NEVER make a mixin for a single use, or share styles that only happen to look alike and could change separately.
- NEVER write vendor prefixes or prefix mixins. The build adds the prefixes, and converts newer syntax such as `light-dark()`, for the oldest browsers listed in `build.cssTarget` in `astro.config.mjs`. Keep that setting, because Astro's default adds nothing. It cannot add a feature that a browser lacks, so check browser support before using a new one.
- Import an icon as an SVG file from `@ant-design/icons-svg/inline-svg/outlined/`, and pass it to `src/components/Icon.astro`, such as `<Icon icon={GithubIcon} />`. NEVER add `@ant-design/icons`, which needs React.
- Write class names in full kebab-case instead of `&-suffix`, and nest at most 3 levels.
- Check for unused selectors by hand in a block that loads a relative file with `@use`. ESLint misses them there.

## Illustrations

Before adding an illustration, read [references/illustrations.md](references/illustrations.md). NEVER install `@ant-design/hitu` or `@ant-design/hitu-assets`.

## Translations

Before adding or changing a page route, text that visitors see, a locale, or the `i18n-check` rule, read [references/translations.md](references/translations.md). These rules always apply:

- Put every page for visitors under `src/pages/[...locale]/` and wrap it in `src/layouts/BaseLayout.astro`, which sets `lang` and the search engine links. NEVER copy a page per locale. The only page elsewhere is `src/pages/404.astro`, because the dev server finds it only there.
- Build internal links with `getRelativeLocaleUrl` from `astro:i18n`.
- NEVER import a dictionary in a browser script, because that sends it to every visitor. Pass the needed strings through `data-` attributes.
- Format dates, date ranges, numbers, and plurals with `Intl` and the locale of the page. NEVER write their format by hand.

## Blog content

Before adding or changing posts, categories, or series, their fields, or code that loads or shows them, read [references/blog-content.md](references/blog-content.md).

## CMS

Before changing a file in `cms/`, or a field of the blog content, read [references/cms.md](references/cms.md).

## Hosting

Before changing a file in `worker/`, `wrangler.json`, the deploy or release workflow, or how versions work, read [references/hosting.md](references/hosting.md).

## Tests

Before writing or changing a test, read [references/tests.md](references/tests.md). For a browser test, also read [references/browser-tests.md](references/browser-tests.md), which requires the Page Object Model.

`pnpm test` runs all types once, with coverage for the unit and integration tests, as CI does. `pnpm test:unit`, `pnpm test:integration`, and `pnpm test:browser` run one type without coverage, and `pnpm test:watch` reruns tests while you work.

- Start the title of a test that proves an acceptance criterion with its id, as in `BLOG-7: rejects a cover without alt text`. `pnpm test:watch -t "BLOG-1:"` runs the tests of one criterion.
- Coverage counts the `.ts` files under `src/` and the other files listed in `vitest.config.ts`, and `pnpm test` fails below the limits there. NEVER lower a limit or exclude a file to make it pass. The excluded files are configuration, or run only inside Astro, where coverage cannot see them. `.astro` files are left out because their numbers are unreliable.

## Dependencies

- Keep `sveltia-cms-auth` on an exact commit. [Hosting](references/hosting.md#the-worker) says why.
- Keep `sass` on 1.x until the installed Vite lists 2.x in its peer dependencies.
- Keep `@google/design.md` pinned to an exact version, because its format is still alpha and can change in any release. `scripts/check-sdd.ts` runs it on `SDD/design/DESIGN.md` and fails on its warnings too.
- Keep `@typescript-eslint/utils` on the same version as `typescript-eslint`.
- Keep `vite` on the version that Astro uses, so that only one is installed. It builds the CMS page.
- Keep `@vitest/coverage-v8` on the same version as `vitest`.
- `@playwright/test` is pinned to an exact version, because each version needs its own browser download.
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
