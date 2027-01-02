# Architecture

## Overview

The site is static. Astro turns every page into HTML at build time, so there is no application server or database.

```mermaid
flowchart LR
  pages["Pages in src/pages"] --> astro["Astro build"]
  styles["SCSS"] --> astro
  public["Files in public"] --> astro
  astro --> dist["Static site in dist"]
  dist --> browser["Browser"]
```

- **Pages:** each `.astro` file in `src/pages/` becomes a route. `src/pages/[...locale]/index.astro` is the home page.
- **Languages:** pages in `src/pages/[...locale]/` are built once per language, with text from `src/i18n/`. English has no URL prefix. Only the finished HTML reaches the browser, not the translation files.
- **Blog content:** posts are Markdown files in `src/content/posts/`. Categories and series, which group them, are YAML files beside it. The build fails if a post names a group that does not exist.
- **CMS:** the owner can write posts in a form at `/admin/`, which runs [Sveltia CMS](https://sveltiacms.app) in the browser and saves the same files. When the owner is signed in to GitHub, it saves each change as a draft, which is a pull request, and publishing merges it once the checks pass. It is built from `cms/` and served from the site itself.
- **Styles:** Astro compiles SCSS through Vite and limits component styles to their own component.
- **Static files:** everything in `public/` is copied to the site unchanged.
- **Hosting:** GitHub Actions builds the site and sends the finished files to Cloudflare. See [Publishing](#publishing).

## Repository layout

| Path              | Contents                                         |
| ----------------- | ------------------------------------------------ |
| `src/pages/`      | Site pages                                       |
| `src/layouts/`    | Shared page structure                            |
| `src/components/` | Reusable parts of pages, such as icons           |
| `src/i18n/`       | Languages and translated text                    |
| `src/content/`    | Blog posts, categories, and series               |
| `src/loaders/`    | Loading and checking of the blog content         |
| `cms/`            | The content editor at `/admin/` and its forms    |
| `worker/`         | The code on Cloudflare, which signs the owner in |
| `src/styles/`     | Design tokens, such as colors, and global styles |
| `public/`         | Files served as they are, such as icons          |
| `scripts/`        | Project scripts and the custom ESLint rule       |
| `tests/`          | Automated tests                                  |
| `wiki/`           | Source of this wiki                              |
| `SDD/`            | Rules for AI coding agents                       |
| `.githooks/`      | Git hooks                                        |
| `.github/`        | Pull request templates and workflows             |

## Publishing

```mermaid
flowchart LR
  post["Post is published"] --> combine["Latest version + newest posts"]
  release["Owner releases a version"] --> checks["All checks"] --> tag["Git tag"] --> notes["GitHub Release"] --> combine
  combine --> build["pnpm build"] --> cloudflare["Cloudflare"]
```

Posts go online by themselves. Code waits on `main` until the owner releases a version, so publishing a post never publishes unfinished code. If a build fails, the site stays as it was.

The Cloudflare Worker serves the files. Its only code signs the owner in to the CMS with GitHub, because that step needs a secret that a web page cannot keep.

## Quality checks

```mermaid
flowchart LR
  commit["git commit"] --> lint["pnpm lint"]
  lint --> types["pnpm astro check"]
  types --> saved["Commit is created"]
  lint -. fails .-> rejected["Commit is rejected"]
  types -. fails .-> rejected
```

| Tool                              | Checks                                                                                                           | Configuration          |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------- |
| TypeScript, through `astro check` | Types in `.astro`, `.ts`, and `.mjs` files                                                                       | `tsconfig.json`        |
| ESLint                            | Code, accessibility, SCSS-only styles, and untranslated text                                                     | `eslint.config.ts`     |
| Vitest                            | Language, blog content, and translation check logic, with coverage limits                                        | `vitest.config.ts`     |
| Playwright                        | The built pages in a browser, at desktop and phone size                                                          | `playwright.config.ts` |
| Stylelint                         | SCSS                                                                                                             | `.stylelintrc.json`    |
| Prettier                          | Formatting                                                                                                       | `.prettierrc.json`     |
| Documentation check               | Commands, paths, and links in `SDD/`, and a test for each acceptance criterion. Problems in `wiki/` are warnings | `scripts/check-sdd.ts` |

The pre-commit hook runs these checks locally, except the tests. The CI workflow in `.github/workflows/ci.yml` runs `pnpm lint`, `pnpm test`, and `pnpm build` on every pull request and on `main`. For a draft from the CMS, which changes only content, it runs only the build. On pull requests, `.github/workflows/pull-request.yml` also fails until the box under Testing is ticked in the description, except for drafts from the CMS.

## Decisions

| Decision                                                  | Reason                                                                               |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Sass stays on 1.x                                         | The Vite version Astro uses does not list Sass 2 as supported                        |
| TypeScript stays on 6.0                                   | The Astro type checker and `typescript-eslint` do not support 7 yet                  |
| `eslint-plugin-jsx-a11y-x` instead of the original plugin | The original does not support ESLint 10                                              |
| Disable comments have no effect in ESLint and Stylelint   | Exceptions belong in the configuration, where they get reviewed                      |
| `No I18N` comments are allowed                            | They exclude one line from the translation check only, next to the text they explain |
| The CMS is served from the site, not from a CDN           | The page will hold access to the repository, so it runs only checked code            |
| No line length limit                                      | Lines break only where the code structure needs it                                   |
| The wiki source lives in the repository                   | Documentation is reviewed and checked together with the code                         |
