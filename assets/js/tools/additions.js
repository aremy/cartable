import { numberLine, posed, tenFrames } from "../core/visuals.js";
import { firstCarry, number, numbers, operationLine, range, round, sample, solved, toQuestion } from "../core/operations.js";

const fact = (a, b) => ({ key: `${Math.min(a, b)}+${Math.max(a, b)}`, a, b, result: a + b });
const pairs = (from, to, keep) => range(from, to).flatMap(a => range(a, to).filter(b => keep(a, b)).map(b => fact(a, b)));
const units = n => n % 10;
/** Written in columns, with at least one carry */
const written = (a, b) => ({ ...fact(a, b), key: `p:${a}+${b}`, posed: true, fixed: true });
/** From hundredths, so that the keys have no comma */
const decimal = (a, b, posed) => ({ key: `${posed ? "q" : "d"}:${a}+${b}`, a: a / 100, b: b / 100, result: (a + b) / 100, posed, fixed: true });
const carries = (a, b, carry = 0) => (a + b === 0 ? 0 : Number(units(a) + units(b) + carry > 9) + carries(Math.floor(a / 10), Math.floor(b / 10), Number(units(a) + units(b) + carry > 9)));

const GROUPS = {
    ten: pairs(1, 9, (a, b) => a + b <= 10),
    // 7 + ? = 10: the number to find is hidden from the start
    friends: range(0, 10).map(a => ({ key: `10:${a}`, a, b: 10 - a, result: 10, hole: true, fixed: true })),
    doubles: range(1, 12).map(n => fact(n, n)),
    twenty: pairs(2, 10, (a, b) => a + b > 10),
    tens: range(10, 90, 10).flatMap(a => range(a, 90, 10).filter(b => a + b <= 100).map(b => fact(a, b))),
    unit: sample(range(12, 89).flatMap(a => range(2, 9).filter(b => units(a) !== 0).map(b => fact(a, b))), 30),
    double: sample(range(12, 79).flatMap(a => range(a, 88).filter(b => units(a) && units(b) && a + b <= 100 && (a + 2 * b) % 7 === 0).map(b => fact(a, b))), 30),
    // 37 + ? = 100
    hundred: range(12, 98).filter(a => units(a) && (units(a) === 5 || a % 4 === 0)).map(a => ({ key: `100:${a}`, a, b: 100 - a, result: 100, hole: true, fixed: true })),
    hundreds: [
        ...sample(range(100, 500, 100).flatMap(a => range(a, 900, 100).filter(b => a + b <= 1000).map(b => fact(a, b))), 14),
        ...sample(range(130, 780, 10).flatMap(a => range(100, 800, 100).filter(b => a % 100 && a + b < 1000).map(b => fact(a, b))), 14),
    ],
    three: sample(range(128, 760, 13).flatMap(a => range(47, 980 - a, 19).filter(b => carries(a, b)).map(b => written(a, b))), 30),
    four: sample(range(1258, 7800, 311).flatMap(a => range(367, 9900 - a, 457).filter(b => carries(a, b) >= 2).map(b => written(a, b))), 30),
    decimal: sample(range(130, 960, 30).flatMap(a => range(120, 800, 50).map(b => decimal(a, b))).filter(f => !Number.isInteger(f.a) || !Number.isInteger(f.b)), 30),
    decimals: sample(range(370, 3000, 170).flatMap(a => range(185, 2400, 217).filter(b => units(b) && carries(a, b)).map(b => decimal(a, b, true))), 30),
};

/**
 * How to add in the head. `steps` are the stops on the number line.
 */
export function strategy(a, b, { hole } = {}) {
    const [big, small] = a >= b ? [a, b] : [b, a];
    const result = round(a + b);
    if (hole && result === 100) {
        const middle = Math.ceil(a / 10) * 10;
        return { tip: "upTo", a, first: middle - a, middle, rest: 100 - middle, b, result, steps: middle === 100 ? [a, 100] : [a, middle, 100] };
    }
    if (!Number.isInteger(a) || !Number.isInteger(b)) {
        const whole = Math.floor(small);
        const middle = round(big + whole);
        if (!whole || whole === small) return { tip: "once", big, small, result, steps: [big, result] };
        return { tip: "whole", big, whole, middle, rest: round(small - whole), result, steps: [big, middle, result] };
    }
    if (a >= 100 && b >= 100 && (a % 100 === 0 || b % 100 === 0)) {
        const [x, y] = [Math.floor(a / 100), Math.floor(b / 100)];
        return { tip: result % 100 ? "hundredsOf" : "hundreds", x, y, sum: x + y, a, b, result, steps: [big, result] };
    }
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
        hundred: "Arriver à 100", hundreds: "Centaines", three: "Avec retenue : 3 chiffres", four: "Avec retenue : 4 chiffres", decimal: "Nombres à virgule", decimals: "Avec retenue : à virgule",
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
        upTo: p => (p.middle === "100" ? `Avance jusqu’à 100 : ${p.a} + ${p.b} = 100.` : `Avance jusqu’à ${p.middle}, puis jusqu’à 100 : ${p.first} + ${p.rest} = ${p.b}.`),
        once: p => `Garde bien les dixièmes à leur place : ${p.big} + ${p.small} = ${p.result}.`,
        whole: p => `D’abord les unités : ${p.big} + ${p.whole} = ${p.middle}. Puis le reste : ${p.middle} + ${p.rest} = ${p.result}.`,
        tipHundreds: p => `${p.x} + ${p.y} = ${p.sum}, donc ${p.sum} centaines : ${p.result}.`,
        hundredsOf: p => `Ajoute les centaines : ${p.x} + ${p.y} = ${p.sum}. Donc ${p.a} + ${p.b} = ${p.result}.`,
        posedEasy: "Commence à droite, une colonne après l’autre.",
        posed: p => `Commence à droite : ${p.x} + ${p.y} = ${p.sum}. J’écris ${p.digit} et je retiens 1.`,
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
        hundred: "Making 100", hundreds: "Hundreds", three: "Carrying: 3 digits", four: "Carrying: 4 digits", decimal: "Decimals", decimals: "Carrying: decimals",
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
        upTo: p => (p.middle === "100" ? `Go up to 100: ${p.a} + ${p.b} = 100.` : `Go up to ${p.middle}, then up to 100: ${p.first} + ${p.rest} = ${p.b}.`),
        once: p => `Keep the tenths in their place: ${p.big} + ${p.small} = ${p.result}.`,
        whole: p => `First the ones: ${p.big} + ${p.whole} = ${p.middle}. Then the rest: ${p.middle} + ${p.rest} = ${p.result}.`,
        tipHundreds: p => `${p.x} + ${p.y} = ${p.sum}, so ${p.sum} hundreds: ${p.result}.`,
        hundredsOf: p => `Add the hundreds: ${p.x} + ${p.y} = ${p.sum}. So ${p.a} + ${p.b} = ${p.result}.`,
        posedEasy: "Start on the right, one column after the other.",
        posed: p => `Start on the right: ${p.x} + ${p.y} = ${p.sum}. Write ${p.digit} and carry 1.`,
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
    subject: "maths",
    id: "additions",
    sign: "+",
    strings,
    defaults: ["ten"],
    /** Where a child starts, by school year (CP = 1, CM2 = 5, 6e = 6) */
    start: { 1: ["ten"], 2: ["friends", "twenty", "tens"], 3: ["unit", "double", "hundred"], 4: ["hundred", "hundreds", "three"], 5: ["three", "four", "decimal"], 6: ["four", "decimal", "decimals"] },
    order: Object.keys(GROUPS),
    groups: () => Object.keys(GROUPS),
    label: (id, t) => t(id),
    facts: id => GROUPS[id],
    question: (f, level, random) => toQuestion(f, level, random, { swap: true }),
    line: question => operationLine("+", question),
    solution: question => solved("+", question),
    visual({ a, b, result, fact }, t) {
        if (fact.posed) return posed("+", { a, b, result }, { solved: true }).figure;
        if (result <= 20 && Number.isInteger(a) && Number.isInteger(b)) return tenFrames(a, b, t("frames", { a, b }));
        const { steps } = strategy(a, b, fact);
        return numberLine(steps, t("path", { from: number(steps[0]), to: number(result) }));
    },
    tip({ a, b, result, fact }, t) {
        if (fact.posed) {
            const carry = firstCarry("+", { a, b, result });
            return carry ? t("posed", carry) : t("posedEasy");
        }
        const { tip, steps, ...values } = strategy(a, b, fact);
        return t({ tens: "tipTens", hundreds: "tipHundreds" }[tip] ?? tip, numbers(values));
    },
};
