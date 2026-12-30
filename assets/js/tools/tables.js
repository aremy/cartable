import { dots } from "../core/visuals.js";
import { operationLine, range, solved, toQuestion } from "../core/operations.js";

/**
 * How to find a × b again without knowing it by heart.
 * Returns a tip name, to be worded in each language, and its numbers.
 */
export function strategy(a, b) {
    const product = a * b;
    const has = n => a === n || b === n;
    const other = n => (a === n ? b : a);
    if (has(1)) return { tip: "one", n: other(1), product };
    if (has(10)) return { tip: "ten", n: other(10), product };
    if (has(2)) return { tip: "double", n: other(2), product };
    if (has(5)) return { tip: "five", n: other(5), tens: 10 * other(5), product };
    if (has(9)) return { tip: "nine", n: other(9), tens: 10 * other(9), product };
    if (has(11)) return { tip: "eleven", n: other(11), tens: 10 * other(11), product };
    if (has(4)) return { tip: "four", n: other(4), twice: 2 * other(4), product };
    if (has(3)) return { tip: "three", n: other(3), twice: 2 * other(3), product };
    if (has(6)) return { tip: "six", n: other(6), five: 5 * other(6), product };
    if (has(8)) return { tip: "eight", n: other(8), four: 4 * other(8), product };
    if (has(12)) return { tip: "twelve", n: other(12), tens: 10 * other(12), twice: 2 * other(12), product };
    return { tip: "seven", n: other(7), five: 5 * other(7), twice: 2 * other(7), product };
}

const strings = {
    fr: {
        title: "Tables de multiplication",
        groupsLabel: "Je travaille les tables de",
        needOne: "Il faut garder au moins une table.",
        suggest: p => `Tu connais bien ces tables. Envie d’ajouter celle de ${p.label} ?`,
        addGroup: p => `Ajouter la table de ${p.label}`,
        discover: "Découvrir une table",
        chooseGroup: "Quelle table ?",
        groupTitle: p => `La table de ${p.label}`,
        train: p => `S’entraîner sur la table de ${p.label}`,
        gridHint: "Chaque case est une multiplication. Touche une case pour la revoir.",
        howTool: "3 × 7 et 7 × 3 comptent comme un seul calcul : il n’y en a que 55 à apprendre jusqu’à 10 × 10.",
        rows: p => `${p.a} ${p.a > 1 ? "rangées" : "rangée"} de ${p.b}`,
        one: p => `1 fois ${p.n}, c’est ${p.n}, tout simplement.`,
        ten: p => `10 fois ${p.n}, c’est ${p.n} dizaines : ${p.product}.`,
        double: p => `Fois 2, c’est le double : ${p.n} + ${p.n} = ${p.product}.`,
        five: p => `Fois 5, c’est la moitié de fois 10 : 10 × ${p.n} = ${p.tens}, et la moitié fait ${p.product}.`,
        nine: p => `Fois 9, c’est fois 10 moins une fois : ${p.tens} − ${p.n} = ${p.product}.`,
        eleven: p => `Fois 11, c’est fois 10 plus une fois : ${p.tens} + ${p.n} = ${p.product}.`,
        four: p => `Fois 4, c’est le double du double : ${p.n} + ${p.n} = ${p.twice}, puis ${p.twice} + ${p.twice} = ${p.product}.`,
        three: p => `Fois 3, c’est le double plus une fois : ${p.twice} + ${p.n} = ${p.product}.`,
        six: p => `Fois 6, c’est fois 5 plus une fois : ${p.five} + ${p.n} = ${p.product}.`,
        eight: p => `Fois 8, c’est le double de fois 4 : ${p.four} + ${p.four} = ${p.product}.`,
        twelve: p => `Fois 12, c’est fois 10 plus fois 2 : ${p.tens} + ${p.twice} = ${p.product}.`,
        seven: p => `Fois 7, c’est fois 5 plus fois 2 : ${p.five} + ${p.twice} = ${p.product}.`,
    },
    en: {
        title: "Times tables",
        groupsLabel: "I’m working on the tables of",
        needOne: "Keep at least one table.",
        suggest: p => `You know these tables well. Fancy adding the ${p.label} times table?`,
        addGroup: p => `Add the ${p.label} times table`,
        discover: "Explore a table",
        chooseGroup: "Which table?",
        groupTitle: p => `The ${p.label} times table`,
        train: p => `Practise the ${p.label} times table`,
        gridHint: "Each square is a multiplication. Tap one to see it again.",
        howTool: "3 × 7 and 7 × 3 count as one fact: there are only 55 to learn up to 10 × 10.",
        rows: p => `${p.a} ${p.a === 1 ? "row" : "rows"} of ${p.b}`,
        one: p => `1 times ${p.n} is simply ${p.n}.`,
        ten: p => `10 times ${p.n} is ${p.n} tens: ${p.product}.`,
        double: p => `Times 2 is the double: ${p.n} + ${p.n} = ${p.product}.`,
        five: p => `Times 5 is half of times 10: 10 × ${p.n} = ${p.tens}, and half of it is ${p.product}.`,
        nine: p => `Times 9 is times 10 minus one lot: ${p.tens} − ${p.n} = ${p.product}.`,
        eleven: p => `Times 11 is times 10 plus one lot: ${p.tens} + ${p.n} = ${p.product}.`,
        four: p => `Times 4 is double the double: ${p.n} + ${p.n} = ${p.twice}, then ${p.twice} + ${p.twice} = ${p.product}.`,
        three: p => `Times 3 is the double plus one lot: ${p.twice} + ${p.n} = ${p.product}.`,
        six: p => `Times 6 is times 5 plus one lot: ${p.five} + ${p.n} = ${p.product}.`,
        eight: p => `Times 8 is double times 4: ${p.four} + ${p.four} = ${p.product}.`,
        twelve: p => `Times 12 is times 10 plus times 2: ${p.tens} + ${p.twice} = ${p.product}.`,
        seven: p => `Times 7 is times 5 plus times 2: ${p.five} + ${p.twice} = ${p.product}.`,
    },
};

const fact = (a, b) => ({ key: `${Math.min(a, b)}x${Math.max(a, b)}`, a, b, result: a * b });

export const tool = {
    subject: "maths",
    id: "tables",
    sign: "×",
    tall: true, // its drawings need room
    strings,
    defaults: ["2", "5", "10"],
    /** Where a child starts, by school year (CP = 1, CM2 = 5, 6e = 6) */
    start: { 1: ["2"], 2: ["2", "5", "10"], 3: ["5", "1", "3", "4"], 4: ["3", "4", "9", "6"], 5: ["9", "6", "8", "7"], 6: ["6", "8", "7"] },
    /** From the easiest table to the hardest */
    order: ["2", "10", "5", "1", "3", "4", "9", "6", "8", "7", "11", "12"],
    groups: ({ max }) => range(1, max).map(String),
    label: id => id,
    facts: (id, { max }) => range(1, max).map(b => fact(Number(id), b)),
    /** Rows and columns of the sticker grid */
    grid: ({ max }) => ({ size: max, sign: "×", fact }),
    question: (f, level, random) => toQuestion(f, level, random, { swap: true }),
    line: question => operationLine("×", question),
    solution: question => solved("×", question),
    visual: ({ a, b }, t) => dots(a, b, t("rows", { a, b })),
    tip: ({ a, b }, t) => {
        const { tip, ...numbers } = strategy(a, b);
        return t(tip, numbers);
    },
};
