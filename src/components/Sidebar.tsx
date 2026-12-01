/** The documentation sidebar: one block per group, in the order `config.mjs` lists them. */
import React, {useEffect} from "react";
import {useCopy, useDocs, useLanguage, useRouter} from "../app/context";
import {docPath, withBase} from "../app/router";
import {CloseIcon} from "./icons";
import {Link} from "./Link";

interface SidebarProps {
    /** On a phone this is a drawer; `open` drives it and `onClose` shuts it. */
    open?: boolean;
    onClose?: () => void;
}

export function Sidebar({open = false, onClose}: SidebarProps) {
    const docs = useDocs();
    const copy = useCopy();
    const {language} = useLanguage();
    const {route, groupLabel} = useRouter();
    const groups = [...new Set(docs.map((page) => page.group))];
    const label = (copy.nav as Record<string, string> | undefined)?.docs ?? "Documentation";

    // The page behind the drawer holds still while it is open.
    useEffect(() => {
        if (!open) return;

        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previous;
        };
    }, [open]);

    return (
        <>
            {onClose && (
                <div className={open ? "pr-backdrop is-open" : "pr-backdrop"} onClick={onClose} aria-hidden="true"/>
            )}

            <aside className={open ? "pr-sidebar is-open" : "pr-sidebar"}>
                {onClose && (
                    <div className="pr-sidebar__head">
                        <span>{label}</span>
                        <button className="pr-sidebar__close" type="button" onClick={onClose} aria-label="Close">
                            <CloseIcon/>
                        </button>
                    </div>
                )}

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
                                        onClick={onClose}
                                    >
                                        {page.title}
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                </nav>
            </aside>
        </>
    );
}
