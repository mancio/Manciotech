import IpPlaceTime from './IpPlaceTime';
import {GITHUB_URL} from '../data/games';
import {siteOwnerDetails} from '../data/siteOwner';
import {useSiteLanguage, useSitePath} from '../i18n/SiteLanguage';
import {privacyTranslations} from '../i18n/privacyTranslations';
import '../App.css';

function Footer() {
    const {language} = useSiteLanguage();
    const sitePath = useSitePath();
    return (
        <footer className="site-footer">
            <a href={sitePath('/')}>MancioTech</a>
            <span>© {new Date().getFullYear()} {siteOwnerDetails(language)}</span>
            <div className="site-footer-links">
                <a href={sitePath('/cookies')}>{privacyTranslations[language].label}</a>
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub</a>
            </div>
            <IpPlaceTime />
        </footer>
    );
}

export default Footer;
