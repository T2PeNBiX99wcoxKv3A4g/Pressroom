/** One documentation page: the sidebar, the rendered Markdown, the outline and the pager. */
import React, {useEffect, useState} from "react";
import {useCopy, useDoc} from "../app/context";
import {Outline} from "../components/Outline";
import {Pager} from "../components/Pager";
import {Sidebar} from "../components/Sidebar";

export function DocPage() {
    const page = useDoc();
    const copy = useCopy();
    const theme = (copy.theme ?? {}) as Record<string, string>;
    const [body, setBody] = useState(page?.html ?? "");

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
            <Sidebar/>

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
                <div className="pr-doc__body" dangerouslySetInnerHTML={{__html: body}}/>
                <Pager/>
            </article>

            <Outline/>
        </div>
    );
}
