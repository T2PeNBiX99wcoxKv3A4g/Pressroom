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

## The four files a site needs

```
site.config.mjs      name, URL, languages, page list, colours
i18n/en-US.mjs       the labels of one language
docs/en-US/Page.md   the pages themselves
public/              icons and anything served as it is
```

## The configuration

```js
import {defineSite} from "@t2penbix99wcoxkv3a4g/pressroom";

export default defineSite({
    name: "MyApp",
    url: "https://user.github.io/MyApp/",
    languages: ["en-US", "ja-JP"],
    defaultLanguage: "en-US",
    docs: [
        {slug: "Overview", group: "start"},
        {slug: "Guide", group: "guide"},
    ],
});
```

`url` also gives the site its base path: `https://user.github.io/MyApp/` publishes under `/MyApp/`.

## The scripts

```json
{
  "scripts": {
    "dev": "pressroom dev",
    "build": "pressroom build",
    "preview": "pressroom preview"
  }
}
```

`pressroom build` writes `dist/`. `pressroom preview` serves exactly that folder, with the same clean
addresses a static host would use.

## A page

```markdown
# Overview

The first `#` heading is the page title, and the sidebar shows that same text.
```

A page that exists in `site.config.mjs` but not in your language falls back to the default language, so
a partly translated site still builds. The page is marked as a fallback in the data, which a theme may
show as a hint.

::: warning Links are checked
A link written as `./Page.md` is resolved while the site is built. If `Page` is not in the page list,
the build fails instead of shipping a dead link.
:::
