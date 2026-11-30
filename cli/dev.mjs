// `pressroom dev`: the site with hot reload. Pages are rendered in the browser, so a refresh is
// instant; the build is what turns every address into its own HTML file.
import {createServer} from "vite";
import react from "@vitejs/plugin-react";

import {pressroom} from "../plugin/index.mjs";
import {loadSite} from "../plugin/site.mjs";

export async function dev({root, port, host}) {
    const context = await loadSite(root);
    const site = context.site;

    const server = await createServer({
        configFile: false,
        plugins: [pressroom({root, context}), react()],
        server: {port: port ?? 5173, host: host ?? "localhost", strictPort: false},
        logLevel: "info",
    });

    await server.listen();
    server.printUrls();
    console.log(`pressroom: ${site.name} — ${context.languages.length} language(s), ${Object.values(context.pages).flat().length} page(s)`);
}
