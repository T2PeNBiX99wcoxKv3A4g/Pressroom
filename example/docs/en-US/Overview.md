---
description: What Pressroom builds, and what a page gets without writing any HTML.
---

# Overview

Pressroom is a static site generator for project documentation. You write Markdown and a small
configuration file; it writes a complete website.

It exists because a single-page app hides everything behind one `#` address. A search engine sees one
page, a chat app cannot preview a link to a chapter, and every navigation is at the mercy of one large
bundle.

## One file per address

Every page becomes `dist/<language>/docs/<Page>/index.html`, with its own title, description, canonical
address, `hreflang` alternates and preview picture. Nothing about the page needs JavaScript to be read.

The browser still takes over afterwards. The HTML is hydrated, and a link is fetched on hover, so moving
between pages does not reload the site.

## What a page gets

- **The shell.** The bar, the navigation, the sidebar, the outline and the footer.
- **The content.** Markdown with tables, code, asides and anchored headings.
- **The metadata.** Title, description, canonical, Open Graph, Twitter card and JSON-LD.
- **The picture.** A 1200×630 preview image drawn from the site's own theme.
- **The neighbours.** Previous and next links, in sidebar order.

## What it does not do

Pressroom is deliberately small. It has no plugin marketplace, no client-side framework of its own and
no opinions about how you write. Pages are Markdown; anything else is a component you register.

::: tip Where to start
Read [Getting started](./Getting-Started.md) to build the site, or [Configuration](./Configuration.md)
to see everything `site.config.mjs` accepts.
:::
