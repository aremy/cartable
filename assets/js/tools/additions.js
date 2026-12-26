import { numberLine, tenFrames } from "../core/visuals.js";
import { operationLine, range, sample, solved, toQuestion } from "../core/operations.js";

const fact = (a, b) => ({ key: `${Math.min(a, b)}+${Math.max(a, b)}`, a, b, result: a + b });
const pairs = (from, to, keep) => range(from, to).flatMap(a => range(a, to).filter(b => keep(a, b)).map(b => fact(a, b)));
const units = n => n % 10;

const GROUPS = {
    ten: pairs(1, 9, (a, b) => a + b <= 10),
    // 7 + ? = 10: the number to find is hidden from the start
    friends: range(0, 10).map(a => ({ key: `10:${a}`, a, b: 10 - a, result: 10, hole: true, fixed: true })),
    doubles: range(1, 12).map(n => fact(n, n)),
    twenty: pairs(2, 10, (a, b) => a + b > 10),
    tens: range(10, 90, 10).flatMap(a => range(a, 90, 10).filter(b => a + b <= 100).map(b => fact(a, b))),
    unit: sample(range(12, 89).flatMap(a => range(2, 9).filter(b => units(a) !== 0).map(b => fact(a, b))), 30),
    double: sample(range(12, 79).flatMap(a => range(a, 88).filter(b => units(a) && units(b) && a + b <= 100 && (a + 2 * b) % 7 === 0).map(b => fact(a, b))), 30),
};

/**
 * How to add in the head. `steps` are the stops on the number line.
 */
export function strategy(a, b) {
    const [big, small] = a >= b ? [a, b] : [b, a];
    const result = a + b;
    if (small === 0) return { tip: "zero", big, steps: [big, result] };
    if (a === b && a <= 12) return { tip: "same", n: a, result, steps: [a, result] };
    if (units(big) === 0 && units(small) === 0 && big > 10) return { tip: "tens", x: big / 10, y: small / 10, sum: result / 10, result, steps: [big, result] };
    if (small > 10) {
        const tens = small - units(small);
        const middle = big + tens;
        return { tip: "two", big, tens, middle, rest: units(small), result, steps: [big, middle, result] };
    }
    const toTen = (10 - units(big)) % 10;
    if (big >= 10 && toTen === 0) return { tip: "after", big, small, result, steps: [big, result] };
    if (toTen && small > toTen) {
        const middle = big + toTen;
        return { tip: "bridge", big, toTen, middle, rest: small - toTen, result, steps: [big, middle, result] };
    }
    if (big > 10) return { tip: "units", u: units(big), small, sum: units(big) + small, big, result, steps: [big, result] };
    return { tip: "count", big, small, result, steps: [big, result] };
}

const strings = {
    fr: {
        title: "Additions",
        groupsLabel: "Je travaille",
        ten: "Jusqu’à 10", friends: "Compléments à 10", doubles: "Doubles", twenty: "Jusqu’à 20",
        tens: "Dizaines", unit: "Ajouter un chiffre", double: "Deux grands nombres",
        needOne: "Il faut garder au moins une série.",
        suggest: p => `Tu connais bien ces additions. Envie d’ajouter « ${p.label} » ?`,
        addGroup: p => `Ajouter « ${p.label} »`,
        discover: "Découvrir",
        chooseGroup: "Quelles additions ?",
        groupTitle: p => p.label,
        train: () => "S’entraîner sur cette série",
        gridHint: "Chaque case est une addition. Touche une case pour la revoir.",
        howTool: "3 + 6 et 6 + 3 comptent comme un seul calcul. Les astuces passent par la dizaine : c’est la méthode de l’école.",
        frames: p => `${p.a} et ${p.b}`,
        path: p => `De ${p.from} à ${p.to}`,
        zero: p => `Ajouter 0 ne change rien : ${p.big} + 0 = ${p.big}.`,
        same: p => `C’est un double, à connaître par cœur : ${p.n} + ${p.n} = ${p.result}.`,
        tipTens: p => `${p.x} + ${p.y} = ${p.sum}, donc ${p.sum} dizaines : ${p.result}.`,
        two: p => `D’abord les dizaines : ${p.big} + ${p.tens} = ${p.middle}. Puis le reste : ${p.middle} + ${p.rest} = ${p.result}.`,
        after: p => `${p.big} + ${p.small} = ${p.result} : les unités prennent la place du zéro.`,
        bridge: p => `Passe par la dizaine : ${p.big} + ${p.toTen} = ${p.middle}, puis ${p.middle} + ${p.rest} = ${p.result}.`,
        units: p => `Ajoute les unités : ${p.u} + ${p.small} = ${p.sum}. Donc ${p.big} + ${p.small} = ${p.result}.`,
        count: p => `Pars du plus grand, ${p.big}, et avance de ${p.small} : ${p.result}.`,
    },
    en: {
        title: "Addition",
        groupsLabel: "I’m working on",
        ten: "Up to 10", friends: "Number bonds to 10", doubles: "Doubles", twenty: "Up to 20",
        tens: "Tens", unit: "Adding one digit", double: "Two big numbers",
        needOne: "Keep at least one set.",
        suggest: p => `You know these sums well. Fancy adding “${p.label}”?`,
        addGroup: p => `Add “${p.label}”`,
        discover: "Explore",
        chooseGroup: "Which sums?",
        groupTitle: p => p.label,
        train: () => "Practise this set",
        gridHint: "Each square is a sum. Tap one to see it again.",
        howTool: "3 + 6 and 6 + 3 count as one fact. The tips go through the next ten, as taught at school.",
        frames: p => `${p.a} and ${p.b}`,
        path: p => `From ${p.from} to ${p.to}`,
        zero: p => `Adding 0 changes nothing: ${p.big} + 0 = ${p.big}.`,
        same: p => `This is a double, worth knowing by heart: ${p.n} + ${p.n} = ${p.result}.`,
        tipTens: p => `${p.x} + ${p.y} = ${p.sum}, so ${p.sum} tens: ${p.result}.`,
        two: p => `First the tens: ${p.big} + ${p.tens} = ${p.middle}. Then the rest: ${p.middle} + ${p.rest} = ${p.result}.`,
        after: p => `${p.big} + ${p.small} = ${p.result}: the ones take the place of the zero.`,
        bridge: p => `Go through the ten: ${p.big} + ${p.toTen} = ${p.middle}, then ${p.middle} + ${p.rest} = ${p.result}.`,
        units: p => `Add the ones: ${p.u} + ${p.small} = ${p.sum}. So ${p.big} + ${p.small} = ${p.result}.`,
        count: p => `Start from the bigger one, ${p.big}, and count on ${p.small}: ${p.result}.`,
    },
};

export const tool = {
    id: "additions",
    strings,
    defaults: ["ten"],
    order: Object.keys(GROUPS),
    groups: () => Object.keys(GROUPS),
    label: (id, t) => t(id),
    facts: id => GROUPS[id],
    question: (f, level, random) => toQuestion(f, level, random, { swap: true }),
    line: question => operationLine("+", question),
    solution: question => solved("+", question),
    visual: ({ a, b, result }, t) => (result <= 20
        ? tenFrames(a, b, t("frames", { a, b }))
        : numberLine(strategy(a, b).steps, t("path", { from: Math.max(a, b), to: result }))),
    tip: ({ a, b }, t) => {
        const { tip, steps, ...numbers } = strategy(a, b);
        return t(tip === "tens" ? "tipTens" : tip, numbers);
    },
};
