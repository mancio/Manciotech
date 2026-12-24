import {render} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import FooterBanner from '../components/FooterBanner';

test.each(['/', '/it', '/en/guides', '/pl/uslugi-ai'])('renders the dedicated horizontal slot for %s', (path) => {
    const {container} = render(<MemoryRouter initialEntries={[path]}><FooterBanner /></MemoryRouter>);
    const unit = container.querySelector('ins.adsbygoogle');
    expect(unit).toHaveAttribute('data-ad-client', 'ca-pub-7048608813690981');
    expect(unit).toHaveAttribute('data-ad-slot', '3265020522');
    expect(unit).toHaveAttribute('data-ad-format', 'horizontal');
    expect(unit).toHaveAttribute('data-full-width-responsive', 'true');
});

test.each(['/cookies', '/it/cookies', '/pl/cookies'])('omits the manual ad slot from %s', (path) => {
    const {container} = render(<MemoryRouter initialEntries={[path]}><FooterBanner /></MemoryRouter>);
    expect(container.querySelector('ins.adsbygoogle')).toBeNull();
});
