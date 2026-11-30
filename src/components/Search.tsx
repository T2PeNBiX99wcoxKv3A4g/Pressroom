/** The search dialog: the index is built with the site, fetched the first time it is opened. */
import React, {useEffect, useMemo, useRef, useState} from "react";
import {useCopy, useLanguage, useRouter} from "../app/context";
import {withBase} from "../app/router";
import {CloseIcon} from "./icons";

interface Entry {
    language: string;
    title: string;
    group: string;
    url: string;
    headings: string[];
    text: string;
}

interface Hit extends Entry {
    score: number;
}

const LIMIT = 12;

/** Every word has to appear somewhere; a title hit outweighs a body hit, so the page the reader means wins. */
function search(index: Entry[], query: string): Hit[] {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return index.slice(0, LIMIT).map((entry) => ({...entry, score: 0}));

    const hits = [];

    for (const entry of index) {
        const title = entry.title.toLowerCase();
        const headings = entry.headings.join(" ").toLowerCase();
        const text = entry.text.toLowerCase();
        let score = 0;
        let matched = true;

        for (const word of words) {
            let value = 0;
            if (title.includes(word)) value += title.startsWith(word) ? 60 : 40;
            if (headings.includes(word)) value += 18;
            if (text.includes(word)) value += 6;

            if (value === 0) {
                matched = false;
                break;
            }
            score += value;
        }

        if (matched) hits.push({...entry, score});
    }

    return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, LIMIT);
}

export function SearchDialog({onClose, onOpenPage}: {onClose: () => void; onOpenPage: (href: string) => void}) {
    const copy = useCopy();
    const {language} = useLanguage();
    const {route} = useRouter();
    const labels = (copy.theme ?? {}) as Record<string, string>;
    const [index, setIndex] = useState<Entry[] | null>(null);
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const input = useRef<HTMLInputElement>(null);

    useEffect(() => {
        let alive = true;

        void import("virtual:pressroom/search").then((module) => {
            if (!alive) return;
            setIndex((module.index as Entry[]).filter((entry) => entry.language === language));
        });

        return () => {
            alive = false;
        };
    }, [language]);

    useEffect(() => {
        input.current?.focus();
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previous;
        };
    }, []);

    const results = useMemo(() => search(index ?? [], query), [index, query]);

    useEffect(() => setActive(0), [query]);

    const go = (hit: Hit | undefined) => {
        if (hit) onOpenPage(withBase(hit.url));
    };

    return (
        <div className="pr-search" role="dialog" aria-modal="true" aria-label={labels.search ?? "Search"} onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
        }}>
            <div className="pr-search__panel">
                <div className="pr-search__field">
                    <input
                        ref={input}
                        value={query}
                        placeholder={labels.searchPlaceholder ?? labels.search ?? "Search"}
                        onChange={(event) => setQuery(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Escape") onClose();
                            if (event.key === "ArrowDown") {
                                event.preventDefault();
                                setActive((current) => Math.min(current + 1, results.length - 1));
                            }
                            if (event.key === "ArrowUp") {
                                event.preventDefault();
                                setActive((current) => Math.max(current - 1, 0));
                            }
                            if (event.key === "Enter") go(results[active]);
                        }}
                    />
                    <button className="pr-tool" type="button" onClick={onClose} aria-label={labels.close ?? "Close"}>
                        <CloseIcon/>
                    </button>
                </div>

                <ul className="pr-search__results">
                    {index === null && <li className="pr-search__empty">{labels.loading ?? "Loading…"}</li>}
                    {index !== null && results.length === 0 && (
                        <li className="pr-search__empty">{labels.noResults ?? "No results"}</li>
                    )}
                    {results.map((hit, position) => (
                        <li key={hit.url}>
                            <button
                                className={position === active ? "pr-search__hit is-active" : "pr-search__hit"}
                                type="button"
                                onMouseEnter={() => setActive(position)}
                                onClick={() => go(hit)}
                            >
                                <span className="pr-search__title">{hit.title}</span>
                                <span className="pr-search__text">{hit.text.slice(0, 120)}</span>
                            </button>
                        </li>
                    ))}
                </ul>

                <div className="pr-search__footer">
                    <span>{labels.navigateHint ?? "↑ ↓ to navigate · Enter to open · Esc to close"}</span>
                    {route.kind === "doc" && <span>{labels.inPage ?? "Search the documentation"}</span>}
                </div>
            </div>
        </div>
    );
}
