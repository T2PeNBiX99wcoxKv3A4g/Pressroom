// Reads a site: the script in `.pressroom/`, the labels beside it, and every Markdown page the script
// lists. The CLI and the Vite plugin both call this, so dev and build see the same site.
import {execFileSync} from "node:child_process";
import {existsSync, readdirSync, readFileSync} from "node:fs";
import {join, relative, resolve, sep} from "node:path";
import {pathToFileURL} from "node:url";

import {defineSite} from "../config/index.mjs";
import {compile, plainText} from "./markdown.mjs";

const CONFIG_DIR = ".pressroom";
const CONFIG = "config.mjs";
const LABELS = "labels.mjs";
const PUBLIC = "public";

/** Re-imports a module with a fresh URL, so editing it during `pressroom dev` is picked up. */
async function importFresh(path) {
    return import(`${pathToFileURL(path).href}?v=${Date.now()}`);
}

/** A site folder may be given directly, or as the project root that holds `docs/`. */
export function siteRootOf(path) {
    const root = resolve(path);

    if (existsSync(join(root, CONFIG_DIR, CONFIG))) return root;
    if (existsSync(join(root, "docs", CONFIG_DIR, CONFIG))) return join(root, "docs");

    return root;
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

/**
 * The repository this site is checked out in, and how far the site folder sits from its top.
 * Without git — a tarball, a container image — there is no edit link to build.
 */
function repositoryContext(root) {
    try {
        const top = execFileSync("git", ["rev-parse", "--show-toplevel"], {
            cwd: root,
            encoding: "utf8",
            stdio: ["ignore", "pipe", "ignore"],
        }).trim();

        return {prefix: relative(top, root).split(sep).join("/")};
    } catch {
        return null;
    }
}

/** The branch a reader would edit on; Actions checks out a detached HEAD, so its ref name wins. */
function branchName(root) {
    if (process.env.GITHUB_REF_NAME) return process.env.GITHUB_REF_NAME;

    try {
        return execFileSync("git", ["symbolic-ref", "--short", "HEAD"], {
            cwd: root,
            encoding: "utf8",
            stdio: ["ignore", "pipe", "ignore"],
        }).trim();
    } catch {
        return "main";
    }
}

/** `Site/docs` + `../../CHANGELOG.md` -> `CHANGELOG.md`, so a file above the site still resolves. */
function joinRepositoryPath(prefix, path) {
    const parts = [];

    for (const part of `${prefix}/${path}`.split("/")) {
        if (!part || part === ".") continue;
        if (part === "..") parts.pop();
        else parts.push(part);
    }

    return parts.join("/");
}

/** Text from the labels, escaped the way the renderer escapes a heading. */
function escapeText(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

/** A page the labels rename: its first heading says the new name, and keeps its anchor. */
function retitle(html, title) {
    return html.replace(/<h1([^>]*)>([\s\S]*?)<\/h1>/, (whole, attributes, inner) => {
        const anchor = /<a class="pr-anchor"[\s\S]*?<\/a>/.exec(inner)?.[0] ?? "";
        return `<h1${attributes}>${escapeText(title)}${anchor}</h1>`;
    });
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

/** The Markdown files directly inside one language folder, as slugs. `index.md` is the landing page. */
function slugsIn(root, language) {
    const directory = join(root, language);
    if (!existsSync(directory)) return [];

    return readdirSync(directory)
        .filter((entry) => entry.endsWith(".md") && entry !== "index.md")
        .map((entry) => entry.slice(0, -3))
        .sort();
}

/** A language is a folder of `.md` files; `.pressroom` and `public` are not languages. */
function languagesOf(root) {
    return readdirSync(root, {withFileTypes: true})
        .filter((entry) => entry.isDirectory() && !entry.name.startsWith(".") && entry.name !== PUBLIC)
        .map((entry) => entry.name)
        .sort();
}

/** The page title is its first H1, which is what the sidebar and the config both read. */
function titleReader(root, defaultLanguage) {
    return (language, slug) => {
        for (const candidate of [join(root, language, `${slug}.md`), join(root, defaultLanguage, `${slug}.md`)]) {
            if (!existsSync(candidate)) continue;

            const heading = readFileSync(candidate, "utf8").split(/\r?\n/).find((line) => /^#\s+\S/.test(line));
            if (heading) return heading.replace(/^#\s+/, "").trim();
        }

        return slug;
    };
}

/** `labels.mjs` holds every language, either as `export const labels` or as the default export. */
async function loadLabels(path) {
    if (!existsSync(path)) return {};

    const module = await importFresh(path);
    return module.labels ?? module.default ?? {};
}

/**
 * The whole site in memory: config, languages, labels and compiled pages. A page that is missing in a
 * language falls back to the default language, so a partly translated site still builds.
 */
export async function loadSite(path = process.cwd()) {
    const root = siteRootOf(path);
    const configDir = join(root, CONFIG_DIR);
    const configPath = join(configDir, CONFIG);

    if (!existsSync(configPath)) {
        throw new Error(`No ${CONFIG_DIR}/${CONFIG} under ${root}. A Pressroom site keeps its configuration there.`);
    }

    const labels = await loadLabels(join(configDir, LABELS));
    const folders = languagesOf(root);
    const languageIds = Object.keys(labels).length > 0 ? Object.keys(labels) : folders;

    if (languageIds.length === 0) {
        throw new Error(`No languages: create ${CONFIG_DIR}/${LABELS} with one block per language.`);
    }

    const pages = Object.fromEntries(languageIds.map((language) => [language, slugsIn(root, language)]));
    const fallbackLanguage = languageIds[0];
    const module = await importFresh(configPath);
    const exported = module.default ?? module.site;

    const input = typeof exported === "function"
        ? await exported({
            root,
            configDir,
            languages: languageIds,
            pages,
            title: titleReader(root, fallbackLanguage),
        })
        : exported;

    const site = defineSite({languages: languageIds, defaultLanguage: fallbackLanguage, ...input});
    const defaultLanguage = site.defaultLanguage;
    const known = new Set(site.docs.map((page) => page.slug));

    /** Shared by every page: a link is a site URL, an image lives under `public/`. */
    const resolveLink = (target, options = {}) => {
        if (options.image) {
            if (/^(https?:|data:)/i.test(target)) return target;
            return `${site.base}${target.replace(/^\.?\//, "")}`;
        }

        if (target.startsWith(site.base)) return target;
        return `${site.base}${target.replace(/^\/+/, "")}`;
    };

    const compileFile = (file, language) => compile({
        source: readFileSync(file, "utf8"),
        file,
        language,
        known,
        code: site.theme.code,
        externalLinks: site.markdown?.externalLinks ?? true,
        resolve: resolveLink,
    });

    // The edit link of a page: an explicit pattern wins, otherwise it is derived from the
    // repository, the branch and how deep the site folder sits in the checkout, so a project only
    // names its `repository` for the link to appear.
    const editLink = site.editLink;
    const editPattern = editLink && typeof editLink === "object" ? editLink.pattern ?? null : null;
    const editContext = editLink && !editPattern && site.repository ? repositoryContext(root) : null;
    const editBranch = editContext ? branchName(root) : null;

    const editAddress = (path) => {
        if (!editLink) return undefined;
        if (editPattern) return editPattern.replace(":path", path);
        if (!editContext) return undefined;

        const file = joinRepositoryPath(editContext.prefix, path);
        return `${site.repository.replace(/\/+$/, "")}/edit/${editBranch}/${file}`;
    };

    const compiled = {};
    for (const language of languageIds) {
        compiled[language] = [];

        for (const page of site.docs) {
            const folder = site.sectionsNested ? page.section ?? "docs" : "";
            const local = join(root, language, folder, `${page.slug}.md`);
            const source = page.source ? resolve(root, page.source) : null;
            const fallbackFile = join(root, defaultLanguage, folder, `${page.slug}.md`);
            const file = [local, source, fallbackFile].find((candidate) => candidate && existsSync(candidate));

            if (!file) {
                throw new Error(`No Markdown for "${page.slug}" (${language}): write ${relative(root, local)}.`);
            }

            const result = await compileFile(file, language);
            const path = relative(root, file).split(sep).join("/");
            const fromSource = source !== null && file === source;

            // `labels.<language>.titles` renames a page: the sidebar, the tab and the heading it
            // starts with all say the same, which is what a file the project does not write needs.
            const renamed = labels[language]?.titles?.[page.slug];

            compiled[language].push({
                slug: page.slug,
                section: page.section ?? "docs",
                group: page.group ?? "docs",
                title: renamed ?? result.title,
                description: result.description,
                headings: result.headings,
                outline: result.outline,
                html: renamed ? retitle(result.html, renamed) : result.html,
                text: result.text,
                sections: result.sections,
                file,
                path,
                edit: editAddress(path),
                // A file kept outside the site folder is read again in the browser, so a release
                // that lands after the last build still shows its text.
                remote: fromSource ? remoteUrl(site.repository, page.remote) : undefined,
                fallback: file === fallbackFile && language !== defaultLanguage,
                lastUpdated: site.lastUpdated && result.lastUpdated !== null
                    ? (result.lastUpdated ?? gitDate(root, file))
                    : null,
            });
        }
    }

    /**
     * A language may write its own landing page as `<language>/index.md`. Without one the theme draws
     * the home page from the config and the labels, which is what most sites want. Unlike a page, a
     * landing page is not replaced by the default language's: "no index.md" means "use the template".
     */
    const homes = {};
    for (const language of languageIds) {
        const file = join(root, language, "index.md");

        if (!existsSync(file)) {
            homes[language] = null;
            continue;
        }

        const result = await compileFile(file, language);
        homes[language] = {
            language,
            title: result.title,
            description: result.description,
            html: result.html,
            text: result.text,
            sections: result.sections,
        };
    }

    const groups = [...new Set(site.docs.map((page) => page.group ?? "docs"))];
    const sections = site.sectionsNested
        ? site.sections.map((section) => ({id: section.id, name: section.name ?? section.id}))
        : [{id: "docs", name: null}];

    return {
        root,
        configDir,
        site,
        languages: languageIds.map((id) => ({id, label: labels[id]?.language ?? id})),
        labels,
        defaultLanguage,
        pages: compiled,
        home: homes,
        groups,
        sections,
        known,
    };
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
            routes.push({
                path: `/${id}/${page.section}/${page.slug}/`,
                kind: "doc",
                language: id,
                section: page.section,
                slug: page.slug,
            });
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
        const home = ctx.home?.[id];
        if (home) {
            const url = `/${id}/`;

            entries.push({
                language: id,
                group: "home",
                page: home.title,
                title: home.title,
                url,
                text: home.text ?? "",
                level: "page",
            });

            for (const section of home.sections ?? []) {
                entries.push({
                    language: id,
                    group: "home",
                    page: home.title,
                    title: section.title,
                    url: `${url}#${section.id}`,
                    text: section.text,
                    level: "section",
                });
            }
        }

        for (const page of docsOf(ctx, id)) {
            const url = `/${id}/${page.section}/${page.slug}/`;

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
