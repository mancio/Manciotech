import {
    getRecipesByLangText,
    getSharedLanguage,
    getRecipeURLByIdAndLanguage,
    setSharedLanguage,
    sortArrayOfStringsAlphabetically
} from "../logic/Functions";
import {MENU} from "../logic/Names";
import SearchBar from "../components/SearchBar";
import {useEffect, useState} from "react";
import type {ChangeEvent} from "react";
import {recipes} from "../data/recipes";
import type {Language} from "../data/recipes/types";
import {useSiteNavigate} from "../i18n/SiteLanguage";
import {localizedPath} from "../logic/localizedPaths";
import {useNavigate} from "react-router-dom";
import {LANGUAGE_NAMES, SITE_LANGUAGES} from "../i18n/locales";
import "./Recipes.css";
import {useSiteLanguage} from "../i18n/SiteLanguage";
import {useT} from "../i18n/useT";

function Recipes() {
    const navigate = useSiteNavigate();
    const navigateTo = useNavigate();
    const {language, setLanguage, hasProvider} = useSiteLanguage();
    const tr=useT();
    const [selectedLanguage, setSelectedLanguage] = useState<Language>(getSharedLanguage());
    const [searchTerm, setSearchTerm] = useState("");
    const [filteredRecipes, setFilteredRecipes] = useState<string[]>([]);

    const handleLanguageChange = (event: ChangeEvent<HTMLSelectElement>) => {
        const language = event.target.value as Language;
        setSelectedLanguage(language);
        setSharedLanguage(language);
        if (hasProvider) { setLanguage(language); navigateTo(localizedPath("/recipes", language)); }
    };

    useEffect(() => {
        if (hasProvider) setSelectedLanguage(language);
    }, [hasProvider, language]);

    useEffect(() => {
        setFilteredRecipes(sortArrayOfStringsAlphabetically(getRecipesByLangText(selectedLanguage, searchTerm)));
    }, [selectedLanguage, searchTerm]);

    const recipeUrl = (title: string) => {
        const recipe = recipes.find(entry => entry.i18n[selectedLanguage].title === title);
        return recipe ? getRecipeURLByIdAndLanguage(recipe.id, selectedLanguage) : undefined;
    };

    return (
        <main className="kitchen-page">
            <div className="kitchen-shell">
                <header className="kitchen-hero">
                    <button className="kitchen-back" type="button" onClick={() => navigate(MENU)}>
                        <span aria-hidden="true">←</span> {tr("Back to MancioTech")}
                    </button>
                    <div className="kitchen-eyebrow"><span aria-hidden="true">✦</span> {tr("FROM OUR KITCHEN")} <span aria-hidden="true">✦</span></div>
                    <div className="kitchen-hero-illustration" aria-hidden="true">🍅 <span>🍝</span> 🌿</div>
                    <h1>{tr("Recipes")} <em>{tr("& good food.")}</em></h1>
                    <p className="kitchen-intro">{tr("A little collection of dishes worth making, sharing, and coming back to.")}</p>
                </header>

                <section className="kitchen-content" aria-label={tr("Browse recipes")}>
                    <div className="kitchen-toolbar">
                        <div className="kitchen-search">
                            <label htmlFor="kitchen-search-input">{tr("Find something delicious")}</label>
                            <SearchBar onSearchTermChange={setSearchTerm} />
                        </div>
                        <div className="kitchen-language">
                            <label htmlFor="kitchen-language-select">{tr("Recipe language")}</label>
                            <select id="kitchen-language-select" value={selectedLanguage} onChange={handleLanguageChange}>
                                {SITE_LANGUAGES.map(code => <option key={code} value={code}>{LANGUAGE_NAMES[code]}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="kitchen-list-heading">
                        <div>
                            <span className="kitchen-section-kicker">{tr("THE RECIPE BOX")}</span>
                            <h2>{tr("What are we cooking?")}</h2>
                        </div>
                        <span className="kitchen-count">{filteredRecipes.length} {tr(filteredRecipes.length === 1 ? "recipe" : "recipes")}</span>
                    </div>

                    {filteredRecipes.length > 0 ? (
                        <div className="kitchen-recipe-grid">
                            {filteredRecipes.map((recipe, index) => (
                                <a className="kitchen-recipe-card" key={recipe} href={recipeUrl(recipe)}>
                                    <span className="kitchen-card-number">{String(index + 1).padStart(2, "0")}</span>
                                    <span className="kitchen-card-icon" aria-hidden="true">🍽️</span>
                                    <span className="kitchen-card-name">{recipe}</span>
                                    <span className="kitchen-card-action" aria-hidden="true">{tr("View recipe")} ↗</span>
                                </a>
                            ))}
                        </div>
                    ) : (
                        <div className="kitchen-empty">
                            <span aria-hidden="true">🥣</span>
                            <h3>{tr("Nothing in the recipe box yet")}</h3>
                            <p>{tr("Try searching for another ingredient or dish.")}</p>
                        </div>
                    )}
                </section>
                <footer className="kitchen-page-footer">{tr("Made with love, served with a little extra olive oil.")} ♡</footer>
            </div>
        </main>
    );
}

export default Recipes;
