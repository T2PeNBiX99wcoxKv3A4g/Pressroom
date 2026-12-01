// `pressroom preview`: serves a finished build the way a static host would, clean addresses included.
import {createReadStream, existsSync, statSync} from "node:fs";
import {createServer} from "node:http";
import {extname, join, normalize, resolve} from "node:path";

import {loadSite} from "../plugin/site.mjs";

const types = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".xml": "application/xml; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".map": "application/json; charset=utf-8",
};

export async function preview({root, port, host, outDir}) {
    const target = resolve(root, outDir ?? join(".pressroom", "dist"));
    if (!existsSync(target)) throw new Error(`No build in ${target}; run "pressroom build" first.`);

    const {site} = await loadSite(root);
    const base = site.base;

    const server = createServer((request, response) => {
        const raw = decodeURIComponent((request.url ?? "/").split("?")[0]);

        // The built site lives under its base, exactly as GitHub Pages serves it.
        if (raw === "/" || raw === base.replace(/\/$/, "")) {
            response.writeHead(302, {location: base});
            response.end();
            return;
        }

        if (!raw.startsWith(base)) {
            notFound(response, target);
            return;
        }

        const file = locate(target, raw.slice(base.length - 1));
        if (!file) {
            notFound(response, target);
            return;
        }

        response.writeHead(200, {"content-type": types[extname(file)] ?? "application/octet-stream"});
        createReadStream(file).pipe(response);
    });

    const chosen = port ?? 4173;
    server.listen(chosen, host ?? "localhost", () => {
        console.log(`pressroom: preview at http://${host ?? "localhost"}:${chosen}${base}`);
    });
}

function notFound(response, target) {
    const page = join(target, "404.html");
    response.writeHead(404, {"content-type": types[".html"]});

    if (existsSync(page)) createReadStream(page).pipe(response);
    else response.end("Not found");
}

/** Directory addresses become `index.html`, and an extension-less address may still be a page. */
function locate(target, url) {
    const path = normalize(url).replace(/^(\.\.[/\\])+/, "");
    const direct = join(target, path);

    if (existsSync(direct) && statSync(direct).isFile()) return direct;
    if (existsSync(join(direct, "index.html"))) return join(direct, "index.html");
    if (!extname(direct) && existsSync(join(direct, ".html"))) return join(direct, ".html");

    return null;
}
