import {fireEvent, render, screen} from '@testing-library/react';
import App from '../App';

beforeEach(() => {
    localStorage.clear();
    // jsdom does not implement the canvas 2D rendering API.
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => jest.restoreAllMocks());

test('renders the app shell with the cookie notice', () => {
    render(<App/>);
    expect(screen.getByRole('heading', {name: 'Your privacy, clearly explained'})).toBeInTheDocument();
    expect(screen.getByText(/This site uses essential storage.*Google AdSense is used to fund the site/i)).toBeInTheDocument();
});

test('keeps the same background animation when switching themes', () => {
    const {container} = render(<App/>);
    const canvas = container.querySelector('.auto-snake-background canvas');
    const themeSwitch = screen.getByRole('switch', {name: 'Light mode'});
    expect(canvas).toBeInTheDocument();
    expect(container.querySelector('.floater')).not.toBeInTheDocument();

    fireEvent.click(themeSwitch);
    expect(container.querySelector('.auto-snake-background canvas')).toBe(canvas);
    fireEvent.click(themeSwitch);
    expect(container.querySelector('.auto-snake-background canvas')).toBe(canvas);
});

test('switches between light and dark and remembers the selected theme', async () => {
    const {unmount} = render(<App/>);
    const themeSwitch = screen.getByRole('switch', {name: 'Light mode'});
    expect(themeSwitch).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(themeSwitch);
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(themeSwitch).toHaveAttribute('aria-checked', 'true');
    await screen.findByRole('heading', {name: 'Manciotech'});
    unmount();

    render(<App/>);
    const restoredSwitch = screen.getByRole('switch', {name: 'Light mode'});
    expect(restoredSwitch).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(restoredSwitch);
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(restoredSwitch).toHaveAttribute('aria-checked', 'false');
});
