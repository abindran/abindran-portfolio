# Contributing

Changes reach `main` through a pull request. The owner reviews it and squash-merges it.

## Pick a change type

| Branch prefix | Pull request title | Use for                               |
| ------------- | ------------------ | ------------------------------------- |
| `feature`     | `[FEATURE]`        | A new feature                         |
| `bugfix`      | `[BUGFIX]`         | A bug fix                             |
| `build`       | `[BUILD]`          | A dependency or build change          |
| `enhancement` | `[ENHANCEMENT]`    | An improvement to an existing feature |
| `docs`        | `[DOCS]`           | Documentation only                    |

## Make the change

1. Update `main` and create a branch named `<prefix>__<short_description>`, such as `feature__contact_page`.
2. Commit your work. Do not skip the pre-commit hook.
3. Run `pnpm lint`, `pnpm test`, and `pnpm build`.
4. Push the branch and open a pull request titled like `[FEATURE] Add a contact page`.
5. Wait for the CI check to pass. It runs the same three commands again.

## Pull request templates

Tick the box under **Testing** once `pnpm test` passes on your machine. If you push more changes, run it again. A check on the pull request fails until the box is ticked, and runs again by itself when you tick it.

The default template loads by itself. For a bug fix, add `?expand=1&template=bugfix.md` to the compare page URL.

The full rules are in the [git skill](https://github.com/abindran/abindran-portfolio/blob/main/SDD/_shared/skills/git/SKILL.md).
