import type {Language} from "../data/recipes/types";
import {SITE_LANGUAGES} from "../i18n/locales";
import {localizedPath, SERVICES, INVITE} from "./localizedPaths";
export {SERVICES};

export const MENU = '/';
export const SERVICE_PATHS = Object.fromEntries(SITE_LANGUAGES.map(language => [language, localizedPath(SERVICES, language)])) as Record<Language, string>;
export const SEGNAPUNTI_TEST_PATHS = Object.fromEntries(SITE_LANGUAGES.map(language => [language, localizedPath(INVITE, language)])) as Record<Language, string>;
export const GUIDES = '/guides';
export const ANDROID_PIPELINE_GUIDE = GUIDES + '/android-play-pipeline';
export const RECIPES = '/recipes';
export const SCORE_COUNTER = '/score';
export const KITCHEN_TOOLS = '/kitchenTools';
export const DICE = '/Dice';
export const FART = '/Fart';

export const TEMP = '/Temp';
export const HOW_OLD = '/HowOld';
export const STOCKS = '/stocks';

export const KARPATHY_LESSONS_URL = 'https://karpathy-by-mancio-586e3f.gitlab.io';
export const PII_REMOVER_URL = 'https://github.com/mancio/mancioPIIRemover';
export const HARMONO_GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=com.manciotech.harmono_pattume';

export const ENGLISH: Language = 'EN';
export const ITALIAN: Language = 'IT';
export const POLISH: Language = 'PL';
export const EMPTY = '[EMPTY]';
export const SEARCHING_MESSAGE = 'Searching....';

// for local storage
export const LANGUAGE_RECIPE_KEY = 'currentLanguage';
export const THEME_KEY = 'manciotechTheme';

export const MIDNIGHT_AS_24H_STRING = '00:00:00';

export const BRISCOLA = 'Briscola';
export const SCOPA = 'Scopa';

export const FLOUR = 'fl';
export const WATER = 'wt';
export const HYDRATION = 'hy';

export const INCREASE = 'increase';
export const DECREASE = 'decrease';

export const COOKING = 'cooking';


export const STEP1 = 'st1';
export const STEP2 = 'st2';
export const STEP3 = 'st3';
export const PLAYERS_SCORE = 'plscore';
export const PLAYER_NAMES = 'plnames';

export const PHONE = 'phone';
export const TABLET = 'tablet';
export const DESKTOP = 'desktop';

export const MAGIC_SEPARATOR = '•☽────✧˖°˖☆˖°˖✧────☾•';

export const DB_TIME_PATH = 'Casina/time'
export const DB_TEMP_PATH = 'Casina/temp'
export const DB_VOLTAGE_PATH = 'Casina/voltage'
