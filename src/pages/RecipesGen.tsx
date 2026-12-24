import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import {languageFromPath, localizedPath} from "../logic/localizedPaths";
import {SITE_LANGUAGES} from "../i18n/locales";
import {useEffect, useState} from "react";
import {
    changeIngredientQuantity,
    adjustIngredientMultiplier,
    canAdjustIngredient,
    canDecreaseIngredient,
    findPictureUrl,
    findRecipeByUrl,
    getPictures,
    getRecipeURLByIdAndLanguage,
    numberToEmoji,
} from "../logic/Functions";
import { useWakeLock } from "react-screen-wake-lock";
import {MAGIC_SEPARATOR, RECIPES} from "../logic/Names";
import IngredientMultiplier from "../components/IngredientMultiplier";
import YouTubeLogo from "../pictures/icons/YouTube.svg";
import BetterButton from "../components/BetterButton";
import "./Recipes.css";
import {useSiteLanguage} from "../i18n/SiteLanguage";
import {useT} from "../i18n/useT";

const CHECKED_INGREDIENTS_KEY = "checkedIngredients";

function RecipesGen() {

    const { isSupported, request, release } = useWakeLock({
        onRequest: () => console.log("Screen Wake Lock: requested!"),
        onError: () => console.error("An error occurred"),
        onRelease: () => console.log("Screen Wake Lock: released!"),
        reacquireOnPageVisible: true,
    });

    useEffect(() => {
        if (isSupported) {
            request(); // Automatically request the wake lock when the component mounts
        }

        return () => {
            release(); // Automatically release the wake lock when the component unmounts
        };
        // eslint-disable-next-line
    }, [isSupported]);

    const navigate = useNavigate();
    const {setLanguage,language:siteLanguage}=useSiteLanguage();
    const tr=useT();
    const { recipeName: recipeURLName } = useParams();

    const languageList = SITE_LANGUAGES;
    const pathLanguage = languageFromPath(useLocation().pathname);

    const match = findRecipeByUrl(recipeURLName ?? '', pathLanguage);
    const ingredientCount = match?.translation.ingredients.length ?? 0;

    const [quantityState, setQuantityState] = useState<{key: string; multiplier: number}>({key: '', multiplier: 1});
    const quantityKey = match ? `${match.recipe.id}:${match.language}` : '';
    const multiplier = quantityState.key === quantityKey ? quantityState.multiplier : 1;
    const resetQuantities = () => setQuantityState({key: quantityKey, multiplier: 1});
    const setMultiplier = (value: number) => setQuantityState({key: quantityKey, multiplier: value});
    const adjustQuantity = (ingredient: string, direction: -1 | 1) => {
        setQuantityState(previous => ({
            key: quantityKey,
            multiplier: adjustIngredientMultiplier(ingredient, previous.key === quantityKey ? previous.multiplier : 1, direction)
        }));
    };

    const [checkedIngredients, setCheckedIngredients] = useState<boolean[]>(() => {
        const savedState = localStorage.getItem(CHECKED_INGREDIENTS_KEY);
        const parsedState: boolean[] = savedState ? JSON.parse(savedState) : [];
        // Ensure the array length matches the number of ingredients
        return parsedState.length === ingredientCount
            ? parsedState
            : new Array(ingredientCount).fill(false);
    });

    useEffect(() => {
        // Update localStorage whenever checkedIngredients changes
        localStorage.setItem(CHECKED_INGREDIENTS_KEY, JSON.stringify(checkedIngredients));
    }, [checkedIngredients]);

    useEffect(() => {
        const hash = window.location.hash;
        if (/^#step-\d+$/.test(hash)) document.getElementById(hash.slice(1))?.scrollIntoView();
    }, [recipeURLName]);

    if (!match) {
        return (
            <div className='recipe-box kitchen-recipe'>
                <div className='title2'>
                    <h3>{tr("Recipe not found")}</h3>
                </div>
                <BetterButton text={tr("Back")} click={() => navigate(localizedPath(RECIPES, pathLanguage ?? siteLanguage))} />
            </div>
        );
    }

    const {recipe, language, translation} = match;

    const handleCheckboxChange = (index: number) => {
        const updatedCheckedIngredients = [...checkedIngredients];
        updatedCheckedIngredients[index] = !updatedCheckedIngredients[index];
        setCheckedIngredients(updatedCheckedIngredients);
        localStorage.setItem(CHECKED_INGREDIENTS_KEY, JSON.stringify(updatedCheckedIngredients));
    };

    const heroPhoto = getPictures(recipe, language).find(picture => picture.index === 0);
    const photoLabels = {credit: tr("Photo"), illustrative: tr("Illustrative photo")};
    const separator = <span className="magic-separator">{MAGIC_SEPARATOR}</span>;

    return (
        <div className='recipe-box kitchen-recipe'>
            <div className='title2'>
                <h1 style={{fontSize:"1.2em"}}>{translation.title}</h1>
            </div>
            {heroPhoto && (
                <figure className="recipe-photo">
                    <img className='recipe-img' src={heroPhoto.url} alt={translation.title}
                         width={heroPhoto.width} height={heroPhoto.height} decoding="async" />
                    {(heroPhoto.credit || heroPhoto.illustrative) && (
                        <figcaption>
                            {heroPhoto.credit && <>{photoLabels.credit}: {heroPhoto.sourceUrl
                                ? <a href={heroPhoto.sourceUrl} target="_blank" rel="noopener noreferrer">{heroPhoto.credit}</a>
                                : heroPhoto.credit}</>}
                            {heroPhoto.credit && heroPhoto.illustrative && ' · '}
                            {heroPhoto.illustrative && photoLabels.illustrative}
                        </figcaption>
                    )}
                </figure>
            )}
            <p>{translation.servings}</p>
            {separator}
            <IngredientMultiplier multiplier={multiplier} setMultiplier={setMultiplier} onReset={resetQuantities} />
            <h3>{tr("Ingredients")}</h3>
            <div className="ingredient-list">
                {translation.ingredients.map((ingredient, index) => (
                    <div key={index} className="ingredient-item">
                        <input
                            type="checkbox"
                            className="ingredient-checkbox"
                            checked={checkedIngredients[index] ?? false}
                            onChange={() => handleCheckboxChange(index)}
                        />
                        <p style={{ textDecoration: checkedIngredients[index] ? 'line-through' : 'none' }}>
                            {changeIngredientQuantity(ingredient, multiplier)}
                        </p>
                        {canAdjustIngredient(ingredient) && (
                            <div className="ingredient-unit-controls" role="group" aria-label={ingredient}>
                                <button type="button" aria-label={tr("Decrease ingredient") + ": " + ingredient}
                                    disabled={!canDecreaseIngredient(ingredient, multiplier)}
                                    onClick={() => adjustQuantity(ingredient, -1)}>−</button>
                                <button type="button" aria-label={tr("Increase ingredient") + ": " + ingredient}
                                    onClick={() => adjustQuantity(ingredient, 1)}>+</button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
            {separator}
            <h3>{tr("Steps")}:</h3>
            {translation.steps.map((step, index) => {
                const stepImage = findPictureUrl(recipe, language, index + 1);
                return (
                    <div key={index} id={`step-${index + 1}`}>
                        <p style={{ textAlign: 'left' }}>{numberToEmoji(index + 1)} ➼ {step}</p>
                        {stepImage &&
                            <img className='recipe-img' src={stepImage} alt={`Step ${index + 1}`} />}
                    </div>
                );
            })}
            {translation.notes && (
                <div>
                    {separator}
                    <h3>{tr("Notes")}</h3>
                    <p>{translation.notes}</p>
                </div>
            )}
            {recipe.video && (
                <div>
                    {separator}
                    <h2>{tr("Link to video")}</h2>
                    <a href={recipe.video} target="_blank" rel="noopener noreferrer">
                        <img src={YouTubeLogo} alt={tr("Watch on YouTube")} width="100" />
                    </a>
                </div>
            )}
            <div className='language-line'>
                <h3>{tr("Languages")}:</h3>
                {languageList.map((lang) => (
                    <div key={lang}>
                        <Link className="betterBt recipe-language-link" to={getRecipeURLByIdAndLanguage(recipe.id, lang)}
                              hrefLang={lang.toLowerCase()} onClick={() => setLanguage(lang)}>{lang}</Link>
                    </div>
                ))}
            </div>
            <BetterButton text={tr("Back")} click={() => navigate(localizedPath(RECIPES, pathLanguage ?? siteLanguage))} />
        </div>
    );
}

export default RecipesGen;
