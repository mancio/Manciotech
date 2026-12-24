import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import {SiteLanguageProvider, SiteLanguageSwitcher} from '../i18n/SiteLanguage';
import {SEGNAPUNTI_TEST_PATHS} from '../logic/Names';
import SegnapuntiInvite from '../pages/SegnapuntiInvite';
import {SITE_LANGUAGES, LANGUAGE_NAMES} from '../i18n/locales';
import {segnapuntiInviteTranslations, segnapuntiScreenshots} from '../i18n/segnapuntiInviteTranslations';
import {sendContactMessage} from '../logic/contact';

function renderInvite(start = '/it/segnapunti-test') {
    return render(<MemoryRouter initialEntries={[start]}>
        <SiteLanguageProvider><SiteLanguageSwitcher/><Routes>
            {Object.values(SEGNAPUNTI_TEST_PATHS).map(path => <Route key={path} path={path} element={<SegnapuntiInvite/>}/>)}
        </Routes></SiteLanguageProvider>
    </MemoryRouter>);
}

afterEach(() => {
    jest.restoreAllMocks();
    localStorage.clear();
});

test('Italian invitation URL selects Italian and supports Polish', () => {
    renderInvite();
    expect(screen.getByRole('heading', {name:'Prova Segnapunti in anteprima'})).toBeVisible();
    expect(screen.getByRole('button', {name:'Italiano'})).toHaveAttribute('aria-pressed','true');
    expect(screen.getByRole('link', {name:/Scopri gli altri miei progetti/})).toHaveAttribute('href','/it');
    expect(screen.getByRole('link', {name:'andrea@manciotech.net'})).toBeVisible();
    expect(screen.getByRole('note')).toHaveTextContent(/test pubblico.*non li cedo a terzi/);
    expect(screen.getByRole('img', {name:'Calcolatore dei punti della Briscola'})).toHaveAttribute('src','/segnapunti/briscola.jpg');
    expect(screen.getByRole('img', {name:'Istruzioni per la scansione delle carte'})).toHaveAttribute('src','/segnapunti/scanner.jpg');
    fireEvent.click(screen.getByRole('button', {name:'Polski'}));
    expect(screen.getByRole('heading', {name:'Wypróbuj Segnapunti przed premierą'})).toBeVisible();
});

test('validates free text and sends application to the existing email service', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ok:true,json:async()=>({success:'true'})});
    global.fetch = fetchMock;
    renderInvite();
    fireEvent.click(screen.getByRole('button', {name:'Invia candidatura'}));
    expect(screen.getByRole('alert')).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();
    fireEvent.change(screen.getByRole('textbox'), {target:{value:'tester@example.com Mi interessa!'}});
    fireEvent.click(screen.getByRole('button', {name:'Invia candidatura'}));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Candidatura inviata'));
    expect(fetchMock).toHaveBeenCalledWith('https://formsubmit.co/ajax/andrea@manciotech.net', expect.objectContaining({
        method:'POST',
        body:expect.stringContaining('tester@example.com'),
    }));
});

test('offers a prefilled direct email when the delivery service fails', async () => {
    global.fetch = jest.fn().mockResolvedValue({ok:false,json:async()=>({success:false})});
    renderInvite();
    fireEvent.change(screen.getByRole('textbox'), {target:{value:'tester@example.com Mi interessa!'}});
    fireEvent.click(screen.getByRole('button', {name:'Invia candidatura'}));
    expect(await screen.findByRole('alert')).toHaveTextContent('Non è stato possibile');
    expect(screen.getByRole('link',{name:'andrea@manciotech.net'})).toHaveAttribute('href',
        'mailto:andrea@manciotech.net?subject=' + encodeURIComponent('Segnapunti · candidatura tester') + '&body=' + encodeURIComponent('tester@example.com Mi interessa!'));
});

test('stops waiting for an unresponsive email service after 30 seconds', async () => {
    jest.useFakeTimers();
    try {
        global.fetch = jest.fn((_url, options) => new Promise((_resolve, reject) => {
            options?.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
        }));
        const submission = sendContactMessage({message:'Test'});
        const rejection = expect(submission).rejects.toThrow('Aborted');
        jest.advanceTimersByTime(30000);
        await rejection;
    } finally {
        jest.useRealTimers();
    }
});

test.each(SITE_LANGUAGES)('direct invitation path selects %s and keeps localized home and privacy links', language => {
    const prefix = '/' + language.toLowerCase();
    renderInvite(SEGNAPUNTI_TEST_PATHS[language]);
    const copy = segnapuntiInviteTranslations[language];
    expect(screen.getByRole('heading', {name:copy.title})).toBeVisible();
    expect(screen.getByRole('button', {name:LANGUAGE_NAMES[language]})).toHaveAttribute('aria-pressed','true');
    expect(screen.getByRole('link', {name:copy.back})).toHaveAttribute('href',prefix);
    expect(screen.getByRole('link', {name:copy.privacyLink})).toHaveAttribute('href',prefix+'/cookies');
    expect(document.documentElement.lang).toBe(language.toLowerCase());
});

test('every language has one caption per screenshot', () => {
    for (const language of SITE_LANGUAGES) {
        expect(segnapuntiInviteTranslations[language].screenshots).toHaveLength(segnapuntiScreenshots.length);
    }
});

test('every language explains the public test and how emails are used', () => {
    for (const language of SITE_LANGUAGES) {
        expect(segnapuntiInviteTranslations[language].testNotice.length).toBeGreaterThan(60);
    }
});
