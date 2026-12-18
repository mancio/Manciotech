const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => {
    const source = fs.readFileSync(filename, 'utf8');
    const {outputText} = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS}});
    module._compile(outputText, filename);
};

const routes = require('../src/logic/Names.ts');
const {recipes, LANGUAGES} = require('../src/data/recipes/index.ts');
const {getRecipeURLByIdAndLanguage, findRecipeByUrl, findPictureUrl, getPictures} = require('../src/logic/recipes.ts');
const {servicesTranslations} = require('../src/i18n/servicesTranslations.ts');
const {homeTranslations} = require('../src/i18n/homeTranslations.ts');
const {segnapuntiInviteTranslations, segnapuntiScreenshots} = require('../src/i18n/segnapuntiInviteTranslations.ts');
const {CONTACT_EMAIL} = require('../src/logic/contact.ts');

const origin = 'https://manciotech.net';
const arcadeArtwork = '/ai-arcade.jpg';
const build = path.resolve(__dirname, '../build');
const index = path.join(build, 'index.html');
const template = fs.readFileSync(index, 'utf8');
const sitemap = [];
const {privacyTranslations: {EN: privacy}} = require('../src/i18n/privacyTranslations.ts');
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

function writePage({url, title, description, content, lang = 'en', alternates = {}, schema, image = '/logo512.png', indexable = true}) {
    const canonical = absolute(url);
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
        .replace('<div id="root"></div>', () => '<div id="root"><main class="frame">' + content + (url === '/' ? '' : '<nav>' + link('/', 'MancioTech') + '</nav>') + '</main></div>');
    const file = url === '/' ? index : path.join(build, url.slice(1) + '.html');
    fs.mkdirSync(path.dirname(file), {recursive: true});
    fs.writeFileSync(file, html);
    if (indexable) sitemap.push(canonical);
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
writePage({
    url: '/', title: 'MancioTech | AI Consulting, Custom Software and Tools', description: 'Explore MancioTech’s AI consulting and custom software services, browser tools, multilingual recipes and apps for Android and PC.',
    schema: {'@context':'https://schema.org', '@type':'WebSite', name:'MancioTech', url:absolute('/')},
    image: '/manciotech-social-v2.jpg',
    content: '<div class="home">' + heading('MancioTech') + paragraph(homeTranslations.EN.tagline)
        + homeCategory(homeTranslations.EN.browserToolsHeading, '/home-browser-tools.webp',
            list([link(routes.STOCKS, homeTranslations.EN.stocksTitle), link(routes.RECIPES, 'Recipes'),
            ...tools.map(([url, title]) => link(url, title)),
            link(routes.KARPATHY_LESSONS_URL, homeTranslations.EN.tiles.lessons[0])])
            + paragraph(homeTranslations.EN.stocksDescription))
        + homeCategory(homeTranslations.EN.pcApp, '/home-pc-app.webp',
            link(routes.PII_REMOVER_URL, 'MancioPIIRemover') + paragraph(homeTranslations.EN.piiDesc))
        + homeCategory(homeTranslations.EN.androidApp, '/home-android-app.webp',
            subheading('Odpady w planie') + paragraph(homeTranslations.EN.harmono) + paragraph(homeTranslations.EN.androidComingSoon)
            + subheading('Segnapunti') + paragraph(homeTranslations.EN.segnapuntiDescription) + paragraph(homeTranslations.EN.segnapuntiStatus) + link(routes.SEGNAPUNTI_TEST_PATHS.EN, homeTranslations.EN.segnapuntiInvite))
        + subheading(homeTranslations.EN.servicesTitle) + paragraph(homeTranslations.EN.servicesIntro)
        + list(Object.keys(routes.SERVICE_PATHS).map(language => link(routes.SERVICE_PATHS[language], servicesTranslations[language].homeButton)))
        + '</div>',
});

for (const [language, url] of Object.entries(routes.SERVICE_PATHS)) {
    const copy = servicesTranslations[language];
    writePage({
        url, lang: language.toLowerCase(), alternates: {...routes.SERVICE_PATHS, 'x-default': routes.SERVICES},
        title: {EN:'AI Consulting and Custom Software', IT:'Consulenza AI e sviluppo software su misura', PL:'Doradztwo AI i dedykowane oprogramowanie'}[language] + ' | MancioTech',
        description: homeTranslations[language].servicesIntro,
        image: arcadeArtwork,
        content: heading(copy.title) + paragraph(copy.intro)
            + ['build', 'advisory', 'productivity', 'wiki'].map(key =>
                '<h2>' + escapeHtml(copy[key + 'Title']) + '</h2>' + paragraph(copy[key + (key === 'wiki' ? 'Intro' : 'Text')])).join('')
            + '<section id="contact"><h2>' + escapeHtml(copy.formTitle) + '</h2>' + paragraph(copy.formIntro) + '</section>'
            + list(Object.keys(routes.SERVICE_PATHS).map(code => link(routes.SERVICE_PATHS[code], servicesTranslations[code].homeButton))),
    });
}

for (const [language, url] of Object.entries(routes.SEGNAPUNTI_TEST_PATHS)) {
    const copy = segnapuntiInviteTranslations[language];
    writePage({
        url, lang: language.toLowerCase(), alternates: {...routes.SEGNAPUNTI_TEST_PATHS, 'x-default': routes.SEGNAPUNTI_TEST_PATHS.EN},
        title: copy.title + ' | MancioTech', description: copy.intro,
        image: '/segnapunti/calculator.jpg',
        content: heading(copy.title) + paragraph(copy.intro)
            + list(copy.features.map(escapeHtml)) + paragraph(copy.invitation)
            + subheading(copy.formTitle) + paragraph(copy.formLabel)
            + subheading(copy.galleryTitle)
            + '<p>' + escapeHtml(copy.directEmail) + ' ' + link('mailto:' + CONTACT_EMAIL, CONTACT_EMAIL) + '.</p>'
            + segnapuntiScreenshots.map((shot, i) =>
                '<figure><img src="/segnapunti/' + shot + '.jpg" width="270" height="600" alt="' + escapeHtml(copy.screenshots[i]) + '"><figcaption>' + escapeHtml(copy.screenshots[i]) + '</figcaption></figure>').join('')
            + link('/', copy.back)
            + list(Object.keys(routes.SEGNAPUNTI_TEST_PATHS).map(code => link(routes.SEGNAPUNTI_TEST_PATHS[code], segnapuntiInviteTranslations[code].title))),
    });
}
for (const [url,title,description] of tools) {
    writePage({url,title: title + ' | MancioTech',description,content: heading(title) + paragraph(description)});
}

writePage({url:'/cookies', title:privacy.policy + ' | MancioTech', description:privacy.intro,
    content:heading(privacy.policy) + paragraph(privacy.intro) + subheading(privacy.necessary) + paragraph(privacy.explanation)});
const recipeLinks = [];
for (const recipe of recipes) {
    const alternatePaths = {};
    for (const language of LANGUAGES) {
        const url = getRecipeURLByIdAndLanguage(recipe.id, language);
        const matchingLanguage = findRecipeByUrl(url.split('/').pop())?.language;
        if (matchingLanguage === language) alternatePaths[language] = url;
    }

    for (const [language, url] of Object.entries(alternatePaths)) {
        const recipeText = recipe.i18n[language];
        const image = findPictureUrl(recipe, language, 0);
        const photo = getPictures(recipe, language).find(picture => picture.index === 0);
        const photoLabels = {IT: ['Foto', 'Foto illustrativa'], EN: ['Photo', 'Illustrative photo'], PL: ['Zdjęcie', 'Zdjęcie poglądowe']}[language];
        const photoCaption = photo ? [
            photo.credit ? photoLabels[0] + ': ' + (photo.sourceUrl ? link(photo.sourceUrl, photo.credit) : escapeHtml(photo.credit)) : '',
            photo.illustrative ? photoLabels[1] : '',
        ].filter(Boolean).join(' · ') : '';
        const description = {
            EN: 'Ingredients and step-by-step instructions for ', IT: 'Ingredienti e preparazione passo passo per ', PL: 'Składniki i przygotowanie krok po kroku: ',
        }[language] + recipeText.title + '.';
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
        const labels = {EN:['Ingredients','Instructions'], IT:['Ingredienti','Preparazione'], PL:['Składniki','Przygotowanie']}[language];
        const content = heading(recipeText.title) + paragraph(recipeText.servings)
            + (image ? '<figure class="recipe-photo"><img class="recipe-img" src="' + escapeHtml(absolute(image)) + '" alt="' + escapeHtml(recipeText.title) + '">'
                + (photoCaption ? '<figcaption>' + photoCaption + '</figcaption>' : '') + '</figure>' : '')
            + '<h2>' + labels[0] + '</h2>' + list(recipeText.ingredients.map(escapeHtml))
            + '<h2>' + labels[1] + '</h2>' + '<ol>' + steps.map((step, i) =>
                '<li id="step-' + (i + 1) + '">' + escapeHtml(step.text)
                + (step.image ? '<img loading="lazy" class="recipe-img" src="' + escapeHtml(step.image) + '" alt="">' : '') + '</li>').join('') + '</ol>'
            + (recipeText.notes ? paragraph(recipeText.notes) : '')
            + link(routes.RECIPES, {EN:'Recipes', IT:'Ricette', PL:'Przepisy'}[language])
            + list(Object.keys(alternatePaths).map(code => link(alternatePaths[code], recipe.i18n[code].title)));
        writePage({url, title: recipeText.title + ' | MancioTech', description, lang: language.toLowerCase(), alternates: alternatePaths, image, schema, content});
        recipeLinks.push(link(url, recipeText.title));
    }
}

writePage({url: routes.RECIPES, title: 'Recipes | MancioTech', description: 'Browse step-by-step recipes in English, Italian and Polish.', content: heading('Recipes') + list(recipeLinks)});
fs.writeFileSync(path.join(build, '404.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><title>Page not found | MancioTech</title><meta name="robots" content="noindex"><h1>Page not found</h1><p>' + link('/', 'Back to MancioTech') + '</p></html>');
const stocks = path.join(build, 'stocks.html');
if (fs.existsSync(stocks)) {
    const report = fs.readFileSync(stocks, 'utf8').replace(/<title>[^<]*<\/title>/i,
        '<title>Stocks Near Support | MancioTech</title>'
        + '<meta name="description" content="Browse the MancioTech stock screener report and compare stocks trading near support levels.">'
        + '<link rel="canonical" href="' + absolute(routes.STOCKS) + '">');
    fs.writeFileSync(stocks, report);
    sitemap.push(absolute(routes.STOCKS));
}
const appPrivacy = '/apps/odpady-w-planie/privacy';
if (fs.existsSync(path.join(build, appPrivacy.slice(1) + '.html'))) sitemap.push(absolute(appPrivacy));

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
fs.writeFileSync(path.join(build, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + sitemap.map(url => '  <url><loc>' + escapeHtml(url) + '</loc></url>').join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(build, 'robots.txt'), 'User-agent: *\nDisallow:\nSitemap: ' + absolute('/sitemap.xml') + '\n');
console.log('Generated SEO pages and sitemap for ' + sitemap.length + ' URLs.');
