# Category

The page of a single blog category.

## Goal

The visitor is a reader interested in one topic. They should pick a post about it.

## Wireframes

The names are sample entries.

Desktop:

```text
+--------------------------------------------------------------------+
|  Header                                                            |
+--------------------------------------------------------------------+
|                                                                    |
|  (1) Sample guides                                                 |
|      A sample category for step-by-step posts.                     |
|                                                                    |
|  (2) Sample next steps                                             |
|      The second post of the sample series.                         |
|      Dec 30, 2026                                                  |
|                                                                    |
|      Sample first steps                                            |
|      The first post of the sample series, with a cover image.      |
|      Dec 29, 2026                                                  |
|                                                                    |
+--------------------------------------------------------------------+
|  Footer                                                            |
+--------------------------------------------------------------------+
```

Phone:

```text
+----------------------------------------+
| Header                                 |
+----------------------------------------+
|                                        |
| (1) Sample guides                      |
|     A sample category for              |
|     step-by-step posts.                |
|                                        |
| (2) Sample next steps                  |
|     The second post of the sample      |
|     series.                            |
|     Dec 30, 2026                       |
|                                        |
|     Sample first steps                 |
|     The first post of the sample       |
|     series, with a cover image.        |
|     Dec 29, 2026                       |
|                                        |
+----------------------------------------+
| Footer                                 |
+----------------------------------------+
```

## Areas

| Area | Content | Leads to | If missing or long | Criteria |
| --- | --- | --- | --- | --- |
| 1 | Category title and description | Nowhere | Long text wraps | BLOG-12 |
| 2 | Its posts, with title, description, and date | Each post | A category without posts has no page | BLOG-12, BLOG-14 |

## Decisions

- **The category is not repeated beside each post:** the title of the page already says it.
