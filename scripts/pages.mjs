/**
 * Writes the HTML pages: npm run pages
 * They only differ by their texts, so they all come from here. The result is committed: the site
 * itself needs no build, and a test checks that the pages are up to date.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const SITE = "https://aremy.github.io/cartable/";
const POLICY = "default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'";

const TOOLS = [
    {
        id: "tables", sign: "7 × 8", fr: "tables/", en: "en/times-tables/",
        titles: { fr: "Tables de multiplication", en: "Times tables" },
        hints: { fr: "Des missions de 10 questions, avec une astuce pour chaque calcul.", en: "Missions of 10 questions, with a tip for every fact." },
        search: {
            fr: ["Tables de multiplication, réviser en jouant", "Apprendre ses tables de multiplication en jouant : missions de 10 questions, astuces, gommettes et images à collectionner. Gratuit, sans compte."],
            en: ["Times tables practice game", "Learn the times tables through play: missions of 10 questions, tips, stickers and pictures to collect. Free, no account."],
        },
    },
    {
        id: "additions", sign: "8 + 5", fr: "additions/", en: "en/addition/",
        titles: { fr: "Additions", en: "Addition" },
        hints: { fr: "Compléments à 10, doubles, passage de la dizaine.", en: "Number bonds to 10, doubles, going through the ten." },
        search: {
            fr: ["Additions, calcul mental en jouant", "S’entraîner aux additions : compléments à 10, doubles, dizaines, nombres à deux chiffres. Gratuit, sans compte."],
            en: ["Addition practice game", "Practise addition: number bonds to 10, doubles, tens, two-digit numbers. Free, no account."],
        },
    },
    {
        id: "subtractions", sign: "13 − 5", fr: "soustractions/", en: "en/subtraction/",
        titles: { fr: "Soustractions", en: "Subtraction" },
        hints: { fr: "Enlever, reculer, et s’aider de l’addition.", en: "Taking away, counting back, and using addition." },
        search: {
            fr: ["Soustractions, calcul mental en jouant", "S’entraîner aux soustractions jusqu’à 10, 20 puis 100, avec une astuce pour chaque calcul. Gratuit, sans compte."],
            en: ["Subtraction practice game", "Practise subtraction up to 10, 20 then 100, with a tip for every one. Free, no account."],
        },
    },
    {
        id: "divisions", sign: "56 ÷ 7", fr: "divisions/", en: "en/division/",
        titles: { fr: "Divisions", en: "Division" },
        hints: { fr: "Partager en parts égales, avec l’aide des tables.", en: "Sharing equally, with help from the times tables." },
        search: {
            fr: ["Divisions, réviser en jouant", "S’entraîner aux divisions qui tombent juste, en s’appuyant sur les tables de multiplication. Gratuit, sans compte."],
            en: ["Division practice game", "Practise division without remainders, building on the times tables. Free, no account."],
        },
    },
    {
        id: "fractions", sign: "¾", fr: "fractions/", en: "en/fractions/",
        titles: { fr: "Fractions", en: "Fractions" },
        hints: { fr: "Couper, colorier et comparer des parts.", en: "Cutting, colouring and comparing parts." },
        search: {
            fr: ["Fractions, couper, colorier et comparer", "Comprendre les fractions en manipulant : fabriquer, lire, comparer, trouver des fractions égales. Gratuit, sans compte."],
            en: ["Fractions to cut, colour and compare", "Understand fractions hands-on: make them, read them, compare them, find equal ones. Free, no account."],
        },
    },
];

const HOME = {
    fr: {
        search: ["Cartable, des outils pour réviser les maths en jouant", "Outils gratuits pour apprendre les maths en jouant : tables de multiplication, additions, soustractions, divisions et fractions. Sans compte ni publicité."],
        title: "Les maths, un petit peu chaque jour",
        text: "Des outils gratuits pour réviser en jouant, à l’école ou à la maison. Les bons points gagnés comptent pour un seul album d’images.",
        adults: "Pour les parents et les enseignants",
        privacy: "Pas de compte, pas de publicité, pas de mesure d’audience. La progression reste dans le navigateur de l’enfant, et plusieurs enfants peuvent partager le même appareil. Chaque outil sait aussi préparer une fiche à imprimer.",
        parents: "Comment ça marche, réglages et copie de la progression",
        back: "Retour", player: "Qui joue ?", noscript: "Cet outil a besoin de JavaScript pour fonctionner.",
    },
    en: {
        search: ["Cartable, maths practice through play", "Free tools to learn maths through play: times tables, addition, subtraction, division and fractions. No account, no advertising."],
        title: "Maths, a little every day",
        text: "Free tools to practise through play, at school or at home. All the merit points go towards one picture album.",
        adults: "For parents and teachers",
        privacy: "No account, no advertising, no analytics. Progress stays in the child’s browser, and several children can share the same device. Each tool can also prepare a printable worksheet.",
        parents: "How it works, settings and progress backup",
        back: "Back", player: "Who’s playing?", noscript: "This tool needs JavaScript to run.",
    },
};

const up = path => "../".repeat(path.split("/").length - 1);
/** From one page folder to another, both written from the root */
const link = (from, to) => up(from) + to || "./";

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
  <meta name="theme-color" content="#2b3038" media="(prefers-color-scheme: dark)">
  <link rel="canonical" href="${SITE}${path}">
  <link rel="alternate" hreflang="fr" href="${SITE}${paths.fr}">
  <link rel="alternate" hreflang="en" href="${SITE}${paths.en}">
  <link rel="alternate" hreflang="x-default" href="${SITE}${paths.fr}">
  <link rel="icon" href="${root}assets/icons/icon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${root}assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="${root}${lang === "fr" ? "" : "en/"}manifest.webmanifest">
  <link rel="preload" href="${root}assets/fonts/andika-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${root}assets/css/site.css">
  <script type="module" src="${root}assets/js/core/offline.js"></script>${script ? `\n  <script type="module" src="${root}assets/js/main.js"></script>` : ""}
</head>
<body${bodyAttributes}>
${body(`<a href="${link(path, paths[other])}" lang="${other}" hreflang="${other}">${other === "en" ? "English" : "Français"}</a>`, link(path, lang === "fr" ? "" : "en/"))}
</body>
</html>
`;
}

export function pages() {
    const result = {};
    for (const lang of ["fr", "en"]) {
        const text = HOME[lang];
        const homes = { fr: "", en: "en/" };
        result[`${homes[lang]}index.html`] = page(lang, homes, text.search, "", false, (language, home) => `  <header class="top"><a class="brand" href="${home}">Cartable</a>${language}</header>
  <main class="page">
    <section class="hero">
      <h1>${text.title}</h1>
      <p>${text.text}</p>
    </section>
    <ul class="tools">
${TOOLS.map(tool => `      <li><a href="${link(homes[lang], tool[lang])}">
        <span class="tool-sign" aria-hidden="true">${tool.sign}</span>
        <span><strong>${tool.titles[lang]}</strong> <span>${tool.hints[lang]}</span></span>
      </a></li>`).join("\n")}
    </ul>
    <section class="sheet">
      <h2>${text.adults}</h2>
      <p>${text.privacy}</p>
      <p><a href="${link(homes[lang], TOOLS[0][lang])}#parents">${text.parents}</a></p>
    </section>
  </main>`);

        for (const tool of TOOLS) {
            const [title, description] = tool.search[lang];
            result[`${tool[lang]}index.html`] = page(lang, tool, [`${title} | Cartable`, description], ` data-tool="${tool.id}"`, true, (language, home) => `  <header class="top">
    <a class="brand" href="${home}">Cartable</a>
    <a id="back" href="#" hidden>${text.back}</a>
    <button id="player" class="player-chip" type="button">${text.player}</button>
    ${language}
  </header>
  <main id="app" class="page">
    <h1>${tool.titles[lang]}</h1>
    <noscript><p>${text.noscript}</p></noscript>
  </main>`);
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
