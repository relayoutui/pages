---
title: "Row"
description: "The row arranges elements side by side and wraps them onto the next line when they don't fit. Apply rl-nowrap to keep them on one line."
head:
  - tag: title
    content: "Relayout row: elements side by side that wrap to fit"
  - tag: meta
    attrs:
      property: og:title
      content: "Relayout row: elements side by side that wrap to fit"
---

Class: `rl-row`

The row arranges elements horizontally. **A row wraps by default**: when the elements don't fit in the available width, they continue on the next line. Apply `rl-nowrap` to keep them on one line.

Rows are well suited for headers, toolbars, navigation, button groups, tags, and any group of elements placed side by side. With the fill and justify utilities, a row also makes sidebars and elements pushed to opposite ends.

## `rl-row`

By default, items flow from left to right and wrap to the next line when needed.

```html preview debug
<div class="rl-row">
    <div>Tag one</div>
    <div>Tag two</div>
    <div>Tag three</div>
    <div>Tag four</div>
    <div>Tag five</div>
    <div>Tag six</div>
</div>
```

```html preview debug
<div class="rl-row" style="width: 15em;">
    <div>Action</div>
    <div>Edit</div>
    <div>Delete</div>
    <div>Share</div>
    <div>Export</div>
</div>
```

## Utilities

Utilities adjust the positioning of the row:

- [Gap](/docs/utilities/gap/) spaces the elements. By default there is none.
- [Align](/docs/utilities/align/) positions the elements vertically. The default is `center`.
- [Justify](/docs/utilities/justify/) positions the elements horizontally. The default is `start`, and `between` pushes the first and last elements to the ends.
- [Wrapping](/docs/utilities/wrapping/) keeps the elements on one line (`rl-nowrap`), scrolls them (`rl-nowrap-scroll`) or reverses the wrap. A row wraps by default.
- [Fill and scroll](/docs/utilities/height/) let one element take the width the others leave, and choose which area scrolls.
- [Padding](/docs/utilities/padding/) and [width](/docs/utilities/width/) shape the row itself.

Extras add the fine touch: [border](/docs/extras/border/), [radius](/docs/extras/radius/) and the [divider](/docs/extras/divider/) between elements, vertical in a row.

The [recipes](/docs/composition/#recipes) show common patterns, such as a header, a sidebar and equal columns.

## Usage notes

The row layout creates a natural flowing horizontal arrangement:

- **Flow direction**: Horizontal (left to right by default)
- **Main axis**: Horizontal (controlled by `justify-content`)
- **Cross axis**: Vertical (controlled by `align-items`)
- **Intrinsic sizing**: Elements take only the space they need, unless they have `rl-width-fill`
- **Margins**: The browser's margins above and below an element, such as a paragraph's, come off, so the row is as tall as its tallest element. A margin your own CSS sets still applies, unless you keep it in a cascade layer that comes before Relayout's ([Tailwind classes on a layout](/docs/existing-projects/#tailwind-classes-on-a-layout)). Inside a shadow root, a margin the component's own CSS sets on an element of an [`rl-div`](/docs/web-components/) applies, from a cascade layer too. Text inside an element keeps its margins, and so do a `dialog` and a popover, which the browser centers with them

The row is the layout for anything placed side by side: headers, toolbars, sidebars next to content, tags, and button groups. Unlike grid layouts with equal cells, rows adapt to the size of their content.
