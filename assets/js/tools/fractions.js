import { h } from "../core/dom.js";
import { shuffle } from "../core/engine.js";
import { icon } from "../core/pictures.js";
import { firstParts, fraction, shape } from "../core/visuals.js";

const MAX_PARTS = 12;
const parse = text => text.split("/").map(Number);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const lcm = (a, b) => (a * b) / gcd(a, b);
/** -1, 0 or 1 */
export const compare = ([a, b], [c, d]) => Math.sign(a * d - c * b);
const SIGNS = { "-1": "<", 0: "=", 1: ">" };

const SIMPLE = ["1/2", "1/3", "2/3", "1/4", "3/4", "2/4", "1/5", "2/5", "3/5", "4/5", "1/6", "5/6", "3/8", "5/8", "7/8", "3/10", "7/10"];
const DUELS = ["1/2 1/3", "1/4 1/3", "1/4 3/4", "4/5 2/5", "1/2 2/4", "3/6 1/2", "1/5 1/10", "5/8 1/2", "3/8 1/2", "2/3 4/6",
    "3/4 3/8", "3/5 3/10", "2/3 1/2", "2/3 3/4", "3/4 6/8", "4/10 2/5", "5/6 2/3", "1/3 2/5"];
const SAME = ["1/2:4", "1/2:6", "1/2:8", "1/2:10", "1/3:6", "2/3:6", "1/3:9", "2/3:9", "1/4:8", "3/4:8", "1/5:10", "2/5:10", "3/5:10", "4/5:10", "3/4:12", "2/3:12"];

const GROUPS = {
    make: SIMPLE.map(text => ({ key: `make:${text}`, kind: "make", one: parse(text) })),
    read: SIMPLE.map(text => ({ key: `read:${text}`, kind: "read", one: parse(text) })),
    compare: DUELS.map(text => ({ key: `compare:${text.replace(" ", ":")}`, kind: "compare", one: parse(text.split(" ")[0]), two: parse(text.split(" ")[1]) })),
    same: SAME.map(text => {
        const [one, parts] = text.split(":");
        const [n, d] = parse(one);
        return { key: `same:${text}`, kind: "same", one: [n, d], two: [(n * parts) / d, Number(parts)] };
    }),
};

/** One right fraction, and three that come from usual mistakes, with different values */
export function choices([n, d], random = Math.random) {
    const wrong = [[d - n, d], [n, d - n], [n, d + 1], [n + 1, d], [d, n], [n, d + 2], [1, d + 1]]
        .filter(([a, b], i, all) => a > 0 && b > 0 && compare([a, b], [n, d]) !== 0
            && all.findIndex(([x, y]) => compare([x, y], [a, b]) === 0) === i);
    return shuffle([[n, d], ...wrong.slice(0, 3)], random);
}

const strings = {
    fr: {
        title: "Fractions",
        groupsLabel: "Je travaille",
        make: "Fabriquer", read: "Lire", compare: "Comparer", same: "Fractions égales",
        needOne: "Il faut garder au moins une activité.",
        groupTitle: p => p.label,
        suggest: p => `Tu te débrouilles bien. Envie d’essayer « ${p.label} » ?`,
        addGroup: p => `Ajouter « ${p.label} »`,
        discover: "Atelier libre",
        workshopHint: "Coupe, colorie, et regarde le signe changer !",
        gridHint: "Chaque case est une question. Touche une case pour la revoir.",
        howTool: "L’enfant coupe et colorie avant de calculer. Fabriquer 6/8 quand on demande 3/4 est accepté : c’est la même quantité.",
        cutInto: p => (p.n > 1 ? `${p.n} parts` : "Entier"),
        keysMake: "Au clavier : ↑ ↓ pour couper, → ← pour colorier, puis Entrée",
        keysSame: "Au clavier : → ← pour colorier, puis Entrée",
        keysRead: "Au clavier : 1, 2, 3 ou 4",
        keysCompare: "Au clavier : <, = ou >",
        cut: "Couper", glue: "Recoller", cutFirst: "Coupe en parts égales", thenColour: "Touche les parts à colorier",
        part: p => `Part ${p.n} sur ${p.total}`,
        check: "Valider",
        askMake: "Coupe, puis colorie", askRead: "Quelle part est coloriée ?", askCompare: "Quel signe ?", askSame: "Colorie la même quantité",
        smaller: "plus petit", equal: "égal", bigger: "plus grand",
        coloured: p => `${p.n} sur ${p.d}`,
        bar: "Bande", disc: "Disque",
        tipParts: p => `En bas, en combien de parts égales on coupe : ${p.d}. En haut, combien on en colorie : ${p.n}.`,
        tipSameParts: p => `Les parts ont la même taille. Il suffit de comparer ${p.a} et ${p.b}.`,
        tipSameCount: p => `Autant de parts des deux côtés. Mais plus on coupe, plus les parts sont petites : ${p.big} parts, c’est plus petit que ${p.small} parts.`,
        tipCommon: p => `Coupe les deux en ${p.m} : on compare ${p.x}/${p.m} et ${p.y}/${p.m}.`,
        tipSame: p => `On recoupe chaque part en ${p.k} : ${p.n} × ${p.k} = ${p.result}, donc ${p.n}/${p.d} = ${p.result}/${p.m}.`,
    },
    en: {
        title: "Fractions",
        groupsLabel: "I’m working on",
        make: "Making", read: "Reading", compare: "Comparing", same: "Equal fractions",
        needOne: "Keep at least one activity.",
        groupTitle: p => p.label,
        suggest: p => `You’re doing well. Fancy trying “${p.label}”?`,
        addGroup: p => `Add “${p.label}”`,
        discover: "Free workshop",
        workshopHint: "Cut, colour, and watch the sign change!",
        gridHint: "Each square is a question. Tap one to see it again.",
        howTool: "The child cuts and colours before calculating. Making 6/8 when asked for 3/4 is accepted: it is the same amount.",
        cutInto: p => (p.n === 1 ? "Whole" : `${p.n} parts`),
        keysMake: "On a keyboard: ↑ ↓ to cut, → ← to colour, then Enter",
        keysSame: "On a keyboard: → ← to colour, then Enter",
        keysRead: "On a keyboard: 1, 2, 3 or 4",
        keysCompare: "On a keyboard: <, = or >",
        cut: "Cut", glue: "Stick back", cutFirst: "Cut into equal parts", thenColour: "Tap the parts to colour",
        part: p => `Part ${p.n} of ${p.total}`,
        check: "Check",
        askMake: "Cut, then colour", askRead: "How much is coloured?", askCompare: "Which sign?", askSame: "Colour the same amount",
        smaller: "smaller", equal: "equal", bigger: "bigger",
        coloured: p => `${p.n} out of ${p.d}`,
        bar: "Bar", disc: "Disc",
        tipParts: p => `At the bottom, how many equal parts we cut: ${p.d}. At the top, how many we colour: ${p.n}.`,
        tipSameParts: p => `The parts are the same size. Just compare ${p.a} and ${p.b}.`,
        tipSameCount: p => `The same number of parts on each side. But the more we cut, the smaller the parts: ${p.big} parts are smaller than ${p.small} parts.`,
        tipCommon: p => `Cut both into ${p.m}: we compare ${p.x}/${p.m} and ${p.y}/${p.m}.`,
        tipSame: p => `Cut each part into ${p.k}: ${p.n} × ${p.k} = ${p.result}, so ${p.n}/${p.d} = ${p.result}/${p.m}.`,
    },
};

export function tip({ kind, one: [n, d], two }, t) {
    if (kind === "make" || kind === "read") return t("tipParts", { n, d });
    const [n2, d2] = two;
    if (kind === "same") return t("tipSame", { n, d, k: d2 / d, result: n2, m: d2 });
    if (d === d2) return t("tipSameParts", { a: n, b: n2 });
    if (n === n2) return t("tipSameCount", { big: Math.max(d, d2), small: Math.min(d, d2) });
    const m = lcm(d, d2);
    return t("tipCommon", { m, x: (n * m) / d, y: (n2 * m) / d2 });
}

const picture = (kind, [n, d], t) => shape(kind, d, firstParts(n), t("coloured", { n, d }));
/** Alternates pictures, always the same one for a given question */
const kindOf = ({ one: [n, d] }) => ((n + d) % 2 ? "disc" : "bar");

/** A shape to cut (unless `fixed` parts) and to colour. `onChange` receives [coloured, parts] */
function cutter(kind, t, onChange, fixed) {
    let parts = fixed ?? 1;
    let filled = new Set();
    const holder = h("div", { class: "holder" });
    const label = h("span", { "aria-live": "polite" });
    const change = delta => {
        parts += delta;
        filled = new Set();
        draw();
    };
    const less = h("button", { type: "button", class: "key", onclick: () => change(-1) }, icon("glue"), h("span", {}, t("glue")));
    const more = h("button", { type: "button", class: "key snip", onclick: () => { change(1); replay(more); } }, icon("scissors"), h("span", {}, t("cut")));
    /** What to do now: cut, then colour. Leaves once the child has got it */
    const next = h("p", { class: "next-step" });
    const notify = () => {
        const cutting = parts === 1;
        next.replaceChildren(icon(cutting ? "scissors" : "brush"), t(cutting ? "cutFirst" : "thenColour"));
        next.classList.toggle("done", filled.size > 0);
        more.classList.toggle("wanted", cutting && !filled.size);
        onChange?.([filled.size, parts]);
    };
    const replay = element => {
        element.classList.remove("snipping");
        void element.offsetWidth; // starts the animation again
        element.classList.add("snipping");
    };
    function draw() {
        holder.replaceChildren(shape(kind, parts, filled, t("cutInto", { n: parts }), notify, (n, total) => t("part", { n, total })));
        label.textContent = t("cutInto", { n: parts });
        less.disabled = parts === 1;
        more.disabled = parts === MAX_PARTS;
        notify();
    }
    draw();
    return {
        element: h("div", { class: "cutter" }, holder, fixed ? null : h("div", { class: "cuts" }, less, label, more), next),
        get value() { return [filled.size, parts]; },
        /** One part more (1) or less (-1) */
        cut(delta) { if (!fixed && parts + delta >= 1 && parts + delta <= MAX_PARTS) change(delta); },
        /** Colour one more part (1), or one less (-1) */
        colour(delta) {
            const all = Array.from({ length: parts }, (_, i) => i);
            const part = delta > 0 ? all.find(i => !filled.has(i)) : all.findLast(i => filled.has(i));
            if (part === undefined) return;
            if (delta > 0) filled.add(part); else filled.delete(part);
            draw();
        },
    };
}

/** What replaces the number pad. Same functions as the number pad of game.js */
function input(onAnswer, t) {
    // a click must not take the focus: Enter would press the same button again
    const element = h("div", { class: "workbench", onmousedown: event => event.preventDefault() });
    let question;
    let heading;
    let board = null;
    const choose = (label, value, name, caption) => h("button", { type: "button", class: "key", "aria-label": name, onclick: () => onAnswer(value) }, label, caption && h("small", {}, caption));
    const submit = () => { if (board.value[0]) onAnswer(board.value); };
    const onKey = event => {
        if (event.ctrlKey || event.metaKey || event.altKey || element.inert || document.querySelector("dialog[open]")) return;
        const { key } = event;
        if (board) {
            if (key === "ArrowUp" || key === "+") board.cut(1);
            else if (key === "ArrowDown" || key === "-") board.cut(-1);
            else if (key === "ArrowRight") board.colour(1);
            else if (key === "ArrowLeft") board.colour(-1);
            else if (key === "Enter" && !event.repeat && !event.target.closest("button, a")) submit();
            else return;
        } else {
            const buttons = element.querySelectorAll(".choices button");
            const sign = question.fact.kind === "compare" ? "<=>".indexOf(key) : -1;
            const digit = Number(/^\d$/.test(key) ? key : event.code.match(/^Digit(\d)$/)?.[1]);
            const chosen = buttons[sign >= 0 ? sign : digit - 1];
            if (!chosen) return;
            chosen.click();
        }
        event.preventDefault();
    };
    document.addEventListener("keydown", onKey);

    return {
        element,
        hint: () => t({ make: "keysMake", same: "keysSame", read: "keysRead", compare: "keysCompare" }[question.fact.kind]),
        ask(next) {
            question = next;
            const { kind, one, two } = question.fact;
            board = null;
            if (kind === "make" || kind === "same") {
                board = cutter(kind === "same" ? "bar" : kindOf(question.fact), t, null, kind === "same" ? two[1] : undefined);
                element.replaceChildren(...[
                    kind === "same" && picture("bar", one, t),
                    board.element,
                    h("button", { type: "button", class: "key key-ok wide", onclick: submit }, t("check")),
                ].filter(Boolean));
            } else if (kind === "read") {
                element.replaceChildren(picture(kindOf(question.fact), one, t),
                    h("div", { class: "choices" }, choices(one).map(([n, d]) => choose(fraction(n, d), [n, d], `${n}/${d}`))));
            } else {
                element.replaceChildren(...[
                    // the drawings help at first, then the child does without
                    question.level < 2 && h("div", { class: "pair" }, picture("bar", one, t), picture("bar", two, t)),
                    h("div", { class: "choices three" }, ...[["<", -1, t("smaller")], ["=", 0, t("equal")], [">", 1, t("bigger")]].map(([sign, value, name]) => choose(sign, value, name, name))),
                ].filter(Boolean));
            }
            heading = {
                make: () => [h("span", { class: "ask" }, t("askMake")), fraction(...one)],
                read: () => [h("span", { class: "ask" }, t("askRead"))],
                compare: () => [h("span", { class: "ask" }, t("askCompare")), fraction(...one), h("output", { class: "answer sign" }, "?"), fraction(...two)],
                same: () => [h("span", { class: "ask" }, t("askSame")), fraction(...one), " = ", h("span", { class: "fraction" }, h("output", {}, "?"), h("span", {}, two[1]))],
            }[kind]();
            return heading;
        },
        lock(isLocked) { element.inert = isLocked; },
        mark() {},
        stop: () => document.removeEventListener("keydown", onKey),
    };
}

/** Two bars to cut and colour, compared live */
function workshop(t) {
    const line = h("p", { class: "sum small-sum", "aria-live": "polite" });
    const boards = [];
    let kind = "bar";
    const holder = h("div", { class: "boards" });
    const refresh = () => {
        if (boards.length < 2) return;
        const [one, two] = boards.map(board => board.value);
        line.replaceChildren(fraction(...one), ` ${SIGNS[compare(one, two)]} `, fraction(...two));
    };
    const draw = () => {
        boards.length = 0;
        boards.push(cutter(kind, t, refresh));
        boards.push(cutter(kind, t, refresh));
        holder.replaceChildren(...boards.map(board => board.element));
        refresh();
    };
    draw();
    return [
        h("p", {}, t("workshopHint")),
        h("div", { class: "chips wide" }, ["bar", "disc"].map(name => h("label", { class: "chip" },
            h("input", { type: "radio", name: "kind", checked: name === kind, onchange: () => { kind = name; draw(); } }), h("span", {}, t(name))))),
        h("section", { class: "center" }, line, holder),
    ];
}

export const tool = {
    subject: "maths",
    id: "fractions",
    strings,
    defaults: ["make", "read"],
    /** Where a child starts, by school year (CP = 1, CM2 = 5, 6e = 6) */
    start: { 1: ["make"], 2: ["make", "read"], 3: ["make", "read", "compare"], 4: ["read", "compare"], 5: ["compare", "same"], 6: ["compare", "same"] },
    order: Object.keys(GROUPS),
    groups: () => Object.keys(GROUPS),
    label: (id, t) => t(id),
    facts: id => GROUPS[id],
    challenge: false,
    question: (fact, level) => ({ fact, key: fact.key, level }),
    isRight({ fact: { kind, one, two } }, value) {
        if (kind === "compare") return value === compare(one, two);
        return compare(value, kind === "same" ? two : one) === 0;
    },
    input,
    solution({ fact: { kind, one, two } }) {
        const [first, second] = [one, two].map(f => f?.join("/"));
        return kind === "make" || kind === "read" ? first : `${first} ${SIGNS[compare(one, two)]} ${second}`;
    },
    visual({ fact }, t) {
        if (!fact.two) return h("figure", { class: "array" }, picture(kindOf(fact), fact.one, t));
        return h("figure", { class: "array pair" }, picture("bar", fact.one, t), picture("bar", fact.two, t));
    },
    tip: ({ fact }, t) => tip(fact, t),
    workshop,
    /** On paper: colour a shape, write a fraction or a sign */
    print({ fact: { kind, one, two } }, t) {
        const blank = d => shape(kindOf({ one }), d, new Set(), "");
        if (kind === "make") return [fraction(...one), blank(one[1])];
        if (kind === "read") return [picture(kindOf({ one }), one, t), " = ", h("span", { class: "fraction" }, h("span", {}, "…"), h("span", {}, "…"))];
        if (kind === "compare") return [fraction(...one), " … ", fraction(...two)];
        return [fraction(...one), " = ", h("span", { class: "fraction" }, h("span", {}, "…"), h("span", {}, two[1]))];
    },
};
