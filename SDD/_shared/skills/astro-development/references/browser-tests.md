# Browser tests

Playwright runs the tests in `tests/browser/` in Chromium, each at the size of a desktop and of a phone, except those of the [CMS](cms.md). `playwright.config.ts` starts `tests/browser/serve.ts`, which builds a temporary copy of the site with the content in `tests/browser/content/` instead of `src/content/`, and serves it. After changing the site, run the tests again, because each run builds a new copy.

These rules follow the [best practices of Playwright](https://playwright.dev/docs/best-practices) and add to the rules for all [tests](tests.md).

## Page Object Model

Browser tests ALWAYS use the Page Object Model: a class describes each kind of page, and the tests use the class instead of finding elements themselves. When a page changes, only its class needs an update. ESLint reports a test that finds an element by itself.

- `tests/browser/pages/` has one class per kind of page. Each page of the site extends `SitePage`, which has the header, the footer, and the theme switch.
- A page object holds locators and actions, such as `chooseTheme`. NEVER put an assertion in it, so that a test shows everything it checks.
- Import `test` and `expect` from `tests/browser/fixtures.ts`, and ask for a page object by name, as in `async ({ blogPage }) => {}`. Add a new page object there. NEVER create one inside a test.
- Add a locator only when a test needs it.

## Writing a test

- Write tests in TypeScript. The criteria in `SDD/specs/` are the only test cases in YAML. NEVER add an engine that runs tests from YAML, because most tests here do something different and would need custom code anyway. If many tests come to repeat the same steps with different data, ask the user again.
- Test what a visitor sees and does, never class names or how the page is built. Find elements by role and name first, then by text. ESLint allows a CSS selector only for `html` and `body`.
- Make every test work alone and in any order. Set up shared steps, such as opening the page, in `beforeEach`.
- Use assertions that wait, such as `await expect(link).toBeVisible()`. NEVER wait for a fixed time.
- Before checking that something is missing, check that the right page is open, such as by its heading. Otherwise the test also passes on an error page.
- NEVER open or test another website. Check only the address of a link to it.
- NEVER compare screenshots, because they differ between computers. Compare pages with their wireframes by hand.
- `tests/browser/project.ts` builds temporary copies of the site. Use it when a test needs to know whether the build accepts some files.
- Change the content in `tests/browser/content/` only to add a case, and keep it small.

`pnpm lint` checks many of these rules through `eslint-plugin-playwright`.

## Running

- `pnpm test:browser` runs all of them, and `pnpm test:browser -g "SHARED-8:"` those of one criterion.
- On a new machine, or after an update of `@playwright/test`, run `pnpm exec playwright install --only-shell chromium` first.
- When a test fails, open its trace from `node_modules/.playwright-results/` with `pnpm exec playwright show-trace <file>`.
- In the CMS, keep the window tall enough for the whole form, as `CmsPage` does. The CMS draws a field only once it is on screen.

The `playwright` MCP server lets an agent open and use a page in the installed Google Chrome. Use it to explore a page or find out why a test fails, never as a replacement for a test.
