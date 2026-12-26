import { numberLine, tenFrames } from "../core/visuals.js";
import { operationLine, range, sample, solved, toQuestion } from "../core/operations.js";

const fact = (a, b) => ({ key: `${a}-${b}`, a, b, result: a - b });
const units = n => n % 10;

const GROUPS = {
    ten: range(2, 10).flatMap(a => range(1, a - 1).map(b => fact(a, b))),
    twenty: range(11, 18).flatMap(a => range(a - 9, 9).map(b => fact(a, b))),
    tens: range(20, 100, 10).flatMap(a => range(10, a - 10, 10).map(b => fact(a, b))),
    unit: sample(range(21, 98).flatMap(a => range(2, 9).filter(b => units(a) !== 0).map(b => fact(a, b))), 30),
    double: sample(range(31, 99).flatMap(a => range(12, a - 5).filter(b => units(a) && units(b) && (a + 2 * b) % 7 === 0).map(b => fact(a, b))), 30),
};

/**
 * How to subtract in the head. `steps` are the stops on the number line, going back.
 */
export function strategy(a, b) {
    const result = a - b;
    if (units(a) === 0 && units(b) === 0 && a > 10) return { tip: "tens", x: a / 10, y: b / 10, left: result / 10, result, steps: [a, result] };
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
        tipTens: p => `${p.x} − ${p.y} = ${p.left}, so ${p.left === 1 ? "1 ten" : `${p.left} tens`}: ${p.result}.`,
        two: p => `First the tens: ${p.a} − ${p.tens} = ${p.middle}. Then the rest: ${p.middle} − ${p.rest} = ${p.result}.`,
        think: p => `Think of the addition: ${p.b} + ${p.result} = ${p.a}, so ${p.a} − ${p.b} = ${p.result}.`,
        bridge: p => `Go through the ten: ${p.a} − ${p.first} = ${p.middle}, then ${p.middle} − ${p.rest} = ${p.result}.`,
        units: p => `Take away the ones: ${p.u} − ${p.b} = ${p.left}. So ${p.a} − ${p.b} = ${p.result}.`,
    },
};

export const tool = {
    id: "subtractions",
    strings,
    defaults: ["ten"],
    order: Object.keys(GROUPS),
    groups: () => Object.keys(GROUPS),
    label: (id, t) => t(id),
    facts: id => GROUPS[id],
    question: (f, level, random) => toQuestion(f, level, random),
    line: question => operationLine("−", question),
    solution: question => solved("−", question),
    visual: ({ a, b, result }, t) => (a <= 20
        ? tenFrames(result, b, t("frames", { a, b }), true)
        : numberLine(strategy(a, b).steps, t("path", { from: a, to: result }))),
    tip: ({ a, b }, t) => {
        const { tip, steps, ...numbers } = strategy(a, b);
        return t(tip === "tens" ? "tipTens" : tip, numbers);
    },
};
