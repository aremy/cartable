import { shuffle } from "../core/engine.js";
import { choice, englishTool, factsFrom, spell } from "../english/games.js";
import { IRREGULAR } from "../english/grammar.js";

const facts = factsFrom(IRREGULAR, ([base, past, fr]) => ({ key: base, en: past, base, past, fr, spoken: `${base}, ${past}` }));
/** The usual mistake: goed, buyed, maked */
const regular = base => `${base}${base.endsWith("e") ? "d" : "ed"}`;

export const tool = englishTool({
    id: "sixverbs",
    title: "Verbes irréguliers",
    howTool: "Le passé (prétérit) de 60 verbes, rangés par famille pour les retenir plus vite. D’abord à reconnaître, puis à écrire.",
    series: IRREGULAR,
    facts,
    ask(fact, level, random) {
        const asked = { ask: "askPast", prompt: { text: fact.base, lang: "en", caption: fact.fr } };
        if (level >= 2) return { ...asked, ...spell(fact.past, 3, random) };
        const wrong = shuffle(facts[fact.group].map(other => other.past).filter(past => past !== fact.past), random).slice(0, 2);
        return { ...asked, ...choice([fact.past, regular(fact.base), ...wrong].map(text => ({ value: text, text, lang: "en" })), random) };
    },
    solution: ({ fact }) => `${fact.base} → ${fact.past}`,
    tip: ({ fact }, t) => t("verb", fact),
    print: ({ fact }) => [`${fact.base} → ………………`],
});
