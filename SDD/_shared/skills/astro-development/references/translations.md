# Translations

The site uses Astro's i18n routing and stays static, so every locale is built as its own HTML pages.

- `src/i18n/locales.ts` owns the locale list and the default locale. `astro.config.mjs` reads the list from it.
- Short text goes in one TypeScript dictionary per locale, such as `src/i18n/en.ts`. English defines the keys, and `Dictionary` makes a missing key in another locale a type error. Read it by key, as in `dictionaries[locale]['home.title']`. A text with values has placeholders, such as `Updated {date}`, and one with a count has a form per plural. Fill and format both with `src/i18n/format.ts`.
- Long content goes in content collections with one folder per locale, as described in [Blog content](blog-content.md).
- Export `getLocalePaths` as `getStaticPaths`. If the route has another parameter, such as a post slug, write a `getStaticPaths` that adds it to each path from `getLocalePaths`, as `getBlogPaths` in `src/blog.ts` does.
- The default locale has no URL prefix. Every other locale does. NEVER redirect visitors by browser language.
- `src/pages/404.astro` exists once, in the default locale. Adding a locale needs a decision on how to translate it.
- The canonical link uses `site` in `astro.config.mjs`. `hreflang` links appear once there is a second locale. Pass `isListed={false}` to `BaseLayout` for a page that search engines must not list.

To add a locale, add it to `locales`, create its dictionary with the type `Dictionary`, and add that to `dictionaries` in `src/i18n/index.ts`.

The `i18n-check` ESLint rule in `scripts/i18n-check.ts` reports hardcoded text under `src/`, except in `src/i18n/`. It ignores `Error` messages and can miss a single lowercase word in plain code, so check those by hand.

For text that must not be translated, such as a brand name, put a `No I18N` comment on the same line, or alone on the line above. Write it as `// No I18N` in code and `{/* No I18N */}` in markup. NEVER write it as an HTML comment, which is published with the page and does not work. An unused one is an error.
