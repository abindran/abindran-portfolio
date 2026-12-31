# Getting Started

These steps are for macOS and need [Homebrew](https://brew.sh).

## 1. Install fnm

fnm installs Node.js and switches to the version this project uses. Run this command, then **open a new terminal**:

```sh
brew install fnm && echo 'eval "$(fnm env --use-on-cd --shell zsh)"' >> ~/.zshrc
```

## 2. Get the code and Node.js

```sh
git clone https://github.com/abindran/abindran-portfolio.git
cd abindran-portfolio
fnm install
fnm use
```

fnm reads the Node.js version from `.node-version`.

## 3. Install pnpm

```sh
curl -fsSL https://get.pnpm.io/install.sh | sh -
```

Open a new terminal and go back to the project folder. Do not use npm or yarn to install packages here, because they ignore the pnpm lockfile.

## 4. Run the site

```sh
pnpm install
pnpm dev
```

Open <http://localhost:4321>. To stop the server, press `Ctrl+C`.

`pnpm install` also turns on the pre-commit hook. If commits are not being checked, run `pnpm run prepare` once.

## 5. Install the test browser

```sh
pnpm exec playwright install --only-shell chromium
```

The browser tests need it. Run it again after Playwright is updated.

## Commands

| Command                 | What it does                                       |
| ----------------------- | -------------------------------------------------- |
| `pnpm dev`              | Starts the dev server                              |
| `pnpm build`            | Checks types, then builds the site into `dist/`    |
| `pnpm preview`          | Serves the built site locally                      |
| `pnpm lint`             | Checks formatting, code, styles, and documentation |
| `pnpm lint:fix`         | Fixes what it can, then reports the rest           |
| `pnpm test`             | Runs the tests and reports their coverage          |
| `pnpm test:unit`        | Runs only the unit tests                           |
| `pnpm test:integration` | Runs only the integration tests                    |
| `pnpm test:browser`     | Runs only the browser tests                        |
| `pnpm test:watch`       | Reruns the tests as you change files               |
| `pnpm astro check`      | Checks types only                                  |

## Set up your editor

In VS Code or Cursor, install these extensions to see problems as you type:

- **Astro** (`astro-build.astro-vscode`)
- **ESLint** (`dbaeumer.vscode-eslint`)
- **Prettier** (`esbenp.prettier-vscode`)
- **Stylelint** (`stylelint.vscode-stylelint`)
- **YAML** (`redhat.vscode-yaml`), which checks the specs in `SDD/specs/` and suggests their fields

## Common problems

| Problem                                   | Fix                                                                                          |
| ----------------------------------------- | -------------------------------------------------------------------------------------------- |
| `fnm: command not found`                  | Open a new terminal. If it still fails, check that the fnm line is in your shell profile     |
| `node --version` prints the wrong version | Run `fnm use` in the project folder, and check that the profile line has `--use-on-cd`       |
| `pnpm: command not found`                 | Open a new terminal, because the installer changes your `PATH`                               |
| "Node.js is not supported by Astro"       | Run `fnm install`, then `fnm use` in the project folder                                      |
| A commit is rejected                      | Run `pnpm lint:fix`, fix what it reports, stage the changes, and commit again                |
| pnpm reports ignored build scripts        | A new dependency wants to run an install script. Allow or refuse it in `pnpm-workspace.yaml` |
