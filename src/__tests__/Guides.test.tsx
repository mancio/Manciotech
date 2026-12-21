import {fireEvent, render, screen, within} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import Guides from "../pages/Guides";
import {SiteLanguageProvider} from "../i18n/SiteLanguage";
import {GUIDES, ANDROID_PIPELINE_GUIDE} from "../logic/Names";
import {localizedPath} from "../logic/localizedPaths";
import type {SiteLanguage} from "../i18n/locales";

function renderGuides(language: SiteLanguage, initialPage = GUIDES) {
    return render(<MemoryRouter initialEntries={[localizedPath(initialPage, language)]}>
        <SiteLanguageProvider>
            <Routes>
                {[GUIDES, ANDROID_PIPELINE_GUIDE].map(path =>
                    <Route key={path} path={localizedPath(path, language)} element={<Guides/>}/>)}
            </Routes>
        </SiteLanguageProvider>
    </MemoryRouter>);
}

beforeEach(() => localStorage.clear());

test("Italian guide index opens the dated illustrated walkthrough and downloads", () => {
    renderGuides("IT");
    expect(screen.getByRole("heading", {name: "Guide", level: 1})).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", {name: "Leggi la guida →"}));
    expect(screen.getByRole("heading", {name: /Pubblicare un’app Android/, level: 1})).toBeInTheDocument();
    expect(screen.getByText("21 dicembre 2026").closest("time")).toHaveAttribute("datetime", "2026-12-21");
    expect(screen.getByRole("heading", {name: /Problemi che abbiamo incontrato/})).toBeInTheDocument();
    expect(screen.getByRole("img", {name: /Confronto|Diagnosi ADB/})).toBeInTheDocument();
    expect(screen.getByRole("link", {name: "android-release.yml"})).toHaveAttribute("download", "android-release.yml");
    expect(screen.getByRole("link", {name: "play_release.py"})).toHaveAttribute("href", "/guides/android-pipeline/examples/play_release.py.txt");
    expect(within(screen.getByRole("navigation", {name: "In questa guida"})).getByText(/Creare un tag/)).toHaveAttribute("href", "#first-release");
});

test("English guide and other site languages use the published English article", () => {
    const {unmount} = renderGuides("EN", ANDROID_PIPELINE_GUIDE);
    expect(screen.getByRole("heading", {name: /Publish an Android app/, level: 1})).toBeInTheDocument();
    unmount();
    renderGuides("PL", ANDROID_PIPELINE_GUIDE);
    expect(screen.getByRole("main")).toHaveAttribute("lang", "en");
    expect(screen.getByRole("heading", {name: /Publish an Android app/, level: 1})).toBeInTheDocument();
});
