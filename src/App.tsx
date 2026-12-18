import CookieNotice from "./components/CookieNotice";
import CookiePolicy from "./pages/CookiePolicy";
import './App.css';
import { Routes, Route, BrowserRouter } from "react-router-dom"
import {
    DICE,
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
import ScrollToTop from "./components/ScrollToTop";
import {SiteLanguageProvider, SiteLanguageSwitcher, useSiteLanguage} from "./i18n/SiteLanguage";
const Menu = lazy(() => import('./pages/Menu'));
const Services = lazy(() => import('./pages/Services'));
const SegnapuntiInvite = lazy(() => import('./pages/SegnapuntiInvite'));
const Recipes = lazy(() => import('./pages/Recipes'));
const RecipesGen = lazy(() => import('./pages/RecipesGen'));
const ScoreCounter = lazy(() => import('./pages/ScoreCounter'));
const KitchenTools = lazy(() => import('./pages/KitchenTools'));
const Dice = lazy(() => import('./pages/Dice'));
const Fart = lazy(() => import('./pages/Fart'));
const Temperature = lazy(() => import('./pages/Temperature'));
const HowOld = lazy(() => import('./pages/HowOld'));


const lightModeLabels = {EN: 'Light mode', IT: 'Tema chiaro', PL: 'Tryb jasny'};

function ThemeSwitch({light, onToggle}: {light: boolean; onToggle: () => void}) {
    const {language} = useSiteLanguage();

    return (
        <button type="button" className="theme-switch" role="switch" aria-checked={light} onClick={onToggle}>
            <span className="theme-switch-track" aria-hidden="true"/>
            {lightModeLabels[language]}
        </button>
    );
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
                        <Suspense fallback={<div>Loading...</div>}>
                        <Routes>
                            <Route path="/cookies" element={<CookiePolicy />} />
                            <Route path={MENU} element={<Menu />} />
                            {Object.values(SERVICE_PATHS).map(path => <Route key={path} path={path} element={<Services />} />)}
                            {Object.values(SEGNAPUNTI_TEST_PATHS).map(path => <Route key={path} path={path} element={<SegnapuntiInvite />} />)}
                            <Route path={RECIPES} element={<Recipes />} />
                            <Route path={RECIPES + '/:recipeName'} element={<RecipesGen />} />
                            <Route path={SCORE_COUNTER} element={<ScoreCounter />} />
                            <Route path={KITCHEN_TOOLS} element={<KitchenTools />} />
                            <Route path={DICE} element={<Dice />} />
                            <Route path={FART} element={<Fart />} />
                            <Route path={TEMP} element={<Temperature />} />
                            <Route path={HOW_OLD} element={<HowOld /> } />
                        </Routes>
                        </Suspense>
                    </div>
                    <Footer />
                </SiteLanguageProvider>
            </BrowserRouter>
            {/* The footer follows the routed page content in normal document flow. */}
        </div>
    );
}

export default App;
