import { h, svg } from "./dom.js";

/** a rows of b dots, with a gap after 5 to count at a glance */
export function dots(a, b, label) {
    const grid = h("div", { class: "dots", role: "img", "aria-label": label });
    grid.style.setProperty("--columns", b);
    grid.style.setProperty("--rows", a);
    for (let row = 1; row <= a; row++) {
        grid.append(h("div", { class: row === 6 ? "dots-row gap" : "dots-row" },
            Array.from({ length: b }, (_, i) => h("i", { class: i === 5 ? "gap" : null }))));
    }
    return h("figure", { class: "array" }, grid, h("figcaption", {}, label));
}

/** Boxes of 10: `first` full counters, then `second` in another colour, or crossed out */
export function tenFrames(first, second, label, taken = false) {
    const total = first + second;
    const cells = Array.from({ length: Math.max(10, Math.ceil(total / 10) * 10) }, (_, i) =>
        h("i", { class: i < first ? "first" : i < total ? (taken ? "taken" : "second") : null }));
    const frames = [];
    for (let i = 0; i < cells.length; i += 10) frames.push(h("div", { class: "frame" }, cells.slice(i, i + 10)));
    return h("figure", { class: "array" }, h("div", { class: "frames", role: "img", "aria-label": label }, frames), h("figcaption", {}, label));
}

/** Jumps on the number line, forwards or backwards */
export function numberLine(steps, label) {
    const low = Math.min(...steps);
    const high = Math.max(...steps);
    const x = n => 24 + ((n - low) / (high - low)) * 252;
    const root = svg("svg", { viewBox: "0 0 300 96", class: "line", role: "img", "aria-label": label },
        svg("path", { d: "M6 62H294", class: "axis" }));
    for (let i = 1; i < steps.length; i++) {
        const [from, to] = [steps[i - 1], steps[i]];
        const middle = (x(from) + x(to)) / 2;
        root.append(
            svg("path", { d: `M${x(from)} 58Q${middle} 14 ${x(to)} 58`, class: "jump" }),
            svg("text", { x: middle, y: 24 }, `${to > from ? "+" : "−"}${Math.abs(to - from)}`));
    }
    // two stops very close to each other: write one of the numbers lower
    steps.forEach((n, i) => root.append(
        svg("circle", { cx: x(n), cy: 62, r: 5 }),
        svg("text", { x: x(n), y: i === 1 && steps.length === 3 && steps.some(s => s !== n && Math.abs(x(s) - x(n)) < 26) ? 94 : 82, class: "stop" }, n)));
    return h("figure", { class: "array" }, root, h("figcaption", {}, label));
}

/** Stacked fraction */
export const fraction = (n, d) => h("span", { class: "fraction", role: "img", "aria-label": `${n}/${d}` }, h("span", {}, n), h("span", {}, d));

function slice(i, parts) {
    if (parts === 1) return "M50 4A46 46 0 1 1 49.99 4Z";
    const point = k => {
        const angle = (k / parts) * 2 * Math.PI;
        return `${(50 + 46 * Math.sin(angle)).toFixed(2)} ${(50 - 46 * Math.cos(angle)).toFixed(2)}`;
    };
    return `M50 50L${point(i)}A46 46 0 0 1 ${point(i + 1)}Z`;
}

/**
 * A disc or a bar cut in equal parts. `filled` is a Set of coloured parts.
 * With `onToggle`, each part becomes a button to colour.
 */
export function shape(kind, parts, filled, label, onToggle, partLabel) {
    const root = svg("svg", { viewBox: kind === "disc" ? "0 0 100 100" : "0 0 240 44", class: `shape ${kind === "bar" ? "strip" : kind}`, role: onToggle ? "group" : "img", "aria-label": label });
    for (let i = 0; i < parts; i++) {
        const width = 236 / parts;
        const part = kind === "disc"
            ? svg("path", { d: slice(i, parts) })
            : svg("rect", { x: 2 + i * width, y: 2, width, height: 40 });
        part.classList.toggle("on", filled.has(i));
        if (onToggle) {
            const toggle = () => {
                if (filled.has(i)) filled.delete(i); else filled.add(i);
                part.classList.toggle("on", filled.has(i));
                part.setAttribute("aria-checked", String(filled.has(i)));
                onToggle();
            };
            part.setAttribute("role", "checkbox");
            part.setAttribute("tabindex", "0");
            part.setAttribute("aria-checked", String(filled.has(i)));
            part.setAttribute("aria-label", partLabel(i + 1, parts));
            part.addEventListener("click", toggle);
            part.addEventListener("keydown", event => {
                if (event.key !== " ") return; // Enter validates the answer
                event.preventDefault();
                toggle();
            });
        }
        root.append(part);
    }
    return root;
}

/** The first n parts coloured */
export const firstParts = n => new Set(Array.from({ length: n }, (_, i) => i));
