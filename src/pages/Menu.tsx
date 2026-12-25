import '../App.css';
import {useState, type ReactNode} from 'react';
import {Link} from 'react-router-dom';
import {
    KARPATHY_LESSONS_URL, KITCHEN_TOOLS, PII_REMOVER_URL, ANDROID_PIPELINE_GUIDE,
    RECIPES, SCORE_COUNTER, SERVICE_PATHS, SEGNAPUNTI_TEST_PATHS, STOCKS, TEMP,
} from "../logic/Names";
import {useSiteLanguage, useSitePath} from "../i18n/SiteLanguage";
import {homeTranslations} from "../i18n/homeTranslations";
import {androidGuide, guideNav, GUIDE_ASSETS} from "../data/androidGuide";

type TileKey = 'score' | 'recipes' | 'kitchen' | 'temp' | 'lessons';
interface Tile {
    key: TileKey;
    emoji: string;
    href: string;
}

function TileGrid({tiles, labels}: {tiles: Tile[]; labels: {[K in TileKey]: readonly [string, string]}}) {
    return (
        <div className="tile-grid">
            {tiles.map(tile => {
                const content = <>
                    <span className="tile-emoji" aria-hidden="true">{tile.emoji}</span>
                    <span className="tile-title">{labels[tile.key][0]}</span>
                    <span className="tile-blurb">{labels[tile.key][1]}</span>
                </>;
                return tile.key === "lessons"
                    ? <a key={tile.key} className="tile" href={tile.href} target="_blank" rel="noopener noreferrer">{content}</a>
                    : <Link key={tile.key} className="tile" to={tile.href}>{content}</Link>;
            })}
        </div>
    );
}

function HomeCategory({id, title, image, children}: {id: string; title: string; image: string; children: ReactNode}) {
    const [expanded, setExpanded] = useState(false);
    const buttonId = `${id}-title`;
    const panelId = `${id}-content`;

    return (
        <section className="section" aria-labelledby={buttonId}>
            <h2 className="home-category-heading">
                <button
                    type="button"
                    id={buttonId}
                    className="home-category-button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => setExpanded(!expanded)}
                >
                    <span className="home-category-label">
                        {title}
                        <span className="home-category-chevron" aria-hidden="true"/>
                    </span>
                    <img src={image} alt="" width="600" height="400" decoding="async"/>
                </button>
            </h2>
            <div id={panelId} className="home-category-content" hidden={!expanded}>{children}</div>
        </section>
    );
}


const androidApkUrl = 'https://github.com/mancio/harmonoPattume/releases/latest/download/harmonopattume.apk';

function Menu() {
    const {language}=useSiteLanguage();
    const t=homeTranslations[language];
    const sitePath = useSitePath();
    const guides = guideNav[language];
    const guide = androidGuide[language];

    const browserTools: Tile[] = [
        {key: 'score', emoji: '🃏', href: sitePath(SCORE_COUNTER)},
        {key: 'recipes', emoji: '🍝', href: sitePath(RECIPES)},
        {key: 'kitchen', emoji: '🥖', href: sitePath(KITCHEN_TOOLS)},
        {key: 'temp', emoji: '🌡️', href: sitePath(TEMP)},
        {key: 'lessons', emoji: '🧠', href: KARPATHY_LESSONS_URL},
    ];

    return (
        <div className="home" lang={language.toLowerCase()}>
            <header className="hero">
                <h1 className="hero-logo">Manciotech</h1>
                <p className="hero-tagline">{t.tagline}</p>
            </header>

            <HomeCategory id="browser-tools" title={t.browserToolsHeading} image="/home-browser-tools.webp">
                <a className="tile stocks-card" href={sitePath(STOCKS)} aria-labelledby="stocks-title" aria-describedby="stocks-description">
                    <figure className="stocks-chart">
                        <svg viewBox="0 0 160 88" width="160" height="88" aria-hidden="true">
                            <path d="M10 14v64h140M10 45h140" fill="none" stroke="#405464" strokeWidth="1"/>
                            <path d="m14 25 24-10 20 18 17 4 17 27" fill="none" stroke="#ff987e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="m92 64 17-15 9 3 15-25 13-10" fill="none" stroke="#a8ecd3" strokeWidth="4" strokeDasharray="5 6" strokeLinecap="round"/>
                            <text x="126" y="14" fill="#a8ecd3" fontSize="13" fontWeight="700">$$$</text>
                            <circle cx="92" cy="64" r="5" fill="#ffd58a" stroke="#101a22" strokeWidth="2"/>
                        </svg>
                        <figcaption>{t.stocksCaption}</figcaption>
                    </figure>
                    <div className="stocks-copy">
                        <h3 id="stocks-title" className="tile-title">{t.stocksTitle}</h3>
                        <p id="stocks-description" className="tile-blurb">{t.stocksDescription}</p>
                    </div>
                </a>
                <TileGrid tiles={browserTools} labels={t.tiles}/>
            </HomeCategory>

            <HomeCategory id="pc-app" title={t.pcApp} image="/home-pc-app.webp">
                <div className="tile pc-app-card">
                    <div className="harmono-app-heading">
                        <img className="harmono-app-icon pc-app-icon" src="/mancio-pii-remover.svg" alt="" width="64" height="64" />
                        <span className="tile-title">MancioPIIRemover</span>
                        <span className="pc-ai-badge" aria-label={t.aiBadge}>
                            <span aria-hidden="true">✦</span> {t.aiBadge}
                        </span>
                    </div>
                    <p className="tile-blurb">{t.piiDesc}</p>
                    <div className="hero-actions">
                        <a className="btn btn-ghost" href={PII_REMOVER_URL} target="_blank" rel="noopener noreferrer">{t.viewOnGitHub}</a>
                    </div>
                </div>
            </HomeCategory>

            <HomeCategory id="android-app" title={t.androidApp} image="/home-android-app.webp">
                <article className="tile" aria-labelledby="odpady-app-title">
                    <div className="harmono-app-heading">
                        <img className="harmono-app-icon" src="/harmono-pattume.png" alt="" width="56" height="56" />
                        <h3 id="odpady-app-title" className="tile-title">Odpady w planie</h3>
                    </div>
                    <span className="tile-blurb">{t.harmono}</span>
                    <span className="game-platform">{t.androidComingSoon}</span>
                    <div className="hero-actions">
                        <a className="btn btn-ghost" href={androidApkUrl}>{t.downloadApk}</a>
                        <a className="btn btn-ghost" href="https://github.com/mancio/harmonoPattume" target="_blank" rel="noopener noreferrer">{t.viewOnGitHub}</a>
                        <a className="btn btn-ghost" href={sitePath("/apps/odpady-w-planie/privacy")}>{t.androidPrivacy}</a>
                    </div>
                </article>
                <article className="tile segnapunti-app-card" aria-labelledby="segnapunti-app-title">
                    <div className="harmono-app-heading">
                        <img className="harmono-app-icon" src="/segnapunti.svg" alt="" width="56" height="56" />
                        <h3 id="segnapunti-app-title" className="tile-title">Segnapunti</h3>
                    </div>
                    <p className="tile-blurb">{t.segnapuntiDescription}</p>
                    <span className="game-platform">{t.segnapuntiStatus}</span>
                    <div className="hero-actions">
                        <Link className="btn btn-ghost segnapunti-invite-button" to={SEGNAPUNTI_TEST_PATHS[language]}>{t.segnapuntiInvite}</Link>
                    </div>
                </article>
                <article className="tile" aria-labelledby="scorreggine-app-title">
                    <div className="harmono-app-heading">
                        <img className="harmono-app-icon" src="/scorreggine.png" alt="" width="56" height="56" />
                        <h3 id="scorreggine-app-title" className="tile-title">Scorreggine</h3>
                    </div>
                    <p className="tile-blurb">{t.scorreggineDescription}</p>
                    <span className="game-platform">{t.androidComingSoon}</span>
                    <div className="hero-actions">
                        <a className="btn btn-ghost" href="https://github.com/mancio/Scorreggine" target="_blank" rel="noopener noreferrer">{t.viewOnGitHub}</a>
                        <a className="btn btn-ghost" href="/apps/scorreggine/privacy">{t.androidPrivacy}</a>
                    </div>
                </article>
            </HomeCategory>

            <HomeCategory id="guides" title={guides.label} image="/home-guides.webp">
                <ul className="guide-preview-list">
                    <li>
                        <Link className="tile guide-preview-card" to={sitePath(ANDROID_PIPELINE_GUIDE)}>
                            <img className="guide-preview-image" src={GUIDE_ASSETS + "pipeline-flow.webp"} alt="" width="1200" height="800" loading="lazy" decoding="async"/>
                            <span className="guide-preview-copy">
                                <span className="tile-title">{guide.title}</span>
                                <span className="tile-blurb">{guide.description}</span>
                            </span>
                        </Link>
                    </li>
                </ul>
            </HomeCategory>

            <section className="section home-services" aria-labelledby="home-services-title">
                <p className="home-services-eyebrow">{t.servicesEyebrow}</p>
                <h2 id="home-services-title">{t.servicesTitle}</h2>
                <p className="home-services-intro">{t.servicesIntro}</p>
                <div className="home-services-pillars">
                    <span>⌘ {t.servicesBuild}</span>
                    <span>✦ {t.servicesConsult}</span>
                    <span>📚 {t.servicesWiki}</span>
                </div>
                <Link className="home-services-button" to={SERVICE_PATHS[language]}>{t.servicesButton} <span aria-hidden="true">↗</span></Link>
            </section>
        </div>
    );
}

export default Menu;
