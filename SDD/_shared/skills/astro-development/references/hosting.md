# Hosting

`SDD/specs/hosting.yml` owns how the site is published. This file covers how it is built. GitHub Actions builds the site and sends the finished files to one Cloudflare Worker. Cloudflare is not connected to the repository.

## Releases

- The live site is the code of the latest version tag plus the newest `src/content/` of `main`. `scripts/prepare-site.ts` combines them, so that publishing a post never publishes unreleased code.
- `.github/workflows/deploy.yml` publishes after every change to the content on `main`, and after a release. The owner can also start it by hand to repeat a failed upload. Before the first version, it does nothing.
- `.github/workflows/release.yml` is started by the owner, who chooses patch, minor, or major. It runs all checks, creates the tag, creates the GitHub Release with notes generated from the pull requests since the last version, and calls the deploy workflow, because a tag that a workflow creates starts no other workflow. If the GitHub Release cannot be created, the workflow fails and does not publish. NEVER start it yourself, create a version tag, or create a GitHub Release, unless the owner asks.
- `scripts/versions.ts` owns the numbering. Tags look like `v1.2.3` and are the only version number, so NEVER add a version to `package.json`.
- `scripts/find-next-version.ts` refuses a version if nothing changed besides content, documentation, tests, and workflows.
- A post that needs unreleased code fails its build, and the site stays as it was until the next version.

## The worker

- `wrangler.json` holds its settings. Look them up in the [Cloudflare documentation](https://developers.cloudflare.com/workers/static-assets/). NEVER rely on memory.
- `worker/index.ts` answers only `/auth` and `/callback`. Cloudflare serves every other address from the files. Keep `run_worker_first` and the paths in the worker the same, and NEVER give a page one of these addresses.
- The sign-in code is [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth), fixed to one commit in `package.json`, because it is not published as a package. Read its changes before moving to another commit.
- NEVER remove `ALLOWED_DOMAINS` or leave it empty. The sign-in code then trusts every website.
- Secrets never go into the repository. The owner enters `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` in Cloudflare, and `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in GitHub. NEVER ask for their values.
- The address of the site is `site` in `astro.config.mjs`. `cms/config.ts` and `wrangler.json` repeat it, so change all three together.

To try the worker on your computer, run `pnpm build`, and then `pnpm exec wrangler dev`.
