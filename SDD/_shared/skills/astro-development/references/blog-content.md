# Blog content

`SDD/specs/blog.yml` owns how the blog must behave. This file covers how its content is built.

`src/content.config.ts` owns the fields of three collections. Every collection has one folder per locale, such as `src/content/posts/en/`.

- **Posts** are Markdown, each in its own folder as `index.md`, with its images beside it. NEVER use MDX.
- **Categories** and **series** are the groups of posts, one `.yml` file each. A post has exactly one category and at most one series, with its position in `order`.
- An entry's id is its path without the extension or `/index`, such as `en/sample-guides`. A post names its groups by id, in its own locale. NEVER add a `slug` field.
- Leave out an optional field that has no value. NEVER leave it empty.
- There is no draft field. A post in the repository is published, and a draft is an unmerged pull request.

`src/loaders/content.ts` loads the entries, and `src/loaders/checks.ts` checks their folders and groups. A failed check stops `astro sync`, and so lint and the build. Keep these checks, because Astro only logs a missing reference and continues. The dev server checks groups only when it starts, so restart it after changing them.

The entries whose names start with `sample-` are placeholders. Remove them once real posts exist.
