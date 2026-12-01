/** The search dialog: one entry per page and per section, read from an index built with the site. */
import React, {useEffect, useMemo, useRef, useState} from "react";
import {createPortal} from "react-dom";
import {useCopy, useLanguage} from "../app/context";
import {withBase} from "../app/router";
import {CloseIcon, SearchIcon} from "./icons";

interface Entry {
    language: string;
    group: string;
    page: string;
    title: string;
    url: string;
    text: string;
    level: "page" | "section";
}

interface Hit extends Entry {
    score: number;
    snippet: string;
}

const LIMIT = 20;

/** Case- and accent-insensitive enough for a documentation search. */
const normalise = (value: string) => value.toLowerCase();

function tokensOf(query: string) {
    return normalise(query).split(/\s+/).filter(Boolean);
}

/** Where the match is, with a little context either side, so a result can be judged without opening it. */
function snippetOf(text: string, tokens: string[]) {
    const lower = normalise(text);
    let at = -1;

    for (const token of tokens) {
        const found = lower.indexOf(token);
        if (found !== -1 && (at === -1 || found < at)) at = found;
    }

    if (at === -1) return text.slice(0, 140);

    const start = Math.max(0, at - 40);
    const end = Math.min(text.length, at + 120);

    return `${start > 0 ? "…" : ""}${text.slice(start, end).trim()}${end < text.length ? "…" : ""}`;
}

/**
 * Every word has to appear somewhere. A word in a section title counts for more than one in the body,
 * and a word at the start of a title for more still, so the page the reader means comes first.
 */
function search(index: Entry[], query: string): Hit[] {
    const tokens = tokensOf(query);
    if (tokens.length === 0) return [];

    const hits: Hit[] = [];

    for (const entry of index) {
        const title = normalise(entry.title);
        const page = normalise(entry.page);
        const text = normalise(entry.text);
        let score = 0;
        let matched = true;

        for (const token of tokens) {
            let value = 0;

            if (title.startsWith(token)) value += 90;
            else if (title.includes(token)) value += 55;
            if (page.startsWith(token)) value += 45;
            else if (page.includes(token)) value += 30;
            if (text.includes(token)) value += 8;

            if (value === 0) {
                matched = false;
                break;
            }

            score += value;
        }

        if (!matched) continue;

        // A short section that matches is more likely what was meant than a long one that happens to.
        score += Math.max(0, 30 - Math.floor(text.length / 200));
        if (entry.level === "section") score += 6;

        hits.push({...entry, score, snippet: snippetOf(entry.text, tokens)});
    }

    return hits
        .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
        .slice(0, LIMIT);
}

/** Wraps the query in `<mark>`, so the eye lands on why a result is there. */
function highlight(text: string, tokens: string[]) {
    if (tokens.length === 0) return text;

    const pattern = new RegExp(`(${tokens.map((token) => token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
    const parts = text.split(pattern);

    return parts.map((part, index) =>
        tokens.includes(normalise(part)) ? <mark key={index}>{part}</mark> :
            <React.Fragment key={index}>{part}</React.Fragment>);
}

interface SearchDialogProps {
    onClose: (closing?: boolean) => void;
    onOpenPage: (href: string) => void;
    closing?: boolean;
}

export function SearchDialog({onClose, onOpenPage, closing = false}: SearchDialogProps) {
    const copy = useCopy();
    const {language} = useLanguage();
    const labels = (copy.theme ?? {}) as Record<string, string>;
    const [index, setIndex] = useState<Entry[] | null>(null);
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const input = useRef<HTMLInputElement>(null);
    const list = useRef<HTMLUListElement>(null);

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

    const tokens = useMemo(() => tokensOf(query), [query]);
    const results = useMemo(() => {
        const found = search(index ?? [], query);
        if (index && query.trim() === "") {
            return index
                .filter((entry) => entry.level === "page")
                .slice(0, LIMIT)
                .map((entry) => ({...entry, score: 0, snippet: entry.text.slice(0, 120)}));
        }
        return found;
    }, [index, query]);

    useEffect(() => setActive(0), [query]);

    // Keep the highlighted row inside the list when the arrows walk past the visible part.
    useEffect(() => {
        list.current?.querySelector(".is-active")?.scrollIntoView({block: "nearest"});
    }, [active]);

    const go = (hit: Hit | undefined) => {
        if (hit) onOpenPage(withBase(hit.url));
    };

    return createPortal(
        <div className={closing ? "pr-search is-closing" : "pr-search"} role="dialog" aria-modal="true" aria-label={labels.search ?? "Search"}
             onMouseDown={(event) => {
                 if (event.target === event.currentTarget) onClose();
             }}>
            <div className="pr-search__panel">
                <div className="pr-search__field">
                    <SearchIcon/>
                    <input
                        ref={input}
                        value={query}
                        placeholder={labels.searchPlaceholder ?? labels.search ?? "Search"}
                        aria-label={labels.search ?? "Search"}
                        onChange={(event) => setQuery(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Escape") {
                                event.preventDefault();
                                onClose();
                            }
                            if (event.key === "ArrowDown") {
                                event.preventDefault();
                                setActive((current) => Math.min(current + 1, results.length - 1));
                            }
                            if (event.key === "ArrowUp") {
                                event.preventDefault();
                                setActive((current) => Math.max(current - 1, 0));
                            }
                            if (event.key === "Enter") {
                                event.preventDefault();
                                go(results[active]);
                            }
                        }}
                    />
                    <button className="pr-tool" type="button" onClick={() => onClose()} aria-label={labels.close ?? "Close"}>
                        <CloseIcon/>
                    </button>
                </div>

                <ul className="pr-search__results" ref={list}>
                    {index === null && <li className="pr-search__empty">{labels.loading ?? "Loading…"}</li>}

                    {index !== null && results.length === 0 && (
                        <li className="pr-search__empty">{labels.noResults ?? "No results"}</li>
                    )}

                    {query.trim() === "" && index !== null && (
                        <li className="pr-search__hint">{labels.searchHint ?? "Pages in this language"}</li>
                    )}

                    {results.map((hit, position) => (
                        <li key={hit.url}>
                            <button
                                className={position === active ? "pr-search__hit is-active" : "pr-search__hit"}
                                type="button"
                                onMouseEnter={() => setActive(position)}
                                onClick={() => go(hit)}
                            >
                                <span className="pr-search__head">
                                    <span className="pr-search__title">{highlight(hit.title, tokens)}</span>
                                    {hit.level === "section" && <span className="pr-search__page">{hit.page}</span>}
                                </span>
                                <span className="pr-search__text">{highlight(hit.snippet, tokens)}</span>
                            </button>
                        </li>
                    ))}
                </ul>

                <div className="pr-search__footer">
                    <span>{labels.navigateHint ?? "↑ ↓ to navigate · Enter to open · Esc to close"}</span>
                    <span>{results.length > 0 ? `${results.length}` : ""}</span>
                </div>
            </div>
        </div>,
        document.body,
    );
}


