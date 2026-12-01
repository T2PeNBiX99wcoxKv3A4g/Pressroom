/** The documentation sidebar: one block per group, in the order `config.mjs` lists them. */
import React, {useEffect, useLayoutEffect, useState} from "react";
import {useCopy, useDocs, useLanguage, useRouter} from "../app/context";
import {sections} from "../app/data";
import {docPath, withBase} from "../app/router";
import {ChevronDownIcon, CloseIcon} from "./icons";
import {Link} from "./Link";

interface SidebarProps {
    /** On a phone this is a drawer; `open` drives it and `onClose` shuts it. */
    open?: boolean;
    onClose?: () => void;
}

const STORAGE = "pressroom.sidebar.closed";

/** The groups a reader folded away, kept in the browser so a page change does not open them again. */
function readClosed(): string[] {
    try {
        const stored = JSON.parse(window.localStorage.getItem(STORAGE) ?? "[]");
        return Array.isArray(stored) ? stored.filter((entry) => typeof entry === "string") : [];
    } catch {
        return [];
    }
}

function saveClosed(groups: string[]) {
    try {
        window.localStorage.setItem(STORAGE, JSON.stringify(groups));
    } catch {
        // A browser that refuses storage keeps the state for this page only.
    }
}

export function Sidebar({open = false, onClose}: SidebarProps) {
    const docs = useDocs();
    const copy = useCopy();
    const {language} = useLanguage();
    const {route, groupLabel} = useRouter();
    const label = (copy.nav as Record<string, string> | undefined)?.docs ?? "Documentation";
    const [closed, setClosed] = useState<string[]>([]);

    // A site may hold several documentation trees; only the open one is listed.
    const current = route.kind === "doc" ? route.section : sections[0]?.id ?? "docs";
    const pages = docs.filter((page) => page.section === current);
    const groups = [...new Set(pages.map((page) => page.group))];

    // The page behind the drawer holds still while it is open.
    useEffect(() => {
        if (!open) return;

        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previous;
        };
    }, [open]);

    const toggle = (group: string) => {
        setClosed((entries) => {
            const next = entries.includes(group)
                ? entries.filter((entry) => entry !== group)
                : [...entries, group];

            saveClosed(next);
            return next;
        });
    };

    // The stored folds are applied after the first paint, so the server's markup still matches.
    // Read before the browser paints, so a folded group never shows open for a frame.
    // On the server the layout effect never runs, and the markup keeps every group open.
    useLayoutEffect(() => setClosed(readClosed()), []);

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

                {sections.length > 1 && (
                    <div className="pr-sidebar__sections">
                        {sections.map((section) => {
                            const first = docs.find((page) => page.section === section.id);
                            const active = section.id === current;

                            return (
                                <Link
                                    className={active ? "pr-sidebar__section is-active" : "pr-sidebar__section"}
                                    href={withBase(docPath(language, section.id, first?.slug ?? ""))}
                                    key={section.id}
                                    onClick={onClose}
                                >
                                    {section.name ?? section.id}
                                </Link>
                            );
                        })}
                    </div>
                )}

                <nav aria-label="Documentation">
                    {groups.map((group) => {
                        const isClosed = closed.includes(group);

                        return (
                            <div className="pr-sidebar__group" key={group}>
                                <button
                                    className="pr-sidebar__title"
                                    type="button"
                                    aria-expanded={!isClosed}
                                    onClick={() => toggle(group)}
                                >
                                    <span>{groupLabel(group)}</span>
                                    <ChevronDownIcon/>
                                </button>

                                <div className={isClosed ? "pr-sidebar__items is-collapsed" : "pr-sidebar__items"}>
                                    <div>
                                        {pages.filter((page) => page.group === group).map((page) => {
                                            const active = route.kind === "doc" && route.slug === page.slug;

                                            return (
                                                <Link
                                                    className={active ? "pr-sidebar__link is-active" : "pr-sidebar__link"}
                                                    href={withBase(docPath(language, page.section, page.slug))}
                                                    key={page.slug}
                                                    aria-current={active ? "page" : undefined}
                                                    onClick={onClose}
                                                >
                                                    {page.title}
                                                </Link>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
}
