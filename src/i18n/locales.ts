import de from "./locales/de.json";
import fr from "./locales/fr.json";
import es from "./locales/es.json";
import pt from "./locales/pt.json";
import sl from "./locales/sl.json";

export const additionalLocales = {DE:de, FR:fr, ES:es, PT:pt, SL:sl};
export type AdditionalLanguage = keyof typeof additionalLocales;
export type SiteLanguage = "IT" | "EN" | "PL" | AdditionalLanguage;
export const SITE_LANGUAGES: readonly SiteLanguage[] = ["IT","EN","PL","DE","FR","ES","PT","SL"];

export const LANGUAGE_NAMES: Record<SiteLanguage, string> = {
    IT:"Italiano", EN:"English", PL:"Polski", DE:"Deutsch", FR:"Français", ES:"Español", PT:"Português", SL:"Slovenščina"
};
export function isSiteLanguage(value: string | null): value is SiteLanguage {
    return SITE_LANGUAGES.includes(value as SiteLanguage);
}
