import type {SiteLanguage} from "../i18n/locales";
import {isSiteLanguage} from "../i18n/locales";

export const SERVICES = "/services";
export const INVITE = "/segnapunti-test";

export function languageFromPath(path: string): SiteLanguage | undefined {
    const code = path.split("/")[1]?.toUpperCase();
    return isSiteLanguage(code) ? code : undefined;
}

export function unlocalizedPath(path: string): string {
    let normalized = path.replace(/\/$/, "") || "/";
    if (languageFromPath(normalized)) normalized = normalized.replace(/^\/[^/]+/, "") || "/";
    if (normalized === "/servizi-ai" || normalized === "/uslugi-ai") return SERVICES;
    return normalized;
}

export function localizedPath(path: string, language: SiteLanguage): string {
    if (!path.startsWith("/") || path.startsWith("//")) return path;
    const base = unlocalizedPath(path);
    const prefix = "/" + language.toLowerCase();
    if (base === SERVICES && language === "IT") return prefix + "/servizi-ai";
    if (base === SERVICES && language === "PL") return prefix + "/uslugi-ai";
    return prefix + (base === "/" ? "" : base);
}
