/**
 * The three ways of answering in the English games: choose, put words in order, write with letters.
 * It replaces the number pad: same functions as the one of game.js.
 *
 * A question has: kind ("choice", "order" or "spell"), ask (the instruction), prompt, answer, options or
 * tiles, and `spoken`, the English to say. `aloud` says it with the question, otherwise after the answer.
 * prompt: { text, lang, picture, gap: [before, after], caption, listen }
 */
import { h } from "./dom.js";
import { icon, picture } from "./pictures.js";
import { say, silence } from "./voice.js";

/** A drawing, or a number written in digits */
export const drawing = (name, size) => (/^\d+$/.test(name) ? h("span", { class: "digits" }, name) : picture(name, size));

export const speaker = (text, label, big = false) => h("button", {
    type: "button", class: big ? "speaker big" : "speaker", "aria-label": label,
    onmousedown: event => event.preventDefault(), onclick: () => say(text),
}, icon("speaker"));

export function quizInput(onAnswer, t, soundOn) {
    // a click must not take the focus: Enter would press the same button again
    const element = h("div", { class: "workbench quiz", onmousedown: event => event.preventDefault() });
    let question;
    let gap = null;
    let pressed = null;
    let board = null;

    function choices() {
        const drawn = question.options.some(option => option.picture);
        const long = !drawn && question.options.some(option => option.text.length > 13);
        return h("div", { class: `options ${long ? "long" : ""}` }, question.options.map(option => {
            const button = h("button", { type: "button", class: "key", onclick: () => { pressed = button; onAnswer(option.value); } },
                option.picture && drawing(option.picture, 56), h("span", { lang: option.lang }, option.text));
            button.dataset.value = option.value;
            return button;
        }));
    }

    /** Tiles to tap one after the other: words of a sentence or letters of a word */
    function tiles() {
        const spell = question.kind === "spell";
        const between = spell ? "" : " ";
        const chosen = [];
        const line = h("div", { class: spell ? "built letters" : "built", role: "group", "aria-label": t("yourAnswer"), lang: "en" });
        const check = h("button", { type: "button", class: "key key-ok wide", onclick: () => submit() }, t("check"));
        const bank = question.tiles.map((text, i) => h("button", { type: "button", class: "key tile-key", lang: "en", onclick: () => add(i) }, text));
        const draw = () => {
            line.replaceChildren(...chosen.map((tile, place) => h("button", { type: "button", class: "key tile-key", onclick: () => { chosen.splice(place, 1); draw(); } }, question.tiles[tile])),
                ...(spell ? Array.from({ length: Math.max(0, question.answer.length - chosen.length) }, () => h("i")) : []));
            bank.forEach((button, i) => { button.disabled = chosen.includes(i); });
            check.disabled = !chosen.length;
        };
        const add = i => {
            if (chosen.includes(i) || (spell && chosen.length >= question.answer.length)) return;
            chosen.push(i);
            draw();
        };
        const submit = () => { if (chosen.length) onAnswer(chosen.map(i => question.tiles[i]).join(between)); };
        draw();
        return {
            line,
            nodes: [line, h("div", { class: spell ? "bank letters" : "bank", role: "group", "aria-label": t("tiles") }, bank), check],
            submit,
            erase() { chosen.pop(); draw(); },
            type(key) {
                const i = spell
                    ? question.tiles.findIndex((text, n) => !chosen.includes(n) && text.toLowerCase() === key.toLowerCase())
                    : Number(key) - 1;
                if (!question.tiles[i]) return false;
                add(i);
                return true;
            },
        };
    }

    const onKey = event => {
        if (event.ctrlKey || event.metaKey || event.altKey || element.inert || document.querySelector("dialog[open]")) return;
        const key = event.key;
        const digit = /^\d$/.test(key) ? key : event.code.match(/^Digit(\d)$/)?.[1];
        if (board) {
            if (key === "Backspace") board.erase();
            else if (key === "Enter" && !event.repeat && !event.target.closest("button, a")) board.submit();
            else if (!board.type(question.kind === "spell" ? key : digit ?? "")) return;
        } else {
            const button = element.querySelectorAll(".options button")[digit - 1];
            if (!button) return;
            button.click();
        }
        event.preventDefault();
    };
    document.addEventListener("keydown", onKey);

    return {
        element,
        hint: () => t({ choice: "keysChoice", order: "keysOrder", spell: "keysSpell" }[question.kind]),
        ask(next) {
            question = next;
            pressed = null;
            const { prompt, kind, spoken } = question;
            board = kind === "choice" ? null : tiles();
            element.replaceChildren(...(board ? board.nodes : [choices()]));
            gap = prompt.gap ? h("output", { class: "answer" }, "?") : null;
            const written = h("span", { class: "asked", lang: prompt.lang }, prompt.gap ? [prompt.gap[0], gap, prompt.gap[1]] : prompt.text);
            written.hidden = Boolean(prompt.listen);
            const missing = h("span", { class: "ask", hidden: true }, t("noVoice"));
            if (prompt.listen || (question.aloud && soundOn())) {
                say(spoken).then(done => {
                    // no recording at hand (offline): what cannot be heard is written
                    if (!done && prompt.listen && question === next) { written.hidden = false; missing.hidden = false; }
                });
            }
            return [h("span", { class: `prompt ${(prompt.text ?? prompt.gap?.join("") ?? "").length > 13 ? "long" : ""}` },
                h("span", { class: "ask" }, t(question.ask)),
                prompt.picture && drawing(prompt.picture, 96),
                prompt.caption && h("span", { class: "meaning" }, prompt.caption),
                written, missing,
                question.aloud && speaker(spoken, t("listenAgain"), prompt.listen))];
        },
        lock(isLocked) { element.inert = isLocked; },
        mark(right) {
            pressed?.classList.add(right ? "right" : "wrong");
            if (gap && pressed) {
                gap.textContent = pressed.textContent;
                gap.className = `answer ${right ? "right" : "wrong"}`;
            }
            board?.line.classList.add(right ? "right" : "wrong");
            // just heard with the question: no need to say it twice
            return soundOn() && !(right && question.aloud) ? say(question.spoken) : null;
        },
        stop() {
            silence();
            document.removeEventListener("keydown", onKey);
        },
    };
}
