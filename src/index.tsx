/**
 * What a project may import from `@t2penbix99wcoxkv3a4g/pressroom/client`: the theme's building blocks
 * and the hooks a custom page needs. Everything else — routes, Markdown, the head, the preview
 * pictures — is handled by the framework.
 */
export {SiteApp, SiteShell} from "./App";

export {
    SiteProvider,
    useCopy,
    useDoc,
    useDocs,
    useHead,
    useHome,
    useLabels,
    useLanguage,
    useOutline,
    useRouter,
    useSite,
    useTokens,
} from "./app/context";

export {buildHead, pageTitle, applyHead} from "./app/head";
export {
    docPath,
    firstDoc,
    groupLabel,
    homePath,
    neighbours,
    pagePath,
    parsePath,
    translate,
    withBase,
    withoutBase,
} from "./app/router";
export {previewPath, previewUrl} from "./app/preview";
export {themeStyle} from "./app/style";

export {Footer} from "./components/Footer";
export {Header} from "./components/Header";
export {Link} from "./components/Link";
export {Outline} from "./components/Outline";
export {Pager} from "./components/Pager";
export {SearchDialog} from "./components/Search";
export {Sidebar} from "./components/Sidebar";
export * from "./components/icons";
export {HomeActions, HomePage, useHomeActions} from "./pages/Home";
export type {HomeActionsProps} from "./pages/Home";
export {DocPage} from "./pages/Doc";

export {useSiteData} from "./app/context";
export type {CollectedFile} from "./app/data";

export type {
    DocPage as DocPageData, DocSummary, HomeAction, HomeContent, Labels, ResolvedHomeAction, SiteConfig,
    SiteLanguage, SiteTheme, ThemeModule
} from "./app/data";
export type {Route} from "./app/router";
export type {Head} from "./app/head";



