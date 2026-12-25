import {fireEvent, render, screen, within} from '@testing-library/react';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import Menu from '../pages/Menu';
import KitchenTools from '../pages/KitchenTools';
import Recipes from '../pages/Recipes';
import {SiteLanguageProvider, SiteLanguageSwitcher} from '../i18n/SiteLanguage';
import {SITE_LANGUAGES} from '../i18n/locales';
import {localizedPath} from '../logic/localizedPaths';

function renderHome() {
    return render(<MemoryRouter><SiteLanguageProvider><SiteLanguageSwitcher/><Menu/></SiteLanguageProvider></MemoryRouter>);
}
beforeEach(() => localStorage.clear());

test('homepage category buttons reveal and hide the tools and apps', () => {
    const {container} = renderHome();
    expect(screen.getByRole('heading', {name: 'Manciotech'})).toBeInTheDocument();
    expect(screen.queryByRole('heading', {name: 'Try my tools'})).not.toBeInTheDocument();
    const browserTools = within(screen.getByRole('region', {name: 'Browser tools'}));
    const desktop = within(screen.getByRole('region', {name: 'PC app'}));
    const android = within(screen.getByRole('region', {name: 'Android app'}));
    const guides = within(screen.getByRole('region', {name: 'Guides'}));
    const categories = [
        browserTools.getByRole('button', {name: 'Browser tools'}),
        desktop.getByRole('button', {name: 'PC app'}),
        android.getByRole('button', {name: 'Android app'}),
        guides.getByRole('button', {name: 'Guides'}),
    ];
    for (const button of categories) {
        expect(button).toHaveAttribute('aria-expanded', 'false');
        expect(document.getElementById(button.getAttribute('aria-controls')!)).not.toBeVisible();
    }

    fireEvent.click(categories[0]);
    const stockCard = browserTools.getByRole('link', {name: 'Stock screener'});
    expect(stockCard).toHaveAttribute('href', '/en/stocks');
    expect(within(stockCard).getByRole('figure')).toBeInTheDocument();
    expect(stockCard).toHaveAccessibleDescription(/Explore stocks near price support/);
    expect(browserTools.queryByRole('link', {name: 'View the stock screener'})).not.toBeInTheDocument();
    for (const tool of [/Score Counter/, /Recipes/, /Kitchen Tools/, /Smart temperature monitor/, /Karpathy Lessons/]) {
        expect(browserTools.getByRole('link', {name: tool})).toBeInTheDocument();
    }
    expect(desktop.getByText('MancioPIIRemover')).not.toBeVisible();
    expect(android.getByText('Odpady w planie')).not.toBeVisible();
    fireEvent.click(categories[1]);
    fireEvent.click(categories[2]);
    fireEvent.click(categories[3]);
    expect(guides.getByRole('link', {name: /Publish an Android app/})).toHaveAttribute('href', '/en/guides/android-play-pipeline');
    expect(guides.getAllByRole('link')).toHaveLength(1);
    expect(guides.getByRole('listitem').querySelector('img')).toHaveAttribute('src', '/guides/android-pipeline/pipeline-flow.webp');
    expect(desktop.getByText('MancioPIIRemover')).toBeVisible();
    expect(android.getByText('Odpady w planie')).toBeVisible();
    for (const button of categories) {
        expect(button).toHaveAttribute('aria-expanded', 'true');
        fireEvent.click(button);
        expect(button).toHaveAttribute('aria-expanded', 'false');
        expect(document.getElementById(button.getAttribute('aria-controls')!)).not.toBeVisible();
    }
    expect(Array.from(container.querySelectorAll('.home-category-button img'), image => image.getAttribute('src')))
        .toEqual(['/home-browser-tools.webp', '/home-pc-app.webp', '/home-android-app.webp', '/home-guides.webp']);
    expect(screen.getByRole('button', {name: 'Italiano'})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'English'})).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', {name: 'Polski'})).toBeInTheDocument();
    expect(screen.queryByRole('link', {name: 'GitHub'})).not.toBeInTheDocument();
});

test('Italian and Polish flags translate homepage and save recipe preference', () => {
    renderHome();
    fireEvent.click(screen.getByRole('button', {name: 'Italiano'}));
    fireEvent.click(screen.getByRole('button', {name: 'Strumenti da browser'}));
    expect(screen.getByRole('link', {name: /Ricette/})).toBeInTheDocument();
    expect(localStorage.getItem('manciotechSiteLanguage')).toBe('IT');
    expect(localStorage.getItem('currentLanguage')).toBe('IT');

    fireEvent.click(screen.getByRole('button', {name: 'Polski'}));
    expect(screen.getByRole('heading', {name: 'Narzędzia w przeglądarce'})).toBeInTheDocument();
    expect(screen.getByRole('link', {name: /Przepisy/})).toBeInTheDocument();
    expect(localStorage.getItem('currentLanguage')).toBe('PL');
});

test('selected language persists on reload', () => {
    localStorage.setItem('manciotechSiteLanguage', 'PL');
    renderHome();
    expect(screen.getByRole('button', {name: 'Polski'})).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', {name: 'Narzędzia w przeglądarce'})).toBeInTheDocument();
});

test('selected language follows navigation and remains switchable in tools', () => {
    render(<MemoryRouter>
        <SiteLanguageProvider>
            <SiteLanguageSwitcher/>
            <Routes>
                <Route path="/" element={<Menu/>}/>
                <Route path="/kitchenTools" element={<KitchenTools/>}/>
                <Route path="/recipes" element={<Recipes/>}/>
                {SITE_LANGUAGES.flatMap(language => [
                    <Route key={language} path={localizedPath("/",language)} element={<Menu/>}/>,
                    <Route key={language+"-kitchen"} path={localizedPath("/kitchenTools",language)} element={<KitchenTools/>}/>,
                    <Route key={language+"-recipes"} path={localizedPath("/recipes",language)} element={<Recipes/>}/>,
                ])}
            </Routes>
        </SiteLanguageProvider>
    </MemoryRouter>);

    fireEvent.click(screen.getByRole('button', {name: 'Italiano'}));
    fireEvent.click(screen.getByRole('button', {name: 'Strumenti da browser'}));
    fireEvent.click(screen.getByRole('link', {name: /Strumenti da cucina/}));
    expect(screen.getByRole('heading', {name: /Cucina/})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Italiano'})).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', {name: 'Polski'}));
    expect(screen.getByRole('heading', {name: /Kuchnia/})).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Polski'})).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem('currentLanguage')).toBe('PL');
});

test('desktop AI app is above the Android app and has its own illustration', () => {
    const {container} = renderHome();
    const desktop = screen.getByRole('heading', {name: 'PC app'});
    const android = screen.getByRole('heading', {name: 'Android app'});
    expect(desktop.compareDocumentPosition(android) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(within(desktop).getByRole('button', {name: 'PC app'}));
    expect(screen.getByText('MancioPIIRemover')).toBeInTheDocument();
    expect(screen.getByText(/AI-powered · Runs locally/)).toBeInTheDocument();
    expect(container.querySelector('img[src="/mancio-pii-remover.svg"]')).toBeInTheDocument();
    expect(within(screen.getByRole('region', {name: 'PC app'})).getByRole('link', {name: 'View project on GitHub'}))
        .toHaveAttribute('href', 'https://github.com/mancio/mancioPIIRemover');
    fireEvent.click(screen.getByRole('button', {name: 'Italiano'}));
    expect(screen.getByRole('heading', {name: 'App PC'})).toBeInTheDocument();
    expect(screen.getByText(/Con AI · Funziona in locale/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', {name: 'Polski'}));
    expect(screen.getByRole('heading', {name: 'Aplikacja na PC'})).toBeInTheDocument();
    expect(screen.getByText(/AI · Działa lokalnie/)).toBeInTheDocument();
});

test('Segnapunti invites testers while Odpady is coming soon to Google Play', () => {
    renderHome();
    fireEvent.click(screen.getByRole('button', {name: 'Android app'}));
    const app = within(screen.getByRole('article', {name: 'Segnapunti'}));
    expect(app.getByText('Test recruitment open')).toBeVisible();
    expect(app.getByRole('link', {name: 'Become a Segnapunti tester'})).toHaveAttribute('href', '/en/segnapunti-test');
    const odpady = within(screen.getByRole('article', {name: 'Odpady w planie'}));
    expect(odpady.getByText('Coming soon to Google Play')).toBeVisible();
    expect(odpady.queryByRole('link', {name: 'Get it on Google Play'})).not.toBeInTheDocument();
    expect(odpady.getByRole('link', {name: 'Download APK (ARM64)'})).toBeVisible();
    fireEvent.click(screen.getByRole('button', {name: 'Italiano'}));
    expect(app.getByRole('link', {name: 'Diventa tester di Segnapunti'})).toHaveAttribute('href', '/it/segnapunti-test');
    expect(odpady.getByText('Presto su Google Play')).toBeVisible();
    fireEvent.click(screen.getByRole('button', {name: 'Polski'}));
    expect(app.getByRole('link', {name: 'Zostań testerem Segnapunti'})).toHaveAttribute('href', '/pl/segnapunti-test');
    expect(odpady.getByText('Wkrótce w Google Play')).toBeVisible();
});

test('Scorreggine is coming soon and links its privacy policy', () => {
    renderHome();
    fireEvent.click(screen.getByRole('button', {name: 'Android app'}));
    const app = within(screen.getByRole('article', {name: 'Scorreggine'}));
    expect(app.getByText('Coming soon to Google Play')).toBeVisible();
    expect(app.getByRole('link', {name: 'Privacy policy'})).toHaveAttribute('href', '/apps/scorreggine/privacy');
    fireEvent.click(screen.getByRole('button', {name: 'Italiano'}));
    expect(app.getByText(/nomi di persona/)).toBeVisible();
});
