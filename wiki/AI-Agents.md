# AI Agents

AI coding agents working in this repository follow the rules in `SDD/`.

## SDD-anchored development

`SDD/` is the source of truth for how this repository is developed, and the code must always match it. For every task, an agent:

1. **Reads** the main rules and the skills that match the task.
2. **Changes** the code by following them. If your request conflicts with a rule, the agent asks you to decide.
3. **Syncs** `SDD/` in the same change when something in it is no longer true.
4. **Verifies** the result with `pnpm lint`, which fails if `SDD/` mentions a command or path that does not exist.

The same applies when you change the code yourself: update `SDD/` in the same pull request. The lint check cannot tell when a rule is out of date, so look for that when you review.

## Files

| File                                            | Purpose                                                   |
| ----------------------------------------------- | --------------------------------------------------------- |
| `CLAUDE.md` and `AGENTS.md`                     | Send each agent to the main rules                         |
| `SDD/AI_ROOT.md`                                | Rules for every task, and the list of skills              |
| `SDD/design/DESIGN.md`                          | Design principles for the site's look, behavior, and text |
| `SDD/_shared/skills/astro-development/SKILL.md` | Astro, TypeScript, and SCSS work                          |
| `SDD/_shared/skills/git/SKILL.md`               | Branches, commits, and pull requests                      |
| `.mcp.json`                                     | MCP servers for Claude Code                               |
| `.cursor/mcp.json`                              | MCP servers for Cursor                                    |

## Add a skill

1. Create a folder in `SDD/_shared/skills/` with a `SKILL.md` in the [Agent Skills format](https://agentskills.io/specification).
2. List it in `SDD/AI_ROOT.md`.
3. Run `pnpm check:sdd` to confirm that both are valid.

## Add an MCP server

MCP servers give agents extra tools, such as searching the Astro documentation. Claude Code and Cursor read different files, so **add every new server to both**:

- **Claude Code:** `.mcp.json`
- **Cursor:** `.cursor/mcp.json`

Use the same name and settings in each file:

```json
{
  "mcpServers": {
    "astro-docs": {
      "type": "http",
      "url": "https://mcp.docs.astro.build/mcp"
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
