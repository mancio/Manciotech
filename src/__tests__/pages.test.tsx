import {fireEvent, render, screen} from '@testing-library/react';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import Recipes from '../pages/Recipes';
import RecipesGen from '../pages/RecipesGen';
import {RECIPES} from '../logic/Names';

function renderRecipeAt(slug: string) {
    return render(
        <MemoryRouter initialEntries={[`${RECIPES}/${slug}`]}>
            <Routes>
                <Route path={`${RECIPES}/:recipeName`} element={<RecipesGen/>}/>
            </Routes>
        </MemoryRouter>
    );
}

beforeEach(() => {
    localStorage.clear();
});

describe('Recipes list page', () => {
    test('lists recipes in the default language', () => {
        render(<MemoryRouter><Recipes/></MemoryRouter>);
        expect(screen.getByText('Spaghetti alla Carbonara')).toBeInTheDocument();
        expect(screen.getByText('Focaccia in padella')).toBeInTheDocument();
    });

    test('filters the list as the user types', () => {
        render(<MemoryRouter><Recipes/></MemoryRouter>);

        fireEvent.change(screen.getByPlaceholderText('Search...'), {target: {value: 'carbonara'}});

        expect(screen.getByText('Spaghetti alla Carbonara')).toBeInTheDocument();
        expect(screen.queryByText('Focaccia in padella')).not.toBeInTheDocument();
    });

    test('switches the listed titles when the language changes', () => {
        render(<MemoryRouter><Recipes/></MemoryRouter>);

        fireEvent.change(screen.getByRole('combobox'), {target: {value: 'EN'}});

        expect(screen.getByText('Spaghetti Carbonara')).toBeInTheDocument();
        expect(screen.queryByText('Spaghetti alla Carbonara')).not.toBeInTheDocument();
    });
});

describe('Recipe detail page', () => {
    test('renders title, servings, ingredients and steps', () => {
        renderRecipeAt('spaghettiallacarbonara');

        expect(screen.getByRole('heading', {name: 'Spaghetti alla Carbonara'})).toBeInTheDocument();
        expect(screen.getByText('4 porzioni')).toBeInTheDocument();
        expect(screen.getByText('320 gr di spaghetti')).toBeInTheDocument();
        expect(screen.getByText(/Far bollire la pasta/)).toBeInTheDocument();
    });

    test('exposes discoverable links to every recipe translation', () => {
        renderRecipeAt('spaghettiallacarbonara');
        for (const language of ['IT', 'EN', 'PL', 'DE', 'FR', 'ES', 'PT', 'SL']) {
            const link = screen.getByRole('link', {name: language});
            expect(link).toHaveAttribute('hrefLang', language.toLowerCase());
            expect(link.getAttribute('href')).toMatch(new RegExp('^/' + language.toLowerCase() + '/recipes/'));
        }
    });

    test('renders the new focaccia recipe', () => {
        renderRecipeAt('focacciainpadella');

        expect(screen.getByRole('heading', {name: 'Focaccia in padella'})).toBeInTheDocument();
        expect(screen.getByText('300g di farina 00')).toBeInTheDocument();
        expect(screen.getByText('1 focaccia da 24-26 cm')).toBeInTheDocument();
    });

    test('shows a fallback instead of crashing for an unknown recipe', () => {
        renderRecipeAt('this-recipe-does-not-exist');

        expect(screen.getByRole('heading', {name: 'Recipe not found'})).toBeInTheDocument();
    });

    test('scales ingredient quantities with the multiplier', () => {
        renderRecipeAt('spaghettiallacarbonara');

        expect(screen.getByText('320 gr di spaghetti')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', {name: '➡️'}));

        expect(screen.getByText('480 gr di spaghetti')).toBeInTheDocument();
    });

    test('remembers which ingredients are checked', () => {
        renderRecipeAt('spaghettiallacarbonara');

        fireEvent.click(screen.getAllByRole('checkbox')[0]);

        expect(JSON.parse(localStorage.getItem('checkedIngredients')!)[0]).toBe(true);
    });
});


describe('Proportional ingredient controls', () => {
    test('changing one ingredient rescales the others and reset restores original quantities', () => {
        renderRecipeAt('spaghettiallacarbonara');
        const plus = screen.getByRole('button', {name: /Increase ingredient: 320 gr di spaghetti/});
        const minus = screen.getByRole('button', {name: /Decrease ingredient: 320 gr di spaghetti/});
        fireEvent.click(plus);
        expect(screen.getByText('321 gr di spaghetti')).toBeInTheDocument();
        expect(screen.getByText('150.4688 gr di pancetta')).toBeInTheDocument();
        fireEvent.click(minus);
        expect(screen.getByText('320 gr di spaghetti')).toBeInTheDocument();
        expect(screen.getByText('150 gr di pancetta')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', {name: '➡️'}));
        fireEvent.click(plus);
        expect(screen.getByText('481 gr di spaghetti')).toBeInTheDocument();
        expect(screen.getByText('225.4688 gr di pancetta')).toBeInTheDocument();
        fireEvent.click(screen.getAllByRole('checkbox')[0]);
        fireEvent.click(screen.getByRole('button', {name: 'Reset quantities'}));
        expect(screen.getByText('320 gr di spaghetti')).toBeInTheDocument();
        expect(screen.getByText('150 gr di pancetta')).toBeInTheDocument();
        expect(screen.getAllByRole('checkbox')[0]).toBeChecked();
        expect(screen.getByRole('heading', {name: /Multiplier/})).toHaveTextContent('X1');
    });
    test('global multiplier continues from ingredient-driven scale', () => {
        renderRecipeAt('spaghettiallacarbonara');
        fireEvent.click(screen.getByRole('button', {name: /Increase ingredient: 320 gr di spaghetti/}));
        fireEvent.click(screen.getByRole('button', {name: '➡️'}));
        expect(screen.getByText('481 gr di spaghetti')).toBeInTheDocument();
    });
    test('decimal comma changes by a tenth and rescales potatoes', () => {
        renderRecipeAt('spezzatinoconpatate');
        fireEvent.click(screen.getByRole('button', {name: /Increase ingredient: 1,2 kg/}));
        expect(screen.getByText(/^1,3 kg di sorra/)).toBeInTheDocument();
        expect(screen.getByText('650 g di patate')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', {name: /Decrease ingredient: 1,2 kg/}));
        expect(screen.getByText(/^1,2 kg di sorra/)).toBeInTheDocument();
        expect(screen.getByText('600 g di patate')).toBeInTheDocument();
    });
});
