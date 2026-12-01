/** The outline of the page on screen, with the section being read marked as it goes by. */
import React, {useEffect, useRef, useState} from "react";
import {useCopy, useOutline} from "../app/context";

/** One heading of the outline. */
export interface Heading {
    id: string;
    text: string;
    depth: number;
}

/** The headings themselves, shared by the desktop column and the phone's panel. */
export function OutlineList({onPick, headings}: {onPick?: () => void; headings?: Heading[]}) {
    const built = useOutline();
    const outline = headings ?? built;
    const [active, setActive] = useState("");
    const [mark, setMark] = useState({top: 0, height: 0, shown: false});
    const list = useRef<HTMLUListElement>(null);

    useEffect(() => {
        if (outline.length === 0) return;

        const targets = outline
            .map((heading) => document.getElementById(heading.id))
            .filter((element): element is HTMLElement => element !== null);

        const observer = new IntersectionObserver((entries) => {
            const visible = entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

            if (visible[0]) setActive(visible[0].target.id);
        }, {rootMargin: "-80px 0px -70% 0px"});

        for (const target of targets) observer.observe(target);
        return () => observer.disconnect();
    }, [outline]);

    // The bar that follows the heading being read moves between the entries.
    useEffect(() => {
        const item = list.current?.querySelector<HTMLElement>(".is-active");
        if (!item) {
            setMark((current) => ({...current, shown: false}));
            return;
        }

        setMark({top: item.offsetTop, height: item.offsetHeight, shown: true});

        // Keep it inside its own scroller, without moving the page.
        const scroller = item.closest<HTMLElement>(".pr-outline, .pr-local-nav__panel");
        if (!scroller) return;

        const itemBox = item.getBoundingClientRect();
        const box = scroller.getBoundingClientRect();

        if (itemBox.top < box.top) scroller.scrollTo({top: scroller.scrollTop - (box.top - itemBox.top), behavior: "smooth"});
        else if (itemBox.bottom > box.bottom) scroller.scrollTo({top: scroller.scrollTop + (itemBox.bottom - box.bottom), behavior: "smooth"});
    }, [active, outline]);

    return (
        <div className="pr-outline__wrap">
            <span
                className={mark.shown ? "pr-outline__mark is-visible" : "pr-outline__mark"}
                style={{transform: `translateY(${mark.top}px)`, height: mark.height}}
                aria-hidden="true"
            />

            <ul className="pr-outline__list" ref={list}>
                {outline.map((heading) => (
                    <li key={heading.id}
                        className={heading.depth > 2 ? "pr-outline__item is-nested" : "pr-outline__item"}>
                        <a
                            className={active === heading.id ? "is-active" : undefined}
                            href={`#${heading.id}`}
                            onClick={onPick}
                        >
                            {heading.text}
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export function Outline({headings}: {headings?: Heading[]}) {
    const built = useOutline();
    const outline = headings ?? built;
    const copy = useCopy();
    const theme = (copy.theme ?? {}) as Record<string, string>;

    if (outline.length === 0) return null;

    return (
        <aside className="pr-outline">
            <p className="pr-outline__title">{theme.outline ?? "On this page"}</p>
            <OutlineList headings={outline}/>
        </aside>
    );
}
