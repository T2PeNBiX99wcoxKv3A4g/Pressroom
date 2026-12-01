/** One documentation page: the sidebar, the rendered Markdown, the outline and the pager. */
import React, {useEffect, useState} from "react";
import {useCopy, useDoc, useLanguage, useOutline} from "../app/context";
import {themeModule} from "../app/data";
import {ChevronDownIcon, MenuIcon} from "../components/icons";
import {type Heading, Outline as BuiltInOutline, OutlineList} from "../components/Outline";
import {Pager as BuiltInPager} from "../components/Pager";
import {Sidebar as BuiltInSidebar} from "../components/Sidebar";
import {headingText, slugify} from "../../shared/heading.mjs";

/** The text of a heading, escaped; the renderer escapes its own, a label is written by hand. */
function escapeText(value: string) {
    return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

/** The first heading says the page's name, and keeps the anchor it carried. */
function retitle(html: string, title: string) {
    return html.replace(/<h1([^>]*)>([\s\S]*?)<\/h1>/, (whole, attributes: string, inner: string) => {
        const anchor = /<a class="pr-anchor"[\s\S]*?<\/a>/.exec(inner)?.[0] ?? "";
        return `<h1${attributes}>${escapeText(title)}${anchor}</h1>`;
    });
}

export function DocPage() {
    const page = useDoc();
    const copy = useCopy();
    const builtOutline = useOutline();
    const {language} = useLanguage();
    const slots = themeModule.slots ?? {};
    const Sidebar = slots.sidebar ?? BuiltInSidebar;
    const Outline = slots.outline ?? BuiltInOutline;
    const Pager = slots.pager ?? BuiltInPager;
    const theme = (copy.theme ?? {}) as Record<string, string>;
    const [body, setBody] = useState(page?.html ?? "");
    const [liveOutline, setLiveOutline] = useState<Heading[] | null>(null);
    const outline = liveOutline ?? builtOutline;
    const [tree, setTree] = useState(false);
    const [contents, setContents] = useState(false);

    // Both overlays close with Escape, like every other overlay on the site.
    useEffect(() => {
        if (!tree && !contents) return;

        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            setTree(false);
            setContents(false);
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [tree, contents]);

    // The body is the HTML the build rendered. A page that comes from a file the repository owns is
    // read again here, and the newest copy is rendered with the Markdown parser the browser loads
    // only for such a page — so a changelog written after the last build still reads as a page.
    // Its headings get the same ids the build would give them, and the outline follows them.
    useEffect(() => {
        setBody(page?.html ?? "");
        setLiveOutline(null);

        const remote = page?.remote;
        if (!remote) return;

        const title = page.title;
        const controller = new AbortController();

        const refresh = async () => {
            const response = await fetch(remote, {cache: "no-store", signal: controller.signal});
            if (!response.ok) return;

            const source = (await response.text()).trim();
            if (!source) return;

            const {Marked} = await import("marked");
            const headings: Heading[] = [];
            const used = new Map<string, number>();
            const parser = new Marked({gfm: true, async: false});

            parser.use({
                renderer: {
                    heading(token) {
                        const text = headingText(token.text);

                        let id = slugify(text);
                        const seen = used.get(id) ?? 0;
                        used.set(id, seen + 1);
                        if (seen > 0) id = `${id}-${seen + 1}`;

                        if (token.depth > 1 && token.depth <= 3) headings.push({id, text, depth: token.depth});

                        const inner = this.parser.parseInline(token.tokens);
                        return `<h${token.depth} id="${id}">${inner}` +
                            `<a class="pr-anchor" href="#${id}" aria-hidden="true">#</a></h${token.depth}>`;
                    },
                },
            });

            // The page keeps the name the site gave it, which for a renamed page is the label and
            // not the heading the file happens to start with.
            setBody(retitle(String(parser.parse(source, {async: false})), title));
            setLiveOutline(headings);
        };

        refresh().catch(() => {
            // Offline or refused: the copy the build stored remains.
        });

        return () => controller.abort();
    }, [page]);

    if (!page) return null;

    return (
        <div className="pr-layout">
            {/* On a phone this bar holds the two things the page is navigated with. */}
            <div className="pr-local-nav">
                <button
                    className="pr-local-nav__button"
                    type="button"
                    aria-expanded={tree}
                    onClick={() => {
                        setContents(false);
                        setTree(true);
                    }}
                >
                    <MenuIcon/>
                    {theme.menu ?? "Menu"}
                </button>

                {outline.length > 0 && (
                    <button
                        className="pr-local-nav__button"
                        type="button"
                        aria-expanded={contents}
                        onClick={() => {
                            setTree(false);
                            setContents(!contents);
                        }}
                    >
                        {theme.outline ?? "On this page"}
                        <ChevronDownIcon/>
                    </button>
                )}

                {contents && (
                    <>
                        <div className="pr-local-nav__backdrop" onClick={() => setContents(false)} aria-hidden="true"/>
                        <div className="pr-local-nav__panel">
                            <button
                                className="pr-local-nav__top"
                                type="button"
                                onClick={() => {
                                    setContents(false);
                                    window.scrollTo({top: 0, behavior: "smooth"});
                                }}
                            >
                                {theme.returnToTop ?? "Return to top"}
                            </button>
                            <OutlineList headings={outline} onPick={() => setContents(false)}/>
                        </div>
                    </>
                )}
            </div>

            <Sidebar open={tree} onClose={() => setTree(false)}/>

            <article
                className="pr-doc"
                onClick={(event) => {
                    const button = (event.target as Element).closest("[data-copy]");
                    if (!(button instanceof HTMLElement)) return;

                    const text = button.closest(".pr-code")?.querySelector("pre")?.textContent ?? "";
                    void navigator.clipboard.writeText(text).then(() => {
                        button.textContent = theme.copied ?? "Copied";
                        window.setTimeout(() => {
                            button.textContent = theme.copy ?? "Copy";
                        }, 1500);
                    });
                }}
            >
                {slots.docStart && <slots.docStart language={language} slug={page.slug}/>}
                <div className="pr-doc__body" dangerouslySetInnerHTML={{__html: body}}/>
                <Pager/>
                {slots.docEnd && <slots.docEnd language={language} slug={page.slug}/>}
            </article>

            <Outline headings={outline}/>
        </div>
    );
}
