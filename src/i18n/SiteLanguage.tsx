import {createContext, useContext, useEffect, useState} from "react";
import type {ReactNode} from "react";
import {useLocation, useNavigate} from "react-router-dom";
import {LANGUAGE_RECIPE_KEY, RECIPES} from "../logic/Names";
import {findRecipeByUrl, getRecipeURLByIdAndLanguage} from "../logic/Functions";
import {languageFromPath, localizedPath, unlocalizedPath} from "../logic/localizedPaths";
import {translate} from "./uiTranslations";
import {isSiteLanguage, LANGUAGE_NAMES, SITE_LANGUAGES} from "./locales";
import type {SiteLanguage} from "./locales";
import italianFlag from "./flags/it.svg";
import englishFlag from "./flags/gb.svg";
import polishFlag from "./flags/pl.svg";
import germanFlag from "./flags/de.svg";
import frenchFlag from "./flags/fr.svg";
import spanishFlag from "./flags/es.svg";
import portugueseFlag from "./flags/pt.svg";
import slovenianFlag from "./flags/si.svg";

export type {SiteLanguage} from "./locales";
export const LANGUAGE_KEY = "manciotechSiteLanguage";
const flags: Record<SiteLanguage, string> = {
    IT: italianFlag,
    EN: englishFlag,
    PL: polishFlag,
    DE: germanFlag,
    FR: frenchFlag,
    ES: spanishFlag,
    PT: portugueseFlag,
    SL: slovenianFlag,
};
export const LANGUAGES = SITE_LANGUAGES.map(code=>({code,flag:flags[code],name:LANGUAGE_NAMES[code]}));

function storedLanguage(): SiteLanguage {
    try {
        const current = localStorage.getItem(LANGUAGE_KEY);
        return isSiteLanguage(current) ? current : "EN";
    } catch { return "EN"; }
}
type Context = {language:SiteLanguage; setLanguage:(language:SiteLanguage)=>void; hasProvider:boolean};
const SiteContext = createContext<Context>({language:"EN",setLanguage:()=>{},hasProvider:false});
export const useSiteLanguage = () => useContext(SiteContext);

export function useSitePath() {
    const {language,hasProvider} = useSiteLanguage();
    return (path:string) => hasProvider ? localizedPath(path, language) : path;
}

export function useSiteNavigate() {
    const navigate = useNavigate();
    const sitePath = useSitePath();
    return (path:string) => navigate(sitePath(path));
}

export function SiteLanguageProvider({children}:{children:ReactNode}) {
    const {pathname}=useLocation();
    const [preference,setValue]=useState<SiteLanguage>(storedLanguage);
    let decodedPath = unlocalizedPath(pathname);
    try { decodedPath = decodeURIComponent(decodedPath); } catch { /* malformed URL */ }
    const explicit = languageFromPath(pathname);
    const recipeLanguage = decodedPath.startsWith(RECIPES + "/")
        ? findRecipeByUrl(decodedPath.slice(RECIPES.length + 1), explicit)?.language : undefined;
    const language = explicit ?? recipeLanguage ?? preference;
    function setLanguage(next:SiteLanguage) {
        setValue(next);
        try {
            localStorage.setItem(LANGUAGE_KEY,next);
            localStorage.setItem(LANGUAGE_RECIPE_KEY,next);
        } catch {}
    }
    useEffect(()=>{
        document.documentElement.lang = language.toLowerCase();
        if (explicit) setValue(explicit);
        try {
            if (explicit || localStorage.getItem(LANGUAGE_KEY)) {
                localStorage.setItem(LANGUAGE_KEY,language);
                localStorage.setItem(LANGUAGE_RECIPE_KEY,language);
            }
        } catch {}
    },[language,explicit]);
    return <SiteContext.Provider value={{language,setLanguage,hasProvider:true}}>{children}</SiteContext.Provider>;
}

export function SiteLanguageSwitcher() {
    const {language,setLanguage}=useSiteLanguage();
    const location=useLocation();
    const navigate=useNavigate();
    function choose(next:SiteLanguage) {
        setLanguage(next);
        const path=unlocalizedPath(location.pathname);
        if (path.startsWith(RECIPES + "/")) {
            const slug=decodeURIComponent(path.slice((RECIPES+"/").length));
            const recipe=findRecipeByUrl(slug,languageFromPath(location.pathname));
            if (recipe) {
                navigate(getRecipeURLByIdAndLanguage(recipe.recipe.id,next) + location.hash,{replace:true});
                return;
            }
        }
        navigate(localizedPath(path,next)+location.search+location.hash,{replace:true});
    }
    return <nav className="home-language-switcher" aria-label={translate(language,"Website language")}>
        {LANGUAGES.map(item=><button
            key={item.code} type="button"
            className={"home-language-button"+(language===item.code?" is-active":"")}
            onClick={()=>choose(item.code)}
            aria-label={item.name} aria-pressed={language===item.code} title={item.name}
        ><img src={item.flag} alt="" /></button>)}
    </nav>;
}
