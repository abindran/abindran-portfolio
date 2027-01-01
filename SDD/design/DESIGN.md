---
version: alpha
name: Abindran Portfolio
description: A calm, content-first personal portfolio with restrained color, clear hierarchy, and light and dark themes.
colors:
  light:
    background: "#f5f5f5"
    surface: "#fff"
    surface-raised: "#fff"
    text: "#000000e0"
    text-secondary: "#000000a6"
    text-disabled: "#00000040"
    border: "#d9d9d9"
    divider: "#0505050f"
    hover: "#0000000f"
    pressed: "#00000026"
    primary: "#2f54eb"
    on-primary: "#fff"
    primary-text: "#1d39c4"
    primary-background: "#f0f5ff"
    primary-border: "#adc6ff"
    primary-hover: "#1d39c4"
    primary-pressed: "#10239e"
    success: "#52c41a"
    on-success: "#000"
    success-text: "#135200"
    success-background: "#f6ffed"
    success-border: "#b7eb8f"
    warning: "#faad14"
    on-warning: "#000"
    warning-text: "#613400"
    warning-background: "#fffbe6"
    warning-border: "#ffe58f"
    error: "#d9363e"
    on-error: "#fff"
    error-text: "#8c1523"
    error-background: "#fff2f0"
    error-border: "#ffccc7"
    info: "#0958d9"
    on-info: "#fff"
    info-text: "#003eb3"
    info-background: "#e6f4ff"
    info-border: "#91caff"
  dark:
    background: "#000"
    surface: "#141414"
    surface-raised: "#1f1f1f"
    text: "#ffffffd9"
    text-secondary: "#ffffffa6"
    text-disabled: "#ffffff40"
    border: "#424242"
    divider: "#fdfdfd1f"
    hover: "#ffffff1f"
    pressed: "#ffffff2e"
    primary: "#2b4acb"
    on-primary: "#fff"
    primary-text: "#a8c1f8"
    primary-background: "#131629"
    primary-border: "#1c2755"
    primary-hover: "#263ea0"
    primary-pressed: "#203175"
    success: "#49aa19"
    on-success: "#000"
    success-text: "#6abe39"
    success-background: "#162312"
    success-border: "#274916"
    warning: "#d89614"
    on-warning: "#000"
    warning-text: "#e8b339"
    warning-background: "#2b2111"
    warning-border: "#594214"
    error: "#dc4446"
    on-error: "#000"
    error-text: "#f39c97"
    error-background: "#2c1618"
    error-border: "#5b2526"
    info: "#1668dc"
    on-info: "#fff"
    info-text: "#8dc5f8"
    info-background: "#111a2c"
    info-border: "#15325b"
typography:
  title:
    fontFamily: Source Serif 4
    fontSize: 2.125rem
    fontWeight: 500
    lineHeight: 1.2353
  heading:
    fontFamily: Source Serif 4
    fontSize: 1.375rem
    fontWeight: 500
    lineHeight: 1.3636
  subheading:
    fontFamily: Source Serif 4
    fontSize: 1.125rem
    fontWeight: 500
    lineHeight: 1.4444
  body:
    fontFamily: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.5714
spacing:
  xs: 0.25rem
  sm: 0.5rem
  md: 1rem
  lg: 1.5rem
  xl: 2.5rem
  xxl: 4rem
  text-width: 34.5rem
  content-width: 56rem
  control: 2.5rem
  icon-sm: 2rem
  icon-md: 3rem
  icon-lg: 4rem
  focus-outline: 0.1875rem
rounded:
  sm: 4px
  md: 6px
  lg: 8px
shadows:
  raised: "0 1px 2px -2px #00000029, 0 3px 6px 0 #0000001f, 0 5px 12px 4px #00000017"
  floating: "0 6px 16px 0 #00000014, 0 3px 6px -4px #0000001f, 0 9px 28px 8px #0000000d"
motion:
  state-change:
    duration: 200ms
    timingFunction: cubic-bezier(0.645, 0.045, 0.355, 1)
  surface-enter:
    duration: 300ms
    timingFunction: cubic-bezier(0.08, 0.82, 0.17, 1)
  surface-exit:
    duration: 200ms
    timingFunction: cubic-bezier(0.78, 0.14, 0.15, 0.86)
---

# Design

This file owns every design decision for the site, in the [DESIGN.md format](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md). It adapts the principles, colors, icons, and illustrations of [Ant Design](https://ant.design/docs/spec/introduce). Where the two differ, this file wins.

- NEVER add `antd`, copy an Ant Design component, or add an `@ant-design` package other than `@ant-design/colors` and `@ant-design/icons-svg`.
- Use only the values recorded here. When a task needs one that is missing, ask the user, then record it here before using it. NEVER fall back to Ant Design's values.

## Overview

Judge every design choice against these four values:

- **Natural:** it behaves the way people expect and takes little effort to understand.
- **Certain:** the same thing looks and works the same everywhere, with the fewest elements that do the job.
- **Meaningful:** every element helps the visitor reach a goal, and attention stays on the content.
- **Growing:** new content and sections fit without a redesign.

## Colors

`src/styles/_colors.scss` picks the color tokens above from Ant Design's palettes. They show the default brand color, Geek Blue.

- Use each token as a CSS variable, such as `var(--color-primary)`. NEVER write a color value anywhere else, except the original colors of an illustration and the colors of code.
- Every design MUST work in light and dark, with every brand color, and with the same content and hierarchy in each.
- Keep the dark theme easy on the eyes by avoiding very strong contrast. NEVER use pure white there for large areas or for text, except text on a colored fill, such as `on-primary`.
- The theme follows the visitor's system setting, unless `<html>` sets `data-theme` to `light` or `dark`.
- `data-color` on `<html>` switches the brand color to any of Ant Design's 12 base palettes, such as `purple`. It changes only the `primary` tokens.

| Token | Use |
| --- | --- |
| `background`, `surface`, `surface-raised` | The page, an area on it, and an element above it |
| `text`, `text-secondary`, `text-disabled` | Body text and titles, supporting text, and disabled controls only |
| `border`, `divider` | The outline of an element, and a line between content inside one |
| `hover`, `pressed` | A see-through layer over a neutral element, such as a menu item, while it is hovered or pressed |
| `primary` | Key actions, current state, and important highlights |
| `success`, `warning`, `error`, `info` | Only these meanings, everywhere |

`primary` and the four status colors fill an area, such as a button. Each has four companions, shown here for `primary`:

| Token | Use |
| --- | --- |
| `on-primary` | Text and icons on `primary` |
| `primary-text` | Links, colored text, icons, and focus outlines |
| `primary-background` | A soft background, with `primary-text` on it |
| `primary-border` | A decorative border around that background |

- `primary-hover` and `primary-pressed` replace `primary` while a filled button is hovered or pressed. `on-primary` stays readable on both.
- On `hover` and `pressed`, use only `text` or `text-secondary`. `primary-text` is not readable enough there.
- Build most of the interface from the neutral tokens. Use other colors to inform, guide, or give feedback, not to decorate. Illustrations and showcase areas may be freer.
- Keep at least 7:1 contrast for body text and titles, and 4.5:1 for all other text except disabled controls.
- NEVER show a state by color alone. Add a shape, icon, or text.

## Typography

Titles use Source Serif 4, which the site hosts itself. All other text uses the visitor's system font. `src/styles/_tokens.scss` sets the typography tokens above, and the sizes and line heights come from Ant Design's font scale with body text at 16px.

- Set text with the CSS variable of its role, such as `font: var(--font-heading)`. NEVER set a font family, size, weight, or line height on its own, except weight 600 for strong emphasis in system font text.
- Choose heading levels by the structure of the page, not by size. `h1` to `h3` and body text already have their role.
- Use Source Serif 4 only at weight 500 and upright. No other style is loaded.
- Show hierarchy with as few changes in size, weight, and color as possible.
- Use tabular figures where numbers line up vertically.

| Token | Use |
| --- | --- |
| `title` | The title of the page, once per page |
| `heading` | The heading of a section |
| `subheading` | The heading of an item in a section, such as a card |
| `body` | All running text, and the text of links, buttons, and menus |
| `caption` | Supporting text, such as a date or an image caption |

## Layout

`src/styles/_tokens.scss` sets the spacing tokens above, with values from Ant Design's layout scale.

- Use each token as a CSS variable, such as `gap: var(--spacing-md)`. NEVER write a space, a size, or a page width as a number.
- Let the parent space its children with `gap`. Text elements have no margin of their own, except the headings inside the text of a post, which have `lg` more space above them.
- Put everything that belongs together in one direct child of `<main>`, such as a `<section>`. The layout already spaces those children, centers the page, and keeps `lg` free at both sides of the screen.
- **Proximity:** place related items closer together than unrelated ones. The space around a group is always larger than the space inside it.
- **Alignment:** line up elements and text on shared edges. Align compared numbers to the end of the line, with the same number of decimals.
- **Contrast:** make a difference in importance obvious, or remove it. Weakening everything else works as well as strengthening the main item.
- **Repetition:** reuse the same lines, colors, shapes, and spacing for related things.
- Use a grid whose columns adapt to the screen while the gutters stay at `lg`. Show at most two cards side by side, and one on a phone.

| Token | Use |
| --- | --- |
| `xs` | Inside a small element only, such as the padding of a tag |
| `sm` | Small step: parts of one item, such as a heading and its text, or an icon and its label |
| `md` | Middle step: items in a group, and between paragraphs |
| `lg` | Large step: grid gutters, and the padding inside a card |
| `xl` | Groups within a section |
| `xxl` | Sections of a page |
| `text-width` | The widest a paragraph may be |
| `content-width` | The widest the page content may be |
| `control` | The least height of a button, a field, or a menu item, and the least width of a button with only an icon |
| `icon-sm`, `icon-md`, `icon-lg` | A larger icon that illustrates content |
| `focus-outline` | The thickness of the focus outline |

- Set `control` as a minimum, so the element can grow with its text.
- `src/styles/global.scss` draws the focus outline of every element. NEVER remove it or draw another one.

## Elevation & Depth

`src/styles/_tokens.scss` sets the shadow tokens above, with values from Ant Design. Use them as CSS variables, such as `box-shadow: var(--shadow-raised)`. NEVER write a shadow by hand.

- Use a shadow only to show that an element sits above another. Content on the page, such as a card at rest, has a `border` color outline instead.
- Give every element that has a shadow the `surface-raised` background. In the dark theme the shadow barely shows, so the lighter background carries the effect.

| Token | Use |
| --- | --- |
| `raised` | An element that lifts while the visitor interacts with it, such as a hovered card that is a link |
| `floating` | An element above the page, such as a dropdown or a dialog |

## Shapes

`src/styles/_tokens.scss` sets the `rounded` tokens above, with values from Ant Design. Use them as CSS variables, such as `border-radius: var(--rounded-md)`. NEVER write a radius as a number, except `50%` for a circle, such as a portrait.

- Round all four corners of an element, unless one side touches the edge of the screen or another element.
- Give an element inside another the same radius or a smaller one.

| Token | Use |
| --- | --- |
| `sm` | Small elements, such as a tag |
| `md` | Controls, such as a button or a field |
| `lg` | Containers, such as a card, an image, or a dialog |

## Motion & Micro-interaction

`src/styles/_tokens.scss` sets the motion tokens above, with timings from Ant Design. Use them as CSS variables that hold the duration and the easing, such as `transition: box-shadow var(--motion-state-change)`. NEVER write a duration or an easing by hand.

- Animate only to keep context, explain a change, or give feedback. Nothing moves on its own or loops, except a sign of progress.
- NEVER animate an action that starts from the keyboard or that visitors repeat constantly. Show its result at once.
- Animate only `opacity`, `transform`, colors, `box-shadow`, and `visibility`, because other properties can make the page stutter.
- NEVER grow an element from nothing. Start it at `scale(0.95)` and fade it in.
- Use transitions, not keyframes, for anything a visitor can trigger again before it ends, because keyframes restart from the beginning.
- Put movement on hover inside `@media (hover: hover) and (pointer: fine)`, because a tap on a touch screen also triggers hover.
- Make a closed element that stays in the page `visibility: hidden`, so that nobody can click it or reach it with the keyboard. Transparency alone does not do that. Include `visibility` in the transition, so that the element stays visible until its exit ends.
- When several elements leave, they leave together.
- Open a popup, such as a menu, from the control that opened it, and close it back toward that control.
- Keep the motion of minor parts subtle, such as the arrow of an opening menu, so attention stays on the content.
- The tokens turn off motion for visitors who prefer less of it. Everything MUST still work and make sense without motion.

| Token | Use |
| --- | --- |
| `state-change` | An element that changes in place, such as a hovered card or button |
| `surface-enter` | An element that appears above the page, such as a dialog |
| `surface-exit` | The same element when it leaves, which is faster |

## Voice & Content Strategy

- Write from the visitor's point of view: what they can see, learn, or do. Put the most important information first.
- Be concise, direct, friendly, and respectful. Use familiar words, and leave out what the visitor already knows.
- Use one word for each thing, and give a link the same name as the page it opens.
- Use sentence case everywhere. NEVER write whole words in capitals, except abbreviations.
- Write numbers as digits. Leave out the final period in standalone titles, labels, and tooltips.
- Avoid exclamation marks and absolute claims, such as "best" or "never fails".
- Write each kind of date the same way everywhere: month and year for projects and jobs, such as "Dec 2026", and the full date for articles. Give the most recent first.
- NEVER mix "my" and "your" for the same person in one sentence.
- In an error, say what happened and how to fix it, without blaming the visitor.

## Components

Every component follows these principles:

- **Make it direct:** let visitors act on the thing itself, where it is.
- **Stay on the page:** show small details in place instead of on a new page or in a dialog. Content worth sharing or finding in search still gets its own page.
- **Keep it lightweight:** keep actions close to what they affect, and extend the clickable area of a small target beyond its visible edge.
- **Provide an invitation:** show what is interactive and what will happen. NEVER reveal an action on hover only, because touch and keyboard users cannot find it.
- **Use transition:** when the view changes, show what was added, removed, or moved.
- **React immediately:** respond visibly to every action, and show progress when the result takes time.

### Navigation

- Keep the main menu at the top of the page, with 2 to 7 items of fewer than 15 characters each, ordered by importance.
- Make the site name or logo link to the home page. Put the language and theme switches at the end of the row, away from the page links.
- Mark the current page with `aria-current` and a visible sign besides color, such as a line.
- Make every page show what it is and where it belongs, because visitors often arrive from a search. Keep the site at most two levels deep, so it needs no breadcrumbs.

### Buttons

| Level | Use |
| --- | --- |
| Primary | The main action, filled with `primary` |
| Default | Any other action, with a `border` outline. Use it when unsure |
| Text | A minor action, with no outline or fill until it is hovered |

- Start the label with a verb that says what will happen, such as "Download résumé".
- Place buttons in the order of importance, with `sm` between them.
- Use at most one icon in a button. A button with only an icon also needs a tooltip.
- Use a link to open a page and a button to do something, even when they look the same.

### Code

A code block has the `surface` background, a `border` outline, and scrolls sideways when a line is too long. Its text colors come from the GitHub high contrast themes, light and dark, which are set in `astro.config.mjs`. They are the only colors that are not tokens.

### Icons

Every icon comes from the outlined set of `@ant-design/icons-svg`, so that line thickness, corners, and detail match. Browse them on the [Ant Design icon page](https://ant.design/components/icon).

- Show an icon only with `src/components/Icon.astro`. It gives the icon the size and color of the text around it, and hides it from screen readers.
- Set `size` to `sm`, `md`, or `lg` only for an icon that illustrates content.
- NEVER let an icon carry meaning alone. Put text beside it, or give its button or link an accessible name.
- When the set has no fitting icon, use text, or ask the user before adding a drawing in the same style. NEVER use the filled or two-tone icons or another set.

### Site icon

The site icon is a white peak with a yellow dot on a tile in the light theme's `primary` color. The peak also reads as an "A". Browsers show it in tabs, phones on the home screen, and Google beside search results.

- `public/favicon.svg` is the original, and the same in both themes. The other two files are made from it, so ALWAYS change all three together.
- `public/favicon.ico` holds it at 16, 32, 48, and 96 pixels, for older browsers and Google.
- `public/apple-touch-icon.png` is 180 pixels, with square corners, no see-through parts, and the drawing at 90% of its size, because iPhones round the corners themselves.
- NEVER add details to it that disappear at 16 pixels.

### Illustrations

When a page needs an illustration, ALWAYS take it from [HiTu](https://ant.design/docs/spec/illustration), the illustration set of Ant Design. It has people, objects, and background shapes. NEVER draw or generate one, or use another set. When HiTu has no fitting drawing, leave it out or ask the user.

Every illustration follows these principles:

- **Carry meaning and feeling:** pick a drawing that shows the message at a glance and sets a fitting mood. NEVER use one only to fill space.
- **Keep it natural:** show people with realistic proportions and calm poses. Avoid cartoonish or exaggerated ones.
- **Build from parts:** combine HiTu drawings into one scene when a single drawing cannot tell the story. Keep their scale and colors consistent.
- **Create depth:** put the main subject in front, its surroundings behind it, and any background shapes last. Make the front the most vivid, and each layer behind it paler.
- **Stay in the palette:** colors may be more vivid and varied than in the interface, but use only the color tokens and HiTu's original colors.

In practice:

- Use an illustration to make an empty or finished state friendlier, such as a page that was not found, an empty list, or a sent message. For real content, such as a project or the owner of the site, use a screenshot or a photo instead.
- Show at most one illustration or scene in a view. Prefer a single object to a person or a scene, because it is simpler and smaller.
- Give its blues the color tokens, so they follow the brand color and the theme. Then check it in dark mode, where the original navy parts disappear and the pale parts glare.
- Hide it from screen readers when the text beside it already says the same. Otherwise, give it a text alternative.

The `astro-development` skill describes how to add one.

## Do's and Don'ts

- Do emphasize at most one primary action in each view, and none when the visitor has to make a careful choice.
- Don't add a size, color, or spacing step when an existing one works.
- Don't put a small label above a heading, or number sections for decoration.
- Don't use gradient text, glows, or glass effects.
- Don't put a colored stripe along one side of a card, or a card inside another card.
- Don't build a page from identical cards that each hold an icon, a heading, and a text.
- Don't open a page with a row of big statistics.
- Don't make the site look like an admin dashboard. Ant Design was made for those, but this site was not.
