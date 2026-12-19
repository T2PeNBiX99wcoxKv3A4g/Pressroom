/** The shell every page shares: the bar, the progress line, the page itself and the footer. */
import React, {useEffect, useRef} from "react";
import {SiteProvider, useCopy, useLanguage, useRouter, useSite} from "./app/context";
import type {DocPage, HomeContent} from "./app/data";
import {themeModule} from "./app/data";
import {CustomPage} from "./pages/CustomPage";
import {DocPage as Doc} from "./pages/Doc";
import {HomePage} from "./pages/Home";
import {NotFound} from "./pages/NotFound";
import {Footer as BuiltInFooter} from "./components/Footer";
import {Header as BuiltInHeader} from "./components/Header";

function Page() {
    const {route} = useRouter();
    const Missing = themeModule.slots?.notFound ?? NotFound;
    const Landing = themeModule.home;

    if (route.kind === "doc") return <Doc key={`${route.language}/${route.slug}`}/>;
    if (route.kind === "page") return <CustomPage key={`${route.language}/${route.key}`}/>;
    if (route.kind === "home")
        return Landing ? <Landing key={route.language} language={route.language}/> : <HomePage/>;

    return <Missing/>;
}

/** The site around the page: everything that does not change when the page does. */
export function SiteShell() {
    const {route, pending, navigate, prefetch} = useRouter();
    const slots = themeModule.slots ?? {};
    const Header = slots.header ?? BuiltInHeader;
    const Footer = slots.footer ?? BuiltInFooter;
    const Banner = slots.banner;
    const copy = useCopy();
    const site = useSite();
    const {language} = useLanguage();
    const Layout = themeModule.Layout ?? React.Fragment;
    const theme = (copy.theme ?? {}) as Record<string, string>;
    const enhanced = useRef(false);

    // The site's own code gets one hook into the browser, after the first page is on screen.
    useEffect(() => {
        if (enhanced.current) return;
        enhanced.current = true;

        themeModule.enhance?.({
            site,
            labels: copy,
            language,
            path: route.kind === "redirect" || route.kind === "notfound" ? "/" : route.path,
            navigate,
            prefetch,
        });
    }, [copy, language, navigate, prefetch, route, site]);

    // A link written in Markdown has no React handler; this one press catches all of them.
    const intercept = (event: React.MouseEvent<HTMLDivElement>) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }

        const anchor = (event.target as Element).closest("a");
        const href = anchor?.getAttribute("href");

        if (!anchor || !href || href.startsWith("#") || /^(mailto:|tel:)/i.test(href)) return;
        if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

        const url = new URL(href, window.location.href);
        if (url.origin !== window.location.origin) return;

        event.preventDefault();
        navigate(`${url.pathname}${url.search}${url.hash}`);
    };

    // The drawer on a phone hangs below the bar, so the bar has to say how tall it is.
    useEffect(() => {
        const header = document.querySelector(".pr-header");
        if (!header) return;

        const measure = () => document.documentElement.style.setProperty("--pr-bar-height", `${header.clientHeight}px`);
        measure();

        const observer = new ResizeObserver(measure);
        observer.observe(header);
        return () => observer.disconnect();
    }, []);

    // The page decides where the reader lands: an anchor if the address has one, the top otherwise.
    useEffect(() => {
        if (route.kind === "redirect" || route.kind === "notfound") return;
        const hash = window.location.hash;
        if (hash) {
            const target = document.getElementById(decodeURIComponent(hash.slice(1)));
            if (target) {
                target.scrollIntoView({block: "start"});
                return;
            }
        }

        window.scrollTo(0, 0);
    }, [route]);

    // Back and forward move through the history the same way a click does.
    useEffect(() => {
        const pop = () => navigate(`${window.location.pathname}${window.location.search}${window.location.hash}`, {replace: true});
        window.addEventListener("popstate", pop);

        return () => window.removeEventListener("popstate", pop);
    }, [navigate]);

    return (
        <Layout>
            <div className="pr-shell" onClick={intercept}>
                <a className="pr-skip" href="#content">{theme.skip ?? "Skip to content"}</a>
                <div className="pr-progress" data-active={pending ? "true" : undefined}/>
                <Header/>
                {Banner && <Banner/>}
                <main className="pr-main" id="content" data-pending={pending ? "true" : undefined}>
                    {/* A new key remounts the page, which is what lets it fade in. */}
                    <div className="pr-enter"
                         key={route.kind === "redirect" || route.kind === "notfound" ? "not-found" : route.path}>
                        {slots.pageStart && <slots.pageStart language={language}/>}
                        <Page/>
                        {slots.pageEnd && <slots.pageEnd language={language}/>}
                    </div>
                </main>
                {route.kind === "home" && <Footer/>}
            </div>
        </Layout>
    );
}

/** The whole site for one address; the server renders one, and the browser hydrates it. */
export function SiteApp({path, page, home}: { path: string; page?: DocPage | null; home?: HomeContent | null }) {
    return (
        <SiteProvider initialPath={path} initialPage={page} initialHome={home}>
            <SiteShell/>
        </SiteProvider>
    );
}



