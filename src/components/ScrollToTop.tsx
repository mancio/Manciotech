import {useEffect, useLayoutEffect} from "react";
import {useLocation} from "react-router-dom";

/** React Router keeps the old scroll position unless we reset it on navigation. */
function ScrollToTop() {
    const {pathname} = useLocation();

    useLayoutEffect(() => {
        window.scrollTo({top: 0, left: 0, behavior: "auto"});
    }, [pathname]);

    useEffect(() => {
        if (process.env.NODE_ENV !== 'production') return;
        const current = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
        if (current && new URL(current.href).pathname === window.location.pathname) return;
        const controller = new AbortController();
        const key = window.location.pathname.slice(1).split('/').join('~') || 'index';
        fetch('/page-meta/' + key + '.json', {signal: controller.signal})
            .then(response => {
                if (!response.ok) throw Error('Missing metadata');
                return response.json();
            })
            .then(({metadata}) => {
                if (controller.signal.aborted) return;
                const template = document.createElement('template');
                template.innerHTML = metadata;
                const selectors = 'title,meta[name="description"],link[rel="canonical"],link[hreflang],meta[property="og:title"],meta[property="og:description"],meta[property="og:image"],meta[property="og:url"],script[type="application/ld+json"]';
                document.head.querySelectorAll(selectors).forEach(node => node.remove());
                document.head.append(template.content);
            })
            .catch(() => { /* Keep the last metadata while offline. */ });
        return () => controller.abort();
    }, [pathname]);

    return null;
}

export default ScrollToTop;
