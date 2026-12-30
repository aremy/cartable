import { dots } from "../core/visuals.js";
import { operationLine, range, solved, toQuestion } from "../core/operations.js";

const strings = {
    fr: {
        title: "Divisions",
        groupsLabel: "Je divise par",
        needOne: "Il faut garder au moins un nombre.",
        suggest: p => `Tu divises bien par ces nombres. Envie d’essayer par ${p.label} ?`,
        addGroup: p => `Ajouter « diviser par ${p.label} »`,
        discover: "Découvrir",
        chooseGroup: "Diviser par combien ?",
        groupTitle: p => `Diviser par ${p.label}`,
        train: p => `S’entraîner à diviser par ${p.label}`,
        gridHint: "Chaque case est une division. Touche une case pour la revoir.",
        howTool: "Chaque division s’appuie sur sa multiplication : mieux vaut connaître un peu la table avant de diviser par ce nombre. Toutes les divisions tombent juste.",
        rowName: p => `÷ ${p.label}`,
        rows: p => `${p.total} partagés en ${p.b} : ${p.q} dans chaque rangée`,
        half: p => `Diviser par 2, c’est chercher la moitié : ${p.q} + ${p.q} = ${p.a}.`,
        table: p => `Cherche dans la table de ${p.b} : ${p.b} × ${p.q} = ${p.a}, donc ${p.a} ÷ ${p.b} = ${p.q}.`,
    },
    en: {
        title: "Division",
        groupsLabel: "I’m dividing by",
        needOne: "Keep at least one number.",
        suggest: p => `You divide well by these numbers. Fancy trying ${p.label}?`,
        addGroup: p => `Add “dividing by ${p.label}”`,
        discover: "Explore",
        chooseGroup: "Dividing by what?",
        groupTitle: p => `Dividing by ${p.label}`,
        train: p => `Practise dividing by ${p.label}`,
        gridHint: "Each square is a division. Tap one to see it again.",
        howTool: "Each division leans on its multiplication: it is better to know a little of the table before dividing by that number. There are no remainders.",
        rowName: p => `÷ ${p.label}`,
        rows: p => `${p.total} shared into ${p.b}: ${p.q} in each row`,
        half: p => `Dividing by 2 is finding half: ${p.q} + ${p.q} = ${p.a}.`,
        table: p => `Look in the ${p.b} times table: ${p.b} × ${p.q} = ${p.a}, so ${p.a} ÷ ${p.b} = ${p.q}.`,
    },
};

export const tool = {
    subject: "maths",
    id: "divisions",
    sign: "÷",
    tall: true, // its drawings need room
    strings,
    defaults: ["2"],
    /** Where a child starts, by school year (CP = 1, CM2 = 5, 6e = 6) */
    start: { 1: ["2"], 2: ["2"], 3: ["2", "10", "5"], 4: ["5", "3", "4"], 5: ["4", "9", "6", "8"], 6: ["6", "8", "7"] },
    order: ["2", "10", "5", "3", "4", "9", "6", "8", "7", "11", "12"],
    groups: ({ max }) => range(2, max).map(String),
    label: id => id,
    facts: (id, { max }) => range(1, max).map(q => ({ key: `${id * q}/${id}`, a: id * q, b: Number(id), result: q })),
    question: (f, level, random) => toQuestion(f, level, random),
    line: question => operationLine("÷", question),
    solution: question => solved("÷", question),
    visual: ({ a, b, result: q }, t) => dots(b, q, t("rows", { total: a, b, q })),
    tip: ({ a, b, result: q }, t) => t(b === 2 ? "half" : "table", { a, b, q }),
};
