/** The top bar: brand, navigation, and the tools (search, language, appearance, menu). */
import React, {useEffect, useState} from "react";
import {useCopy, useLanguage, useRouter, useSite} from "../app/context";
import {themeModule} from "../app/data";
import {useVersion} from "../app/version";
import {docPath, homePath, pagePath, withBase} from "../app/router";
import {BookIcon, ChevronDownIcon, CloseIcon, CodeIcon, GitHubIcon, GlobeIcon, HomeIcon, MenuIcon, MoonIcon, SearchIcon, SunIcon} from "./icons";
import {Link} from "./Link";
import {SearchDialog as BuiltInSearch} from "./Search";


/** The remembered choice wins, then the site's own setting, then what the system asks for. */
function resolveAppearance(setting: string) {
    if (typeof window === "undefined") return setting === "light" ? "light" : "dark";

    const stored = window.localStorage.getItem("pressroom.appearance");
    if (stored === "light" || stored === "dark") return stored;
    if (setting === "light" || setting === "dark") return setting;

    return window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function Header() {
    const site = useSite();
    const Search = themeModule.slots?.search ?? BuiltInSearch;
    const copy = useCopy();
    const {language, languages, setLanguage} = useLanguage();
    const {route, docs, navigate} = useRouter();
    const version = useVersion();
    const [menu, setMenu] = useState(false);
    const [langOpen, setLangOpen] = useState(false);
    const [searchClosing, setSearchClosing] = useState(false);

    // The dialog fades out before it is taken away.
    const closeSearch = (instant = false) => {
        if (instant) {
            setSearch(false);
            return;
        }

        setSearchClosing(true);
        window.setTimeout(() => {
            setSearch(false);
            setSearchClosing(false);
        }, 150);
    };
    const [search, setSearch] = useState(false);
    const [appearance, setAppearance] = useState(() => resolveAppearance(site.appearance));

    // The page is built with one theme; the reader's own wins as soon as the browser can say which.
    useEffect(() => {
        document.documentElement.dataset.theme = appearance;
    }, [appearance]);

    // A site set to "system" follows the system while the reader has not chosen a side.
    useEffect(() => {
        if (site.appearance !== "system") return;
        if (window.localStorage.getItem("pressroom.appearance")) return;

        const media = window.matchMedia("(prefers-color-scheme: light)");
        const follow = () => setAppearance(media.matches ? "light" : "dark");

        media.addEventListener("change", follow);
        return () => media.removeEventListener("change", follow);
    }, [site.appearance]);

    const nav = (copy.nav ?? {}) as Record<string, string>;
    const theme = (copy.theme ?? {}) as Record<string, string>;
    const first = docs[language]?.[0] ?? null;
    const navIcons = themeModule.icons?.nav ?? {};
    const glyph = (key: string, fallback: React.ComponentType | null) => {
        const custom = navIcons[key];
        if (custom === null) return null;

        const Glyph = custom ?? fallback;
        return Glyph ? <Glyph/> : null;
    };

    // The keyboard shortcut the button advertises; Ctrl+Cmd+K opens it from anywhere on the page.
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                setSearch((open) => !open);
            }

            if (event.key === "Escape") {
                setMenu(false);
                setLangOpen(false);
            }
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    // A new page closes the menu, so it never hangs over the content it just opened.
    useEffect(() => {
        setMenu(false);
        setLangOpen(false);
    }, [route]);

    // A click anywhere else closes the language menu.
    useEffect(() => {
        if (!langOpen) return;

        const onDown = (event: MouseEvent) => {
            // The phone's language row is not inside `.pr-lang`, and a mousedown on the row would
            // otherwise close the list before the click on a language ever lands.
            if (!(event.target as Element).closest(".pr-lang, .pr-nav__row")) setLangOpen(false);
        };

        document.addEventListener("mousedown", onDown);
        return () => document.removeEventListener("mousedown", onDown);
    }, [langOpen]);

    const flip = () => {
        const next = appearance === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        window.localStorage.setItem("pressroom.appearance", next);
        setAppearance(next);
    };

    return (
        <header className="pr-header">
            <div className="pr-header__inner">
                <div className="pr-brand">
                    <Link className="pr-brand__link" href={withBase(homePath(language))}>
                        {site.icon &&
                            <img className="pr-brand__icon" src={`${site.base}${site.icon.replace(/^\.?\//, "")}`}
                                 alt=""/>}
                        <span>{site.name}</span>
                    </Link>
                    {version && (
                        <a className="pr-version" href={site.releases} target="_blank" rel="noreferrer"
                           title={`${nav.version ?? "Version"} ${version}`}>
                            v{version}
                        </a>
                    )}
                </div>

                <nav className={menu ? "pr-nav is-open" : "pr-nav"}>
                    <Link className={route.kind === "home" ? "pr-nav__link is-active" : "pr-nav__link"}
                          href={withBase(homePath(language))}>
                        {glyph("home", HomeIcon)}{nav.home ?? "Home"}
                    </Link>

                    {first && (
                        <Link className={route.kind === "doc" ? "pr-nav__link is-active" : "pr-nav__link"}
                              href={withBase(docPath(language, first.section, first.slug))}>
                            {glyph("docs", BookIcon)}{nav.docs ?? "Documentation"}
                        </Link>
                    )}

                    {site.pages.map((entry) => (
                        <Link
                            className={route.kind === "page" && route.key === entry.key ? "pr-nav__link is-active" : "pr-nav__link"}
                            href={withBase(pagePath(language, entry.key))}
                            key={entry.key}
                        >
                            {glyph(entry.key, CodeIcon)}{nav[entry.key] ?? entry.key}
                        </Link>
                    ))}

                    {site.extraNav.map((entry) => (
                        <a className="pr-nav__link" href={entry.href} key={entry.key} target="_blank" rel="noreferrer">
                            {glyph(entry.key, CodeIcon)}{nav[entry.key] ?? entry.key}
                        </a>
                    ))}

                    {site.repository && (
                        <a className="pr-nav__link" href={site.repository} target="_blank" rel="noreferrer">
                            {glyph("github", GitHubIcon)}GitHub
                        </a>
                    )}

                    {/* On a phone the language and the appearance switch live in the menu. */}
                    <div className="pr-nav__section">
                        {languages.length > 1 && (
                            <div className="pr-nav__row">
                                <button
                                    className="pr-nav__row-button"
                                    type="button"
                                    aria-expanded={langOpen}
                                    onClick={() => setLangOpen(!langOpen)}
                                >
                                    <GlobeIcon/>
                                    <span>{languages.find((entry) => entry.id === language)?.label ?? language}</span>
                                    <ChevronDownIcon/>
                                </button>

                                {langOpen && (
                                    <div className="pr-nav__languages">
                                        {languages.map((entry) => (
                                            <button
                                                className={entry.id === language ? "is-active" : undefined}
                                                type="button"
                                                key={entry.id}
                                                onClick={() => {
                                                    setLanguage(entry.id);
                                                    setLangOpen(false);
                                                    setMenu(false);
                                                }}
                                            >
                                                {entry.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="pr-nav__row pr-nav__appearance">
                            <span>{theme.appearance ?? "Appearance"}</span>
                            <button
                                className="pr-switch"
                                type="button"
                                role="switch"
                                aria-checked={appearance === "light"}
                                aria-label={theme.appearance ?? "Appearance"}
                                onClick={flip}
                            >
                                <span className="pr-switch__knob"/>
                            </button>
                        </div>
                    </div>
                </nav>

                <div className="pr-tools">
                    {site.search && (
                        <button className="pr-tool" type="button" onClick={() => setSearch(true)}
                                title={theme.search ?? "Search"}>
                            <SearchIcon/>
                            <span className="pr-tool__key">Ctrl K</span>
                        </button>
                    )}

                    {languages.length > 1 && (
                        <div className="pr-lang">
                            <button
                                className="pr-tool pr-tool--lang"
                                type="button"
                                aria-expanded={langOpen}
                                aria-label={theme.language ?? "Language"}
                                onClick={() => setLangOpen(!langOpen)}
                            >
                                <GlobeIcon/>
                                <span>{languages.find((entry) => entry.id === language)?.label ?? language}</span>
                                <ChevronDownIcon/>
                            </button>

                            {langOpen && (
                                <ul className="pr-lang__menu">
                                    {languages.map((entry) => (
                                        <li key={entry.id}>
                                            <button
                                                className={entry.id === language ? "is-active" : undefined}
                                                type="button"
                                                onClick={() => {
                                                    setLanguage(entry.id);
                                                    setLangOpen(false);
                                                    setMenu(false);
                                                }}
                                            >
                                                {entry.label}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}

                    <button className="pr-tool pr-tool--appearance" type="button" onClick={flip}
                            title={theme.appearance ?? "Appearance"}>
                        {appearance === "dark" ? <SunIcon/> : <MoonIcon/>}
                    </button>

                    <button className="pr-tool pr-burger" type="button" onClick={() => setMenu(!menu)}
                            aria-label={theme.menu ?? "Menu"}>
                        {menu ? <CloseIcon/> : <MenuIcon/>}
                    </button>
                </div>
            </div>

            {search && <Search closing={searchClosing} onClose={closeSearch} onOpenPage={(href) => {
                setSearch(false);
                navigate(href);
            }}/>}
        </header>
    );
}
