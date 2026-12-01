/** One documentation page: the sidebar, the rendered Markdown, the outline and the pager. */
import React, {useEffect, useState} from "react";
import {useCopy, useDoc, useLanguage, useOutline} from "../app/context";
import {themeModule} from "../app/data";
import {ChevronDownIcon, MenuIcon} from "../components/icons";
import {Outline as BuiltInOutline, OutlineList} from "../components/Outline";
import {Pager as BuiltInPager} from "../components/Pager";
import {Sidebar as BuiltInSidebar} from "../components/Sidebar";

export function DocPage() {
    const page = useDoc();
    const copy = useCopy();
    const outline = useOutline();
    const {language} = useLanguage();
    const slots = themeModule.slots ?? {};
    const Sidebar = slots.sidebar ?? BuiltInSidebar;
    const Outline = slots.outline ?? BuiltInOutline;
    const Pager = slots.pager ?? BuiltInPager;
    const theme = (copy.theme ?? {}) as Record<string, string>;
    const [body, setBody] = useState(page?.html ?? "");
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

    // A page built from a file the repository owns reads the newest copy; the built body stays if that fails.
    useEffect(() => {
        setBody(page?.html ?? "");
        if (!page?.remote) return;

        const controller = new AbortController();

        fetch(page.remote, {cache: "no-store", signal: controller.signal})
            .then(async (response) => (response.ok ? (await response.text()).trim() : ""))
            .then((live) => {
                if (live) setBody(live);
            })
            .catch(() => {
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
                            <OutlineList onPick={() => setContents(false)}/>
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

            <Outline/>
        </div>
    );
}
