/**
 * Writes the HTML pages: npm run pages
 * They only differ by their texts, so they all come from here. The result is committed: the site
 * itself needs no build, and a test checks that the pages are up to date.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ICONS, PATHS } from "../assets/js/core/paths.js";

export const SITE = "https://aremy.github.io/cartable/";
/** Google Analytics is the only outside service, used once a parent agrees (assets/js/core/audience.js) */
const GOOGLE = "https://*.google-analytics.com https://*.googletagmanager.com";
const POLICY = `default-src 'self'; script-src 'self' https://www.googletagmanager.com; connect-src 'self' https://*.analytics.google.com ${GOOGLE}; img-src 'self' ${GOOGLE}; object-src 'none'; base-uri 'none'; form-action 'self'`;

const TOOLS = [
    {
        id: "tables",
        titles: { fr: "Tables de multiplication", en: "Times tables" },
        hints: { fr: "7 × 8", en: "7 × 8" },
        search: {
            fr: ["Tables de multiplication, réviser en jouant", "Apprendre ses tables de multiplication en jouant : missions de 10 questions, astuces, gommettes et images à collectionner. Gratuit, sans compte."],
            en: ["Times tables practice game", "Learn the times tables through play: missions of 10 questions, tips, stickers and pictures to collect. Free, no account."],
        },
    },
    {
        id: "additions",
        titles: { fr: "Additions", en: "Addition" },
        hints: { fr: "6 + 5", en: "6 + 5" },
        search: {
            fr: ["Additions, calcul mental en jouant", "S’entraîner aux additions : compléments à 10, doubles, dizaines, puis en colonnes et à virgule. Gratuit, sans compte."],
            en: ["Addition practice game", "Practise addition: number bonds to 10, doubles, tens, then in columns and with decimals. Free, no account."],
        },
    },
    {
        id: "subtractions",
        titles: { fr: "Soustractions", en: "Subtraction" },
        hints: { fr: "13 − 4", en: "13 − 4" },
        search: {
            fr: ["Soustractions, calcul mental en jouant", "S’entraîner aux soustractions jusqu’à 10, 20, 100, puis en colonnes et à virgule, avec une astuce pour chaque calcul. Gratuit, sans compte."],
            en: ["Subtraction practice game", "Practise subtraction up to 10, 20 and 100, then in columns and with decimals, with a tip for every one. Free, no account."],
        },
    },
    {
        id: "divisions",
        titles: { fr: "Divisions", en: "Division" },
        hints: { fr: "20 ÷ 5", en: "20 ÷ 5" },
        search: {
            fr: ["Divisions, réviser en jouant", "S’entraîner aux divisions qui tombent juste, en s’appuyant sur les tables de multiplication. Gratuit, sans compte."],
            en: ["Division practice game", "Practise division without remainders, building on the times tables. Free, no account."],
        },
    },
    {
        id: "fractions",
        titles: { fr: "Fractions", en: "Fractions" },
        hints: { fr: "Couper et colorier", en: "Cut and colour" },
        search: {
            fr: ["Fractions, couper, colorier et comparer", "Comprendre les fractions en manipulant : fabriquer, lire, comparer, trouver des fractions égales. Gratuit, sans compte."],
            en: ["Fractions to cut, colour and compare", "Understand fractions hands-on: make them, read them, compare them, find equal ones. Free, no account."],
        },
    },
];

const SUCCESS = {
    fr: { title: "Mes succès", search: ["Mes succès", "Les scores, les badges et les images gagnés dans tous les jeux de Cartable."] },
    en: { title: "My successes", search: ["My successes", "The scores, badges and pictures won in all the Cartable games."] },
};

const HOME = {
    fr: {
        search: ["Cartable, des outils pour réviser les maths en jouant", "Outils gratuits pour apprendre les maths en jouant : tables de multiplication, additions, soustractions, divisions et fractions. Sans compte ni publicité."],
        title: "Les maths, un petit peu chaque jour",
        text: "Choisis un jeu et gagne des images.",
        adults: "Pour les parents et les enseignants",
        privacy: "Des outils gratuits pour réviser à l’école ou à la maison. Pas de compte, pas de publicité. La progression reste dans le navigateur de l’enfant, et plusieurs enfants peuvent partager le même appareil. Chaque outil sait aussi préparer une fiche à imprimer.",
        parents: "Comment ça marche, réglages et copie de la progression",
        back: "Retour", player: "Qui joue ?", noscript: "Cet outil a besoin de JavaScript pour fonctionner.",
    },
    en: {
        search: ["Cartable, maths practice through play", "Free tools to learn maths through play: times tables, addition, subtraction, division and fractions. No account, no advertising."],
        title: "Maths, a little every day",
        text: "Choose a game and win pictures.",
        adults: "For parents and teachers",
        privacy: "Free tools to practise at school or at home. No account, no advertising. Progress stays in the child’s browser, and several children can share the same device. Each tool can also prepare a printable worksheet.",
        parents: "How it works, settings and progress backup",
        back: "Back", player: "Who’s playing?", noscript: "This tool needs JavaScript to run.",
    },
};

const up = path => "../".repeat(path.split("/").length - 1);
/** From one page folder to another, both written from the root */
const link = (from, to) => up(from) + to || "./";
const icon = (root, name) => `<svg class="icon" aria-hidden="true"><use href="${root}assets/icons/ui.svg#${name}"/></svg>`;

function page(lang, paths, [title, description], bodyAttributes, script, body) {
    const path = paths[lang];
    const root = up(path);
    const other = lang === "fr" ? "en" : "fr";
    return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta http-equiv="Content-Security-Policy" content="${POLICY}">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#1c2027" media="(prefers-color-scheme: dark)">
  <link rel="canonical" href="${SITE}${path}">
  <link rel="alternate" hreflang="fr" href="${SITE}${paths.fr}">
  <link rel="alternate" hreflang="en" href="${SITE}${paths.en}">
  <link rel="alternate" hreflang="x-default" href="${SITE}${paths.fr}">
  <link rel="icon" href="${root}assets/icons/icon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${root}assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="${root}${lang === "fr" ? "" : "en/"}manifest.webmanifest">
  <link rel="preload" href="${root}assets/fonts/lexend-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${root}assets/css/site.css">
  <script type="module" src="${root}assets/js/core/offline.js"></script>
  <script type="module" src="${root}assets/js/core/audience.js"></script>${script ? `\n  <script type="module" src="${root}assets/js/main.js"></script>` : ""}
</head>
<body${bodyAttributes}>
${body(root, link(path, PATHS.home[lang]), `<a class="round" href="${link(path, paths[other])}" lang="${other}" hreflang="${other}" aria-label="${other === "en" ? "EN, English" : "FR, français"}">${other.toUpperCase()}</a>`)}
</body>
</html>
`;
}

/** The top of the pages that know the player */
const playerTop = (text, root, home, language, trophy = "") => `  <header class="top">
    <a id="back" class="round" href="${home}" aria-label="${text.back}">${icon(root, "back")}</a>
    <a class="brand" href="${home}">Cartable</a>
    ${trophy}<button id="player" class="player-chip" type="button">${text.player}</button>
    ${language}
  </header>`;

export function pages() {
    const result = {};
    for (const lang of ["fr", "en"]) {
        const text = HOME[lang];
        const trophy = (from, root) => `<a class="round" href="${link(from, PATHS.success[lang])}" aria-label="${SUCCESS[lang].title}">${icon(root, "trophy")}</a>`;
        const here = PATHS.home[lang];
        result[`${here}index.html`] = page(lang, PATHS.home, text.search, "", false, (root, home, language) => `  <header class="top">
    <a class="brand" href="${home}"><img src="${root}assets/pictures/backpack.svg" alt="" width="28" height="28">Cartable</a>
    ${trophy(here, root)}
    ${language}
  </header>
  <main class="page">
    <section class="hero">
      <h1>${text.title}</h1>
      <p>${text.text}</p>
    </section>
    <ul class="tools">
${TOOLS.map(tool => `      <li><a href="${link(here, PATHS[tool.id][lang])}">
        <span class="tool-icon">${icon(root, ICONS[tool.id])}</span>
        <span><strong>${tool.titles[lang]}</strong> <span class="hint">${tool.hints[lang]}</span></span>
        ${icon(root, "next")}
      </a></li>`).join("\n")}
    </ul>
    <section id="audience" class="audience" data-more="${link(here, PATHS.success[lang])}#parents" hidden></section>
    <details class="adults">
      <summary>${text.adults}</summary>
      <p>${text.privacy}</p>
      <p><a href="${link(here, PATHS.success[lang])}#parents">${text.parents}</a></p>
    </details>
  </main>`);

        const main = title => `  <main id="app" class="page">
    <h1>${title}</h1>
    <noscript><p>${text.noscript}</p></noscript>
  </main>`;
        const success = SUCCESS[lang];
        result[`${PATHS.success[lang]}index.html`] = page(lang, PATHS.success, [`${success.search[0]} | Cartable`, success.search[1]], "", true,
            (root, home, language) => `${playerTop(text, root, home, language)}\n${main(success.title)}`);

        for (const tool of TOOLS) {
            const path = PATHS[tool.id][lang];
            const [title, description] = tool.search[lang];
            result[`${path}index.html`] = page(lang, PATHS[tool.id], [`${title} | Cartable`, description], ` data-tool="${tool.id}"`, true,
                (root, home, language) => `${playerTop(text, root, home, language, `${trophy(path, root)}\n    `)}\n${main(tool.titles[lang])}`);
        }
    }
    return result;
}

if (process.argv[1] === import.meta.filename) {
    const root = join(import.meta.dirname, "..");
    for (const [path, html] of Object.entries(pages())) {
        mkdirSync(dirname(join(root, path)), { recursive: true });
        writeFileSync(join(root, path), html);
    }
}
