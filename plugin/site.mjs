// Reads a project: its `site.config.mjs`, the labels in `i18n/<language>.mjs` and every Markdown page
// the config lists. The CLI and the Vite plugin both call this, so dev and build see the same site.
import {execFileSync} from "node:child_process";
import {existsSync, readdirSync, readFileSync} from "node:fs";
import {join, relative, resolve, sep} from "node:path";
import {pathToFileURL} from "node:url";

import {defineSite} from "../config/index.mjs";
import {compile, plainText} from "./markdown.mjs";

const CONFIG = "site.config.mjs";
const I18N = "i18n";
const DOCS = "docs";

/** Re-imports a module with a fresh URL, so editing it during `pressroom dev` is picked up. */
async function importFresh(path) {
    return import(`${pathToFileURL(path).href}?v=${Date.now()}`);
}

export function sitePath(root, ...parts) {
    return join(root, ...parts);
}

/** Every `<language>.mjs` under `i18n/`, by language id. */
async function importLabels(root) {
    const directory = sitePath(root, I18N);
    if (!existsSync(directory)) return {};

    const labels = {};
    for (const file of readdirSync(directory).filter((entry) => entry.endsWith(".mjs")).sort()) {
        const id = file.replace(/\.mjs$/, "");
        const module = await importFresh(sitePath(root, I18N, file));
        labels[id] = module.default ?? module.labels ?? {};
        if (!labels[id].language) labels[id].language = id;
    }

    return labels;
}

/** `https://github.com/u/r` + `master/CHANGELOG.md` -> the raw file the browser can read. */
export function remoteUrl(repository, path) {
    if (!path) return undefined;
    if (/^https?:\/\//i.test(path)) return path;

    const raw = String(repository ?? "")
        .replace("https://github.com/", "https://raw.githubusercontent.com/")
        .replace(/\/$/, "");

    return raw ? `${raw}/${String(path).replace(/^\//, "")}` : undefined;
}

/** When the file was last committed, for the "last updated" line. Missing git is not an error. */
function gitDate(root, file) {
    try {
        const output = execFileSync("git", ["log", "-1", "--format=%cs", "--", file], {
            cwd: root,
            encoding: "utf8",
            stdio: ["ignore", "pipe", "ignore"],
        }).trim();

        return output || null;
    } catch {
        return null;
    }
}

/**
 * The whole site in memory: config, languages, labels and compiled pages. A page that is missing in a
 * language falls back to the default language, so a partly translated site still builds.
 */
export async function loadSite(root = process.cwd()) {
    const configPath = sitePath(root, CONFIG);

    if (!existsSync(configPath)) {
        throw new Error(`No ${CONFIG} in ${root}. A Pressroom site states its name, links and pages there.`);
    }

    const module = await importFresh(configPath);
    const site = defineSite(module.default ?? module.site);

    const labels = await importLabels(root);
    const ids = site.languages ?? Object.keys(labels);

    if (!ids.length) {
        throw new Error(`No languages: add at least one ${I18N}/<language>.mjs file.`);
    }

    const defaultLanguage = site.defaultLanguage ?? ids[0];
    if (!ids.includes(defaultLanguage)) {
        throw new Error(`defaultLanguage "${defaultLanguage}" is not one of ${ids.join(", ")}.`);
    }

    const languages = ids.map((id) => ({
        id,
        label: labels[id]?.language ?? id,
    }));

    const slugs = site.docs.map((page) => page.slug);
    const known = new Set(slugs);
    const duplicates = slugs.filter((slug, index) => slugs.indexOf(slug) !== index);
    if (duplicates.length > 0) {
        throw new Error(`site.config.mjs lists ${duplicates.join(", ")} more than once.`);
    }

    const pages = {};
    for (const {id} of languages) {
        pages[id] = [];

        for (const page of site.docs) {
            const local = sitePath(root, DOCS, id, `${page.slug}.md`);
            const source = page.source ? resolve(root, page.source) : null;
            const fallbackFile = sitePath(root, DOCS, defaultLanguage, `${page.slug}.md`);
            const file = [local, source, fallbackFile].find((candidate) => candidate && existsSync(candidate));

            if (!file) {
                throw new Error(`No Markdown for "${page.slug}" (${id}): write docs/${id}/${page.slug}.md.`);
            }

            const compiled = await compile({
                source: readFileSync(file, "utf8"),
                file,
                language: id,
                known,
                code: site.theme.code,
                externalLinks: site.markdown?.externalLinks ?? true,
                resolve: (target, options = {}) => {
                    if (options.image) {
                        if (/^(https?:|data:)/i.test(target)) return target;
                        return `${site.base}${target.replace(/^\.?\//, "")}`;
                    }

                    if (target.startsWith(site.base)) return target;
                    return `${site.base}${target.replace(/^\/+/, "")}`;
                },
            });

            const fromSource = source !== null && file === source;

            pages[id].push({
                slug: page.slug,
                group: page.group ?? "docs",
                title: compiled.title,
                description: compiled.description,
                headings: compiled.headings,
                outline: compiled.outline,
                html: compiled.html,
                text: compiled.text,
                sections: compiled.sections,
                file,
                path: relative(root, file).split(sep).join("/"),
                fallback: file === fallbackFile && id !== defaultLanguage,
                remote: fromSource ? remoteUrl(site.repository, page.remote) : undefined,
                lastUpdated: site.lastUpdated && compiled.lastUpdated !== null
                    ? (compiled.lastUpdated ?? gitDate(root, file))
                    : null,
            });
        }
    }

    const groups = [...new Set(site.docs.map((page) => page.group ?? "docs"))];

    return {root, site, languages, labels, defaultLanguage, pages, groups, known};
}

/** The pages of one language, in the order the sidebar and "next page" use. */
export function docsOf(ctx, language) {
    return ctx.pages[language] ?? ctx.pages[ctx.defaultLanguage] ?? [];
}

/** Every page of the site, one entry per language, which is what the build writes out. */
export function routesOf(ctx) {
    const routes = [];

    for (const {id} of ctx.languages) {
        routes.push({path: `/${id}/`, kind: "home", language: id});

        for (const page of docsOf(ctx, id)) {
            routes.push({path: `/${id}/docs/${page.slug}/`, kind: "doc", language: id, slug: page.slug});
        }

        for (const extra of ctx.site.pages) {
            routes.push({path: `/${id}/${extra.key}/`, kind: "page", language: id, key: extra.key});
        }
    }

    return routes;
}

/** The shape the search dialog reads: one entry per page and one per section of it. */
export function searchIndex(ctx) {
    const entries = [];

    for (const {id} of ctx.languages) {
        for (const page of docsOf(ctx, id)) {
            const url = `/${id}/docs/${page.slug}/`;

            entries.push({
                language: id,
                group: page.group,
                page: page.title,
                title: page.title,
                url,
                // The body starts with the H1, which would otherwise repeat the title in every snippet.
                text: page.text.startsWith(page.title) ? page.text.slice(page.title.length).trim() : page.text,
                level: "page",
            });

            for (const section of page.sections ?? []) {
                entries.push({
                    language: id,
                    group: page.group,
                    page: page.title,
                    title: section.title,
                    url: `${url}#${section.id}`,
                    text: section.text,
                    level: "section",
                });
            }
        }
    }

    return entries;
}
