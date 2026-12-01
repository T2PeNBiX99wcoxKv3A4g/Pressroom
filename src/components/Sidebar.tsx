/** The documentation sidebar: one block per group, in the order `docs/.pressroom/config.mjs` lists them. */
import React from "react";
import {useCopy, useDocs, useLanguage, useRouter} from "../app/context";
import {docPath, withBase} from "../app/router";
import {Link} from "./Link";

export function Sidebar() {
    const docs = useDocs();
    const {language} = useLanguage();
    const {route, groupLabel} = useRouter();
    const copy = useCopy();
    const theme = (copy.theme ?? {}) as Record<string, string>;
    const groups = [...new Set(docs.map((page) => page.group))];

    return (
        <aside className="pr-sidebar">
            <details className="pr-sidebar__panel" open>
                <summary>{theme.menu ?? "Menu"}</summary>
                <nav aria-label="Documentation">
                    {groups.map((group) => (
                        <div className="pr-sidebar__group" key={group}>
                            <p className="pr-sidebar__title">{groupLabel(group)}</p>
                            {docs.filter((page) => page.group === group).map((page) => {
                                const active = route.kind === "doc" && route.slug === page.slug;

                                return (
                                    <Link
                                        className={active ? "pr-sidebar__link is-active" : "pr-sidebar__link"}
                                        href={withBase(docPath(language, page.slug))}
                                        key={page.slug}
                                        aria-current={active ? "page" : undefined}
                                    >
                                        {page.title}
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                </nav>
            </details>
        </aside>
    );
}

