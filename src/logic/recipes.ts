import {RECIPES} from "./Names";
import {recipes, recipesById} from "../data/recipes";
import type {Language, Recipe, RecipePicture, RecipeTranslation} from "../data/recipes/types";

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
    return removeSpaceLowerCaseString(recipe.i18n[language].title);
}

export function getRecipesByLangText(language: Language, text: string): string[] {
    const partName = text.toLowerCase();
    return recipes
        .map(recipe => recipe.i18n[language].title)
        .filter(title => title.toLowerCase().includes(partName));
}

export function findRecipeByUrl(recipeURL: string): RecipeMatch | undefined {
    const normalized = removeSpaceLowerCaseString(recipeURL);
    for (const recipe of recipes) {
        for (const language of Object.keys(recipe.i18n) as Language[]) {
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
    return `${RECIPES}/${getRecipeSlug(recipe, language)}`;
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

export function changeIngredientQuantity(ingredient: string, multiplier: number, units = 0): string {
    const amount = parseAmount(ingredient);
    if (!amount || !Number.isFinite(multiplier) || multiplier < 0 || !Number.isFinite(units)) return ingredient;
    if (multiplier === 1 && units === 0) return ingredient;
    const {match, low, high, comma} = amount;
    // Keep range width intact when subtracting past zero.
    const delta = Math.max(units, -low * multiplier);
    const start = formatAmount(low * multiplier + delta, comma);
    const separator = high === undefined ? '' : match[0].slice(match[1].length + match[2].length, -match[3].length);
    const end = high === undefined ? '' : separator + formatAmount(high * multiplier + delta, comma);
    return match[1] + start + end + ingredient.slice(match[0].length);
}

export function canAdjustIngredient(ingredient: string): boolean {
    return parseAmount(ingredient) !== undefined;
}

export function adjustIngredientUnits(ingredient: string, multiplier: number, units: number, direction: -1 | 1): number {
    const amount = parseAmount(ingredient);
    if (!amount) return units;
    return Math.max(-amount.low * multiplier, units + direction);
}

export function canDecreaseIngredient(ingredient: string, multiplier: number, units: number): boolean {
    const amount = parseAmount(ingredient);
    return amount !== undefined && amount.low * multiplier + units > 0;
}

export function sortArrayOfStringsAlphabetically(stringsArray: string[]): string[] {
    return stringsArray.slice().sort((a, b) => a.localeCompare(b));
}
