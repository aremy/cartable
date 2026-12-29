import { englishTool, factsFrom, paperPicture, spell } from "../english/games.js";
import { TO_WRITE, WORDS } from "../english/words.js";

const known = new Map(Object.values(WORDS).flatMap(({ items }) => items).map(item => [item[0], item]));
const facts = factsFrom(TO_WRITE, word => {
    const [en, fr, picture] = known.get(word);
    return { en, fr, picture };
});

export const tool = englishTool({
    id: "spelling",
    title: "Écrire",
    howTool: "L’enfant entend le mot et l’écrit avec des lettres mélangées. Quand il le connaît mieux, des lettres en trop s’ajoutent.",
    series: TO_WRITE,
    facts,
    challenge: false,
    ask: (fact, level, random) => ({ ask: "askWrite", aloud: true, prompt: { text: fact.fr, picture: fact.picture }, ...spell(fact.en, level * 2, random) }),
    print: ({ fact }) => [paperPicture(fact), `${fact.fr} : ${"_ ".repeat(fact.en.length)}`],
});
