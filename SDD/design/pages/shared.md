# Shared parts

The header and footer that every page repeats.

## Goal

The visitor is a recruiter or a reader who often arrives on a post from a search or a shared link. They should understand whose site this is and where else they can go.

## Wireframes

Desktop:

```text
+--------------------------------------------------------------------+
|  (1) [ Skip to content ]  only while it has keyboard focus         |
+--------------------------------------------------------------------+
|                                                                    |
|  (2) Abindran                    (3) Home   Blog    (4) [ sun v ]  |
|                                             ----                   |
+--------------------------------------------------------------------+
|                                                                    |
|  Page content                                                      |
|                                                                    |
+--------------------------------------------------------------------+
|                                                                    |
|  (5) GitHub   LinkedIn   [email address]                           |
|                                                                    |
+--------------------------------------------------------------------+
```

Phone:

```text
+------------------------------------------+
| (1) [ Skip to content ]  on focus only   |
+------------------------------------------+
| (2) Abindran  (3) Home Blog  (4) [ sun ] |
|                        ----              |
+------------------------------------------+
|                                          |
| Page content                             |
|                                          |
+------------------------------------------+
|                                          |
| (5) GitHub   LinkedIn                    |
|     [email address]                      |
|                                          |
+------------------------------------------+
```

The theme menu, when area 4 is open. The `*` marks the current choice:

```text
+------------------------+
|  sun      Light        |
|  moon     Dark         |
|  laptop   Device     * |
+------------------------+
```

## Areas

| Area | Content | Leads to | If missing or long | Criteria |
| --- | --- | --- | --- | --- |
| 1 | Skip link, hidden until it has keyboard focus | The page content | Always there | SHARED-4 |
| 2 | Site name | Home page | Stays on one line | SHARED-1, SHARED-2 |
| 3 | Page links, with a line under the current one | Home, Blog | Moves below the name if the row is too narrow | SHARED-1, SHARED-2, SHARED-3, SHARED-5 |
| 4 | Theme button, showing the icon of the current choice | Opens the theme menu | Not shown without JavaScript | SHARED-6 to SHARED-11 |
| 5 | Profile and contact links. The ones drawn are examples | Each profile or email | A link the owner does not have is left out, and extra links wrap | SHARED-1, SHARED-5, SHARED-12 |

## Decisions

- **No hamburger menu on phones:** two links fit in one row, so nothing is hidden. Revisit this at about four links.
- **The header scrolls away with the page:** this leaves more room for reading on a phone.
- **The theme button is one small icon:** few visitors use it. The three choices have text labels in the menu.
