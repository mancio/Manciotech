import type {SiteLanguage} from '../i18n/locales';

const countryNames: Record<SiteLanguage, string> = {
    IT: 'Polonia',
    EN: 'Poland',
    PL: 'Polska',
    DE: 'Polen',
    FR: 'Pologne',
    ES: 'Polonia',
    PT: 'Polónia',
    SL: 'Poljska',
};

export function siteOwnerDetails(language: SiteLanguage) {
    return `Andrea Mancini · NIP 6762500460 · ${countryNames[language]}`;
}
