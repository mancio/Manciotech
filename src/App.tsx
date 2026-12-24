import CookieNotice from "./components/CookieNotice";
import CookiePolicy from "./pages/CookiePolicy";
import './App.css';
import { Routes, Route, BrowserRouter } from "react-router-dom"
import {
    DICE, GUIDES, ANDROID_PIPELINE_GUIDE,
    FART, HOW_OLD,
    KITCHEN_TOOLS,
    MENU,
    SERVICE_PATHS,
    SEGNAPUNTI_TEST_PATHS,
    RECIPES,
    SCORE_COUNTER,
    TEMP,
    THEME_KEY,
} from "./logic/Names";
import {lazy, Suspense, useLayoutEffect, useState} from "react";
import AutoSnake from "./animation/AutoSnake";
import Footer from "./components/Footer";
import FooterBanner from "./components/FooterBanner";
import ScrollToTop from "./components/ScrollToTop";
import {SiteLanguageProvider, SiteLanguageSwitcher} from "./i18n/SiteLanguage";
import {useT} from "./i18n/useT";
import {SITE_LANGUAGES} from "./i18n/locales";
import {localizedPath} from "./logic/localizedPaths";
const Menu = lazy(() => import('./pages/Menu'));
const Services = lazy(() => import('./pages/Services'));
const Guides = lazy(() => import('./pages/Guides'));
const SegnapuntiInvite = lazy(() => import('./pages/SegnapuntiInvite'));
const Recipes = lazy(() => import('./pages/Recipes'));
const RecipesGen = lazy(() => import('./pages/RecipesGen'));
const ScoreCounter = lazy(() => import('./pages/ScoreCounter'));
const KitchenTools = lazy(() => import('./pages/KitchenTools'));
const Dice = lazy(() => import('./pages/Dice'));
const Fart = lazy(() => import('./pages/Fart'));
const Temperature = lazy(() => import('./pages/Temperature'));
const HowOld = lazy(() => import('./pages/HowOld'));


const routes = [
    [MENU, Menu], [GUIDES, Guides], [ANDROID_PIPELINE_GUIDE, Guides], [RECIPES, Recipes], [RECIPES + '/:recipeName', RecipesGen],
    ['/cookies', CookiePolicy], [SCORE_COUNTER, ScoreCounter], [KITCHEN_TOOLS, KitchenTools],
    [DICE, Dice], [FART, Fart], [TEMP, Temperature], [HOW_OLD, HowOld],
] as const;

function ThemeSwitch({light, onToggle}: {light: boolean; onToggle: () => void}) {
    const tr = useT();

    return (
        <button type="button" className="theme-switch" role="switch" aria-checked={light} onClick={onToggle}>
            <span className="theme-switch-track" aria-hidden="true"/>
            {tr("Light mode")}
        </button>
    );
}

function Loading() {
    const tr = useT();
    return <div>{tr("Loading...")}</div>;
}

function App() {
    const [light, setLight] = useState(() => {
        try {
            return localStorage.getItem(THEME_KEY) === 'light';
        } catch {
            return false;
        }
    });

    useLayoutEffect(() => {
        const root = document.documentElement;
        root.dataset.theme = light ? 'light' : 'dark';
        return () => { delete root.dataset.theme; };
    }, [light]);

    function toggleTheme() {
        const nextLight = !light;
        setLight(nextLight);
        try {
            localStorage.setItem(THEME_KEY, nextLight ? 'light' : 'dark');
        } catch {}
    }

    return (
        <div className="App">
            <AutoSnake />
            <BrowserRouter>
                <SiteLanguageProvider>
                    <CookieNotice />
                    <div className="frame">
                        <header className="site-toolbar">
                            <ThemeSwitch light={light} onToggle={toggleTheme}/>
                            <SiteLanguageSwitcher />
                        </header>
                        <ScrollToTop />
                        <Suspense fallback={<Loading/>}>
                        <Routes>
                            {routes.flatMap(([path, Component]) => [path, ...SITE_LANGUAGES.map(language => localizedPath(path, language))].map(url => <Route key={url} path={url} element={<Component/>}/>))}
                            <Route path="/services" element={<Services/>}/>
                            <Route path="/segnapunti-test" element={<SegnapuntiInvite/>}/>
                            {Object.values(SERVICE_PATHS).map(path => <Route key={path} path={path} element={<Services />} />)}
                            {Object.values(SEGNAPUNTI_TEST_PATHS).map(path => <Route key={path} path={path} element={<SegnapuntiInvite />} />)}

                        </Routes>
                        </Suspense>
                    </div>
                    <FooterBanner />
                    <Footer />
                </SiteLanguageProvider>
            </BrowserRouter>
            {/* The footer follows the routed page content in normal document flow. */}
        </div>
    );
}

export default App;
