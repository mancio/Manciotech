import {
    changeIngredientQuantity,
    adjustIngredientMultiplier,
    canAdjustIngredient,
    canDecreaseIngredient,
    findRecipeByUrl,
    getRecipeSlug,
    getRecipeURLByIdAndLanguage,
    getRecipesByLangText,
    removeSpaceLowerCaseString,
    sortArrayOfStringsAlphabetically,
} from "../logic/recipes";
import {recipes} from "../data/recipes";
import {LANGUAGES} from "../data/recipes/types";
import {RECIPES} from "../logic/Names";

describe('changeIngredientQuantity', () => {
    test('scales a whole number', () => {
        expect(changeIngredientQuantity('320 gr di spaghetti', 2)).toBe('640 gr di spaghetti');
    });

    test('scales a decimal and keeps one decimal place', () => {
        expect(changeIngredientQuantity('1.5 litri di latte', 3)).toBe('4.5 litri di latte');
    });

    test('produces a whole number when the result has no fraction', () => {
        expect(changeIngredientQuantity('2 uova', 1.5)).toBe('3 uova');
    });

    test('produces one decimal place when the result is fractional', () => {
        expect(changeIngredientQuantity('5 gr di sale', 1.5)).toBe('7.5 gr di sale');
    });

    test('scales a fraction', () => {
        expect(changeIngredientQuantity('1/2 cucchiaino', 4)).toBe('2 cucchiaino');
    });

    test('leaves ingredients without a number untouched', () => {
        expect(changeIngredientQuantity('sale q.b.', 5)).toBe('sale q.b.');
    });

    test('only replaces the first number', () => {
        expect(changeIngredientQuantity('2 fette da 100 gr', 2)).toBe('4 fette da 100 gr');
    });
});

describe('removeSpaceLowerCaseString', () => {
    test('strips whitespace and lowercases', () => {
        expect(removeSpaceLowerCaseString('Spaghetti alla Carbonara')).toBe('spaghettiallacarbonara');
    });
});

describe('getRecipesByLangText', () => {
    test('returns every recipe when the search term is empty', () => {
        expect(getRecipesByLangText('IT', '')).toHaveLength(recipes.length);
    });

    test('filters case-insensitively', () => {
        const results = getRecipesByLangText('IT', 'CARBONARA');
        expect(results).toContain('Spaghetti alla Carbonara');
        expect(results).toHaveLength(1);
    });

    test('returns titles in the requested language only', () => {
        expect(getRecipesByLangText('EN', 'carbonara')).toContain('Spaghetti Carbonara');
        expect(getRecipesByLangText('EN', 'carbonara')).not.toContain('Spaghetti alla Carbonara');
    });

    test('returns nothing for an unmatched term', () => {
        expect(getRecipesByLangText('IT', 'zzzznotarecipe')).toHaveLength(0);
    });
});

describe('findRecipeByUrl', () => {
    test('resolves every recipe slug in every language', () => {
        for (const recipe of recipes) {
            for (const language of LANGUAGES) {
                const match = findRecipeByUrl(getRecipeSlug(recipe, language), language);
                expect(match).toBeDefined();
                expect(match!.recipe.id).toBe(recipe.id);
                expect(match!.language).toBe(language);
            }
        }
    });

    test('returns undefined for an unknown slug', () => {
        expect(findRecipeByUrl('not-a-real-recipe')).toBeUndefined();
    });

    test('returns undefined for an empty slug', () => {
        expect(findRecipeByUrl('')).toBeUndefined();
    });
});

describe('getRecipeURLByIdAndLanguage', () => {
    test('round-trips through every language', () => {
        for (const recipe of recipes) {
            for (const language of LANGUAGES) {
                const url = getRecipeURLByIdAndLanguage(recipe.id, language);
                const slug = url.split("/").pop()!;
                expect(url).toContain("/" + language.toLowerCase() + RECIPES + "/");
                const match = findRecipeByUrl(slug, language);
                expect(match!.recipe.id).toBe(recipe.id);
                expect(match!.language).toBe(language);
            }
        }
    });

    test('falls back to the recipes index for an unknown id', () => {
        expect(getRecipeURLByIdAndLanguage(9999, 'IT')).toBe(RECIPES);
    });
});

describe('sortArrayOfStringsAlphabetically', () => {
    test('sorts without mutating the input', () => {
        const input = ['pera', 'Ananas', 'banana'];
        const sorted = sortArrayOfStringsAlphabetically(input);
        expect(sorted).toEqual(['Ananas', 'banana', 'pera']);
        expect(input).toEqual(['pera', 'Ananas', 'banana']);
    });
});


describe('proportional ingredient adjustments', () => {
    test('an integer amount changes by one and all quantities share the ratio', () => {
        const factor = adjustIngredientMultiplier('320 gr di spaghetti', 1, 1);
        expect(changeIngredientQuantity('320 gr di spaghetti', factor)).toBe('321 gr di spaghetti');
        expect(changeIngredientQuantity('150 gr di pancetta', factor)).toBe('150.4688 gr di pancetta');
    });
    test('decimal commas and points use the original precision', () => {
        const factor = adjustIngredientMultiplier('1,2 kg di carne', 1, 1);
        expect(changeIngredientQuantity('1,2 kg di carne', factor)).toBe('1,3 kg di carne');
        expect(changeIngredientQuantity('600 g di patate', factor)).toBe('650 g di patate');
        expect(changeIngredientQuantity('1.2 kg meat', adjustIngredientMultiplier('1.2 kg meat', 1, -1))).toBe('1.1 kg meat');
        expect(changeIngredientQuantity('0,25 l', adjustIngredientMultiplier('0,25 l', 1, 1))).toBe('0,26 l');
    });
    test('fractions and ranges use proportional changes', () => {
        expect(changeIngredientQuantity('1/2 tsp', adjustIngredientMultiplier('1/2 tsp', 1, 1))).toBe('1 tsp');
        expect(changeIngredientQuantity('3-4 cipolle', adjustIngredientMultiplier('3-4 cipolle', 1, 1))).toBe('4-5.3333 cipolle');
        expect(changeIngredientQuantity('1/2 cucchiaino', 1)).toBe('1/2 cucchiaino');
    });
    test('prevents negative quantities and keeps non-quantities untouched', () => {
        const factor = adjustIngredientMultiplier('0.5 tsp', 0.1, -1);
        expect(factor).toBe(0);
        expect(canDecreaseIngredient('0.5 tsp', factor)).toBe(false);
        expect(adjustIngredientMultiplier('0.5 tsp', factor, 1)).toBeCloseTo(0.2);
        expect(canAdjustIngredient('farina tipo 00 q.b.')).toBe(false);
        expect(changeIngredientQuantity('farina tipo 00 q.b.', 2)).toBe('farina tipo 00 q.b.');
        expect(canAdjustIngredient('sale q.b.')).toBe(false);
        expect(canAdjustIngredient('0 g')).toBe(false);
    });
});
