/** The landing page: what the project is, what it looks like, and how to get it. */
import React, {useEffect, useState} from "react";
import {useCopy, useHome, useLanguage, useRouter, useSite} from "../app/context";
import {docPath, pagePath, withBase} from "../app/router";
import {type HomeAction, type ResolvedHomeAction, themeModule} from "../app/data";
import {glyphs, type GlyphProps} from "../components/icons";
import {Link} from "../components/Link";

interface HomeLabels {
    tagline?: string;
    download?: string;
    documentation?: string;
    installScript?: string;
    whatTitle?: string;
    whatText?: string;
    featuresTitle?: string;
    features?: { name: string; text: string }[];
    howTitle?: string;
    how?: string[];
    installTitle?: string;
    installWindows?: string;
    installLinux?: string;
    platforms?: { name: string; note: string }[];
    readme?: string;
    mainWindow?: string;
    mainWindowAlt?: string;
    popupTitle?: string;
    popupText?: string;
    popupCaption?: string;
    popupAlt?: string;
    noteTitle?: string;
    noteText?: string;
}

type Platform = "windows" | "linux" | "other";

function detectPlatform(): Platform {
    const text = `${navigator.platform} ${navigator.userAgent}`.toLowerCase();
    if (text.includes("win")) return "windows";
    if (text.includes("linux") || text.includes("x11")) return "linux";
    return "other";
}

/** A label may carry a link written as `[text](https://…)`; everything else stays text. */
function withLinks(text: string) {
    return text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, index) => {
        const match = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);

        return match
            ? <a href={match[2]} key={index} target="_blank" rel="noreferrer">{match[1]}</a>
            : <React.Fragment key={index}>{part}</React.Fragment>;
    });
}

const defaultActionKeys = ["download", "documentation", "installScript", "repository"] as const;

const defaultLabels: Record<string, string> = {
    download: "Download",
    documentation: "Documentation",
    repository: "GitHub",
};

function isExternalHref(href: string) {
    return /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href);
}

function resolveHref(href: string) {
    return /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href) ? href : withBase(href);
}

/** The landing page's hero actions, resolved from `homeActions`, `scriptInstall`, labels and theme glyphs. */
export function useHomeActions(): ResolvedHomeAction[] {
    const site = useSite();
    const copy = useCopy();
    const {language} = useLanguage();
    const {docs} = useRouter();
    const home = (copy.home ?? {}) as HomeLabels;
    const homeLabels = home as Record<string, unknown>;
    const first = docs[language]?.[0] ?? null;
    const actionIcons = themeModule.icons?.actions ?? {};

    // `scriptInstall` may name a page of the site ("scripts", "#/scripts") or be a plain address.
    const named = site.scriptInstall?.replace(/^#\/?/, "") ?? "";
    const scriptHref = site.scriptInstall
        ? (site.pages.some((page) => page.key === named)
            ? withBase(pagePath(language, named))
            : site.scriptInstall)
        : undefined;

    const defaults: Record<string, HomeAction> = {
        download: {
            key: "download",
            label: typeof homeLabels.download === "string" ? homeLabels.download : undefined,
            href: site.releases,
            icon: "download",
            variant: "primary",
            target: "_blank",
        },
        documentation: first ? {
            key: "documentation",
            label: typeof homeLabels.documentation === "string" ? homeLabels.documentation : undefined,
            href: withBase(docPath(language, first.section, first.slug)),
            icon: "book",
        } : {},
        installScript: scriptHref ? {
            key: "installScript",
            label: typeof homeLabels.installScript === "string" ? homeLabels.installScript : undefined,
            href: scriptHref,
            icon: null,
            target: "_self",
        } : {},
        repository: site.repository ? {
            key: "repository",
            label: "GitHub",
            href: site.repository,
            icon: "github",
            target: "_blank",
        } : {},
    };

    const entries: HomeAction[] = site.homeActions ?? defaultActionKeys.map((key) => ({key}));
    const resolved: ResolvedHomeAction[] = [];

    entries.forEach((entry, index) => {
        if (!entry || entry.hidden) return;

        const base = entry.key ? defaults[entry.key] : undefined;
        const key = entry.key ?? entry.label ?? `action-${index}`;
        const homeLabel = entry.key && typeof homeLabels[entry.key] === "string"
            ? homeLabels[entry.key] as string
            : undefined;
        const label = entry.label
            ?? homeLabel
            ?? base?.label
            ?? defaultLabels[key]
            ?? (key in defaults ? undefined : entry.key);
        const href = entry.href !== undefined
            ? resolveHref(entry.href)
            : entry.page !== undefined
                ? withBase(pagePath(language, entry.page))
                : base?.href;

        if (href === undefined || !label) return;

        const external = isExternalHref(href);
        const target = entry.target ?? base?.target ?? (external ? "_blank" : undefined);
        const variant = entry.variant ?? base?.variant ?? "default";

        let icon: React.ComponentType<GlyphProps> | null = null;
        const customForKey = entry.key !== undefined && Object.prototype.hasOwnProperty.call(actionIcons, entry.key);

        if (entry.icon !== undefined) {
            if (entry.icon !== null && entry.icon !== "") {
                const custom = actionIcons[entry.icon];
                icon = custom !== undefined ? custom : glyphs[entry.icon] ?? null;
            }
        } else if (customForKey) {
            icon = actionIcons[entry.key!] ?? null;
        } else if (base?.icon === null || base?.icon === "") {
            icon = null;
        } else {
            const name = base?.icon ?? entry.key;
            icon = name ? glyphs[name] ?? null : null;
        }

        resolved.push({key, label, href, target, variant, icon});
    });

    return resolved;
}

export interface HomeActionsProps {
    /** Use these actions instead of the site's configured row. */
    actions?: ResolvedHomeAction[];
    className?: string;
}

/** The hero action row, also usable on a project's own landing page. */
export function HomeActions({actions, className}: HomeActionsProps = {}) {
    const configured = useHomeActions();
    const list = actions ?? configured;

    if (list.length === 0) return null;

    return (
        <div className={className ? `pr-hero__actions ${className}` : "pr-hero__actions"}>
            {list.map((action, index) => {
                const Glyph = action.icon;
                const content = (
                    <>
                        {Glyph && <Glyph size={16}/>}
                        {action.label}
                    </>
                );
                const buttonClass = action.variant === "primary" ? "pr-button pr-button--primary" : "pr-button";
                const key = `${action.key}-${index}`;

                if (isExternalHref(action.href) || action.target === "_blank" || action.href.startsWith("#")) {
                    return (
                        <a className={buttonClass} href={action.href} key={key} target={action.target}
                           rel={action.target === "_blank" ? "noreferrer" : undefined}>
                            {content}
                        </a>
                    );
                }

                return (
                    <Link className={buttonClass} href={action.href} key={key} target={action.target}>
                        {content}
                    </Link>
                );
            })}
        </div>
    );
}

export function HomePage() {
    const site = useSite();
    const copy = useCopy();
    const {language} = useLanguage();
    const written = useHome();
    const home = (copy.home ?? {}) as HomeLabels;
    const gallery = site.screenshots.gallery ?? [];
    const slots = themeModule.slots ?? {};

    // A project may list its platform cards in the config or, as the older sites do, in the labels.
    const platforms = site.platforms.length > 0 ? site.platforms : (home.platforms ?? []);

    // The project's own glyphs for the feature and platform cards, when `theme/index.mjs` supplies them.
    const icons = themeModule.icons ?? {};
    const featureIcons = icons.features ?? [];
    const platformIcons = icons.platforms ?? [];

    // Read after hydration: the server does not know which system the reader is on.
    const [platform, setPlatform] = useState<Platform>("other");
    useEffect(() => setPlatform(detectPlatform()), []);

    // A language may write its own landing page as `<language>/index.md`; without one this built-in
    // template draws it. `theme.home` replaces it at the route level, so a custom landing can wrap
    // this component without recursing back into itself.
    if (written) {
        return (
            <>
                {slots.homeStart && <slots.homeStart language={language}/>}
                <article className="pr-home pr-doc__body pr-home--written"
                         dangerouslySetInnerHTML={{__html: written.html}}/>
                {slots.homeEnd && <slots.homeEnd language={language}/>}
            </>
        );
    }

    return (
        <div className="pr-home">
            {slots.homeStart && <slots.homeStart language={language}/>}
            <section className="pr-hero">
                {site.icon &&
                    <img className="pr-hero__icon" src={`${site.base}${site.icon.replace(/^\.?\//, "")}`} alt=""/>}
                <h1>{site.name}</h1>
                <p className="pr-hero__tagline">{home.tagline ?? site.tagline}</p>

                <HomeActions/>
            </section>

            {site.screenshots.main && (
                <figure className="pr-shot">
                    <img src={site.screenshots.main} alt={home.mainWindowAlt ?? ""}/>
                    {home.mainWindow && <figcaption>{home.mainWindow}</figcaption>}
                </figure>
            )}

            {(home.whatTitle || home.whatText) && (
                <section className="pr-section">
                    {home.whatTitle && <h2>{home.whatTitle}</h2>}
                    {home.whatText && <p className="pr-lead">{home.whatText}</p>}
                </section>
            )}

            {gallery.length > 0 && (
                <section className="pr-section">
                    <div className="pr-gallery">
                        {gallery.map((shot) => (
                            <figure className="pr-shot" key={shot.src}>
                                <img src={shot.src} alt={shot.alt ?? ""} loading="lazy"/>
                            </figure>
                        ))}
                    </div>
                </section>
            )}

            {home.popupTitle && (
                <section className="pr-section">
                    <div className="pr-popup">
                        {site.screenshots.popup && (
                            <figure className="pr-shot">
                                <img src={site.screenshots.popup} alt={home.popupAlt ?? ""}/>
                                {home.popupCaption && <figcaption>{home.popupCaption}</figcaption>}
                            </figure>
                        )}
                        <div>
                            <h2>{home.popupTitle}</h2>
                            {home.popupText && <p className="pr-lead">{home.popupText}</p>}
                        </div>
                    </div>
                </section>
            )}

            {home.featuresTitle && home.features && (
                <section className="pr-section">
                    <h2>{home.featuresTitle}</h2>
                    <div className="pr-grid">
                        {home.features.map((feature, index) => {
                            const Glyph = featureIcons[index];

                            return (
                                <article className="pr-card" key={feature.name}>
                                    {Glyph && (
                                        <span className="pr-card__icon">
                                            <Glyph size={18}/>
                                        </span>
                                    )}
                                    <h3>{feature.name}</h3>
                                    <p>{feature.text}</p>
                                </article>
                            );
                        })}
                    </div>
                </section>
            )}

            {home.howTitle && home.how && (
                <section className="pr-section">
                    <h2>{home.howTitle}</h2>
                    <ol className="pr-steps">
                        {home.how.map((step) => <li key={step}>{step}</li>)}
                    </ol>
                </section>
            )}

            {home.installTitle && (
                <section className="pr-panel">
                    <h2>{home.installTitle}</h2>

                    {home.installWindows && (platform === "windows" || platform === "other") && (
                        <p>{withLinks(home.installWindows)}</p>
                    )}
                    {home.installLinux && (platform === "linux" || platform === "other") && (
                        <p>{home.installLinux}</p>
                    )}

                    {platforms.length > 0 && (
                        <div className="pr-platforms">
                            {platforms.map((entry, index) => {
                                const Glyph = platformIcons[index];

                                return (
                                    <a className="pr-platform" href={site.releases} key={entry.name} target="_blank"
                                       rel="noreferrer">
                                        <strong>
                                            <span className="pr-platform__name">
                                                {Glyph && <Glyph size={16}/>}
                                                {entry.name}
                                            </span>
                                            <span className="pr-platform__arrow" aria-hidden="true">↗</span>
                                        </strong>
                                        <span>{entry.note}</span>
                                    </a>
                                );
                            })}
                        </div>
                    )}

                    {home.readme && <p className="pr-note"><a href={site.repository}>{home.readme}</a></p>}
                </section>
            )}

            {home.noteTitle && (
                <section className="pr-section">
                    <aside className="pr-aside pr-aside--warning">
                        <p className="pr-aside__title">{home.noteTitle}</p>
                        <p>{home.noteText}</p>
                    </aside>
                </section>
            )}
            {slots.homeEnd && <slots.homeEnd language={language}/>}
        </div>
    );
}
