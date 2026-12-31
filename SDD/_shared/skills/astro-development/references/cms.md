# CMS

`SDD/specs/cms.yml` owns how the CMS must behave. This file covers how it is built. The owner opens it at `/admin/` to write the content described in [Blog content](blog-content.md).

The CMS is [Sveltia CMS](https://sveltiacms.app/docs), with its documentation for AI at <https://sveltiacms.app/llms.txt>. It runs only in the browser and saves the same files that a person would write by hand.

- `cms/config.ts` owns the forms. After changing a field in `src/content.config.ts`, change its form in the same change, and extend the CMS-2 tests to cover it.
- `cms/index.html` and `cms/main.ts` are the page. `cms/integration.ts` builds it with Vite, for the dev server at the first visit and for the site after each build. `cms/files.ts` finds a built file for an address.
- NEVER move the page to `src/pages/`. The dev server reloads those pages whenever a file changes, which can interrupt a save and lose text.
- NEVER load the CMS or its parts from a CDN. The page will hold access to the repository, so it runs only code from the lockfile.
- NEVER put a secret in `cms/`. Everything there is public.
- Keep addresses stable: an entry's address can be chosen only before its first save.
- Images are saved beside their post. Keep the other sources of cover images turned off, because the build cannot use an image from another website as a cover.
- The labels are for the owner, not for visitors, so they are in English in `cms/config.ts`, not in the dictionaries.
- The forms save to the folders of the default locale. Adding a locale needs a change here.
- The CMS cannot see that two posts have the same position in a series. The build reports it.

Restart the dev server after changing a file in `cms/`.

Update `@sveltia/cms` regularly, because it does not update itself, and run the browser tests after each update. They depend on the names of its buttons.

## Testing

`tests/browser/cms.test.ts` uses the real configuration on a project folder that exists only in the browser, through `tests/browser/pages/cms-page.ts`, which also blocks every other website. It runs only at the size of a desktop, because editing local files needs a desktop browser.
