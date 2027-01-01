# Page not found

The page for an address that does not exist.

## Goal

The visitor followed an old or mistyped link. They should see at once that the page is not there, and how to carry on.

## Wireframes

Desktop:

```text
+--------------------------------------------------------------------+
|  Header                                                            |
+--------------------------------------------------------------------+
|                                                                    |
|  (1) Page not found                            +--------------+    |
|                                                |              |    |
|  (2) The link may be old or mistyped.          | (4) Drawing  |    |
|                                                |              |    |
|  (3) [ Go to the home page ]                   +--------------+    |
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
| (1) Page not found                     |
|                                        |
| (2) The link may be old or mistyped.   |
|                                        |
| (3) [ Go to the home page ]            |
|                                        |
|          +--------------+              |
|          | (4) Drawing  |              |
|          +--------------+              |
|                                        |
+----------------------------------------+
| Footer                                 |
+----------------------------------------+
```

## Areas

| Area | Content | Leads to | If missing or long | Criteria |
| --- | --- | --- | --- | --- |
| 1 | Page title | - | Always there | SHARED-13 |
| 2 | What may have happened | - | Wraps | SHARED-13 |
| 3 | The one main link, styled as a button | Home page | Always there | SHARED-13 |
| 4 | Illustration of one object, hidden from screen readers | - | The text stands on its own without it | - |

## Decisions

- **The message and the link come before the illustration, also on a phone:** a lost visitor needs the way out first.
- **Only one button:** the header already links to the blog.
