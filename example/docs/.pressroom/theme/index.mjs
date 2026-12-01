/**
 * The site's own theme file. It is optional: a project that only has Markdown does not need one.
 *
 * - `pages` registers a route per entry, at `/<language>/<key>/`.
 * - `icons` supplies the glyphs the home page's cards draw.
 * - `enhance` runs once in the browser, after the first page is on screen.
 * - `slots` replaces any piece of the shell with a component of the project's own.
 * - every `.css` file under `theme/` is bundled after the framework's own sheet.
 */
import Downloads from "./Downloads.tsx";
import {icons} from "./icons.tsx";

export default {
    pages: {
        downloads: Downloads,
    },

    icons,

    /** Anything the framework does not cover: a widget, analytics, a DOM tweak. */
    enhance({path}) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "pr-to-top";
        button.title = "Back to top";
        button.textContent = "↑";
        button.addEventListener("click", () => window.scrollTo({top: 0, behavior: "smooth"}));
        document.body.appendChild(button);

        const update = () => button.classList.toggle("is-visible", window.scrollY > 480);
        window.addEventListener("scroll", update, {passive: true});
        update();

        console.info(`pressroom: enhanced ${path}`);
    },
};
