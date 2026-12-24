import {useEffect, useRef} from 'react';
import {useLocation} from 'react-router-dom';
import {unlocalizedPath} from '../logic/localizedPaths';

type AdsWindow = Window & {adsbygoogle?: Array<Record<string, unknown>>};

function AdUnit() {
    const requested = useRef(false);

    useEffect(() => {
        if (requested.current || process.env.NODE_ENV !== 'production') return;
        // The global AdSense tag in the document head handles the published Google CMP.
        // Queue one request for this mounted slot (also safe under React StrictMode).
        requested.current = true;
        const adsWindow = window as AdsWindow;
        try {
            (adsWindow.adsbygoogle = adsWindow.adsbygoogle || []).push({});
        } catch { /* An unavailable or blocked ad must not interrupt the site. */ }
    }, []);

    return <div className="site-ad-band" data-placement="footer-banner">
        <ins className="adsbygoogle"
            style={{display: 'block'}}
            data-ad-client="ca-pub-7048608813690981"
            data-ad-slot="3265020522"
            data-ad-format="horizontal"
            data-full-width-responsive="true" />
    </div>;
}

export default function FooterBanner() {
    const {pathname} = useLocation();
    // Keep the cookie/privacy policy accessible without a manual advertising unit.
    if (unlocalizedPath(pathname) === '/cookies') return null;
    return <AdUnit />;
}
