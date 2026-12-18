import {RECIPES} from "./Names";
import {localizedPath} from "./localizedPaths";
import {recipes, recipesById} from "../data/recipes";
import type {Language, LocalizedRecipe as Recipe, RecipePicture, RecipeTranslation} from "../data/recipes/types";

export type {Language, Recipe, RecipePicture, RecipeTranslation};

export interface RecipeMatch {
    recipe: Recipe;
    language: Language;
    translation: RecipeTranslation;
}

export function removeSpaceLowerCaseString(str: string): string {
    return str.replace(/\s+/g, '').toLowerCase();
}

export function getTranslation(recipe: Recipe, language: Language): RecipeTranslation {
    return recipe.i18n[language];
}

export function getPictures(recipe: Recipe, language: Language): RecipePicture[] {
    return recipe.i18n[language].pictures ?? recipe.pictures;
}

/** Hero image is index 0; step N is illustrated by index N + 1. */
export function findPictureUrl(recipe: Recipe, language: Language, index: number): string | undefined {
    return getPictures(recipe, language).find(p => p.index === index)?.url;
}

export function getRecipeSlug(recipe: Recipe, language: Language): string {
    const translation = getTranslation(recipe, language);
    return translation.slug ?? removeSpaceLowerCaseString(translation.title);
}

export function getRecipesByLangText(language: Language, text: string): string[] {
    const partName = text.toLowerCase();
    return recipes
        .map(recipe => recipe.i18n[language].title)
        .filter(title => title.toLowerCase().includes(partName));
}

export function findRecipeByUrl(recipeURL: string, preferred?: Language): RecipeMatch | undefined {
    const normalized = removeSpaceLowerCaseString(recipeURL);
    for (const recipe of recipes) {
        for (const language of (preferred ? [preferred] : Object.keys(recipe.i18n)) as Language[]) {
            if (getRecipeSlug(recipe, language) === normalized) {
                return {recipe, language, translation: recipe.i18n[language]};
            }
        }
    }
    return undefined;
}

export function getRecipeURLByIdAndLanguage(id: number, language: Language): string {
    const recipe = recipesById.get(id);
    if (!recipe) return RECIPES;
    return localizedPath(`${RECIPES}/${getRecipeSlug(recipe, language)}`, language);
}

// Only leading amounts are editable: do not mistake temperatures, flour types,
// percentages or numbers in ingredient descriptions for a quantity.
const amountPattern = /^(\s*)(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)(?![\d.,/])(?:\s*[-–—]\s*(\d+(?:[.,]\d+)?))?(?![\d.,/])/;

function numericAmount(raw: string): number {
    const parts = raw.trim().split(/\s+/);
    return parts.reduce((total, part) => {
        if (part.includes('/')) {
            const [n, d] = part.split('/').map(Number);
            return total + n / d;
        }
        return total + Number(part.replace(',', '.'));
    }, 0);
}

function parseAmount(ingredient: string) {
    const match = ingredient.match(amountPattern);
    if (!match) return undefined;
    const low = numericAmount(match[2]);
    const high = match[3] === undefined ? undefined : numericAmount(match[3]);
    if (!Number.isFinite(low) || (high !== undefined && (!Number.isFinite(high) || high < low))) return undefined;
    return {match, low, high, comma: match[0].includes(',')};
}

function formatAmount(value: number, comma: boolean): string {
    const text = String(Math.round(value * 10000) / 10000);
    return comma ? text.replace('.', ',') : text;
}

export function changeIngredientQuantity(ingredient: string, multiplier: number): string {
    const amount = parseAmount(ingredient);
    if (!amount || !Number.isFinite(multiplier) || multiplier < 0 || multiplier === 1) return ingredient;
    const {match, low, high, comma} = amount;
    const start = formatAmount(low * multiplier, comma);
    const separator = high === undefined ? '' : match[0].slice(match[1].length + match[2].length, -match[3].length);
    const end = high === undefined ? '' : separator + formatAmount(high * multiplier, comma);
    return match[1] + start + end + ingredient.slice(match[0].length);
}

export function canAdjustIngredient(ingredient: string): boolean {
    const amount = parseAmount(ingredient);
    return amount !== undefined && amount.low > 0;
}

// Use the original measurement precision, not the incidental rounding of the
// scaled display. Fractions use their original denominator as the step.
function ingredientStep(raw: string): number {
    const fraction = raw.match(/\/(\d+)$/);
    if (fraction) return 1 / Number(fraction[1]);
    const decimals = raw.match(/[.,](\d+)$/);
    return decimals ? Math.pow(10, -decimals[1].length) : 1;
}

export function adjustIngredientMultiplier(ingredient: string, multiplier: number, direction: -1 | 1): number {
    const amount = parseAmount(ingredient);
    if (!amount || amount.low <= 0 || !Number.isFinite(multiplier) || multiplier < 0) return multiplier;
    const step = ingredientStep(amount.match[2]);
    const current = amount.low * multiplier;
    const next = Math.max(0, current + direction * step);
    return next / amount.low;
}

export function canDecreaseIngredient(ingredient: string, multiplier: number): boolean {
    return canAdjustIngredient(ingredient) && multiplier > 0;
}

export function sortArrayOfStringsAlphabetically(stringsArray: string[]): string[] {
    return stringsArray.slice().sort((a, b) => a.localeCompare(b));
}
