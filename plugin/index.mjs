// The Vite plugin: it hands the browser the site's data through virtual modules, keeps Markdown out of
// the client bundle, and answers page requests in dev with the shell the client hydrates.
import {existsSync, readdirSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {join, resolve} from "node:path";

import {loadSite, searchIndex} from "./site.mjs";
import {faviconAssets} from "./favicon.mjs";
import {themeStyle} from "../config/style.mjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const frameworkRoot = resolve(here, "..");
const clientEntry = join(frameworkRoot, "src", "client.tsx");
const PACKAGE = "@t2penbix99wcoxkv3a4g/pressroom";

export const SITE_ID = "virtual:pressroom/site";
export const THEME_ID = "virtual:pressroom/theme";
export const SEARCH_ID = "virtual:pressroom/search";
const PAGE_PREFIX = "virtual:pressroom/page/";
const HOME_PREFIX = "virtual:pressroom/home/";

const RESOLVED = (id) => `\0${id}`;
const PAGE_OF = (language, section, slug) =>
    `${PAGE_PREFIX}${encodeURIComponent(language)}/${encodeURIComponent(section)}/${encodeURIComponent(slug)}`;
const HOME_OF = (language) => `${HOME_PREFIX}${encodeURIComponent(language)}`;
const faviconNames = new Set(["favicon.svg", "favicon.png", "apple-touch-icon.png"]);

/** Values that cannot travel to the browser (an `og.template` function) are dropped, not stringified. */
function serialise(value) {
    return JSON.stringify(value, (_, item) => (typeof item === "function" ? undefined : item));
}

function pageModule(page) {
    return `export default ${serialise({
        slug: page.slug,
        section: page.section,
        group: page.group,
        title: page.title,
        description: page.description,
        headings: page.headings,
        outline: page.outline,
        html: page.html,
        path: page.path,
        edit: page.edit,
        remote: page.remote,
        lastUpdated: page.lastUpdated,
        fallback: page.fallback,
    })};`;
}

function siteModule(ctx) {
    const site = {...ctx.site};
    delete site.theme; // the theme is handled below, functions and all
    delete site.og;

    const meta = Object.fromEntries(
        Object.entries(ctx.pages).map(([language, pages]) => [
            language,
            pages.map((page) => ({
                slug: page.slug,
                section: page.section,
                group: page.group,
                title: page.title,
                description: page.description,
                outline: page.outline,
                lastUpdated: page.lastUpdated,
                fallback: page.fallback,
            })),
        ]),
    );

    const loaders = Object.entries(ctx.pages)
        .map(([language, pages]) => {
            const entries = pages
                .map((page) => `        ${JSON.stringify(page.slug)}: () => import(${JSON.stringify(PAGE_OF(language, page.section, page.slug))})`)
                .join(",\n");

            return `    ${JSON.stringify(language)}: {\n${entries}\n    }`;
        })
        .join(",\n");

    const homeLoaders = Object.entries(ctx.home ?? {})
        .filter(([, home]) => home)
        .map(([language]) => `    ${JSON.stringify(language)}: () => import(${JSON.stringify(HOME_OF(language))})`)
        .join(",\n");

    return `export const site = ${serialise(site)};
export const theme = ${serialise(ctx.site.theme)};
export const languages = ${serialise(ctx.languages)};
export const copy = ${serialise(ctx.labels)};
export const defaultLanguage = ${JSON.stringify(ctx.defaultLanguage)};
export const groups = ${serialise(ctx.groups)};
export const base = ${JSON.stringify(ctx.site.base)};
export const docs = ${serialise(meta)};
export const extraPages = ${serialise(ctx.site.pages)};
export const sections = ${serialise(ctx.sections ?? [{id: "docs", name: null}])};
export const data = ${serialise(ctx.site.data ?? {})};
export const previews = ${JSON.stringify(true)};

const loaders = {
${loaders}
};

const homes = {
${homeLoaders}
};

/** One page of documentation, loaded as its own chunk so navigation never waits for the whole site. */
export function loadPage(language, section, slug) {
    return loaders[language]?.[slug]?.() ?? Promise.resolve(null);
}

/** The hand-written landing page of a language, when it has one. */
export function loadHome(language) {
    return homes[language]?.() ?? Promise.resolve(null);
}

/** Every page of a language, in sidebar order, with its neighbours for the previous/next links. */
export function pageList(language) {
    return docs[language] ?? docs[${JSON.stringify(ctx.defaultLanguage)}] ?? [];
}
`;
}

function styleFiles(directory) {
    if (!existsSync(directory)) return [];

    const found = [];
    for (const entry of readdirSync(directory, {withFileTypes: true})) {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) found.push(...styleFiles(path));
        else if (/\.(css|scss)$/.test(entry.name)) found.push(path);
    }

    return found.sort();
}

/**
 * The site's theme module. Every stylesheet under `.pressroom/theme/` is imported first, so a project
 * can drop a `custom.css` (or `.scss`) beside its components and have it applied, bundled and hashed.
 */
function themeModule(root) {
    const directory = join(root, ".pressroom", "theme");
    const file = join(directory, "index.mjs");
    const fallback = join(frameworkRoot, "src", "default-theme.mjs");
    const styles = styleFiles(directory);
    const imports = styles.map((style) => `import ${JSON.stringify(style.replace(/\\/g, "/"))};`).join("\n");
    const source = (existsSync(file) ? file : fallback).replace(/\\/g, "/");

    return `${imports ? `${imports}\n` : ""}export {default} from ${JSON.stringify(source)};`;
}

/**
 * The plugin a site installs. `root` is the folder holding `docs/.pressroom/config.mjs`; everything else,
 * including the preview images and the page list, comes from that file.
 */
export function pressroom(options = {}) {
    const root = resolve(options.root ?? process.cwd());
    let context = options.context ?? null;
    let dirty = context === null;
    let iconCache = null;

    async function ctx() {
        if (dirty || !context) {
            context = await loadSite(root);
            dirty = false;
        }

        return context;
    }

    return {
        name: "pressroom",
        enforce: "pre",

        async config() {
            const site = (await ctx()).site;

            return {
                root,
                base: site.base,
                appType: "custom",
                publicDir: join(root, "public"),
                server: {fs: {allow: [root, frameworkRoot]}},
                // One React, even when the framework sits beside the site as a linked folder.
                resolve: {dedupe: ["react", "react-dom"]},
                optimizeDeps: {exclude: [PACKAGE]},
                build: {
                    outDir: options.outDir ?? join(root, "dist"),
                    emptyOutDir: true,
                    manifest: true,
                    assetsDir: "assets",
                    rollupOptions: {input: clientEntry},
                },
            };
        },

        resolveId(id) {
            if (id === SITE_ID || id === THEME_ID || id === SEARCH_ID
                || id.startsWith(PAGE_PREFIX) || id.startsWith(HOME_PREFIX)) {
                return RESOLVED(id);
            }

            return null;
        },

        async load(id) {
            if (!id.startsWith("\0virtual:pressroom/")) return null;

            const virtual = id.slice(1);

            if (virtual === SITE_ID) return siteModule(await ctx());
            if (virtual === THEME_ID) return themeModule(root);

            if (virtual === SEARCH_ID) {
                return `export const index = ${serialise(searchIndex(await ctx()))};`;
            }

            if (virtual.startsWith(HOME_PREFIX)) {
                const language = decodeURIComponent(virtual.slice(HOME_PREFIX.length));
                const home = (await ctx()).home?.[language];

                if (!home) return `export default null;`;
                return `export default ${serialise({
                    language: home.language,
                    title: home.title,
                    description: home.description,
                    html: home.html,
                    sections: home.sections,
                })};`;
            }

            if (virtual.startsWith(PAGE_PREFIX)) {
                const [language, section, slug] = virtual.slice(PAGE_PREFIX.length).split("/");
                const page = (await ctx()).pages[decodeURIComponent(language)]?.find((entry) =>
                    entry.slug === decodeURIComponent(slug) && entry.section === decodeURIComponent(section));

                if (!page) return `export default null;`;
                return pageModule(page);
            }

            return null;
        },

        configureServer(server) {
            server.middlewares.use(async (request, response, next) => {
                const url = request.url ?? "/";
                const accept = request.headers.accept ?? "";
                const path = url.split("?")[0];

                // The tab icon is made at build time; in dev it is made the first time it is asked for.
                const relative = path.startsWith(context?.site?.base ?? "/")
                    ? path.slice((context?.site?.base ?? "/").length)
                    : "";

                if (request.method === "GET" && faviconNames.has(relative)) {
                    try {
                        const site = (await ctx()).site;
                        iconCache ??= await faviconAssets({site, publicDir: join(root, "public")});
                        const data = iconCache.get(relative);

                        if (data) {
                            const type = relative.endsWith(".svg") ? "image/svg+xml" : "image/png";
                            response.writeHead(200, {"content-type": type, "cache-control": "no-cache"});
                            response.end(data);
                            return;
                        }
                    } catch {
                        // Fall through: a missing icon must not take the dev server with it.
                    }
                }

                if (request.method !== "GET" || !accept.includes("text/html")) return next();
                if (path.includes(".") && !path.endsWith("/")) return next();

                try {
                    const site = (await ctx()).site;
                    const html = await server.transformIndexHtml(url, devShell(clientEntry, themeStyle(site.theme)));
                    response.statusCode = 200;
                    response.setHeader("content-type", "text/html; charset=utf-8");
                    response.end(html);
                } catch (error) {
                    next(error);
                }
            });
        },

        async handleHotUpdate({file, server, modules}) {
            const watched = [join(root, ".pressroom")];

            if (!watched.some((entry) => file === entry || file.startsWith(entry))) {
                // Markdown and everything else the site owns still means a full reload.
                if (!file.endsWith(".md")) return modules;
            }

            dirty = true;
            if (options.context) context = null;

            for (const virtual of [SITE_ID, THEME_ID, SEARCH_ID]) {
                const module = server.moduleGraph.getModuleById(RESOLVED(virtual));
                if (module) server.moduleGraph.invalidateModule(module);
            }

            for (const module of server.moduleGraph.idToModuleMap.values()) {
                if (module.id?.startsWith(`\0${PAGE_PREFIX}`)) server.moduleGraph.invalidateModule(module);
            }

            server.ws.send({type: "full-reload"});
            return [];
        },
    };
}

/** `/@fs/` keeps the client entry outside the site folder reachable by the dev server. */
export function devShell(entry = clientEntry, style = "") {
    const source = `/@fs/${entry.replace(/\\/g, "/")}`;

    return `<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1"/>
    <title>Pressroom</title>
    <style id="pressroom-theme">${style}</style>
    <script type="module" src="${source}"></script>
</head>
<body>
<div id="root"></div>
</body>
</html>
`;
}


