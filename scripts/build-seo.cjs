const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => {
    const source = fs.readFileSync(filename, 'utf8');
    const {outputText} = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS, esModuleInterop:true}});
    module._compile(outputText, filename);
};

const routes = require('../src/logic/Names.ts');
const {recipes, LANGUAGES, ORIGINAL_LANGUAGES} = require('../src/data/recipes/index.ts');
const {getRecipeURLByIdAndLanguage, findRecipeByUrl, findPictureUrl, getPictures, getRecipeSlug} = require('../src/logic/recipes.ts');
const {servicesTranslations} = require('../src/i18n/servicesTranslations.ts');
const {homeTranslations} = require('../src/i18n/homeTranslations.ts');
const {segnapuntiInviteTranslations, segnapuntiScreenshots} = require('../src/i18n/segnapuntiInviteTranslations.ts');
const {siteOwnerDetails} = require('../src/data/siteOwner.ts');
const {androidGuide, guideNav, GUIDE_ASSETS, GUIDE_DATE} = require('../src/data/androidGuide.ts');
const {CONTACT_EMAIL} = require('../src/logic/contact.ts');

const origin = 'https://manciotech.net';
const arcadeArtwork = '/ai-arcade.jpg';
const build = path.resolve(__dirname, '../build');
const index = path.join(build, 'index.html');
const template = fs.readFileSync(index, 'utf8');
const sitemap = [];
const sitemapAlternates = new Map();
const {privacyTranslations} = require('../src/i18n/privacyTranslations.ts');
const {translate} = require('../src/i18n/uiTranslations.ts');
const {localizedPath} = require('../src/logic/localizedPaths.ts');
const {LANGUAGE_NAMES} = require('../src/i18n/locales.ts');
const pathsFor = url => Object.fromEntries(LANGUAGES.map(language => [language, localizedPath(url,language)]));
const metaDir = path.join(build, 'page-meta');
fs.mkdirSync(metaDir, {recursive: true});

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character]);
}

function absolute(url) {
    return new URL(url, origin).href;
}

function link(url, label) {
    return '<a href="' + escapeHtml(absolute(url)) + '">' + escapeHtml(label) + '</a>';
}

function alternateLinks(paths) {
    return Object.entries(paths).map(([language, url]) =>
        '<link rel="alternate" hreflang="' + language.toLowerCase() + '" href="' + escapeHtml(absolute(url)) + '">'
    ).join('');
}

// Old URLs remain live for bookmarks and shared links, but only the preferred
// URL per language is submitted to Google. Translations are not duplicates.
function addToSitemap(url, alternates = {}) {
    const canonical = absolute(url);
    sitemap.push(canonical);
    sitemapAlternates.set(canonical, alternates);
}

function writePage({url, title, description, content, lang = 'en', alternates = {}, schema, image = '/logo512.png', indexable = true}) {
    const canonical = absolute(alternates[lang.toUpperCase()] || url);
    const metadata = [
        '<title>' + escapeHtml(title) + '</title>',
        '<meta name="description" content="' + escapeHtml(description) + '">',
        indexable ? '<link rel="canonical" href="' + escapeHtml(canonical) + '">' : '<meta name="robots" content="noindex">',
        alternateLinks(alternates),
        ...Object.entries({'og:title': title, 'og:description': description, 'og:image': absolute(image), 'og:url': canonical})
            .map(([key, value]) => '<meta property="' + key + '" content="' + escapeHtml(value) + '">'),
        schema ? '<script type="application/ld+json">' + JSON.stringify(schema).replace(/</g, '\\u003c') + '</script>' : '',
    ].join('');
    // Keep head tags in sync on client-side navigation without fetching another HTML document.
    fs.writeFileSync(path.join(metaDir, (url === '/' ? 'index' : url.slice(1).replaceAll('/', '~')) + '.json'), JSON.stringify({metadata}));
    const html = template
        .replace(/<html lang="[^"]+">/, '<html lang="' + lang + '">')
        .replace(/<title>.*?<\/title>|<meta (?:name="description"|property="og:(?:title|description|image|url)")[^>]*>/g, '')
        .replace('</head>', () => metadata + '</head>')
        .replace('<div id="root"></div>', () => '<div id="root"><main class="frame">' + content + (url === '/' ? '' : '<nav>' + link(localizedPath('/',lang.toUpperCase()), 'MancioTech') + '</nav>') + '</main></div>');
    const file = url === '/' ? index : path.join(build, url.slice(1) + '.html');
    fs.mkdirSync(path.dirname(file), {recursive: true});
    fs.writeFileSync(file, html);
    if (indexable && canonical === absolute(url)) addToSitemap(url, alternates);
}

const heading = value => '<h1>' + escapeHtml(value) + '</h1>';
const subheading = value => '<h2>' + escapeHtml(value) + '</h2>';
const paragraph = value => '<p>' + escapeHtml(value) + '</p>';
const list = (items, tag = 'ul') => '<' + tag + '>' + items.map(item => '<li>' + item + '</li>').join('') + '</' + tag + '>';

function homeCategory(title, image, content) {
    return '<details class="section"><summary class="home-category-button">'
        + '<span class="home-category-label">' + escapeHtml(title) + '<span class="home-category-chevron" aria-hidden="true"></span></span>'
        + '<img src="' + escapeHtml(image) + '" alt="" width="600" height="400"></summary>'
        + '<div class="home-category-content">' + content + '</div></details>';
}

const tools = [
    [routes.SCORE_COUNTER, 'Card Score Counter', 'Keep score in Italian card games such as Briscola and Scopa.'],
    [routes.KITCHEN_TOOLS, 'Kitchen Tools', 'Calculate dough hydration and ingredient amounts.'],
    [routes.TEMP, 'Smart Temperature Monitor', 'View temperature and battery readings or try the labelled demo.'],
    [routes.DICE, 'Dice Roller', 'Roll a six-sided die online for board games and quick random picks. Select Throw to roll again.'],
    [routes.FART, 'Fart Soundboard', 'Play individual fart sounds, pick a random sound or start and stop the full soundboard.'],
    [routes.HOW_OLD, 'Age Calculator', 'Enter your date of birth to calculate your current age with the MancioTech age calculator.'],
];
function writeHome(language, url) {
    const t = homeTranslations[language];
    const tr = key => translate(language,key);
    const local = path => localizedPath(path,language);
    writePage({
        url, lang: language.toLowerCase(), alternates: {...pathsFor('/'), EN:'/', 'x-default':'/'},
        title: 'MancioTech | ' + tr('AI Consulting, Custom Software and Tools'),
        description: tr('Explore MancioTech’s AI consulting and custom software services, browser tools, multilingual recipes and apps for Android and PC.'),
        schema: {'@context':'https://schema.org', '@type':'WebSite', name:'MancioTech', url:absolute(language === 'EN' ? '/' : url)},
        image: '/manciotech-social-v2.jpg',
        content: '<div class="home">' + heading('MancioTech') + paragraph(t.tagline)
            + homeCategory(t.browserToolsHeading, '/home-browser-tools.webp',
                list([link(local(routes.STOCKS), t.stocksTitle), link(local(routes.RECIPES), tr('Recipes')),
                ...tools.map(([url, title]) => link(local(url), tr(title))),
                link(routes.KARPATHY_LESSONS_URL, t.tiles.lessons[0])]) + paragraph(t.stocksDescription))
            + homeCategory(t.pcApp, '/home-pc-app.webp', link(routes.PII_REMOVER_URL, 'MancioPIIRemover') + paragraph(t.piiDesc))
            + homeCategory(t.androidApp, '/home-android-app.webp',
                subheading('Odpady w planie') + paragraph(t.harmono) + paragraph(t.androidComingSoon)
                + subheading('Segnapunti') + paragraph(t.segnapuntiDescription) + paragraph(t.segnapuntiStatus) + link(routes.SEGNAPUNTI_TEST_PATHS[language], t.segnapuntiInvite)
                + subheading('Scorreggine') + paragraph(t.scorreggineDescription) + paragraph(t.androidComingSoon) + link('/apps/scorreggine/privacy', t.androidPrivacy))
            + homeCategory(guideNav[language].label, '/home-guides.webp',
                link(local(routes.ANDROID_PIPELINE_GUIDE), androidGuide[language].title)
                + paragraph(androidGuide[language].description))
            + subheading(t.servicesTitle) + paragraph(t.servicesIntro)
            + link(routes.SERVICE_PATHS[language], servicesTranslations[language].homeButton)
            + list(LANGUAGES.map(code => link(localizedPath('/',code), LANGUAGE_NAMES[code]))) + '</div>',
    });
}
writeHome('EN','/');
LANGUAGES.forEach(language => writeHome(language,localizedPath('/',language)));

function guideBlockHtml(block) {
    switch (block.kind) {
        case 'paragraph': return paragraph(block.text);
        case 'list': return list(block.items.map(escapeHtml));
        case 'code':
            return '<div class="guide-code">' + paragraph(block.label) + '<pre><code>' + escapeHtml(block.code) + '</code></pre></div>';
        case 'figure':
            return '<figure class="guide-figure"><a href="' + escapeHtml(GUIDE_ASSETS + block.image) + '" target="_blank" rel="noopener noreferrer"><img src="'
                + escapeHtml(GUIDE_ASSETS + block.image) + '" alt="' + escapeHtml(block.alt) + '" loading="lazy"></a><figcaption>'
                + escapeHtml(block.caption) + '</figcaption></figure>';
        case 'links':
            return '<div class="guide-resources">' + paragraph(block.label) + list(block.items.map(item => item.download
                ? '<a href="' + escapeHtml(absolute(item.href)) + '" download="' + escapeHtml(item.text) + '">' + escapeHtml(item.text) + '</a>'
                : link(item.href, item.text))) + '</div>';
        case 'table':
            return '<div class="guide-table-container"><table><thead><tr>'
                + block.headers.map(header => '<th scope="col">' + escapeHtml(header) + '</th>').join('')
                + '</tr></thead><tbody>' + block.rows.map(row => '<tr>' + row.map((cell, index) => index
                    ? '<td>' + escapeHtml(cell) + '</td>'
                    : '<th scope="row">' + escapeHtml(cell) + '</th>').join('') + '</tr>').join('')
                + '</tbody></table></div>';
        default: throw Error('Unknown guide block: ' + block.kind);
    }
}
const guideAlternates = base => ({...pathsFor(base), 'x-default': localizedPath(base, 'EN')});
for (const [language, url] of [...Object.entries(pathsFor(routes.GUIDES)), ['EN', routes.GUIDES]]) {
    const copy = androidGuide[language];
    const nav = guideNav[language];
    const articleUrl = localizedPath(routes.ANDROID_PIPELINE_GUIDE, language);
    writePage({url, lang: language.toLowerCase(), alternates: guideAlternates(routes.GUIDES),
        title: nav.label + ' | MancioTech', description: nav.intro,
        image: '/home-guides.webp',
        content: '<div class="guides-page">' + heading(nav.label) + paragraph(nav.intro)
            + '<article class="guide-index-card">'
            + '<img src="' + GUIDE_ASSETS + 'guides-cover.webp" alt="" width="600" height="400">'
            + '<div><p><time datetime="' + GUIDE_DATE + '">' + escapeHtml(copy.date) + '</time></p>'
            + '<h2>' + link(articleUrl, copy.title) + '</h2>' + paragraph(copy.description) + '</div></article></div>'});
}
for (const [language, url] of [...Object.entries(pathsFor(routes.ANDROID_PIPELINE_GUIDE)), ['EN', routes.ANDROID_PIPELINE_GUIDE]]) {
    const copy = androidGuide[language];
    const lang = language.toLowerCase();
    writePage({url, lang, alternates: guideAlternates(routes.ANDROID_PIPELINE_GUIDE),
        title: copy.title + ' | MancioTech', description: copy.description,
        image: GUIDE_ASSETS + 'guides-cover.webp',
        schema: {'@context':'https://schema.org', '@type':'Article', headline:copy.title,
            datePublished:GUIDE_DATE, inLanguage:lang, image:absolute(GUIDE_ASSETS+'guides-cover.webp')},
        content: '<article class="guides-page" lang="' + lang + '">'
            + '<p class="guide-date">' + escapeHtml(copy.dateLabel) + ' <time datetime="' + GUIDE_DATE + '">'
            + escapeHtml(copy.date) + '</time></p>' + heading(copy.title) + paragraph(copy.intro) + paragraph(copy.sourceNote)
            + '<nav class="guide-toc">' + subheading(copy.toc)
            + list(copy.sections.map(section => '<a href="#' + escapeHtml(section.id) + '">' + escapeHtml(section.title) + '</a>')) + '</nav>'
            + copy.sections.map(section => '<section id="' + escapeHtml(section.id) + '" class="guide-section">'
                + subheading(section.title) + section.blocks.map(guideBlockHtml).join('') + '</section>').join('')
            + link(localizedPath(routes.GUIDES, language), copy.back) + '</article>'});
}

for (const [language, url] of [...Object.entries(routes.SERVICE_PATHS), ['EN','/services']]) {
    const copy = servicesTranslations[language];
    writePage({
        url, lang: language.toLowerCase(), alternates: {...routes.SERVICE_PATHS, 'x-default': routes.SERVICE_PATHS.EN},
        title: translate(language,'AI Consulting and Custom Software') + ' | MancioTech',
        description: homeTranslations[language].servicesIntro,
        image: arcadeArtwork,
        content: heading(copy.title) + paragraph(copy.intro)
            + ['build', 'advisory', 'productivity', 'wiki'].map(key =>
                '<h2>' + escapeHtml(copy[key + 'Title']) + '</h2>' + paragraph(copy[key + (key === 'wiki' ? 'Intro' : 'Text')])).join('')
            + '<section id="contact"><h2>' + escapeHtml(copy.formTitle) + '</h2>' + paragraph(copy.formIntro) + '</section>'
            + list(Object.keys(routes.SERVICE_PATHS).map(code => link(routes.SERVICE_PATHS[code], servicesTranslations[code].homeButton))),
    });
}

for (const [language, url] of [...Object.entries(routes.SEGNAPUNTI_TEST_PATHS), ['EN','/segnapunti-test']]) {
    const copy = segnapuntiInviteTranslations[language];
    writePage({
        url, lang: language.toLowerCase(), alternates: {...routes.SEGNAPUNTI_TEST_PATHS, 'x-default': routes.SEGNAPUNTI_TEST_PATHS.EN},
        title: copy.title + ' | MancioTech', description: copy.intro,
        image: '/segnapunti/social.png',
        content: heading(copy.title) + paragraph(copy.intro)
            + list(copy.features.map(escapeHtml)) + paragraph(copy.invitation)
            + subheading(copy.formTitle) + paragraph(copy.formLabel)
            + (segnapuntiScreenshots.length ? subheading(copy.galleryTitle) : '')
            + '<p>' + escapeHtml(copy.directEmail) + ' ' + link('mailto:' + CONTACT_EMAIL, CONTACT_EMAIL) + '.</p>'
            + segnapuntiScreenshots.map((shot, i) =>
                '<figure><img src="/segnapunti/' + shot + '.jpg" width="270" height="480" alt="' + escapeHtml(copy.screenshots[i]) + '"><figcaption>' + escapeHtml(copy.screenshots[i]) + '</figcaption></figure>').join('')
            + link(localizedPath('/',language), copy.back)
            + list(Object.keys(routes.SEGNAPUNTI_TEST_PATHS).map(code => link(routes.SEGNAPUNTI_TEST_PATHS[code], segnapuntiInviteTranslations[code].title))),
    });
}
for (const [base,title,description] of tools) {
    for (const [language,url] of [...Object.entries(pathsFor(base)), ['EN',base]]) {
        const tr = key => translate(language,key);
        writePage({url,lang:language.toLowerCase(),alternates:pathsFor(base),title: tr(title) + ' | MancioTech',
            description:tr(description),content:heading(tr(title)) + paragraph(tr(description))});
    }
}
for (const [language,url] of [...Object.entries(pathsFor('/cookies')), ['EN','/cookies']]) {
    const privacy = privacyTranslations[language];
    writePage({url,lang:language.toLowerCase(),alternates:pathsFor('/cookies'),title:privacy.policy + ' | MancioTech',description:privacy.intro,
        content:heading(privacy.policy) + paragraph(privacy.intro) + subheading(privacy.necessary) + paragraph(privacy.explanation)
            + subheading(privacy.manageTitle) + paragraph(privacy.manage) + subheading(privacy.providersTitle) + paragraph(privacy.providers)
            + subheading('Google AdSense') + paragraph(privacy.future) + '<p>' + link('https://policies.google.com/technologies/partner-sites', 'Google AdSense') + ' · ' + link('https://policies.google.com/technologies/cookies', 'Google Cookies') + ' · ' + link('https://myadcenter.google.com/', 'Google My Ad Center') + '</p>'
            + '<p>' + escapeHtml(privacy.owner + ' ' + siteOwnerDetails(language)) + ' · ' + link('mailto:' + CONTACT_EMAIL, CONTACT_EMAIL) + '</p>' + paragraph(privacy.updated)});
}
const recipeLinks = Object.fromEntries(LANGUAGES.map(language=>[language,[]]));
const legacyRecipeUrls = new Set();
for (const recipe of recipes) {
    const alternatePaths = {};
    for (const language of LANGUAGES) {
        const url = getRecipeURLByIdAndLanguage(recipe.id, language);
        alternatePaths[language] = url;
    }

    for (const [language, url] of Object.entries(alternatePaths)) {
        const recipeText = recipe.i18n[language];
        const image = findPictureUrl(recipe, language, 0);
        const photo = getPictures(recipe, language).find(picture => picture.index === 0);
        const photoLabels = [translate(language,'Photo'), translate(language,'Illustrative photo')];
        const photoCaption = photo ? [
            photo.credit ? photoLabels[0] + ': ' + (photo.sourceUrl ? link(photo.sourceUrl, photo.credit) : escapeHtml(photo.credit)) : '',
            photo.illustrative ? photoLabels[1] : '',
        ].filter(Boolean).join(' · ') : '';
        const description = translate(language,'Ingredients and step-by-step instructions for') + ' ' + recipeText.title + '.';
        const steps = recipeText.steps.map((text, i) => {
            const picture = findPictureUrl(recipe, language, i + 1);
            return {'@type': 'HowToStep', text, url: absolute(url) + '#step-' + (i + 1),
                ...(picture ? {image: absolute(picture)} : {})};
        });
        const schema = image ? {
            '@context': 'https://schema.org', '@type': 'Recipe', name: recipeText.title, image: [absolute(image)],
            description, inLanguage: language.toLowerCase(), recipeYield: recipeText.servings,
            recipeIngredient: recipeText.ingredients,
            url: absolute(url), recipeInstructions: steps,
        } : undefined;
        const labels = [translate(language,'Ingredients'), translate(language,'Instructions')];
        const content = heading(recipeText.title) + paragraph(recipeText.servings)
            + (image ? '<figure class="recipe-photo"><img class="recipe-img" src="' + escapeHtml(absolute(image)) + '" alt="' + escapeHtml(recipeText.title) + '">'
                + (photoCaption ? '<figcaption>' + photoCaption + '</figcaption>' : '') + '</figure>' : '')
            + '<h2>' + labels[0] + '</h2>' + list(recipeText.ingredients.map(escapeHtml))
            + '<h2>' + labels[1] + '</h2>' + '<ol>' + steps.map((step, i) =>
                '<li id="step-' + (i + 1) + '">' + escapeHtml(step.text)
                + (step.image ? '<img loading="lazy" class="recipe-img" src="' + escapeHtml(step.image) + '" alt="">' : '') + '</li>').join('') + '</ol>'
            + (recipeText.notes ? paragraph(recipeText.notes) : '')
            + link(localizedPath(routes.RECIPES,language), translate(language,'Recipes'))
            + list(Object.keys(alternatePaths).map(code => link(alternatePaths[code], recipe.i18n[code].title)));
        writePage({url, title: recipeText.title + ' | MancioTech', description, lang: language.toLowerCase(), alternates: alternatePaths, image, schema, content});
        recipeLinks[language].push(link(url, recipeText.title));
        if (ORIGINAL_LANGUAGES.includes(language)) {
            const legacy = routes.RECIPES + '/' + getRecipeSlug(recipe,language);
            if (!legacyRecipeUrls.has(legacy) && findRecipeByUrl(getRecipeSlug(recipe,language))?.language === language) {
                legacyRecipeUrls.add(legacy);
                writePage({url:legacy,title:recipeText.title + ' | MancioTech',description,lang:language.toLowerCase(),alternates:alternatePaths,image,schema,content});
            }
        }
    }
}

for (const [language,url] of [...Object.entries(pathsFor(routes.RECIPES)), ['EN',routes.RECIPES]]) {
    const tr = key => translate(language,key);
    writePage({url,lang:language.toLowerCase(),alternates:pathsFor(routes.RECIPES),title:tr('Recipes') + ' | MancioTech',
        description:tr('Browse step-by-step recipes in multiple languages.'),content:heading(tr('Recipes')) + list(recipeLinks[language])});
}
fs.writeFileSync(path.join(build, '404.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Page not found | MancioTech</title><meta name="robots" content="noindex"></head><body><h1>Page not found</h1><p>' + link('/', 'Back to MancioTech') + '</p></body></html>');
const stocks = path.join(build, 'stocks.html');
if (fs.existsSync(stocks)) {
    const originalReport = fs.readFileSync(stocks, 'utf8');
    const dictionaries = require('./stock-locales.json');
    const localizer = fs.readFileSync(path.join(__dirname,'localize-stock-report.js'),'utf8');
    const stockPaths = pathsFor(routes.STOCKS);
    for (const [language,url] of [...Object.entries(stockPaths), ['EN',routes.STOCKS]]) {
        const lang = language.toLowerCase();
        const title = translate(language,'Stocks Near Support');
        const dictionary = dictionaries[lang];
        const nav = '<nav style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:16px">'
            + link(localizedPath('/',language),translate(language,'Back to MancioTech')) + ' · '
            + LANGUAGES.map(code=>link(stockPaths[code],LANGUAGE_NAMES[code])).join(' ') + '</nav>';
        let report = originalReport.replace(/<html lang="[^"]+">/i,'<html lang="'+lang+'">')
            .replace(/<title>[^<]*<\/title>/i,
                '<title>' + escapeHtml(title) + ' | MancioTech</title>'
                + '<meta name="description" content="' + escapeHtml(translate(language,'Browse the MancioTech stock screener report and compare stocks trading near support levels.')) + '">'
                + '<link rel="canonical" href="' + absolute(stockPaths[language]) + '">' + alternateLinks(stockPaths))
            .replace('<h1>Stocks Near Support</h1>',nav + heading(title));
        if (dictionary) {
            report=report.replace('</body>', '<script>window.STOCK_REPORT_TRANSLATIONS='
                + JSON.stringify(dictionary).replace(/</g,'\\u003c') + ';'
                + localizer.replace(/<\/script/gi,'<\\/script') + '</script></body>');
        }
        const file=path.join(build,url.slice(1)+'.html');
        fs.mkdirSync(path.dirname(file),{recursive:true});
        fs.writeFileSync(file,report);
        if (url === stockPaths[language]) addToSitemap(url, stockPaths);
    }
}
const appPrivacy = '/apps/odpady-w-planie/privacy';
const privacyFile = path.join(build, appPrivacy.slice(1) + '.html');
if (fs.existsSync(privacyFile)) {
    const original = fs.readFileSync(privacyFile,'utf8');
    const alternates = {...pathsFor(appPrivacy), 'x-default': appPrivacy};
    // Keep the all-languages privacy policy accessible and link its localized versions.
    addToSitemap(appPrivacy, alternates);
    fs.writeFileSync(privacyFile, original.replace('</head>', () => alternateLinks(alternates) + '</head>'));
    for (const [language,url] of Object.entries(pathsFor(appPrivacy))) {
        const lang=language.toLowerCase();
        const article = original.match(new RegExp('<article id="'+lang+'" lang="'+lang+'">([\\s\\S]*?)</article>'))?.[0]
            || original.match(new RegExp('<article lang="'+lang+'" id="'+lang+'">([\\s\\S]*?)</article>'))?.[0];
        if (!article) throw Error('Missing Odpady privacy translation: '+language);
        const title=article.match(/<h1>(.*?)<\/h1>/)?.[1];
        const nav='<nav>'+LANGUAGES.map(code=>link(alternates[code],LANGUAGE_NAMES[code])).join(' ')+'</nav>';
        const page=original.replace(/<html lang="[^"]+">/i,'<html lang="'+lang+'">')
            .replace(/<title>.*?<\/title>/i,'<title>'+title+' | MancioTech</title>')
            .replace(/<meta[^>]+name="description"[^>]*>/i,'<meta name="description" content="'+escapeHtml(title)+'">')
            .replace(/<link[^>]+rel="canonical"[^>]*>/i,'<link rel="canonical" href="'+absolute(url)+'">'+alternateLinks(alternates))
            .replace(/<main>[\s\S]*?<\/main>/,'<main>'+link(localizedPath('/',language),'← MancioTech')+nav+article+'</main>');
        const file=path.join(build,url.slice(1)+'.html');
        fs.mkdirSync(path.dirname(file),{recursive:true});
        fs.writeFileSync(file,page);
        addToSitemap(url, alternates);
    }
}

// Google AdSense: every published HTML page must load the AdSense script in its <head>.
const ADSENSE_CLIENT = 'ca-pub-7048608813690981';
const adsenseScript = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='
    + ADSENSE_CLIENT + '" crossorigin="anonymous"></script>';
const htmlFiles = dir => fs.readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? htmlFiles(file) : entry.name.endsWith('.html') ? [file] : [];
});
for (const file of htmlFiles(build)) {
    const page = fs.readFileSync(file, 'utf8');
    if (page.includes('adsbygoogle.js?client=' + ADSENSE_CLIENT)) continue;
    if (!page.includes('</head>')) throw Error('Cannot add AdSense, missing </head>: ' + file);
    fs.writeFileSync(file, page.replace('</head>', () => adsenseScript + '</head>'));
}

// Fail before Firebase deployment if any published URL loses essential metadata.
if (new Set(sitemap).size !== sitemap.length) throw Error('Duplicate sitemap URL');
for (const url of sitemap) {
    const slug = decodeURIComponent(new URL(url).pathname.slice(1));
    const page = fs.readFileSync(path.join(build, (slug || 'index') + '.html'), 'utf8');
    const head = page.split('</head>', 1)[0];
    if (!/<title>[^<]+<\/title>/i.test(head) || !head.includes('name="description"')
        || !head.includes('rel="canonical" href="' + escapeHtml(url) + '"')
        || /name="robots"[^>]*noindex/i.test(head) || !/<h1[ >]/i.test(page)) {
        throw Error('Invalid generated SEO page: ' + url);
    }
    for (const [, json] of head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
        for (const step of JSON.parse(json).recipeInstructions || []) {
            if (!page.includes('id="' + new URL(step.url).hash.slice(1) + '"')) throw Error('Missing step: ' + step.url);
        }
    }
}
// Verify all alternate targets are submitted canonical URLs and link back
// to the same language cluster; fail the build rather than publish conflicting signals.
const sitemapUrls = new Set(sitemap);
for (const [url, alternates] of sitemapAlternates) {
    for (const [language, target] of Object.entries(alternates)) {
        const targetUrl = absolute(target);
        if (!sitemapUrls.has(targetUrl)) throw Error('Alternate is not canonical: ' + url + ' -> ' + targetUrl);
        const reverse = sitemapAlternates.get(targetUrl);
        if (!reverse || Object.entries(alternates).some(([code, value]) => absolute(reverse[code] || '/') !== absolute(value) || !reverse[code])) {
            throw Error('Non-reciprocal alternate for ' + url + ': ' + language);
        }
    }
}
fs.writeFileSync(path.join(build, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
    + sitemap.map(url => '  <url><loc>' + escapeHtml(url) + '</loc>'
        + Object.entries(sitemapAlternates.get(url) || {}).map(([language, target]) =>
            '<xhtml:link rel="alternate" hreflang="' + language.toLowerCase() + '" href="' + escapeHtml(absolute(target)) + '"/>').join('')
        + '</url>').join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(build, 'robots.txt'), 'User-agent: *\nDisallow:\nSitemap: ' + absolute('/sitemap.xml') + '\n');
console.log('Generated SEO pages and sitemap for ' + sitemap.length + ' URLs.');
