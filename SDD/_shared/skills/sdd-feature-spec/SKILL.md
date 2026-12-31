---
name: sdd-feature-spec
description: Defines how to start a feature of this portfolio with the user, from use cases to numbered acceptance criteria that the user approves and a spec file stored in SDD, before any wireframe, test, or code. ALWAYS load before planning or building a new feature or page, before changing how an existing one behaves, and before adding, changing, or removing a use case or acceptance criterion.
---

The input is the name of a feature, such as `blog`. If it is missing, ask for it. A spec is a YAML file that starts from [assets/spec-template.yml](assets/spec-template.yml) and follows [assets/spec.schema.json](assets/spec.schema.json), which owns its fields and their form. A page belongs to the feature it serves. A page that serves no larger feature is its own feature.

## Hard rules

- NEVER draw a wireframe, write a test or code, or save a spec before the user approves the use cases and criteria.
- Only a clear yes to the latest version is approval. An answer to a question or a requested change is not.
- NEVER invent a need. If you are unsure that a visitor or the owner wants something, ask.
- A spec says what happens, never how it looks or how it is built. Layout belongs in the page files, and code structure in the skills.

## 1. Use cases

1. Read the spec, if it exists. For a feature that is already built, read its code and tests too.
2. List the use cases. Each has a short title, such as "Find a post", and one user story: as a role, I want an action, so that there is an outcome. The role is a real person, such as a visitor, a recruiter, or the owner, never "user" or "system". The outcome says why it matters to them, and does not repeat the action.
3. Say what is out of scope, if someone could expect it.
4. Ask only the questions whose answers would change the use cases, at most 3 at a time. Wait for the answers.

Keep to what is needed now. A small feature often has a single use case.

## 2. Acceptance criteria

Write the criteria of each use case as a list below it:

- Use `when` for a trigger, `if` for mistakes and failures, and neither when it always applies. `then` says what "the build" or "the site" shall do.
- Describe one behavior that someone can check without reading the code.
- Cover the normal case, and then the cases that could go wrong, such as missing, empty, or repeated content.
- The id is the file name in capitals and a number. NEVER renumber a criterion or reuse the number of a removed one.
- Leave out internal details. Helpers need tests, but no criteria.

Show drafts to the user as sentences, not as YAML: the user story on three lines that start with "As a", "I want", and "so that", and below it each criterion after its id, as in "**BLOG-2:** If a post names a category that does not exist, then the build shall fail." Point out any effect the user may not expect. End every round by asking whether the use cases and criteria are approved.

## 3. Store

After approval, save them as `SDD/specs/<feature>.yml`, with only what was approved. Keep the first line of the template, which connects the schema to the editor. Leave out `outOfScope` if nothing is. A criterion has a `status` only in two cases:

- `planned`: approved, but not built yet. Remove the field in the change that adds the test and the code.
- `manual`: cannot be automated, such as one that needs a live account. Check it by hand whenever the feature changes.

When a criterion that is already built changes, save the new text together with its new test and code, not before.

## 4. Continue

1. If the feature adds a page or changes a layout, continue with the `sdd-page-design` skill, which returns to the next two steps once the wireframe is approved.
2. Write a test for each criterion, start its title with the id, as in `BLOG-1: loads valid content`, and see it fail for the right reason.
3. Write the code until the tests pass. NEVER skip a test, or change it only to make it pass. If a criterion turns out to be wrong, stop and ask the user.

`pnpm lint` checks every spec against the schema and compares the ids in the specs and the tests. To change the fields of a spec, change the schema, the template, and `scripts/spec-check.ts` together. Lint cannot tell whether a test proves its criterion, so review that yourself.
