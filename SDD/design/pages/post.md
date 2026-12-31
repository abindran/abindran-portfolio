# Post

The page of a single blog post.

## Goal

The visitor is a reader or a recruiter who often arrives straight here from a search or a shared link. They should read the post, and then continue with the series if it has one.

## Wireframes

The example is the middle post of a series and has a cover image. The names are sample entries.

Desktop:

```text
+--------------------------------------------------------------------+
|  Header                                                            |
+--------------------------------------------------------------------+
|                                                                    |
|  (1) Sample next steps                                             |
|      The second post of the sample series.                         |
|      Dec 29, 2026   Updated Dec 30, 2026   Sample guides           |
|                                                                    |
|  (2) Part 2 of 3 in Sample series                                  |
|                                                                    |
|  (3) +----------------------------------------------------------+  |
|      |                                                          |  |
|      |                       Cover image                        |  |
|      |                                                          |  |
|      +----------------------------------------------------------+  |
|                                                                    |
|  (4) The text of the post, in a column that is                     |
|      comfortable to read. It can have headings,                    |
|      lists, code, and images.                                      |
|                                                                    |
|      A section heading                                             |
|      More text.                                                    |
|                                                                    |
|  (5) Previous in series             Next in series                 |
|      Sample first steps             [Title of the next post]       |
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
| (1) Sample next steps                  |
|     The second post of the sample      |
|     series.                            |
|     Dec 29, 2026                       |
|     Updated Dec 30, 2026               |
|     Sample guides                      |
|                                        |
| (2) Part 2 of 3 in Sample series       |
|                                        |
| (3) +------------------------------+   |
|     |         Cover image          |   |
|     +------------------------------+   |
|                                        |
| (4) The text of the post, in the       |
|     full width of the screen.          |
|                                        |
|     A section heading                  |
|     More text.                         |
|                                        |
| (5) Previous in series                 |
|     Sample first steps                 |
|                                        |
|     Next in series                     |
|     [Title of the next post]           |
|                                        |
+----------------------------------------+
| Footer                                 |
+----------------------------------------+
```

## Areas

| Area | Content | Leads to | If missing or long | Criteria |
| --- | --- | --- | --- | --- |
| 1 | Title, description, publish date, updated date, and category | The category page | No updated date if the post has none, and long text wraps | BLOG-10, BLOG-20 |
| 2 | Position in the series and its name | The series page | Left out if the post is not in a series | BLOG-18 |
| 3 | Cover image | Nowhere | Left out if there is none | BLOG-11 |
| 4 | Text of the post | Any links in it | A wide code block or table scrolls sideways on its own | BLOG-10 |
| 5 | Previous and next posts of the series | Those posts | Each is left out where there is no such post, and both without a series | BLOG-15 |

BLOG-16 has no area while the site has only English. Add one with the second language.

## Decisions

- **The series line comes before the text:** someone arriving at part 2 from a search learns at once that there is a part 1.
- **The previous and next links come after the text:** the reader is ready for them there.
- **The text column is narrower than the page:** long lines are tiring to read. The cover image uses the full width.
- **Tags are not shown:** they would look like links, but there are no tag pages.
