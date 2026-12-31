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
- Take every color, text style, space, size, page width, corner radius, shadow, and motion from the CSS variables described in `SDD/design/DESIGN.md`. After changing a token, update the design file.
- ALWAYS generate styles with SCSS features first: maps, `@each`, functions, mixins, and the built-in `sass:` modules. Use TypeScript only when SCSS cannot do the job, such as reading a JavaScript package, and then only for that part.
- `src/styles/_colors.scss` and `src/styles/_tokens.scss` hold the tokens and write the variables. `src/styles/global.scss` includes both once for every page. NEVER include their `variables` mixins anywhere else, because that repeats every variable.
- `src/styles/_reset.scss` evens out browser defaults, such as margins and form fonts, and `src/styles/global.scss` loads it before every other rule. Keep only resets there, never the site's own look, and do not repeat them in components. It keeps list bullets on purpose.
- `src/styles/palettes.ts` only passes the palettes of `@ant-design/colors` to SCSS, as `theme:palettes`. That module exists only at build time, through `astro.config.mjs`.
- The title font is set in `src/styles/fonts.ts` and comes from the `@fontsource/source-serif-4` package through `fonts` in `astro.config.mjs`, with Latin letters only. When a locale needs other letters, add that subset there.
- NEVER write vendor prefixes or prefix mixins. The build adds the prefixes, and converts newer syntax such as `light-dark()`, for the oldest browsers listed in `build.cssTarget` in `astro.config.mjs`. Keep that setting, because Astro's default adds nothing. It cannot add a feature that a browser lacks, so check browser support before using a new one.
- Import an icon as an SVG file from `@ant-design/icons-svg/inline-svg/outlined/`, and pass it to `src/components/Icon.astro`, such as `<Icon icon={GithubIcon} />`. NEVER add `@ant-design/icons`, which needs React.
- Write class names in full kebab-case instead of `&-suffix`, and nest at most 3 levels.
- Check for unused selectors by hand in a block that loads a relative file with `@use`. ESLint misses them there.

## Illustrations

Before adding an illustration, read [references/illustrations.md](references/illustrations.md). NEVER install `@ant-design/hitu` or `@ant-design/hitu-assets`.

## Translations

The site uses Astro's i18n routing and stays static, so every locale is built as its own HTML pages.

- `src/i18n/locales.ts` owns the locale list and the default locale. `astro.config.mjs` reads the list from it.
- Short text goes in one TypeScript dictionary per locale, such as `src/i18n/en.ts`. English defines the keys, and `Dictionary` makes a missing key in another locale a type error. Read it by key, as in `dictionaries[locale]['home.title']`.
- Long content goes in content collections with one folder per locale, as described in [Blog content](#blog-content).
- Put every page under `src/pages/[...locale]/` and wrap it in `src/layouts/BaseLayout.astro`, which sets `lang` and the search engine links. NEVER copy a page per locale.
- Export `getLocalePaths` as `getStaticPaths`. If the route has another parameter, such as a post slug, write a `getStaticPaths` that adds it to each path from `getLocalePaths`.
- The default locale has no URL prefix. Every other locale does. NEVER redirect visitors by browser language.
- Build internal links with `getRelativeLocaleUrl` from `astro:i18n`.
- NEVER import a dictionary in a browser script, because that sends it to every visitor. Pass the needed strings through `data-` attributes.
- Format dates, date ranges, numbers, and plurals with `Intl` and the locale of the page. NEVER write their format by hand.
- The canonical and `hreflang` links appear once `site` is set in `astro.config.mjs`. `hreflang` links also need a second locale.

To add a locale, add it to `locales`, create its dictionary with the type `Dictionary`, and add that to `dictionaries` in `src/i18n/index.ts`.

The `i18n-check` ESLint rule in `scripts/i18n-check.ts` reports hardcoded text under `src/`, except in `src/i18n/`. It ignores `Error` messages and can miss a single lowercase word in plain code, so check those by hand.

For text that must not be translated, such as a brand name, put a `No I18N` comment on the same line, or alone on the line above. Write it as `// No I18N` in code and `{/* No I18N */}` in markup. NEVER write it as an HTML comment, which is published with the page and does not work. An unused one is an error.

## Blog content

`src/content.config.ts` owns the fields of three collections. Every collection has one folder per locale, such as `src/content/posts/en/`.

- **Posts** are Markdown, each in its own folder as `index.md`, with its images beside it. NEVER use MDX.
- **Categories** and **series** are the groups of posts, one `.yml` file each. A post has exactly one category and at most one series, with its position in `order`.
- An entry's id is its path without the extension or `/index`, such as `en/sample-guides`. A post names its groups by id, in its own locale. NEVER add a `slug` field.
- A field that is not in the schema is an error. An optional field without a value MUST be left out, not left empty.
- There is no draft field. A post in the repository is published, and a draft is an unmerged pull request.

`src/loaders/content.ts` loads the entries, and `src/loaders/checks.ts` stops `astro sync`, and so lint and the build, when an entry is outside a locale folder, a post names a missing group or one in another locale, or two posts share a position in a series. Keep these checks, because Astro only logs a missing reference and continues. The dev server checks groups only when it starts, so restart it after changing them.

The entries whose names start with `sample-` are placeholders. Remove them once real posts exist.

## Dependencies

- Keep `sass` on 1.x until the installed Vite lists 2.x in its peer dependencies.
- Keep `@google/design.md` pinned to an exact version, because its format is still alpha and can change in any release. `scripts/check-sdd.ts` runs it on `SDD/design/DESIGN.md` and fails on its warnings too.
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
