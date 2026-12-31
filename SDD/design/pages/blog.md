# Blog

## Goal

The visitor is a reader looking for something worth reading, or a recruiter checking how the owner thinks and writes. They should pick a post or a series and open it.

## Wireframes

The names are sample entries.

Desktop:

```text
+--------------------------------------------------------------------+
|  Header                                                            |
+--------------------------------------------------------------------+
|                                                                    |
|  (1) Blog                                                          |
|      [One sentence about the blog]                                 |
|                                                                    |
|  (2) Categories:  Sample guides   Sample notes                     |
|                                                                    |
|  (3) Series                                                        |
|  +-----------------------------+  +-----------------------------+  |
|  | Sample series               |  | [Another series]            |  |
|  | A sample series of two      |  | [Its description]           |  |
|  | posts that are read in      |  |                             |  |
|  | order.                      |  |                             |  |
|  | 2 posts                     |  | 5 posts                     |  |
|  +-----------------------------+  +-----------------------------+  |
|                                                                    |
|  (4) All posts                                                     |
|  Sample standalone note                                            |
|  A sample post with a category and no series.                      |
|  Dec 31, 2026   Sample notes                                       |
|                                                                    |
|  Sample next steps                                                 |
|  The second post of the sample series.                             |
|  Dec 30, 2026   Sample guides                                      |
|                                                                    |
|  Sample first steps                                                |
|  The first post of the sample series, with a cover image.          |
|  Dec 29, 2026   Sample guides                                      |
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
| (1) Blog                               |
|     [One sentence about the blog]      |
|                                        |
| (2) Categories:                        |
|     Sample guides   Sample notes       |
|                                        |
| (3) Series                             |
| +------------------------------------+ |
| | Sample series                      | |
| | A sample series of two posts that  | |
| | are read in order.                 | |
| | 2 posts                            | |
| +------------------------------------+ |
|                                        |
| (4) All posts                          |
| Sample standalone note                 |
| A sample post with a category and no   |
| series.                                |
| Dec 31, 2026   Sample notes            |
|                                        |
| Sample next steps                      |
| The second post of the sample series.  |
| Dec 30, 2026   Sample guides           |
|                                        |
+----------------------------------------+
| Footer                                 |
+----------------------------------------+
```

## Areas

| Area | Content | Leads to | If missing or long | Criteria |
| --- | --- | --- | --- | --- |
| 1 | Page title and one sentence about the blog | Nowhere | The sentence wraps | None, it only introduces the page |
| 2 | Links to the categories | Each category page | An empty category is left out, and extra links wrap | BLOG-14, BLOG-19 |
| 3 | Series cards with title, description, and number of posts | Each series page | The whole section is left out if no series has posts | BLOG-14, BLOG-17 |
| 4 | Posts with title, description, date, and category | The post, or its category | "No posts yet" if the list is empty, and long text wraps | BLOG-8, BLOG-9, BLOG-19 |

## Decisions

- **Series come before the posts:** the post list keeps growing, so series below it would soon be hard to find.
- **Series are cards and posts are a plain list:** they look different because they lead to different things.
- **No cover images in the list:** they are optional, so only some rows would have one.
