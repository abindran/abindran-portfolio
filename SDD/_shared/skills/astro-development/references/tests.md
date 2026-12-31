# Tests

The tests are in `tests/`, named `<subject>.test.ts` and grouped by type:

- `tests/unit/` calls functions directly, without starting Astro or using real files. Prefer this type.
- `tests/integration/` runs several parts together, such as a real `astro sync` on files.
- `tests/browser/` opens the built pages in a browser. Use it for what a visitor sees and does, and read [Browser tests](browser-tests.md) first.

Vitest runs the first two types, and Playwright the last.

- Start a `test` title with a verb in the present tense, and say the result and, if it matters, the situation, as in `rejects a cover without alt text`. Use plain English that makes sense without the code. NEVER use "should", or vague words such as "correctly".
- Test one behavior per title. An "and" often means two tests.
- Use `describe` only to group several tests, at most two levels deep, and name it after the function or thing they test, such as `checkPosts` or `the template`.
- `pnpm lint` checks the form of titles, but not those that `test.each` takes from its data, such as `$name`, or whether a title is clear and true. Review those yourself.
- Keep logic in plain functions, apart from code that needs Astro to run, so that a test can call it directly. `src/loaders/checks.ts` and `src/loaders/content.ts` are split this way.
- Test code that needs a real Astro run as `tests/integration/content-sync.test.ts` does, with `astro sync` on a temporary project. It creates its own content. NEVER let a test depend on the entries in `src/content/`.
- In a `test.concurrent`, take `onTestFinished` from the test's own context, as in `async ({ onTestFinished }) => {}`, and use `test.concurrent.for` instead of `each`. The imported `onTestFinished` can belong to another test, which then deletes files that are still in use.
- NEVER test the HTML of `.astro` files with Astro's Container API, which is experimental. Use a browser test.
- Run a tool that loads the scripts of this repository, such as ESLint, as a separate process, as `tests/integration/test-titles.test.ts` does. Inside the test process, those scripts load twice and coverage counts them wrongly.
