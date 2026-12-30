/** Where each page lives, from the root of the site */
export const PATHS = {
    home: { fr: "", en: "en/" },
    /** The two subjects. Learning English is for French speakers: these pages only exist in French */
    maths: { fr: "maths/", en: "en/" },
    english: { fr: "anglais/" },
    success: { fr: "succes/", en: "en/success/" },
    tables: { fr: "tables/", en: "en/times-tables/" },
    additions: { fr: "additions/", en: "en/addition/" },
    subtractions: { fr: "soustractions/", en: "en/subtraction/" },
    divisions: { fr: "divisions/", en: "en/division/" },
    fractions: { fr: "fractions/", en: "en/fractions/" },
    words: { fr: "anglais/mots/" },
    listening: { fr: "anglais/ecouter/" },
    phrases: { fr: "anglais/phrases/" },
    grammar: { fr: "anglais/grammaire/" },
    spelling: { fr: "anglais/ecrire/" },
    sixwords: { fr: "anglais/6e/mots/" },
    sixphrases: { fr: "anglais/6e/phrases/" },
    sixgrammar: { fr: "anglais/6e/grammaire/" },
    sixverbs: { fr: "anglais/6e/verbes-irreguliers/" },
};
/** The games of each subject, in the order of the pages */
export const SUBJECTS = {
    maths: ["tables", "additions", "subtractions", "divisions", "fractions"],
    english: ["words", "listening", "phrases", "grammar", "spelling", "sixwords", "sixphrases", "sixgrammar", "sixverbs"],
};
/** The icon of each tool */
export const ICONS = {
    tables: "x", additions: "plus", subtractions: "minus", divisions: "divide", fractions: "pie",
    words: "cards", listening: "ear", phrases: "chats", grammar: "puzzle", spelling: "pencil",
    sixwords: "cards", sixphrases: "chats", sixgrammar: "puzzle", sixverbs: "past",
};

export const pathTo = (page, lang) => new URL(`../../../${PATHS[page][lang]}`, import.meta.url).href;
