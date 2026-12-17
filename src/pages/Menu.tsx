import '../App.css';
import {useState, type ReactNode} from 'react';
import {
    HARMONO_GOOGLE_PLAY_URL, KARPATHY_LESSONS_URL, KITCHEN_TOOLS, PII_REMOVER_URL,
    RECIPES, SCORE_COUNTER, SERVICE_PATHS, STOCKS, TEMP,
} from "../logic/Names";
import {useSiteLanguage} from "../i18n/SiteLanguage";
import {homeTranslations} from "../i18n/homeTranslations";

type TileKey = 'score' | 'recipes' | 'kitchen' | 'temp' | 'lessons';
interface Tile {
    key: TileKey;
    emoji: string;
    href: string;
}

function TileGrid({tiles, labels}: {tiles: Tile[]; labels: {[K in TileKey]: readonly [string, string]}}) {
    return (
        <div className="tile-grid">
            {tiles.map(tile => (
                <a key={tile.key} className="tile" href={tile.href} {...(tile.key === "lessons" ? {target:"_blank", rel:"noopener noreferrer"} : {})}>
                    <span className="tile-emoji" aria-hidden="true">{tile.emoji}</span>
                    <span className="tile-title">{labels[tile.key][0]}</span>
                    <span className="tile-blurb">{labels[tile.key][1]}</span>
                </a>
            ))}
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
const googlePlayBadgeBase = 'https://play.google.com/intl/en_us/badges/static/images/badges';

function Menu() {
    const {language}=useSiteLanguage();
    const t=homeTranslations[language];

    const browserTools: Tile[] = [
        {key: 'score', emoji: '🃏', href: SCORE_COUNTER},
        {key: 'recipes', emoji: '🍝', href: RECIPES},
        {key: 'kitchen', emoji: '🥖', href: KITCHEN_TOOLS},
        {key: 'temp', emoji: '🌡️', href: TEMP},
        {key: 'lessons', emoji: '🧠', href: KARPATHY_LESSONS_URL},
    ];

    return (
        <div className="home" lang={language.toLowerCase()}>
            <header className="hero">
                <h1 className="hero-logo">Manciotech</h1>
                <p className="hero-tagline">{t.tagline}</p>
            </header>

            <HomeCategory id="browser-tools" title={t.browserToolsHeading} image="/home-browser-tools.webp">
                <a className="tile stocks-card" href={STOCKS} aria-labelledby="stocks-title" aria-describedby="stocks-description">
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
                <div className="tile">
                    <div className="harmono-app-heading">
                        <img className="harmono-app-icon" src="/harmono-pattume.png" alt="" width="56" height="56" />
                        <span className="tile-title">Odpady w planie</span>
                    </div>
                    <span className="tile-blurb">{t.harmono}</span>
                    <div className="hero-actions">
                        <a href={HARMONO_GOOGLE_PLAY_URL}>
                            <img
                                src={`${googlePlayBadgeBase}/${language.toLowerCase()}_badge_web_generic.png`}
                                alt={t.googlePlay}
                                width="180"
                                height="70"
                            />
                        </a>
                        <a className="btn btn-ghost" href={androidApkUrl}>{t.downloadApk}</a>
                        <a className="btn btn-ghost" href="https://github.com/mancio/harmonoPattume" target="_blank" rel="noopener noreferrer">{t.viewOnGitHub}</a>
                        <a className="btn btn-ghost" href={`/apps/odpady-w-planie/privacy#${language.toLowerCase()}`}>{t.androidPrivacy}</a>
                    </div>
                </div>
                <article className="tile segnapunti-app-card" aria-labelledby="segnapunti-app-title">
                    <div className="harmono-app-heading">
                        <img className="harmono-app-icon" src="/segnapunti.svg" alt="" width="56" height="56" />
                        <h3 id="segnapunti-app-title" className="tile-title">Segnapunti</h3>
                    </div>
                    <p className="tile-blurb">{t.segnapuntiDescription}</p>
                    <span className="game-platform">{t.segnapuntiStatus}</span>
                </article>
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
                <a className="home-services-button" href={SERVICE_PATHS[language]}>{t.servicesButton} <span aria-hidden="true">↗</span></a>
            </section>
        </div>
    );
}

export default Menu;
