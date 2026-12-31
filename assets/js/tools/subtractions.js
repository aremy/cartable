import { numberLine, posed, tenFrames } from "../core/visuals.js";
import { firstCarry, number, numbers, operationLine, range, round, sample, solved, toQuestion } from "../core/operations.js";

const fact = (a, b) => ({ key: `${a}-${b}`, a, b, result: a - b });
const units = n => n % 10;
/** Written in columns, with at least one carry */
const written = (a, b) => ({ ...fact(a, b), key: `p:${a}-${b}`, posed: true });
/** From hundredths, so that the keys have no comma */
const decimal = (a, b, posed) => ({ key: `${posed ? "q" : "d"}:${a}-${b}`, a: a / 100, b: b / 100, result: (a - b) / 100, posed });
const carries = (a, b) => (b === 0 ? 0 : Number(units(a) < units(b)) + carries(Math.floor(a / 10), Math.floor(b / 10) + Number(units(a) < units(b))));

const GROUPS = {
    ten: range(2, 10).flatMap(a => range(1, a - 1).map(b => fact(a, b))),
    twenty: range(11, 18).flatMap(a => range(a - 9, 9).map(b => fact(a, b))),
    tens: range(20, 100, 10).flatMap(a => range(10, a - 10, 10).map(b => fact(a, b))),
    unit: sample(range(21, 98).flatMap(a => range(2, 9).filter(b => units(a) !== 0).map(b => fact(a, b))), 30),
    double: sample(range(31, 99).flatMap(a => range(12, a - 5).filter(b => units(a) && units(b) && (a + 2 * b) % 7 === 0).map(b => fact(a, b))), 30),
    written: sample(range(31, 98).flatMap(a => range(12, a - 4).filter(b => units(b) && carries(a, b)).map(b => written(a, b))), 30),
    nearly: sample(range(23, 98).flatMap(a => [9, 19, 29, 39].filter(b => units(a) !== 9 && units(a) && a - b > 10).map(b => fact(a, b))), 24),
    near: sample([...range(31, 95), ...range(101, 105), ...range(201, 205)].flatMap(a => range(a - 9, a - 3).filter(b => units(a) && units(b) && units(b) > units(a)).map(b => fact(a, b))), 24),
    hundreds: [
        ...sample(range(300, 1000, 100).flatMap(a => range(100, a - 100, 100).map(b => fact(a, b))), 14),
        ...sample(range(250, 980, 10).flatMap(a => range(100, a - 100, 100).filter(() => a % 100).map(b => fact(a, b))), 14),
    ],
    hundred: range(12, 98).filter(b => units(b) && (units(b) === 5 || b % 4 === 0)).map(b => fact(100, b)),
    three: sample(range(203, 996, 13).flatMap(a => range(48, a - 30, 17).filter(b => carries(a, b)).map(b => written(a, b))), 30),
    thousand: sample([1000, 2000, 3000, 5000].flatMap(a => range(110, 980, 10).filter(b => b % 100).map(b => fact(a, b))), 24),
    four: sample(range(1204, 9876, 311).flatMap(a => range(345, a - 150, 457).filter(b => carries(a, b) >= 2).map(b => written(a, b))), 30),
    decimal: sample([
        ...range(230, 990, 30).flatMap(a => range(120, a - 40, 50).map(b => decimal(a, b))),
        ...range(300, 1000, 100).flatMap(a => range(50, a - 40, 70).filter(b => b % 100).map(b => decimal(a, b))),
    ], 30),
    decimals: sample(range(610, 4000, 170).flatMap(a => range(125, a - 90, 217).filter(b => units(b)).map(b => decimal(a, b, true))), 30),
};

/**
 * How to subtract in the head. `steps` are the stops on the number line, going back,
 * or from the small number to the big one when it is quicker to count up (`up`).
 */
export function strategy(a, b) {
    const result = round(a - b);
    if (!Number.isInteger(a) || !Number.isInteger(b)) {
        const whole = Math.floor(b);
        const middle = round(a - whole);
        if (!whole || whole === b) return { tip: "once", a, b, result, steps: [a, result] };
        return { tip: "whole", a, whole, middle, rest: round(b - whole), result, steps: [a, middle, result] };
    }
    if (a >= 100 && b % 100 === 0) return { tip: a % 100 ? "hundredsOf" : "hundreds", x: Math.floor(a / 100), y: b / 100, left: Math.floor(a / 100) - b / 100, a, b, result, steps: [a, result] };
    if (units(a) === 0 && units(b) === 0 && a > 10 && a <= 100) return { tip: "tens", x: a / 10, y: b / 10, left: result / 10, result, steps: [a, result] };
    if (b > 10 && (result < 10 || a % 100 === 0) && Math.floor(a / 10) > Math.floor(b / 10)) {
        const jump = units(b) ? 10 : 100;
        const middle = Math.ceil(b / jump) * jump;
        if (middle === a) return { tip: "upOnce", a, b, result, steps: [b, a], up: true };
        return { tip: "up", a, b, middle, first: middle - b, rest: a - middle, result, steps: [b, middle, a], up: true };
    }
    if (a > 20 && units(b) === 9 && units(a) !== 9) return { tip: "nearly", a, more: b + 1, middle: a - b - 1, result, steps: [a, a - b - 1, result] };
    if (b > 10) {
        const tens = b - units(b);
        const middle = a - tens;
        return { tip: "two", a, tens, middle, rest: units(b), result, steps: [a, middle, result] };
    }
    if (a <= 10) return { tip: "think", a, b, result, steps: [a, result] };
    if (b > units(a)) {
        const middle = a - units(a);
        return { tip: "bridge", a, first: units(a), middle, rest: b - units(a), result, steps: [a, middle, result] };
    }
    return { tip: "units", u: units(a), a, b, left: units(a) - b, result, steps: [a, result] };
}

const strings = {
    fr: {
        title: "Soustractions",
        groupsLabel: "Je travaille",
        ten: "Jusqu’à 10", twenty: "Jusqu’à 20", tens: "Dizaines", unit: "Enlever un chiffre", double: "Deux grands nombres",
        written: "Avec retenue : 2 chiffres", nearly: "Enlever 9, 19, 29", near: "Nombres tout proches", hundreds: "Centaines", hundred: "Depuis 100", three: "Avec retenue : 3 chiffres",
        thousand: "Depuis 1000", four: "Avec retenue : 4 chiffres", decimal: "Nombres à virgule", decimals: "Avec retenue : à virgule",
        needOne: "Il faut garder au moins une série.",
        suggest: p => `Tu connais bien ces soustractions. Envie d’ajouter « ${p.label} » ?`,
        addGroup: p => `Ajouter « ${p.label} »`,
        discover: "Découvrir",
        chooseGroup: "Quelles soustractions ?",
        groupTitle: p => p.label,
        train: () => "S’entraîner sur cette série",
        gridHint: "Chaque case est une soustraction. Touche une case pour la revoir.",
        howTool: "Les astuces relient chaque soustraction à l’addition, puis passent par la dizaine : c’est la méthode de l’école.",
        frames: p => `${p.a}, dont ${p.b} en moins`,
        path: p => `De ${p.from} à ${p.to}, en reculant`,
        pathUp: p => `De ${p.from} à ${p.to}, en avançant`,
        once: p => `Garde bien les dixièmes à leur place : ${p.a} − ${p.b} = ${p.result}.`,
        whole: p => `D’abord les unités : ${p.a} − ${p.whole} = ${p.middle}. Puis le reste : ${p.middle} − ${p.rest} = ${p.result}.`,
        tipHundreds: p => `${p.x} − ${p.y} = ${p.left}, donc ${p.left > 1 ? `${p.left} centaines` : "1 centaine"} : ${p.result}.`,
        hundredsOf: p => `Enlève les centaines : ${p.x} − ${p.y} = ${p.left}. Donc ${p.a} − ${p.b} = ${p.result}.`,
        upOnce: p => `Avance de ${p.b} à ${p.a} : ${p.b} + ${p.result} = ${p.a}.`,
        tipUp: p => `Avance de ${p.b} à ${p.a} : d’abord ${p.first}, puis ${p.rest}. ${p.first} + ${p.rest} = ${p.result}.`,
        tipNearly: p => `Enlève ${p.more}, c’est facile : ${p.a} − ${p.more} = ${p.middle}. Puis rends 1 : ${p.middle} + 1 = ${p.result}.`,
        posedEasy: "Commence à droite, une colonne après l’autre.",
        posed: p => `Commence à droite. ${p.x} est plus petit que ${p.y}, alors ${p.ten} − ${p.y} = ${p.digit} et je retiens 1.`,
        tipTens: p => `${p.x} − ${p.y} = ${p.left}, donc ${p.left > 1 ? `${p.left} dizaines` : "1 dizaine"} : ${p.result}.`,
        two: p => `D’abord les dizaines : ${p.a} − ${p.tens} = ${p.middle}. Puis le reste : ${p.middle} − ${p.rest} = ${p.result}.`,
        think: p => `Pense à l’addition : ${p.b} + ${p.result} = ${p.a}, donc ${p.a} − ${p.b} = ${p.result}.`,
        bridge: p => `Passe par la dizaine : ${p.a} − ${p.first} = ${p.middle}, puis ${p.middle} − ${p.rest} = ${p.result}.`,
        units: p => `Enlève les unités : ${p.u} − ${p.b} = ${p.left}. Donc ${p.a} − ${p.b} = ${p.result}.`,
    },
    en: {
        title: "Subtraction",
        groupsLabel: "I’m working on",
        ten: "Up to 10", twenty: "Up to 20", tens: "Tens", unit: "Taking away one digit", double: "Two big numbers",
        written: "Borrowing: 2 digits", nearly: "Taking away 9, 19, 29", near: "Very close numbers", hundreds: "Hundreds", hundred: "From 100", three: "Borrowing: 3 digits",
        thousand: "From 1000", four: "Borrowing: 4 digits", decimal: "Decimals", decimals: "Borrowing: decimals",
        needOne: "Keep at least one set.",
        suggest: p => `You know these subtractions well. Fancy adding “${p.label}”?`,
        addGroup: p => `Add “${p.label}”`,
        discover: "Explore",
        chooseGroup: "Which subtractions?",
        groupTitle: p => p.label,
        train: () => "Practise this set",
        gridHint: "Each square is a subtraction. Tap one to see it again.",
        howTool: "The tips link each subtraction to an addition, then go through the ten, as taught at school.",
        frames: p => `${p.a}, with ${p.b} taken away`,
        path: p => `From ${p.from} back to ${p.to}`,
        pathUp: p => `From ${p.from} up to ${p.to}`,
        once: p => `Keep the tenths in their place: ${p.a} − ${p.b} = ${p.result}.`,
        whole: p => `First the ones: ${p.a} − ${p.whole} = ${p.middle}. Then the rest: ${p.middle} − ${p.rest} = ${p.result}.`,
        tipHundreds: p => `${p.x} − ${p.y} = ${p.left}, so ${p.left === 1 ? "1 hundred" : `${p.left} hundreds`}: ${p.result}.`,
        hundredsOf: p => `Take away the hundreds: ${p.x} − ${p.y} = ${p.left}. So ${p.a} − ${p.b} = ${p.result}.`,
        upOnce: p => `Count up from ${p.b} to ${p.a}: ${p.b} + ${p.result} = ${p.a}.`,
        tipUp: p => `Count up from ${p.b} to ${p.a}: first ${p.first}, then ${p.rest}. ${p.first} + ${p.rest} = ${p.result}.`,
        tipNearly: p => `Take away ${p.more}, that is easy: ${p.a} − ${p.more} = ${p.middle}. Then give 1 back: ${p.middle} + 1 = ${p.result}.`,
        posedEasy: "Start on the right, one column after the other.",
        posed: p => `Start on the right. ${p.x} is smaller than ${p.y}, so borrow from the next column: ${p.ten} − ${p.y} = ${p.digit}.`,
        tipTens: p => `${p.x} − ${p.y} = ${p.left}, so ${p.left === 1 ? "1 ten" : `${p.left} tens`}: ${p.result}.`,
        two: p => `First the tens: ${p.a} − ${p.tens} = ${p.middle}. Then the rest: ${p.middle} − ${p.rest} = ${p.result}.`,
        think: p => `Think of the addition: ${p.b} + ${p.result} = ${p.a}, so ${p.a} − ${p.b} = ${p.result}.`,
        bridge: p => `Go through the ten: ${p.a} − ${p.first} = ${p.middle}, then ${p.middle} − ${p.rest} = ${p.result}.`,
        units: p => `Take away the ones: ${p.u} − ${p.b} = ${p.left}. So ${p.a} − ${p.b} = ${p.result}.`,
    },
};

export const tool = {
    subject: "maths",
    id: "subtractions",
    sign: "−",
    strings,
    defaults: ["ten"],
    /** Where a child starts, by school year (CP = 1, CM2 = 5, 6e = 6) */
    start: { 1: ["ten"], 2: ["twenty", "tens", "unit"], 3: ["double", "written", "nearly"], 4: ["hundred", "three", "thousand"], 5: ["thousand", "four", "decimal"], 6: ["four", "decimal", "decimals"] },
    order: Object.keys(GROUPS),
    groups: () => Object.keys(GROUPS),
    label: (id, t) => t(id),
    facts: id => GROUPS[id],
    question: (f, level, random) => toQuestion(f, level, random),
    line: question => operationLine("−", question),
    solution: question => solved("−", question),
    visual({ a, b, result, fact: { posed: inColumns } }, t) {
        if (inColumns) return posed("−", { a, b, result }, { solved: true }).figure;
        if (a <= 20 && Number.isInteger(a) && Number.isInteger(b)) return tenFrames(result, b, t("frames", { a, b }), true);
        const { steps, up } = strategy(a, b);
        return numberLine(steps, up ? t("pathUp", { from: b, to: a }) : t("path", { from: number(a), to: number(result) }));
    },
    tip({ a, b, result, fact: { posed: inColumns } }, t) {
        if (inColumns) {
            const carry = firstCarry("−", { a, b, result });
            return carry ? t("posed", carry) : t("posedEasy");
        }
        const { tip, steps, up, ...values } = strategy(a, b);
        return t({ tens: "tipTens", hundreds: "tipHundreds", nearly: "tipNearly", up: "tipUp" }[tip] ?? tip, numbers(values));
    },
};
