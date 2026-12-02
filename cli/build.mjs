// `pressroom build`: the client bundle, then one real HTML file per address, the preview images and
// the sitemap. What lands in `dist/` can be served by any static host, GitHub Pages included.
import {existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from "node:fs";
import {join, resolve} from "node:path";
import {fileURLToPath} from "node:url";

import {createServer, build as viteBuild} from "vite";
import react from "@vitejs/plugin-react";

import {pressroom} from "../plugin/index.mjs";
import {themeStyle} from "../config/style.mjs";
import {writeFavicons} from "../plugin/favicon.mjs";
import {copyPreview, previewPath, renderPreview} from "../plugin/og.mjs";
import {docsOf, loadSite, routesOf} from "../plugin/site.mjs";

const serverEntry = fileURLToPath(new URL("../src/server.tsx", import.meta.url));

export async function build({root, outDir}) {
    const started = Date.now();
    const context = await loadSite(root);
    const site = context.site;
    const target = resolve(root, outDir ?? join(".pressroom", "dist"));

    rmSync(target, {recursive: true, force: true});
    mkdirSync(target, {recursive: true});

    console.log(`pressroom: building ${site.name} (${context.languages.length} languages, ` +
        `${Object.values(context.pages).flat().length} pages)`);

    // 1. The browser bundle: one entry, the pages split into their own chunks.
    await viteBuild({
        configFile: false,
        plugins: [pressroom({root, context, outDir: target}), react()],
        logLevel: "warn",
    });

    const assets = assetTags(target, site.base);

    // 2. The pages. The same components the browser hydrates, rendered in Node.
    const server = await createServer({
        configFile: false,
        plugins: [pressroom({root, context}), react()],
        appType: "custom",
        server: {middlewareMode: true},
        logLevel: "error",
    });

    const routes = routesOf(context);
    let written = 0;

    try {
        const {render} = await server.ssrLoadModule(serverEntry);

        for (const route of routes) {
            const rendered = await render(route.path);
            if ("redirect" in rendered) continue;

            writePage(target, route.path, document({
                head: rendered.head,
                style: rendered.style,
                html: rendered.html,
                language: rendered.language,
                appearance: site.appearance,
                assets,
            }));
            written++;
        }
    } finally {
        await server.close();
    }

    // 3. The addresses that only send the reader somewhere else. The entry page also reads the
    // reader's language: a remembered choice, then the browser's own, then the default.
    writePage(target, "/", redirectPage(
        site,
        `${site.base}${context.defaultLanguage}/`,
        context.defaultLanguage,
        {languages: context.languages.map((entry) => entry.id), defaultLanguage: context.defaultLanguage},
    ));

    // `/<language>/<section>/` opens the first page of that section.
    for (const {id} of context.languages) {
        for (const section of context.sections ?? [{id: "docs"}]) {
            const first = docsOf(context, id).find((page) => page.section === section.id);
            if (first) {
                writePage(target, `/${id}/${section.id}/`, redirectPage(
                    site,
                    `${site.base}${id}/${section.id}/${first.slug}/`,
                    id,
                ));
            }
        }
    }

    writeFileSync(join(target, "404.html"), missingPage({site, style: themeStyle(site.theme), assets}), "utf8");

    // 4. Preview images, one per page.
    const cacheDir = join(root, ".pressroom", ".cache", "og");
    const withPublic = routes.map((route) => ({...route, publicDir: join(root, "public")}));
    let drawn = 0;

    for (const route of withPublic) {
        if (await renderPreview({ctx: context, route, outDir: target, cacheDir})) drawn++;
    }

    const home = previewPath({kind: "home", language: context.defaultLanguage});
    if (existsSync(join(target, home))) copyPreview(home, target);

    // 5. The sitemap a crawler asks for. No robots.txt: GitHub Pages serves a project site under
    // `/<project>/`, and a crawler only reads the file at the host root, so it could never see it.
    if (site.sitemap) writeFileSync(join(target, "sitemap.xml"), sitemap(context, routes), "utf8");

    await writeFavicons({site, publicDir: join(root, "public"), outDir: target});

    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    console.log(`pressroom: ${written} page(s), ${drawn} preview image(s) in ${seconds}s -> ${target}`);
}

function document({head, style, html, language, appearance, assets}) {
    return `<!doctype html>
<html lang="${language}" data-theme="${appearance === "light" ? "light" : "dark"}">
<head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1"/>
    <style id="pressroom-theme">${style}</style>
    <script>${themeInit(appearance)}</script>
    ${head}
    ${assets}
</head>
<body>
<div id="root">${html}</div>
</body>
</html>
`;
}

/** Runs before the first paint so a reader who chose light never sees a dark flash. */
function themeInit(setting) {
    return `try{var t=localStorage.getItem("pressroom.appearance");` +
        `if(t!=="light"&&t!=="dark"){t=${JSON.stringify(setting)}}` +
        `if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}` +
        `document.documentElement.dataset.theme=t}catch(e){}`;
}

function writePage(target, path, html) {
    const file = join(target, path, "index.html");
    mkdirSync(resolve(file, ".."), {recursive: true});
    writeFileSync(file, html, "utf8");
}

/** A small page that sends the reader on without JavaScript and without a full site. */
function redirectPage(site, target, language, choose = null) {
    // `target` already carries the base, so the absolute form is resolved against the site's own
    // address instead of concatenating the two.
    const absolute = site.url ? new URL(target, site.url).href : target;
    const script = choose ? languageScript(choose, site.base) : `location.replace(${JSON.stringify(target)} + location.hash)`;

    return `<!doctype html>
<html lang="${language}">
<head>
    <meta charset="utf-8"/>
    <meta name="robots" content="noindex"/>
    <title>${site.name}</title>
    <link rel="canonical" href="${absolute}"/>
    <meta http-equiv="refresh" content="0; url=${target}"/>
</head>
<body>
<p><a href="${target}">${site.name}</a></p>
<script>${script}</script>
</body>
</html>
`;
}

/**
 * The entry page's language: a remembered choice first, then the browser's own list — matched by
 * tag, then region, then the script a Chinese tag names — and the site's default last. Written out
 * here because it runs before any bundle does.
 */
function languageScript({languages, defaultLanguage}, base) {
    return `(function () {
    var available = ${JSON.stringify(languages)};
    var fallback = ${JSON.stringify(defaultLanguage)};
    var chosen = "";

    function match(tag) {
        if (!tag) return "";
        tag = String(tag).toLowerCase();

        for (var i = 0; i < available.length; i++) {
            if (available[i].toLowerCase() === tag) return available[i];
        }

        var parts = tag.split("-");

        if (parts[0] === "zh") {
            // An explicit script wins over a region: zh-Hans-HK is simplified even though HK is not.
            var script = parts.indexOf("hant") >= 0 ? true : (parts.indexOf("hans") >= 0 ? false : null);
            var hant = script !== null
                ? script
                : parts.indexOf("tw") >= 0 || parts.indexOf("hk") >= 0 || parts.indexOf("mo") >= 0;

            for (var j = 0; j < available.length; j++) {
                var id = available[j].toLowerCase();
                if (id === (hant ? "zh-hant" : "zh-hans")) return available[j];
            }
        }

        for (var k = 0; k < available.length; k++) {
            if (available[k].toLowerCase().split("-")[0] === parts[0]) return available[k];
        }

        return "";
    }

    var stored = null;
    try { stored = localStorage.getItem("pressroom.language"); } catch (error) {}
    var preferred = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    // A remembered choice comes first; a site that does not offer it falls back to the browser's own list.
    var wanted = stored ? [stored].concat(preferred) : preferred;

    for (var index = 0; index < wanted.length && !chosen; index++) chosen = match(wanted[index]);
    if (!chosen) chosen = fallback;

    location.replace(${JSON.stringify(base)} + chosen + "/" + location.hash);
})();`;
}

/** The 404 a host serves for an address that was never built. */
function missingPage({site, style, assets}) {
    return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1"/>
    <meta name="robots" content="noindex"/>
    <title>404 — ${site.name}</title>
    <style id="pressroom-theme">${style}</style>
    <script>${themeInit(site.appearance)}</script>
    ${assets}
</head>
<body>
<div id="root"/>
</body>
</html>
`;
}

/** The entry's script and stylesheet, read from the manifest Vite wrote. */
function assetTags(target, base) {
    const file = [join(target, ".vite", "manifest.json"), join(target, "manifest.json")].find((candidate) => existsSync(candidate));
    if (!file) throw new Error("No Vite manifest: the client bundle did not build.");

    const manifest = JSON.parse(readFileSync(file, "utf8"));
    const entry = Object.values(manifest).find((item) => item.isEntry);
    if (!entry) throw new Error("The manifest has no entry chunk.");

    const prefix = base.replace(/\/$/, "");
    const url = (name) => `${prefix}/${name}`;
    const tags = [];

    for (const css of entry.css ?? []) tags.push(`<link rel="stylesheet" href="${url(css)}"/>`);
    for (const imported of entry.imports ?? []) {
        const chunk = manifest[imported];
        if (chunk?.file) tags.push(`<link rel="modulepreload" href="${url(chunk.file)}"/>`);
    }
    tags.push(`<script type="module" src="${url(entry.file)}"></script>`);

    return tags.join("\n    ");
}

/**
 * The sitemap, in the plain shape the sitemaps.org protocol describes: `<loc>`, `<lastmod>` when the
 * page has one, and the two optional hints the sample uses.
 *
 * No `<xhtml:link rel="alternate" hreflang="…">` entries. They are Google's sitemap extension, and
 * they are valid XML, but a browser's XML viewer stops pretty-printing any document that contains an
 * element in the XHTML namespace, so the file opens as a wall of URLs instead of a tree. Every page
 * already carries the same annotations in its `<head>`, and Google says using both methods at once
 * brings nothing, so the sitemap stays plain and readable.
 */
function sitemap(context, routes) {
    const {site} = context;
    // `site.url` already ends with the deployment path; a route is appended to it unchanged.
    const origin = site.url.replace(/\/+$/, "");
    const address = (path) => `${origin}${path.startsWith("/") ? path : `/${path}`}`;

    const entries = routes.map((route) => {
        const page = route.kind === "doc" ? docsOf(context, route.language).find((entry) => entry.slug === route.slug) : null;
        const lines = [`      <loc>${address(route.path)}</loc>`];

        if (page?.lastUpdated) lines.push(`      <lastmod>${page.lastUpdated}</lastmod>`);

        lines.push("      <changefreq>monthly</changefreq>", "      <priority>0.8</priority>");

        return `   <url>\n${lines.join("\n")}\n   </url>`;
    });

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`;
}
