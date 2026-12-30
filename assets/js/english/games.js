/** What the English games have in common. Each of them, in assets/js/tools, says what to ask with it */
import { h } from "../core/dom.js";
import { shuffle } from "../core/engine.js";
import { drawing, quizInput, speaker } from "../core/quiz.js";
import { say, slug } from "../core/voice.js";

/** French only: these games are for French speakers */
const shared = {
    needOne: "Il faut garder au moins une série.",
    groupsLabel: "Je travaille",
    groupTitle: p => p.label,
    suggest: p => `Tu te débrouilles très bien. Envie d’ajouter « ${p.label} » ?`,
    addGroup: p => `Ajouter « ${p.label} »`,
    discover: "Découvrir",
    chooseGroup: "Quelle série ?",
    train: () => "S’entraîner sur cette série",
    gridHint: "Touche une case pour revoir ce qu’elle contient.",
    check: "Valider",
    tiles: "Étiquettes",
    listenAgain: "Écouter",
    noVoice: "Pas de son pour l’instant : lis ce qui est écrit.",
    keysChoice: "Au clavier : 1, 2, 3 ou 4",
    keysOrder: "Au clavier : le numéro de chaque étiquette, puis Entrée",
    keysSpell: "Au clavier : tape le mot, puis Entrée",
    askMeaning: "Qu’est-ce que ça veut dire ?",
    askEnglish: "Comment dit-on en anglais ?",
    askListen: "Écoute bien. Qu’as-tu entendu ?",
    askGap: "Complète la phrase",
    askOrder: "Remets les mots en ordre",
    askWrite: "Écris ce mot en anglais",
    askPast: "Quel est son passé ?",
    means: p => `« ${p.en} » veut dire « ${p.fr} ».`,
    meansPhrase: p => `Cela veut dire : ${p.fr}`,
    sounds: p => `« ${p.en} » veut dire « ${p.fr} ». Écoute bien la différence avec « ${p.other} ».`,
    verb: p => `« ${p.base} », c’est « ${p.fr} ». Aujourd’hui : ${p.base}. Hier : ${p.past}.`,
};

/** From the data to the facts: one per item, with a key that survives any change of order */
export const factsFrom = (series, toFact) => Object.fromEntries(Object.entries(series).map(([id, one]) => [id,
    one.items.map((item, i) => {
        const fact = toFact(item, one, id);
        return { ...fact, key: fact.key ?? slug(fact.en), group: id, place: i };
    })]));

/** Three wrong answers from the same series, never two that look the same */
export function others(fact, facts, random) {
    const seen = new Set([fact.fr, fact.en]);
    return shuffle(facts[fact.group], random).filter(({ en, fr }) => {
        if (seen.has(en) || seen.has(fr)) return false;
        seen.add(en).add(fr);
        return true;
    }).slice(0, 3);
}

export const inFrench = fact => ({ value: fact.en, text: fact.fr, picture: fact.picture });
export const inEnglish = fact => ({ value: fact.en, text: fact.en, lang: "en" });

export const choice = (options, random) => ({ kind: "choice", options: shuffle(options, random) });
/** Words to put in order. Never shown in the right order */
export function order(sentence, random) {
    const words = sentence.split(" ");
    let mixed = shuffle(words, random);
    if (mixed.join(" ") === sentence) mixed = [...words.slice(1), words[0]];
    return { kind: "order", tiles: mixed, answer: sentence };
}
/** Letters of a word, with a few others that do not belong once it is better known */
export function spell(word, extra, random) {
    const more = shuffle([..."aeioustrnlhd"].filter(letter => !word.toLowerCase().includes(letter)), random).slice(0, extra);
    const letters = [...word, ...more];
    let mixed = shuffle(letters, random);
    if (mixed.join("").startsWith(word)) mixed = [...mixed.slice(1), mixed[0]];
    return { kind: "spell", tiles: mixed, answer: word };
}

/**
 * A game: `series` with their school year and name, their `facts`, and `ask(fact, level, random)`.
 * A child starts with the first two series of their school year; the next ones come by themselves.
 */
export function englishTool({ id, title, howTool, series, facts, ask, ...own }) {
    const order = Object.keys(series);
    const start = {};
    for (const grade of [1, 2, 3, 4, 5, 6]) {
        const mine = order.filter(name => series[name].grade === grade);
        // no series for this year: the easiest of a harder game, the last ones of an easier game
        const near = series[order[0]].grade > grade ? order.slice(0, 1) : order.slice(-2);
        start[grade] = mine.length ? mine.slice(0, 2) : near;
    }
    return {
        subject: "english",
        id,
        strings: { fr: { ...shared, title, howTool } },
        defaults: order.slice(0, 1),
        start,
        order,
        /** School year of each series, for the programme shown to the parents */
        grades: Object.fromEntries(order.map(name => [name, series[name].grade])),
        groups: () => order,
        label: name => series[name].name,
        facts: name => facts[name],
        question: (fact, level, random = Math.random) => ({ fact, key: fact.key, level, spoken: fact.spoken ?? fact.en, answer: fact.en, ...ask(fact, level, random) }),
        isRight: (question, value) => value.toLowerCase() === question.answer.toLowerCase(),
        input: quizInput,
        solution: ({ fact }) => `${fact.en} = ${fact.fr}`,
        visual: ({ fact, spoken }, t) => h("figure", { class: "array" }, fact.picture && drawing(fact.picture, 96), speaker(spoken, t("listenAgain"))),
        tip: ({ fact }, t) => t("means", fact),
        say: ({ spoken }) => say(spoken),
        ...own,
    };
}

/** On paper */
export const paperPicture = fact => fact.picture && h("span", { class: "paper-picture" }, drawing(fact.picture, 32));

/* ---------- The games that exist twice: from CP to CM2, then for the 6e ---------- */

export function wordsTool(own, series) {
    const facts = factsFrom(series, ([en, fr, picture]) => ({ en, fr, picture }));
    return englishTool({
        ...own, series, facts,
        /** Understand first, then find the English word */
        ask(fact, level, random) {
            const all = [fact, ...others(fact, facts, random)];
            if (level < 2) return { ask: "askMeaning", prompt: { text: fact.en, lang: "en" }, aloud: true, ...choice(all.map(inFrench), random) };
            return { ask: "askEnglish", prompt: { text: fact.fr, picture: fact.picture }, ...choice(all.map(inEnglish), random) };
        },
        print: ({ fact }) => [paperPicture(fact), `${fact.fr} : ………………`],
    });
}

export function phrasesTool(own, series) {
    const facts = factsFrom(series, ([en, fr]) => ({ en, fr }));
    return englishTool({
        ...own, series, facts, long: true,
        /** Understand, then recognise, then build the sentence */
        ask(fact, level, random) {
            const all = [fact, ...others(fact, facts, random)];
            if (level < 1) return { ask: "askMeaning", prompt: { text: fact.en, lang: "en" }, aloud: true, ...choice(all.map(inFrench), random) };
            if (level < 2 || fact.en.split(" ").length < 3) return { ask: "askEnglish", prompt: { text: fact.fr }, ...choice(all.map(inEnglish), random) };
            return { ask: "askOrder", prompt: { text: fact.fr }, ...order(fact.en, random) };
        },
        solution: ({ fact }) => fact.en,
        tip: ({ fact }, t) => t("meansPhrase", fact),
        print: ({ fact }) => [`${fact.fr} `, h("span", { class: "write" })],
    });
}

export function grammarTool(own, series) {
    const facts = factsFrom(series, ([text, fr, wrong], { options, rule }) => {
        const [, before, answer, after] = text.match(/^(.*)\{(.+)\}(.*)$/);
        // at the beginning of a sentence or in the middle: "Do you", "Where do you"
        return { en: `${before}${answer}${after}`, fr, rule, before, after, gap: answer, wrong: wrong ? wrong.split("|") : options.filter(option => option !== answer) };
    });
    return englishTool({
        ...own, series, facts, long: true,
        ask: (fact, level, random) => ({
            ask: "askGap", answer: fact.gap, prompt: { gap: [fact.before, fact.after], lang: "en", caption: fact.fr },
            ...choice([fact.gap, ...shuffle(fact.wrong, random).slice(0, 3)].map(text => ({ value: text, text, lang: "en" })), random),
        }),
        solution: ({ fact }) => fact.en,
        tip: ({ fact }) => fact.rule,
        print: ({ fact, options }) => [h("span", {}, `${fact.before}…………${fact.after} `, h("small", {}, `(${options.map(option => option.text).join(" / ")})`))],
    });
}
