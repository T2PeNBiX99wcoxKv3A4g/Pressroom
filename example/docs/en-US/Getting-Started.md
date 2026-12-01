---
description: Install Pressroom, write the first page, and build the site.
---

# Getting started

## Install

```bash
npm install @t2penbix99wcoxkv3a4g/pressroom
```

React and React DOM are peer dependencies, so the site installs its own copy:

```bash
npm install react react-dom
```

## What a site is

```
docs/
  .pressroom/
    config.mjs      name, URL, colours, sidebar
    labels.mjs      the text of every language
    theme/          optional components and any .css beside them
  en-US/Page.md     the pages of one language
  ja-JP/Page.md
  public/           icons and files served as they are
```

Everything a person edits that is not prose lives in `.pressroom/`.

## The configuration is a script

```js
// docs/.pressroom/config.mjs
import {defineSite} from "@t2penbix99wcoxkv3a4g/pressroom";

export default defineSite(({pages}) => ({
    name: "MyApp",
    url: "https://user.github.io/MyApp/",
    groups: [
        {id: "start", docs: ["Overview", "Installation"]},
        {id: "guide", docs: pages["en-US"].filter((slug) => !["Overview", "Installation"].includes(slug))},
    ],
}));
```

`defineSite` hands over what the build found, so the sidebar can be computed instead of repeated:
`pages` (the Markdown files of each language), `title` (a page's H1), `languages` and `root`. Returning
a plain object instead of a function is fine when nothing needs computing.

`url` also gives the site its base path: `https://user.github.io/MyApp/` publishes under `/MyApp/`.

## The languages

```js
// docs/.pressroom/labels.mjs
export const labels = {
    "en-US": {language: "English", nav: {home: "Home", docs: "Documentation"}, /* … */},
    "ja-JP": {language: "日本語", /* … */},
};
```

The keys are the languages, in the order the picker shows them. The first one is the default and the
fallback for a page a translation has not reached yet.

## The scripts

```json
{
  "scripts": {
    "dev": "pressroom dev docs",
    "build": "pressroom build docs",
    "preview": "pressroom preview docs"
  }
}
```

`pressroom build` writes `docs/.pressroom/dist/`. `pressroom preview` serves exactly that folder, with
the same clean addresses a static host would use.

## A page

```markdown
# Overview

The first `#` heading is the page title, and the sidebar shows that same text.
```

A page that a group lists but your language does not have falls back to the default language, so a
partly translated site still builds.

::: warning Links are checked
A link written as `./Page.md` is resolved while the site is built. If `Page` is not in the sidebar,
the build fails instead of shipping a dead link.
:::
