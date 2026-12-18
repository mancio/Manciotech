import {useSiteLanguage} from "./SiteLanguage";
import {translate} from "./uiTranslations";
export function useT() {
    const {language}=useSiteLanguage();
    return (english:string) => translate(language,english);
}
