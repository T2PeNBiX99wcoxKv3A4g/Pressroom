---
description: The Markdown a page may use, and what it turns into.
---

# Markdown

Pages are Markdown files with GitHub tables, task lists and fenced code. Code is highlighted while the
site is built, so the browser downloads no highlighter.

## Headings

`##` and `###` headings become the outline on the right. Every heading has an anchor:

```markdown
## A section

The id is the text, lower-cased and hyphenated, so `#a-section` reaches it.
```

## Code

```js
const site = defineSite({name: "MyApp"});

function greet(name) {
    return `Hello, ${name}`;
}
```

The bar above every block names the language and copies the code.

## Highlighting lines

A range after the language marks the lines a reader should look at, and a title in brackets replaces
the language in the bar:

````markdown
```js{2,4-5} [greet.js]
```
````

```js{2,4-5} [greet.js]
const site = defineSite({name: "MyApp"});

function greet(name) {
    return `Hello, ${name}`;
}
```

A comment marker does the same from inside the code, and marks a change:

```js
const before = 1; // [!code --]
const after = 2; // [!code ++]
const important = 3; // [!code highlight]
```

## Tables and lists

| Language | Code | Fallback |
| --- | --- | --- |
| English | `en-US` | yes |
| Japanese | `ja-JP` | no |

- A list item
- Another one
    - Nested, too

1. Steps
2. Keep their order

## Asides

```markdown
::: tip A title
The body is Markdown again, so `code` and [links](./Overview.md) work here.
:::
```

::: tip A title
The body is Markdown again, so `code` and [links](./Overview.md) work here.
:::

::: warning
`warning` and `danger` colour the same box.
:::

## Quotes and rules

> A quote is for something the page wants to set apart.

---

## Images

An image belongs in `public/`, and is written as a site path:

```markdown
![The window](/icon.svg)
```

![The window](/icon.svg)

## Your own HTML
Raw HTML passes through untouched, and the classes it uses are styled by a stylesheet in `theme/` (under `.pressroom/`):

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

That is how a page gets a badge, a two-column layout or a table that needs a class: write the HTML in
the Markdown and the rule in `.pressroom/theme/custom.css`.

