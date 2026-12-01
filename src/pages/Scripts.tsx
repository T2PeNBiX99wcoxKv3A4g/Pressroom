/** The install page: the files a project offers, with the address that hands each one to it. */
import React, {useState} from "react";
import {useCopy, useSite} from "../app/context";
import {scripts} from "../app/data";
import {CheckIcon, CopyIcon, DownloadIcon} from "../components/icons";

export function ScriptsPage() {
    const site = useSite();
    const copy = useCopy();
    const labels = (copy.scripts ?? {}) as Record<string, string>;
    const [copied, setCopied] = useState<string | null>(null);

    const scheme = String(site.scripts?.scheme ?? "").split("://")[0];
    const [before, ...rest] = String(labels.subtitle ?? "").split("{scheme}");

    const remember = (name: string, link: string) => {
        void navigator.clipboard.writeText(link).then(() => {
            setCopied(name);
            window.setTimeout(() => setCopied((current) => (current === name ? null : current)), 1500);
        });
    };

    return (
        <div className="pr-page">
            <h1>{labels.title ?? "Scripts"}</h1>
            {labels.subtitle && (
                <p className="pr-lead">
                    {before}
                    {scheme && <code>{scheme}://</code>}
                    {rest.join("{scheme}")}
                </p>
            )}

            <div className="pr-scripts">
                {scripts.map((script) => (
                    <article className="pr-script" key={script.name}>
                        <h2 className="pr-script__name">{script.name}</h2>
                        <p className="pr-script__description">{script.description}</p>
                        <a className="pr-script__source" href={script.source} title={script.source} target="_blank" rel="noreferrer">
                            {script.source}
                        </a>
                        <div className="pr-script__actions">
                            <a className="pr-button pr-button--primary" href={script.install}>
                                <DownloadIcon/>{labels.install ?? "Install"}
                            </a>
                            <button className="pr-button" type="button" onClick={() => remember(script.name, script.source)}>
                                {copied === script.name ? <CheckIcon/> : <CopyIcon/>}
                                {copied === script.name ? labels.copied ?? "Copied" : labels.copy ?? "Copy URL"}
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
}
