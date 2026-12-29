import { choice, englishTool, factsFrom, inEnglish, inFrench, others } from "../english/games.js";
import { PHRASES } from "../english/phrases.js";
import { PAIRS, WORDS } from "../english/words.js";

/** The words and phrases of the other games, only heard */
const word = ({ grade, name, items }) => ({ grade, name, items: items.map(([en, fr, picture]) => ({ en, fr, picture })) });
const phrase = ({ grade, name, items }) => ({ grade, name: `Phrases : ${name.toLowerCase()}`, items: items.map(([en, fr]) => ({ en, fr, phrase: true })) });
const SERIES = {
    colours: word(WORDS.colours),
    animals: word(WORDS.animals),
    food: word(WORDS.food),
    toys: word(WORDS.toys),
    hello: { ...phrase(PHRASES.hello), grade: 2 },
    clothes: word(WORDS.clothes),
    classroom: { ...phrase(PHRASES.classroom), grade: 3 },
    pairs: { grade: 4, name: "Mots qui se ressemblent", items: PAIRS.map(([en, fr, near]) => ({ en, fr, near: near.split("|") })) },
    today: { ...phrase(PHRASES.today), grade: 4 },
    routine: { ...phrase(PHRASES.routine), grade: 5 },
    street: phrase(PHRASES.street),
    doing: phrase(PHRASES.doing),
};
const facts = factsFrom(SERIES, item => item);

export const tool = englishTool({
    id: "listening",
    title: "Écouter",
    howTool: "Rien n’est écrit : il faut reconnaître le mot ou la phrase à l’oreille. Le haut-parleur permet de réécouter autant de fois que l’on veut.",
    series: SERIES,
    facts,
    challenge: false,
    worksheet: false,
    long: true,
    ask(fact, level, random) {
        const asked = { ask: "askListen", aloud: true, prompt: { text: fact.en, lang: "en", listen: true } };
        if (fact.near) return { ...asked, ...choice([fact, ...fact.near.map(en => ({ en }))].map(inEnglish), random) };
        // the meaning first, then how it is written
        return { ...asked, ...choice([fact, ...others(fact, facts, random)].map(level < 2 ? inFrench : inEnglish), random) };
    },
    solution: ({ fact }) => (fact.phrase ? fact.en : `${fact.en} = ${fact.fr}`),
    tip: ({ fact }, t) => (fact.near ? t("sounds", { ...fact, other: fact.near[0] }) : t(fact.phrase ? "meansPhrase" : "means", fact)),
});
