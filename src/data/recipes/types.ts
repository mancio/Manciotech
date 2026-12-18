import type {SiteLanguage} from '../../i18n/locales';
import {SITE_LANGUAGES} from '../../i18n/locales';
export type Language = SiteLanguage;
export type OriginalLanguage = 'IT' | 'EN' | 'PL';
export const LANGUAGES = SITE_LANGUAGES;
export const ORIGINAL_LANGUAGES: readonly OriginalLanguage[] = ["IT","EN","PL"];

/** `index` 0 is the hero image; index N >= 1 illustrates step N - 1. */
export interface RecipePicture {
    index: number;
    url: string;
    credit?: string;
    sourceUrl?: string;
    illustrative?: boolean;
    width?: number;
    height?: number;
}

export interface RecipeTranslation {
    title: string;
    /** Preserves an existing public recipe URL when the title changes. */
    slug?: string;
    servings: string;
    ingredients: string[];
    steps: string[];
    notes?: string;
    /** Overrides the recipe-level pictures when a translation uses different images. */
    pictures?: RecipePicture[];
}

export interface Recipe {
    id: number;
    key: string;
    pictures: RecipePicture[];
    video?: string;
    i18n: Record<OriginalLanguage, RecipeTranslation>;
}

export interface LocalizedRecipe extends Omit<Recipe, "i18n"> {
    i18n: Record<Language, RecipeTranslation>;
}
