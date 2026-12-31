---
name: astro-development
description: Defines how to look up Astro documentation, write code that passes the strict type and lint checks, run the dev server, and verify changes in this portfolio. ALWAYS load before creating, editing, debugging, or answering questions about Astro pages, layouts, components, routing, middleware, content collections, images, styling, Tailwind, i18n, React/Vue/Svelte components, environment variables, type or lint errors, the Astro, TypeScript, ESLint, or Prettier config, or files under src/, and before starting, stopping, or inspecting the Astro dev server.
---

## Workflow

1. Look up the relevant Astro feature in the documentation. NEVER rely on memory for Astro APIs or config options.
2. Make the change.
3. Run `pnpm lint:fix`, which formats and lints, then `pnpm build`, which type-checks and builds. Fix what they report and rerun until both pass. While iterating, `pnpm astro check` runs only the type check.
4. For a visible change, check the affected page on the dev server.

## Strict types

The checks that most often need different code:

- Indexed access such as `list[0]` can be `undefined`. Handle that case.
- `enum`, `namespace`, and constructor parameter properties are errors. Use an `as const` object or a union type instead of an `enum`.
- Declare every environment variable in the `ImportMetaEnv` interface in `src/env.d.ts`, creating the file if needed. An undeclared one is an error with dot access.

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
