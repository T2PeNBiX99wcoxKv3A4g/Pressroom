/**
 * The site's own theme file. It is optional: a project that only has Markdown does not need one. Here
 * it registers one extra page, which is how anything that is not Markdown becomes a route.
 */
import Downloads from "./theme/Downloads.tsx";

export default {
    pages: {
        downloads: Downloads,
    },
};
