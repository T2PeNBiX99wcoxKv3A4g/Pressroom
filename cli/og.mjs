// `pressroom og`: redraws the preview images of a finished build, for a change to the theme or the
// names that does not need a new bundle.
import {join, resolve} from "node:path";

import {copyPreview, previewPath, renderPreview} from "../plugin/og.mjs";
import {loadSite, routesOf} from "../plugin/site.mjs";

export async function og({root, outDir}) {
    const context = await loadSite(root);
    const target = resolve(root, outDir ?? join(".pressroom", "dist"));

    const routes = routesOf(context).map((route) => ({...route, publicDir: join(root, "public")}));
    let drawn = 0;

    for (const route of routes) {
        if (await renderPreview({ctx: context, route, outDir: target, cacheDir: join(root, ".pressroom", ".cache", "og")})) drawn++;
    }

    const home = previewPath({kind: "home", language: context.defaultLanguage});
    copyPreview(home, target);

    console.log(`pressroom: ${drawn} preview image(s) -> ${join(target, "og")}`);
}
