/** Where each page lives, from the root of the site */
export const PATHS = {
    home: { fr: "", en: "en/" },
    success: { fr: "succes/", en: "en/success/" },
    tables: { fr: "tables/", en: "en/times-tables/" },
    additions: { fr: "additions/", en: "en/addition/" },
    subtractions: { fr: "soustractions/", en: "en/subtraction/" },
    divisions: { fr: "divisions/", en: "en/division/" },
    fractions: { fr: "fractions/", en: "en/fractions/" },
};
/** The icon of each tool */
export const ICONS = { tables: "x", additions: "plus", subtractions: "minus", divisions: "divide", fractions: "pie" };

export const pathTo = (page, lang) => new URL(`../../../${PATHS[page][lang]}`, import.meta.url).href;
