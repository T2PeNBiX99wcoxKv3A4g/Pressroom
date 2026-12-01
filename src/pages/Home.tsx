/** The landing page: what the project is, what it looks like, and how to get it. */
import React, {useEffect, useState} from "react";
import {useCopy, useHome, useLanguage, useRouter, useSite} from "../app/context";
import {docPath, pagePath, withBase} from "../app/router";
import {themeModule} from "../app/data";
import {BookIcon, DownloadIcon, GitHubIcon} from "../components/icons";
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

/** Fills `{link}` in a sentence with the WebView2 address, without translating the URL. */
function withLink(text: string, url: string | undefined, label: string) {
    if (!url) return text.replace("{link}", label);
    const [before, ...rest] = text.split("{link}");

    return (
        <>
            {before}
            <a href={url} target="_blank" rel="noreferrer">{label}</a>
            {rest.join("{link}")}
        </>
    );
}

export function HomePage() {
    const site = useSite();
    const copy = useCopy();
    const {language} = useLanguage();
    const {docs} = useRouter();
    const written = useHome();
    const home = (copy.home ?? {}) as HomeLabels;
    const gallery = site.screenshots.gallery ?? [];
    const first = docs[language]?.[0] ?? null;

    // A project may list its platform cards in the config or, as the older sites do, in the labels.
    const platforms = site.platforms.length > 0 ? site.platforms : (home.platforms ?? []);

    // The project's own glyphs for the feature and platform cards, when `theme/index.mjs` supplies them.
    const icons = themeModule.icons ?? {};
    const featureIcons = icons.features ?? [];
    const platformIcons = icons.platforms ?? [];

    // `scriptInstall` may name a page of the site ("scripts", "#/scripts") or be a plain address.
    const named = site.scriptInstall?.replace(/^#\/?/, "") ?? "";
    const scriptHref = site.scriptInstall
        ? (site.pages.some((page) => page.key === named)
            ? withBase(pagePath(language, named))
            : site.scriptInstall)
        : null;

    // Read after hydration: the server does not know which system the reader is on.
    const [platform, setPlatform] = useState<Platform>("other");
    useEffect(() => setPlatform(detectPlatform()), []);

    // A project may replace the landing page outright, or write it as `index.md`; without either the
    // theme draws it. The order is deliberate: a component beats a file beats the template.
    const Landing = themeModule.home;
    if (Landing) return <Landing language={language}/>;

    if (written) {
        return <article className="pr-home pr-doc__body pr-home--written"
                        dangerouslySetInnerHTML={{__html: written.html}}/>;
    }

    return (
        <div className="pr-home">
            <section className="pr-hero">
                {site.icon &&
                    <img className="pr-hero__icon" src={`${site.base}${site.icon.replace(/^\.?\//, "")}`} alt=""/>}
                <h1>{site.name}</h1>
                <p className="pr-hero__tagline">{home.tagline ?? site.tagline}</p>

                <div className="pr-hero__actions">
                    <a className="pr-button pr-button--primary" href={site.releases} target="_blank" rel="noreferrer">
                        <DownloadIcon/>{home.download ?? "Download"}
                    </a>
                    {first && (
                        <Link className="pr-button" href={withBase(docPath(language, first.slug))}>
                            <BookIcon/>{home.documentation ?? "Documentation"}
                        </Link>
                    )}
                    {scriptHref && home.installScript && (
                        <a className="pr-button" href={scriptHref}>
                            {home.installScript}
                        </a>
                    )}
                    {site.repository && (
                        <a className="pr-button" href={site.repository} target="_blank" rel="noreferrer">
                            <GitHubIcon/>GitHub
                        </a>
                    )}
                </div>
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
                        <p>{withLink(home.installWindows, site.webView2Url ?? undefined, "Microsoft Edge WebView2")}</p>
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
        </div>
    );
}
