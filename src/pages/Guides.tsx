import {Link, useLocation} from "react-router-dom";
import {useSiteLanguage, useSitePath} from "../i18n/SiteLanguage";
import {GUIDES, ANDROID_PIPELINE_GUIDE} from "../logic/Names";
import {unlocalizedPath} from "../logic/localizedPaths";
import {androidGuide, GUIDE_ASSETS, GUIDE_DATE, guideLanguage, guideNav, type GuideBlock} from "../data/androidGuide";
import "./Guides.css";

function GuideContent({block}: {block: GuideBlock}) {
    switch (block.kind) {
        case "paragraph":
            return <p>{block.text}</p>;
        case "list":
            return <ul>{block.items.map((item, index) => <li key={index}>{item}</li>)}</ul>;
        case "code":
            return <div className="guide-code">
                <p>{block.label}</p>
                <pre><code>{block.code}</code></pre>
            </div>;
        case "figure":
            return <figure className="guide-figure">
                <a href={GUIDE_ASSETS + block.image} target="_blank" rel="noopener noreferrer">
                    <img src={GUIDE_ASSETS + block.image} alt={block.alt} loading="lazy" decoding="async" />
                </a>
                <figcaption>{block.caption}</figcaption>
            </figure>;
        case "links":
            return <div className="guide-resources">
                <p>{block.label}</p>
                <ul>{block.items.map(item => <li key={item.href}>
                    <a href={item.href} download={item.download ? item.text : undefined}>{item.text}</a>
                </li>)}</ul>
            </div>;
        case "table":
            return <div className="guide-table-container">
                <table>
                    <thead><tr>{block.headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
                    <tbody>{block.rows.map((row, i) => <tr key={i}>
                        {row.map((cell, j) => j === 0
                            ? <th key={j} scope="row">{cell}</th>
                            : <td key={j}>{cell}</td>)}
                    </tr>)}</tbody>
                </table>
            </div>;
    }
}

export default function Guides() {
    const {language} = useSiteLanguage();
    const sitePath = useSitePath();
    const {pathname} = useLocation();
    const contentLanguage = guideLanguage(language);
    const copy = androidGuide[contentLanguage];
    const nav = guideNav[language];
    const isArticle = unlocalizedPath(pathname) === ANDROID_PIPELINE_GUIDE;

    if (!isArticle) {
        return <main className="guides-page">
            <Link className="guide-back" to={sitePath("/")}>← MancioTech</Link>
            <header className="guides-header">
                <h1>{nav.label}</h1>
                <p>{nav.intro}</p>
            </header>
            <article className="guide-index-card" lang={contentLanguage.toLowerCase()}>
                <img src={GUIDE_ASSETS + "guides-cover.webp"} alt="" width="600" height="400" />
                <div>
                    <p className="guide-date"><time dateTime={GUIDE_DATE}>{copy.date}</time></p>
                    <h2><Link to={sitePath(ANDROID_PIPELINE_GUIDE)}>{copy.title}</Link></h2>
                    <p>{copy.description}</p>
                    <Link className="btn btn-primary" to={sitePath(ANDROID_PIPELINE_GUIDE)}>{nav.read} →</Link>
                </div>
            </article>
        </main>;
    }

    return <main className="guides-page" lang={contentLanguage.toLowerCase()}>
        <Link className="guide-back" to={sitePath(GUIDES)}>← {copy.back}</Link>
        <article className="guide-article">
            <header className="guides-header">
                <p className="guide-date">{copy.dateLabel} <time dateTime={GUIDE_DATE}>{copy.date}</time></p>
                <h1>{copy.title}</h1>
                <p className="guide-intro">{copy.intro}</p>
                <p className="guide-note">{copy.sourceNote}</p>
            </header>
            <nav className="guide-toc" aria-label={copy.toc}>
                <h2>{copy.toc}</h2>
                <ul>{copy.sections.map(section => <li key={section.id}>
                    <a href={"#" + section.id}>{section.title}</a>
                </li>)}</ul>
            </nav>
            {copy.sections.map(section => <section key={section.id} id={section.id} className="guide-section">
                <h2>{section.title}</h2>
                {section.blocks.map((block, index) => <GuideContent key={index} block={block} />)}
            </section>)}
        </article>
        <Link className="guide-back" to={sitePath(GUIDES)}>← {copy.back}</Link>
    </main>;
}
