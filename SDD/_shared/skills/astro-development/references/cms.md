# CMS

`SDD/specs/cms.yml` owns how the CMS must behave. This file covers how it is built. The owner opens it at `/admin/` to write the content described in [Blog content](blog-content.md).

The CMS is [Sveltia CMS](https://sveltiacms.app/docs), with its documentation for AI at <https://sveltiacms.app/llms.txt>. It runs only in the browser and saves the same files that a person would write by hand.

- `cms/config.ts` owns the forms. After changing a field in `src/content.config.ts`, change its form in the same change, and extend the CMS-2 tests to cover it.
- `cms/index.html` and `cms/main.ts` are the page. `cms/integration.ts` builds it with Vite, for the dev server at the first visit and for the site after each build. `cms/files.ts` finds a built file for an address.
- NEVER move the page to `src/pages/`. The dev server reloads those pages whenever a file changes, which can interrupt a save and lose text.
- NEVER load the CMS or its parts from a CDN. The page holds access to the repository, so it runs only code from the lockfile.
- NEVER put a secret in `cms/`. Everything there is public.
- Keep addresses stable: an entry's address can be chosen only before its first save.
- Images are saved beside their post. Keep the other sources of cover images turned off, because the build cannot use an image from another website as a cover.
- The labels are for the owner, not for visitors, so they are in English in `cms/config.ts`, not in the dictionaries.
- The forms save to the folders of the default locale. Adding a locale needs a change here.
- The CMS cannot see that two posts have the same position in a series. The build reports it.

## Drafts and publishing

The owner works in one of two ways. **Work with Local Repository** saves straight to the files on their computer. Signing in to GitHub saves drafts instead, through `publish_mode: preview`:

- A draft is a pull request from a branch named `cms/<collection>/<entry>`. Publishing squash-merges it into `main` and deletes the branch.
- Publishing relies on two settings of the GitHub repository: `main` requires both checks to pass, and pull requests may merge automatically, so that the CMS can publish while the checks still run. Without the first, GitHub would merge a draft that breaks the build.
- CI runs only the build for a draft, and a draft needs no Testing box, because lint and the tests check nothing in a post. `isCmsDraft` in `scripts/pr-check.ts` decides what a draft is: a `cms/` branch of this repository that changes only files in `src/content/`. Keep every part of that rule, or code could skip the tests. NEVER skip the build, which catches what the CMS cannot.
- Skip steps inside the job, never the whole job or workflow. GitHub would wait forever for a required check from a workflow that never runs.
- Prettier ignores `src/content/`, because the owner's posts need no fixed formatting, and a failure there would block publishing. NEVER start the name of another branch with `cms/`.
- Keep `allow_incomplete_drafts` off. A draft with an empty required field fails the build.
- Drafts are public, because the repository is.
- The CMS refuses to publish SVG images, which can contain scripts. Keep it that way.
- On the live site, the owner signs in with GitHub through a GitHub App and the [worker](hosting.md#the-worker). A fine-grained access token also works, as a backup and on the owner's computer, where `createConfig` hides the other button because the worker accepts only the live site. NEVER ask for the token, enter it, or store it.

Restart the dev server after changing a file in `cms/`.

Update `@sveltia/cms` regularly, because it does not update itself, and run the browser tests after each update. They depend on the names of its buttons.

## Testing

`tests/browser/cms.test.ts` uses the real configuration on a project folder that exists only in the browser, through `tests/browser/pages/cms-page.ts`, which also blocks every other website. It runs only at the size of a desktop, because editing local files needs a desktop browser.

`tests/browser/cms-drafts.test.ts` tests drafts on `tests/browser/github.ts`, a simulated GitHub that keeps branches and pull requests in memory and refuses commits to `main`. NEVER let a test reach the real GitHub. The simulation answers only the requests that the CMS makes today, and lists the others in `unknownRequests`. It cannot prove that the real GitHub accepts them, so after an update of `@sveltia/cms`, ask the owner to save, publish, and discard a draft by hand.
