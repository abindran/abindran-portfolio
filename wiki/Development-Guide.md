# Development Guide

## Add a page

Create an `.astro` file in `src/pages/[...locale]/`, following `src/pages/[...locale]/index.astro`. The file name becomes the route, so `about.astro` is served at `/about`. See the Astro guide to [routing](https://docs.astro.build/en/guides/routing/).

## Add an icon

Pick an outlined icon on the [Ant Design icon page](https://ant.design/components/icon), import its SVG file, and show it with the `Icon` component. `GithubOutlined` is the file `github.svg`, and `ArrowRightOutlined` is `arrow-right.svg`.

```astro
---
import GithubIcon from '@ant-design/icons-svg/inline-svg/outlined/github.svg';
import Icon from '../components/Icon.astro';
---

<Icon icon={GithubIcon} />
```

The icon takes the size and color of the text around it. Screen readers skip it, so a link or button with only an icon needs an `aria-label`.

## Add styles

Write SCSS only. Plain `<style>` blocks and project `.css` files fail the lint check.

- **Colors:** CSS variables such as `var(--color-primary)`, listed in `SDD/design/DESIGN.md`. They switch between light and dark by themselves.
- **Text:** CSS variables such as `font: var(--font-heading)`, listed in the same file.
- **Spacing:** CSS variables such as `gap: var(--spacing-md)`, also listed there.
- **Corners, shadows, and motion:** CSS variables such as `var(--rounded-lg)`, `var(--shadow-raised)`, and `var(--motion-state-change)`, also listed there.
- **Component styles:** a `<style lang="scss">` block in the component.
- **Global styles:** a file such as `src/styles/global.scss`, imported in a page or layout.
- **Shared variables and mixins:** a partial such as `src/styles/_theme.scss`, loaded with `@use`.

```astro
<style lang="scss">
  @use '../styles/theme';

  .card {
    padding: theme.$gap;
  }
</style>
```

Use `rem` or `em` for font sizes, and kebab-case class names. Nest at most three levels deep.

## Add or translate text

Text that visitors see goes in `src/i18n/en.ts`, and pages read it by key: `t['home.title']`. `pnpm lint` reports text written directly in a page.

To add a language:

1. Add it to `locales` in `src/i18n/locales.ts`.
2. Copy `src/i18n/en.ts` to a file for the new language, give the object the type `Dictionary`, and translate the values.
3. Add the new object to `dictionaries` in `src/i18n/index.ts`.

If text must stay as it is, such as a brand name, put `// No I18N` on the same line or the line above. In Astro markup, write `{/* No I18N */}`.

## Add a blog post

### In the editor, on your computer

This saves files on your computer and needs Chrome, Edge, or another Chromium browser.

1. Run `pnpm dev` and open <http://localhost:4321/admin/>.
2. Click **Work with Local Repository**, choose the project folder, and allow the browser to edit it.
3. If there is no category yet, add one first, because every post needs one.
4. Click **New**, fill in the form, and click **Save**.
5. See the post at <http://localhost:4321/blog/>, then commit the new files.

Choose the post's address in the **Slug** panel before the first save. It cannot be changed there later, so links keep working.

### As a draft on GitHub

This works in any browser. Drafts are public, like everything in the repository.

1. Open <https://abindran.com/admin/> and click **Sign In with GitHub**.
2. Write the post and click **Save Draft**. It is now on the **Drafts** page, where you can open it again.
3. Click **Publish**. GitHub builds the site with the post first, so keep the page open until it is published. The post is online a few minutes later.
4. Run `git pull` to get the post on your computer.

To sign in on your computer, or if the sign-in with GitHub fails, click **Sign In Using Access Token**. Follow the link to GitHub, and create a token for this repository only, with read and write access to **Contents** and **Pull requests**. Set an expiry date, and treat it like a password.

If publishing fails, open the draft's pull request on GitHub to see what the build reports. Use PNG, JPEG, or WebP images, because the CMS does not publish SVG files.

### By hand

1. Create a folder in `src/content/posts/en/`. Its name becomes part of the post's address.
2. Add an `index.md` file with the fields, and put the post's images in the same folder. `src/content.config.ts` lists the fields.
3. Set `category` to an existing file in `src/content/categories/`, such as `en/guides`. To make the post part of a series, set `series` in the same way and give it an unused `order`.

To add a category or series, create a `.yml` file in `src/content/categories/en/` or `src/content/series/en/`. `pnpm build` reports a missing field or group.

## Release a version

Merged code is not online until you release it. Posts need no release.

1. On GitHub, open **Actions**, choose **Release**, and click **Run workflow**.
2. Choose **patch** for a fix, **minor** for a new feature or an improvement, or **major** for a big change, such as a redesign.
3. Wait for the workflow to finish. It runs all checks, creates the tag, such as `v1.2.0`, creates the GitHub Release with notes from the pull requests since the last version, and publishes the site.

If the GitHub Release or the publish step fails, the version tag already exists and the live site stays as it was. Fix the cause. If the GitHub Release is missing, create it for that tag, then run the **Deploy** workflow. If the GitHub Release already exists, run the **Deploy** workflow.

## Add an environment variable

Declare it in `src/env.d.ts` so that TypeScript knows its type:

```ts
interface ImportMetaEnv {
  readonly PUBLIC_SITE_NAME: string;
}
```

Variables that start with `PUBLIC_` are visible in the browser. Never put a secret in one.

## Write TypeScript that passes

- Handle `undefined` when you read from an array, as in `list[0]`.
- Compare explicitly: `title !== undefined`, not `title`.
- Give every function a return type, except inline callbacks.
- Use an `as const` object or a union type instead of an `enum`.
- Document exports with TSDoc. The only other comment allowed is `No I18N`, described above.

## Add a test

Pick the folder by type:

- `tests/unit/`: calls functions directly. Most tests belong here.
- `tests/integration/`: runs several parts together, such as Astro loading real files.
- `tests/browser/`: opens the built pages in a browser and uses them like a visitor. Classes in `tests/browser/pages/` find the parts of each page.

Start each title with what happens, such as "rejects a cover without alt text". `pnpm lint` reports titles that do not start with a verb, or that use "should".

Create a file such as `tests/unit/i18n.test.ts` and run `pnpm test:watch` while you write it. Put logic in plain functions in a `.ts` file so that a test can call it. `pnpm test` also fails if too little of the code is covered, and lists the lines that no test runs.

## Before you commit

```sh
pnpm lint:fix
pnpm test
pnpm build
```

All must pass. The pre-commit hook runs the lint and type checks again.

## Update the documentation

`SDD/` must match the code, so update it in the same pull request. `pnpm lint` fails if its commands or paths are wrong, or if `SDD/design/DESIGN.md` breaks its format or does not match the styles.

Updating this wiki is optional but welcome. Its source is the `wiki/` folder. When a change to it reaches `main`, a workflow publishes it here. Edits made directly on the GitHub wiki are overwritten.

Link to another page by its name, without `.md`: `[Architecture](Architecture)`. Add new pages to `wiki/_Sidebar.md`.
