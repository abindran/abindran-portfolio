---
name: sdd-page-design
description: Defines how to design a page of this portfolio with the user before any code is written, from its approved acceptance criteria to an ASCII wireframe that the user approves and a page file stored in SDD, and then how to build from it. ALWAYS load before designing, redesigning, wireframing, or planning the layout of a page or a shared part such as the header or footer, and before building a page that has no approved page file.
---

The input is the name of a page, such as `home`. If it is missing, ask for it. The header, the footer, and anything else that every page repeats belong to one page named `shared`. Design it before the first page.

## Hard rules

- NEVER start before the page has approved use cases and acceptance criteria in `SDD/specs/`. If it has none, use the `sdd-feature-spec` skill first.
- NEVER write or change code, or save a page file, before the user approves the wireframe.
- Only a clear yes to the latest wireframe is approval. An answer to a question or a requested change is not.
- NEVER invent facts about the owner, such as projects, jobs, dates, or numbers. Ask, or write a placeholder such as `[project title]`.
- `SDD/design/DESIGN.md` owns colors, type, spacing, and components. NEVER repeat or override its rules in a page file. If the page needs a new one, ask the user and record it there.
- `SDD/specs/` owns behavior, such as the order of a list. NEVER put it in a page file. If the wireframe shows that a criterion is missing or wrong, return to the `sdd-feature-spec` skill.

## 1. Brief

1. Read the spec, `SDD/design/DESIGN.md`, `SDD/design/pages/shared.md`, and the page file, if they exist. For a page that is already built, read its code too.
2. Tell the user in a few lines what you assume: who visits and from where, the one thing they should understand or do, and the content the page needs, in order of importance.
3. Ask only the questions whose answers would change the layout, at most 3 at a time. Wait for the answers.

## 2. Wireframe

1. Draw the page in a `text` code block for desktop and for phone. Use only plain ASCII characters, because others can break the alignment.
2. Number every area, with the same numbers in both drawings, so that the user can refer to them. Show the shared parts as one unnumbered row each.
3. Show real or realistic text lengths, and mark buttons as `[ Label ]`.
4. Below the drawings, add a table with the number, the content, where it leads, what happens when the content is missing or long, and the ids of the criteria it serves. Every criterion that the page must show needs an area.
5. Draw one layout and say why it fits. Draw a second one only when the choice is truly open, and recommend one.

## 3. Discuss

After each round, redraw both wireframes in full, and list what changed. Point out a request that conflicts with `SDD/design/DESIGN.md` and let the user decide. End every round by asking whether the wireframe is approved.

## 4. Store

After approval, save the page as `SDD/design/pages/<page>.md`, with only what was approved:

- **Goal:** the visitor and the one thing they should understand or do.
- **Wireframes:** the desktop and phone drawings.
- **Areas:** the table.
- **Decisions:** each choice that is not obvious, with its reason.

A stored file is always an approved one, so add no status, date, or history. It may be ahead of the code only until the page is built. Then ask the user whether to build it now.

## 5. Build

1. Write the tests and then the code as the last two steps of the `sdd-feature-spec` skill describe, building the page from its file with the `astro-development` skill. Ask for any content that is still a placeholder.
2. On the dev server, compare the page with both wireframes, in the light and dark themes. Every area must be there, in the same order and with the same priority.
3. If the layout has to differ, stop and show the user a new wireframe. After approval, update the page file in the same change as the code.
