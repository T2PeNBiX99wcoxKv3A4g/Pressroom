---
description: Everything a page can write, from frontmatter to the asides and code blocks.
---

# Markdown

Every page is one Markdown file. This one is also the reference for what the build understands.

## Frontmatter

```markdown
---
title: A different title
description: What a search result and a link preview say
outline: false
lastUpdated: false
---
```

`title` overrides the first `#` heading, `description` the meta description, `outline: false` hides the
right-hand column, `lastUpdated: false` drops the date for this page.

## Headings

`#` is the page title and is not part of the outline. `##` and `###` become the outline on the right and
the sections of the search index. Every heading, `#` included, gets an id and a `#` anchor that appears
on hover.

## Links

```markdown
[Getting started](./Getting-Started.md)
[Next door](./Configuration.md#the-site)
[GitHub](https://github.com/)
```

A link to another page is written as a file name and resolved while the site is built: the language and
the deployment base are added, and a page that no sidebar lists **fails the build**. External links open
in a new tab when `markdown.externalLinks` is on (the default).

## Code

````markdown
```js{2,4-5} [greet.js]
const site = defineSite({name: "MyApp"});

function greet(name) {
    return `Hello, ${name}`;
}
```
````

The range after the language marks lines, the title in brackets replaces the language in the bar, and
the numbers are the lines of the block. Inside the code, a comment marks a change:

```js
const before = 1; // [!code --]
const after = 2; // [!code ++]
const important = 3; // [!code highlight]
```

| Marker | Draws |
| --- | --- |
| `[!code highlight]` | the accent bar and a tint |
| `[!code ++]` / `[!code --]` | a green `+` or a red `-` line |
| `[!code focus]` | a lighter tint |
| `[!code warning]` / `[!code error]` | amber or red |

Every block has a copy button and is highlighted in both appearances at once, so the appearance switch
needs no second build.

## Asides

```markdown
::: tip A title
The body is Markdown again, so `code` and [links](./Overview.md) work here.
:::
```

::: tip A title
The body is Markdown again, so `code` and [links](./Overview.md) work here.
:::

`tip`, `info`, `warning` and `danger` colour the same box differently.

## Tables, lists and quotes

| Syntax | Result |
| --- | --- |
| `- item` | a bullet |
| `1. item` | a step |
| `> quote` | a quote |
| `---` | a rule |
| `- [x] done` | a task list item |

- [x] A task the page has done
- [ ] One it has not

## Images

An image belongs in `public/` and is written as a site path:

```markdown
![The window](/icon.svg)
```

![The icon](/icon.svg)

## Your own HTML

Raw HTML passes through untouched, and the classes it uses are styled by a stylesheet in `theme/`
(under `.pressroom/`):

```markdown
<div class="pill-row">
    <span class="badge">Stable</span>
    <span class="badge">MIT</span>
</div>
```

<div class="pill-row">
    <span class="badge">Stable</span>
    <span class="badge">MIT</span>
</div>

## The landing page

A language may write `index.md` beside its pages; it is rendered at `/<language>/` instead of the page
the theme draws from the config and the labels. A language without one keeps the generated page.
