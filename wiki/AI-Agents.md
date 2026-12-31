# AI Agents

AI coding agents working in this repository follow the rules in `SDD/`.

## SDD-anchored development

`SDD/` is the source of truth for how this repository is developed, and the code must always match it. For every task, an agent:

1. **Reads** the main rules and the skills that match the task.
2. **Changes** the code by following them. If your request conflicts with a rule, the agent asks you to decide.
3. **Syncs** `SDD/` in the same change when something in it is no longer true.
4. **Verifies** the result with `pnpm lint`, which fails if `SDD/` mentions a command or path that does not exist, or if a built acceptance criterion has no test.

The same applies when you change the code yourself: update `SDD/` in the same pull request. The lint check cannot tell when a rule is out of date, so look for that when you review.

## Files

| File                                            | Purpose                                                   |
| ----------------------------------------------- | --------------------------------------------------------- |
| `CLAUDE.md` and `AGENTS.md`                     | Send each agent to the main rules                         |
| `SDD/AI_ROOT.md`                                | Rules for every task, and the list of skills              |
| `SDD/design/DESIGN.md`                          | Design principles for the site's look, behavior, and text |
| `SDD/specs/blog.yml`                            | Use cases of the blog, and how it must behave             |
| `SDD/_shared/skills/astro-development/SKILL.md` | Astro, TypeScript, and SCSS work                          |
| `SDD/_shared/skills/git/SKILL.md`               | Branches, commits, and pull requests                      |
| `SDD/_shared/skills/sdd-feature-spec/SKILL.md`  | Use cases and acceptance criteria                         |
| `SDD/_shared/skills/sdd-page-design/SKILL.md`   | Page layouts, as wireframes                               |
| `.mcp.json`                                     | MCP servers for Claude Code                               |
| `.cursor/mcp.json`                              | MCP servers for Cursor                                    |

## Build a feature

A new feature, or a change to how one behaves, goes through four stages. The agent waits for your approval after the first two.

```mermaid
flowchart LR
  spec["Use cases and acceptance criteria"] -- you approve --> layout["Wireframes"]
  layout -- you approve --> tests["Tests that fail"]
  tests --> code["Code that makes them pass"]
```

To start one yourself, type `/sdd-feature-spec <feature>`. To write the use cases by hand, copy `SDD/_shared/skills/sdd-feature-spec/assets/spec-template.yml` to `SDD/specs/<feature>.yml`. `pnpm lint` names any field that is missing or wrong. A change without a new layout skips the wireframes, and a bug fix starts with a test.

Use cases and acceptance criteria are stored as YAML in `SDD/specs/`. A use case is a user story: "As a visitor, I want to see the newest posts first, so that I can find something new to read." A criterion is one numbered sentence about how the feature must behave. For example, BLOG-4 in `SDD/specs/blog.yml` says that two posts cannot have the same position in a series.

Each criterion has at least one test whose title starts with its number. To run the tests of one criterion:

```sh
pnpm test:watch -t "BLOG-4:"
```

Two kinds of criteria have no test: those with `status: planned` are approved but not built yet, and those with `status: manual` must be checked by hand.

## Add a skill

1. Create a folder in `SDD/_shared/skills/` with a `SKILL.md` in the [Agent Skills format](https://agentskills.io/specification).
2. List it in `SDD/AI_ROOT.md`.
3. Run `node SDD/_shared/scripts/link-skills.ts`, so that Claude Code finds it as `/<skill-name>`. Commit the link it creates in `.claude/skills/`.
4. Run `pnpm check:sdd` to confirm that everything is valid.

## Add an MCP server

MCP servers give agents extra tools, such as searching the Astro documentation or using a page in a browser. Claude Code and Cursor read different files, so **add every new server to both**:

- **Claude Code:** `.mcp.json`
- **Cursor:** `.cursor/mcp.json`

Use the same name and settings in each file:

```json
{
  "mcpServers": {
    "astro-docs": {
      "type": "http",
      "url": "https://mcp.docs.astro.build/mcp"
    },
    "playwright": {
      "command": "pnpm",
      "args": ["dlx", "@playwright/mcp@0.0.88", "--headless", "--isolated", "--output-dir", "node_modules/.playwright-mcp"]
    }
  }
}
```

Then:

1. In Claude Code, start a new session, approve the server, and check it with `/mcp`.
2. In Cursor, check that the server is turned on in the MCP settings.
3. Commit both files together.

Never put a token or password in these files, because the repository is public. Use an environment variable: `${API_TOKEN}` in Claude Code and `${env:API_TOKEN}` in Cursor.

When you change or remove a server, update both files too.
