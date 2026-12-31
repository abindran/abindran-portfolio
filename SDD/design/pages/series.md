# Series

The page of a single blog series.

## Goal

The visitor is a reader who wants to learn something in order. They should see what the series covers and start at part 1.

## Wireframes

The names are sample entries.

Desktop:

```text
+--------------------------------------------------------------------+
|  Header                                                            |
+--------------------------------------------------------------------+
|                                                                    |
|  (1) Sample series                                                 |
|      A sample series of two posts that are read in order.          |
|      2 posts                                                       |
|                                                                    |
|  (2) +----------------------------------------------------------+  |
|      |                       Cover image                        |  |
|      +----------------------------------------------------------+  |
|                                                                    |
|  (3) 1.  Sample first steps                                        |
|          The first post of the sample series, with a cover image.  |
|          Dec 29, 2026                                              |
|                                                                    |
|      2.  Sample next steps                                         |
|          The second post of the sample series.                     |
|          Dec 30, 2026                                              |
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
| (1) Sample series                      |
|     A sample series of two posts       |
|     that are read in order.            |
|     2 posts                            |
|                                        |
| (2) +------------------------------+   |
|     |         Cover image          |   |
|     +------------------------------+   |
|                                        |
| (3) 1.  Sample first steps             |
|         The first post of the sample   |
|         series, with a cover image.    |
|         Dec 29, 2026                   |
|                                        |
|     2.  Sample next steps              |
|         The second post of the sample  |
|         series.                        |
|         Dec 30, 2026                   |
|                                        |
+----------------------------------------+
| Footer                                 |
+----------------------------------------+
```

## Areas

| Area | Content | Leads to | If missing or long | Criteria |
| --- | --- | --- | --- | --- |
| 1 | Series title, description, and number of posts | Nowhere | Long text wraps | BLOG-13 |
| 2 | Cover image of the series | Nowhere | Left out if there is none | BLOG-21 |
| 3 | Its posts, numbered in reading order | Each post | A series without posts has no page | BLOG-13, BLOG-14 |

## Decisions

- **The posts are numbered:** this shows that their order matters, which sets the page apart from a category.
