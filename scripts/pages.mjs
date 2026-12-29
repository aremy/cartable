/**
 * Writes the HTML pages: npm run pages
 * They only differ by their texts, so they all come from here. The result is committed: the site
 * itself needs no build, and a test checks that the pages are up to date.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ICONS, PATHS, SUBJECTS } from "../assets/js/core/paths.js";
import { STRINGS } from "../assets/js/core/strings.js";

/** The English games: their series are listed by school year for the parents */
const ENGLISH = Object.fromEntries(await Promise.all(SUBJECTS.english.map(async id => [id, (await import(`../assets/js/tools/${id}.js`)).tool])));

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
    // Learning English: for French speakers, so in French only
    {
        id: "words", titles: { fr: "Les mots" }, hints: { fr: "Couleurs, animaux, maison, école…" },
        search: { fr: ["Vocabulaire anglais du CP au CM2, en jouant", "Apprendre les mots anglais avec des dessins et une vraie prononciation : couleurs, nombres, animaux, école, maison. Du CP au CM2. Gratuit, sans compte."] },
    },
    {
        id: "listening", titles: { fr: "Écouter" }, hints: { fr: "Reconnaître à l’oreille" },
        search: { fr: ["Écouter l’anglais, du CP au CM2", "Reconnaître à l’oreille des mots et des phrases en anglais, à son rythme. Du CP au CM2. Gratuit, sans compte."] },
    },
    {
        id: "phrases", titles: { fr: "Les phrases" }, hints: { fr: "How are you?", lang: "en" },
        search: { fr: ["Phrases en anglais du CP au CM2", "Se présenter, dire ce que l’on aime, demander son chemin : comprendre et construire des phrases en anglais. Gratuit, sans compte."] },
    },
    {
        id: "grammar", titles: { fr: "La grammaire" }, hints: { fr: "I am, you are, she is", lang: "en" },
        search: { fr: ["Grammaire anglaise du CP au CM2", "Compléter des phrases en anglais : be, have got, can, pluriel, questions, présent. Une règle courte en cas d’erreur. Gratuit, sans compte."] },
    },
    {
        id: "spelling", titles: { fr: "Écrire" }, hints: { fr: "c, a, t : cat" },
        search: { fr: ["Écrire les mots anglais, du CP au CM2", "Écouter un mot anglais et l’écrire lettre par lettre, de 3 lettres aux mots difficiles. Gratuit, sans compte."] },
    },
    {
        id: "sixwords", titles: { fr: "Mots de 6e" }, hints: { fr: "Collège, métiers, pays, faux amis…" },
        search: { fr: ["Vocabulaire anglais de 6e", "Le vocabulaire anglais de 6e : la journée, le collège, les métiers, les pays, les faux amis. Avec la prononciation. Gratuit, sans compte."] },
    },
    {
        id: "sixphrases", titles: { fr: "Phrases de 6e" }, hints: { fr: "Raconter, prévoir, donner son avis" },
        search: { fr: ["Phrases en anglais de 6e", "Raconter au passé, parler de ses projets, donner son avis : comprendre et construire des phrases en anglais de 6e. Gratuit, sans compte."] },
    },
    {
        id: "sixgrammar", titles: { fr: "Grammaire de 6e" }, hints: { fr: "Présents, passé, futur, comparaisons" },
        search: { fr: ["Grammaire anglaise de 6e", "Présent simple ou en -ing, prétérit, futur, comparatif, some et any : la grammaire anglaise de 6e en phrases à compléter. Gratuit, sans compte."] },
    },
    {
        id: "sixverbs", titles: { fr: "Verbes irréguliers" }, hints: { fr: "go, went", lang: "en" },
        search: { fr: ["Verbes irréguliers anglais de 6e", "Apprendre le prétérit de 60 verbes irréguliers anglais, rangés par famille, avec la prononciation. Gratuit, sans compte."] },
    },
];

const SUCCESS = {
    fr: { title: "Mes succès", search: ["Mes succès", "Les scores, les badges et les images gagnés dans tous les jeux de Cartable."] },
    en: { title: "My successes", search: ["My successes", "The scores, badges and pictures won in all the Cartable games."] },
};

const HOME = {
    fr: {
        search: ["Cartable, les maths et l’anglais en jouant", "Outils gratuits pour réviser en jouant : maths du CP au CM2, anglais du CP à la 6e. Sans compte ni publicité."],
        title: "Que veux-tu travailler ?",
        text: "Un petit peu chaque jour, et tu gagnes des images.",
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

/** The page of each subject: its games, in one or two lists. In English the home page is the one of maths */
const SUBJECT = {
    maths: {
        title: "Maths", picture: "abacus", hint: "Tables, calcul, fractions",
        search: ["Maths du CP au CM2, réviser en jouant", "Outils gratuits pour apprendre les maths en jouant : tables de multiplication, additions, soustractions, divisions et fractions. Sans compte ni publicité."],
        lists: [{ tools: SUBJECTS.maths }],
    },
    english: {
        title: "Anglais", picture: "guard", hint: "Mots, phrases, écoute",
        search: ["Anglais du CP à la 6e, apprendre en jouant", "Outils gratuits pour apprendre l’anglais en jouant, du CP à la 6e : vocabulaire, écoute, phrases, grammaire et verbes irréguliers, avec une vraie prononciation. Sans compte ni publicité."],
        lists: [
            { title: "Du CP au CM2", tools: SUBJECTS.english.filter(id => !id.startsWith("six")) },
            { title: "En 6e", tools: SUBJECTS.english.filter(id => id.startsWith("six")) },
        ],
        programme: "Le programme, classe par classe",
        programmeText: "Choisissez la classe de l’enfant sous « Qui joue ? » : chaque jeu commence alors par les séries de cette classe, et les suivantes arrivent quand il est prêt. Toutes restent accessibles à tout moment.",
    },
};
const subjectOf = id => Object.keys(SUBJECTS).find(subject => SUBJECTS[subject].includes(id));

const up = path => "../".repeat(path.split("/").length - 1);
/** From one page folder to another, both written from the root */
const link = (from, to) => up(from) + to || "./";
const icon = (root, name) => `<svg class="icon" aria-hidden="true"><use href="${root}assets/icons/ui.svg#${name}"/></svg>`;

function page(lang, paths, [title, description], bodyAttributes, script, body) {
    const path = paths[lang];
    const root = up(path);
    const other = lang === "fr" ? "en" : "fr";
    const translated = paths[other] !== undefined;
    // the English home stands for two French pages: only the home is its translation
    const alternates = translated && paths !== PATHS.maths ? `
  <link rel="alternate" hreflang="fr" href="${SITE}${paths.fr}">
  <link rel="alternate" hreflang="en" href="${SITE}${paths.en}">
  <link rel="alternate" hreflang="x-default" href="${SITE}${paths.fr}">` : "";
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
  <link rel="canonical" href="${SITE}${path}">${alternates}
  <link rel="icon" href="${root}assets/icons/icon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${root}assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="${root}${lang === "fr" ? "" : "en/"}manifest.webmanifest">
  <link rel="preload" href="${root}assets/fonts/lexend-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${root}assets/css/site.css">
  <script type="module" src="${root}assets/js/core/offline.js"></script>
  <script type="module" src="${root}assets/js/core/audience.js"></script>${script ? `\n  <script type="module" src="${root}assets/js/main.js"></script>` : ""}
</head>
<body${bodyAttributes}>
${body(root, link(path, PATHS.home[lang]), !translated ? "" : `
    <a class="round" href="${link(path, paths[other])}" lang="${other}" hreflang="${other}" aria-label="${other === "en" ? "EN, English" : "FR, français"}">${other.toUpperCase()}</a>`)}
</body>
</html>
`;
}

/** The top of the pages that know the player */
const playerTop = (text, root, home, language, back = home, trophy = "") => `  <header class="top">
    <a id="back" class="round" href="${back}" aria-label="${text.back}">${icon(root, "back")}</a>
    <a class="brand" href="${home}">Cartable</a>
    ${trophy}<button id="player" class="player-chip" type="button">${text.player}</button>${language}
  </header>`;

export function pages() {
    const result = {};
    for (const lang of ["fr", "en"]) {
        const text = HOME[lang];
        const trophy = (from, root) => `<a class="round" href="${link(from, PATHS.success[lang])}" aria-label="${SUCCESS[lang].title}">${icon(root, "trophy")}</a>`;
        const here = PATHS.home[lang];
        /** A page without the player: the home and the subjects. `from` is its folder */
        const top = (from, root, home, language, back = "") => `  <header class="top">
    ${back}<a class="brand" href="${home}">${back ? "" : `<img src="${root}assets/pictures/backpack.svg" alt="" width="28" height="28">`}Cartable</a>
    ${trophy(from, root)}${language}
  </header>`;
        const list = (from, root, ids) => `    <ul class="tools">
${TOOLS.filter(tool => ids.includes(tool.id)).map(tool => `      <li><a href="${link(from, PATHS[tool.id][lang])}">
        <span class="tool-icon">${icon(root, ICONS[tool.id])}</span>
        <span><strong>${tool.titles[lang]}</strong> <span class="hint"${tool.hints.lang ? ` lang="${tool.hints.lang}"` : ""}>${tool.hints[lang]}</span></span>
        ${icon(root, "next")}
      </a></li>`).join("\n")}
    </ul>`;
        const hero = `    <section class="hero">
      <h1>${text.title}</h1>
      <p>${text.text}</p>
    </section>`;
        const bottom = `    <section id="audience" class="audience" data-more="${link(here, PATHS.success[lang])}#parents" hidden></section>
    <details class="adults">
      <summary>${text.adults}</summary>
      <p>${text.privacy}</p>
      <p><a href="${link(here, PATHS.success[lang])}#parents">${text.parents}</a></p>
    </details>`;
        result[`${here}index.html`] = page(lang, PATHS.home, text.search, "", false, (root, home, language) => `${top(here, root, home, language)}
  <main class="page">
${hero}
${lang === "en" ? list(here, root, SUBJECTS.maths) : `    <ul class="subjects">
${Object.entries(SUBJECT).map(([id, subject]) => `      <li><a href="${link(here, PATHS[id][lang])}" data-subject="${id}">
        <img src="${root}assets/pictures/${subject.picture}.svg" alt="" width="96" height="96">
        <strong>${subject.title}</strong>
        <span class="hint">${subject.hint}</span>
      </a></li>`).join("\n")}
    </ul>`}
${bottom}
  </main>`);

        if (lang === "fr") for (const [id, subject] of Object.entries(SUBJECT)) {
            const path = PATHS[id][lang];
            const grades = STRINGS[lang].grades;
            const programme = subject.programme && `
    <details class="adults">
      <summary>${subject.programme}</summary>
      <p>${subject.programmeText}</p>
${grades.map((grade, i) => `      <h2>${grade}</h2>
      <ul>
${SUBJECTS[id].map(name => [ENGLISH[name], ENGLISH[name].order.filter(one => ENGLISH[name].grades[one] === i + 1)]).filter(([, own]) => own.length)
        .map(([tool, own]) => `        <li>${tool.strings.fr.title} : ${own.map(one => tool.label(one)).join(" · ")}</li>`).join("\n")}
      </ul>`).join("\n")}
    </details>`;
            result[`${path}index.html`] = page(lang, PATHS[id], [`${subject.search[0]} | Cartable`, subject.search[1]], ` data-subject="${id}"`, false,
                (root, home, language) => `${top(path, root, home, language, `<a class="round" href="${home}" aria-label="${text.back}">${icon(root, "back")}</a>\n    `)}
  <main class="page">
    <nav class="switch" aria-label="Matières">
${Object.entries(SUBJECT).map(([other, { title }]) => `      <a href="${link(path, PATHS[other][lang])}" data-subject="${other}"${other === id ? ' aria-current="page"' : ""}>${title}</a>`).join("\n")}
    </nav>
    <h1 class="visually-hidden">${subject.title}</h1>
${subject.lists.map(({ title, tools }) => (title ? `    <section class="level">
      <h2>${title}</h2>
${list(path, root, tools)}
    </section>` : list(path, root, tools))).join("\n")}${programme || ""}
  </main>`);
        }

        const main = title => `  <main id="app" class="page">
    <h1>${title}</h1>
    <noscript><p>${text.noscript}</p></noscript>
  </main>`;
        const success = SUCCESS[lang];
        result[`${PATHS.success[lang]}index.html`] = page(lang, PATHS.success, [`${success.search[0]} | Cartable`, success.search[1]], "", true,
            (root, home, language) => `${playerTop(text, root, home, language)}\n${main(success.title)}`);

        for (const tool of TOOLS) {
            const path = PATHS[tool.id][lang];
            if (path === undefined) continue;
            const subject = subjectOf(tool.id);
            const [title, description] = tool.search[lang];
            result[`${path}index.html`] = page(lang, PATHS[tool.id], [`${title} | Cartable`, description], ` data-tool="${tool.id}" data-subject="${subject}"`, true,
                (root, home, language) => `${playerTop(text, root, home, language, link(path, PATHS[subject][lang]), `${trophy(path, root)}\n    `)}\n${main(tool.titles[lang])}`);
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
