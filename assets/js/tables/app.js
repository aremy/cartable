import { h } from "../core/dom.js";
import { play } from "../core/sound.js";
import { AVATARS, createStore } from "../core/store.js";
import * as engine from "./engine.js";
import { IMAGES } from "./images.js";
import { translator } from "./strings.js";

const lang = document.documentElement.lang;
const t = translator(lang);
const app = document.querySelector("#app");
let browserStorage = null;
try { browserStorage = window.localStorage; } catch { /* blocked: the store copes with it */ }
const store = createStore(browserStorage);

/** Called when leaving a view: stops its timers and its keyboard listener */
let leave = () => {};

const range = n => Array.from({ length: n }, (_, i) => i + 1);
const pick = list => list[Math.floor(Math.random() * list.length)];
const today = () => {
    const d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-");
};
const sound = name => play(name, store.state.sound);
const go = view => { location.hash = view; };
const stickerCount = profile => Object.values(profile.facts).filter(f => f.level >= engine.STICKER_LEVEL).length;
const button = (label, onclick, kind = "") => h("button", { type: "button", class: `button ${kind}`, onclick }, label);

/* ---------- Shared pieces ---------- */

/** a rows of b dots, with a gap after 5 to count at a glance */
function dots(a, b) {
    const grid = h("div", { class: "dots", role: "img", "aria-label": t("rows", { a, b }) });
    grid.style.setProperty("--columns", b);
    grid.style.setProperty("--rows", a);
    for (const row of range(a)) {
        grid.append(h("div", { class: row === 6 ? "dots-row gap" : "dots-row" },
            range(b).map(column => h("i", { class: column === 6 ? "gap" : null }))));
    }
    return h("figure", { class: "array" }, grid, h("figcaption", {}, t("rows", { a, b })));
}

function sticker(level) {
    return h("span", { class: `sticker level-${level}`, "aria-hidden": "true" });
}

/** Number pad, that also listens to the physical keyboard. Returns the pad and its clear function */
function numberPad(output, onAnswer) {
    let typed = "";
    const refresh = () => { output.textContent = typed || "?"; };
    const press = digit => { if (typed.length < 3) { typed += digit; refresh(); } };
    const erase = () => { typed = typed.slice(0, -1); refresh(); };
    const submit = () => { if (typed) onAnswer(Number(typed)); };
    const key = (label, action, extra = {}) => h("button", { type: "button", class: "key", onclick: action, ...extra }, label);
    const onKey = event => {
        if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return;
        if (/^\d$/.test(event.key)) press(event.key);
        else if (event.key === "Backspace") erase();
        // Enter on a focused button already clicks it
        else if (event.key === "Enter" && !event.target.closest("button, a")) submit();
        else return;
        event.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    refresh();
    const pad = h("div", { class: "pad" },
        range(9).map(n => key(n, () => press(String(n)))),
        key("⌫", erase, { "aria-label": t("erase") }),
        key("0", () => press("0")),
        key(t("ok"), submit, { class: "key key-ok" }));
    return {
        pad,
        clear: () => { typed = ""; refresh(); },
        enable: on => pad.querySelectorAll("button").forEach(b => { b.disabled = !on; }),
        stop: () => document.removeEventListener("keydown", onKey),
    };
}

function questionLine(question, output) {
    const { a, b, missing } = question;
    return missing
        ? [`${a} × `, output, ` = ${a * b}`]
        : [`${a} × ${b} = `, output];
}

/** Modal dialog. `build` receives the function that closes it */
function openDialog(title, build, onClose = () => {}) {
    const dialog = h("dialog", { "aria-label": title });
    const close = () => dialog.close();
    dialog.append(h("h2", {}, title), ...[build(close)].flat());
    dialog.addEventListener("close", () => { dialog.remove(); onClose(); });
    document.body.append(dialog);
    dialog.showModal();
}

function confirmDialog(message, action, onYes) {
    openDialog(action, close => [
        h("p", {}, message),
        h("div", { class: "actions" },
            button(action, () => { close(); onYes(); }, "danger"),
            button(t("cancel"), close, "quiet")),
    ]);
}

function imageDialog(image, isNew) {
    openDialog(isNew ? t("newImage") : t("album"), close => [
        imageCard(image),
        h("p", { class: "center big" }, t("imageFact", { ...image, ...image[lang] })),
        h("div", { class: "actions" },
            isNew && button(t("seeAlbum"), () => { close(); go("album"); }),
            button(t("close"), close, "quiet")),
    ], () => { if (isNew) render(); });
}

const imageCard = image => {
    const card = h("div", { class: "picture" }, image.emoji);
    card.dataset.tint = image.product % 4;
    return card;
};

/** 10 merit points = 1 picture, chosen face down among three */
function exchangeDialog() {
    const profile = store.profile;
    const missing = engine.shuffle(IMAGES.filter(image => !profile.images.includes(image.id))).slice(0, 3);
    let chosen = null;
    openDialog(t("chooseCard"), close => h("div", { class: "cards" }, missing.map((image, i) =>
        h("button", { type: "button", class: "card-back", "aria-label": t("cardBack", { n: i + 1 }), onclick: () => {
            if (chosen) return;
            chosen = image;
            profile.points -= engine.CARD_PRICE;
            profile.images.push(image.id);
            store.save();
            sound("win");
            close();
        } }, "×"))), () => { if (chosen) imageDialog(chosen, true); });
}

function rewards(profile) {
    if (profile.images.length >= IMAGES.length) return null;
    return profile.points >= engine.CARD_PRICE
        ? button(t("exchange"), exchangeDialog, "reward")
        : h("p", {}, t("pointsLeft", { n: engine.CARD_PRICE - profile.points }));
}

function profileDialog() {
    openDialog(t("profiles"), close => [
        h("div", { class: "players" }, store.state.profiles.map(p =>
            h("div", { class: "player" },
                h("button", { type: "button", class: "player-pick", "aria-pressed": String(p === store.profile), onclick: () => {
                    store.state.current = p.id;
                    store.save();
                    close();
                    go("");
                    render();
                } }, h("span", { class: "avatar" }, p.avatar), p.name || t("player")),
                button(t("edit"), () => { close(); editProfile(p); }, "quiet small")))),
        h("div", { class: "actions" },
            store.state.profiles.length < 12 && button(t("addChild"), () => { close(); editProfile(null); }),
            button(t("close"), close, "quiet")),
    ]);
}

function editProfile(profile) {
    openDialog(profile ? t("edit") : t("addChild"), close => {
        const name = h("input", { id: "name", type: "text", maxlength: 20, autocomplete: "off", value: profile?.name ?? "" });
        const current = profile?.avatar ?? AVATARS.find(a => !store.state.profiles.some(p => p.avatar === a)) ?? AVATARS[0];
        const form = h("form", { onsubmit: event => {
            event.preventDefault();
            const avatar = form.elements.avatar.value;
            if (profile) Object.assign(profile, { name: name.value.trim(), avatar });
            else store.addProfile(name.value.trim(), avatar);
            store.save();
            close();
            render();
        } },
            h("label", { for: "name" }, t("childName")), name,
            h("fieldset", { class: "avatars" }, h("legend", {}, t("avatar")), AVATARS.map(a =>
                h("label", {}, h("input", { type: "radio", name: "avatar", value: a, checked: a === current }), h("span", {}, a)))),
            h("div", { class: "actions" },
                h("button", { type: "submit", class: "button" }, t("save")),
                button(t("cancel"), close, "quiet")));
        return form;
    });
}

/* ---------- Views ---------- */

function homeView() {
    const profile = store.profile;
    const isNew = profile.missions === 0;
    const suggested = engine.suggestTable(profile.facts, profile.tables, profile.max);
    const chips = range(profile.max).map(n => h("label", { class: "chip" },
        h("input", { type: "checkbox", value: n, checked: profile.tables.includes(n), onchange: event => {
            const box = event.target;
            if (!box.checked && profile.tables.length === 1) {
                box.checked = true;
                hint.textContent = t("needOne");
                return;
            }
            profile.tables = box.checked ? [...profile.tables, n].sort((a, b) => a - b) : profile.tables.filter(x => x !== n);
            hint.textContent = "";
            store.save();
        } }), h("span", {}, n)));
    const hint = h("p", { class: "hint", "aria-live": "polite" });
    const link = (view, title, detail) => h("a", { class: "tab", href: `#${view}` }, h("strong", {}, title), h("span", {}, detail));

    return [
        h("section", { class: "hero" },
            h("h1", { tabindex: -1 }, t("hello", profile)),
            isNew && h("p", {}, t("helloNew")),
            h("p", { class: "wallet" }, h("strong", {}, t("points", { n: profile.points })), h("strong", {}, t("stickers", { n: stickerCount(profile) })))),
        !store.persistent && h("p", { class: "note" }, t("noStorage")),
        h("fieldset", { class: "sheet" }, h("legend", {}, t("myTables")), h("div", { class: "chips" }, chips), hint,
            suggested && h("div", { class: "note" }, h("p", {}, t("suggest", { n: suggested })), button(t("addTable", { n: suggested }), () => {
                profile.tables = [...profile.tables, suggested].sort((a, b) => a - b);
                store.save();
                render();
            }, "small")),
            h("a", { class: "button start", href: "#mission" }, h("strong", {}, t("startMission")), h("span", {}, t("missionHint")))),
        profile.points >= engine.CARD_PRICE && rewards(profile),
        h("nav", { class: "tabs" },
            link("decouvrir", t("discover"), t("discoverHint")),
            link("defi", t("challenge"), t("challengeHint", { n: profile.record })),
            link("album", t("album"), t("albumHint", { n: profile.images.length, total: IMAGES.length }))),
        gridSection(profile),
        h("p", { class: "center" }, h("a", { href: "#parents" }, t("parents"))),
    ];
}

/** The multiplication table itself is the sticker collection */
function gridSection(profile) {
    const levels = t("levels");
    const table = h("table", { class: "grid" });
    table.append(h("thead", {}, h("tr", {}, h("th", { "aria-label": "×" }, "×"), range(profile.max).map(n => h("th", { scope: "col" }, n)))));
    table.append(h("tbody", {}, range(profile.max).map(a => h("tr", {}, h("th", { scope: "row" }, a), range(profile.max).map(b => {
        const level = engine.levelOf(profile.facts, engine.factKey(a, b));
        return h("td", {}, h("button", { type: "button", "aria-label": t("level", { a, b, level: levels[level] }), onclick: () => factDialog(a, b) }, sticker(level)));
    })))));
    return h("section", { class: "sheet" },
        h("h2", {}, t("grid")), h("p", {}, t("gridHint")), table,
        h("ul", { class: "legend" }, levels.map((label, level) => h("li", {}, sticker(level), label))));
}

function factDialog(a, b) {
    openDialog(`${a} × ${b} = ${a * b}`, close => [
        dots(a, b), h("p", { class: "tip" }, t.tip(engine.strategy(a, b))),
        h("div", { class: "actions" }, button(t("close"), close, "quiet")),
    ]);
}

function missionView(tables = store.profile.tables) {
    const profile = store.profile;
    const queue = engine.buildMission(profile.facts, tables, profile.max, Date.now());
    const stickersBefore = stickerCount(profile);
    const missed = new Map();
    let position = 0;
    let earned = 0;
    let locked = false;
    let timer;

    const output = h("output", { class: "answer", "aria-label": t("yourAnswer") });
    const line = h("h1", { class: "sum", tabindex: -1 });
    const count = h("p", { class: "visually-hidden", "aria-live": "polite" });
    const feedback = h("div", { class: "feedback", "aria-live": "assertive" });
    const progress = h("ol", { class: "progress", "aria-hidden": "true" }, range(engine.MISSION_LENGTH).map(() => h("li")));
    const pad = numberPad(output, answer);
    leave = () => { pad.stop(); clearTimeout(timer); };

    function ask() {
        locked = false;
        pad.enable(true);
        pad.clear();
        output.className = "answer";
        feedback.replaceChildren();
        line.replaceChildren(...questionLine(queue[position], output));
        count.textContent = t("question", { n: Math.min(earned + 1, engine.MISSION_LENGTH), total: engine.MISSION_LENGTH });
        progress.children[earned]?.classList.add("current");
    }

    function answer(value) {
        if (locked) return;
        locked = true;
        pad.enable(false);
        const question = queue[position];
        const isRight = value === question.answer;
        const isRetry = missed.has(question.key);
        // finding it again a minute later does not prove that it is known: only the first answer counts
        if (!isRetry) {
            profile.facts[question.key] = engine.review(profile.facts[question.key], isRight, Date.now());
        }
        output.classList.add(isRight ? "right" : "wrong");
        sound(isRight ? "right" : "wrong");

        if (isRight) {
            profile.points += 1;
            const day = today();
            if (!profile.days.includes(day)) profile.days.push(day);
            progress.children[earned].className = isRetry ? "done retried" : "done";
            earned += 1;
            feedback.replaceChildren(h("p", { class: "bravo" }, pick(t("bravo"))));
            timer = setTimeout(next, 900);
        } else {
            missed.set(question.key, question);
            queue.push(question);
            const { a, b } = question;
            const resume = button(t("understood"), next);
            feedback.replaceChildren(h("div", { class: "correction" },
                h("p", { class: "big" }, t("almost", { a, b, product: a * b })),
                dots(a, b),
                h("p", { class: "tip" }, t.tip(engine.strategy(a, b))),
                h("p", { class: "hint" }, t("again")),
                resume));
            resume.focus();
        }
        store.save();
    }

    function next() {
        position += 1;
        if (position < queue.length) {
            const hadFocus = feedback.contains(document.activeElement);
            ask();
            if (hadFocus) line.focus();
        } else finish();
    }

    function finish() {
        leave();
        leave = () => {};
        profile.missions += 1;
        store.save();
        navigator.storage?.persist?.().catch(() => {}); // asks the browser not to clean up our data
        sound("win");
        const newStickers = stickerCount(profile) - stickersBefore;
        show([
            h("section", { class: "sheet center result" },
                h("h1", { tabindex: -1 }, t("missionDone")),
                h("p", { class: "big" }, t("earned", { n: earned })),
                newStickers > 0 && h("p", { class: "big" }, sticker(engine.STICKER_LEVEL), " ", t("newStickers", { n: newStickers })),
                missed.size > 0 && h("div", {}, h("p", {}, t("toReview")), h("p", { class: "review" },
                    [...missed.values()].map(({ a, b }) => button(`${a} × ${b}`, () => factDialog(a, b), "quiet small")))),
                rewards(profile),
                h("div", { class: "actions" },
                    button(t("playAgain"), () => show(missionView(tables))),
                    h("a", { class: "button quiet", href: "#" }, t("home")))),
        ]);
    }

    ask();
    return h("section", { class: "play" }, progress, count, line, h("div", { class: "stage" }, pad.pad, feedback));
}

function challengeView() {
    const profile = store.profile;
    const start = h("section", { class: "sheet center result" },
        h("h1", { tabindex: -1 }, t("ready")),
        h("p", {}, t("readyHint")),
        profile.record > 0 && h("p", {}, t("record", { n: profile.record })),
        h("div", { class: "actions" }, button(t("go"), run)));

    function run() {
        const end = Date.now() + engine.CHALLENGE_SECONDS * 1000;
        let score = 0;
        let question;
        let locked = false;
        let pause;
        const output = h("output", { class: "answer", "aria-label": t("yourAnswer") });
        const line = h("h1", { class: "sum", tabindex: -1 });
        const clock = h("strong", { role: "timer" });
        const total = h("strong", {}, t("score", { n: 0 }));
        const bar = h("div", { class: "bar", "aria-hidden": "true" }, h("i"));
        const feedback = h("p", { class: "feedback", "aria-live": "assertive" });

        const ask = () => {
            locked = false;
            question = engine.pickChallengeQuestion(profile.facts, profile.tables, profile.max, question?.key);
            pad.clear();
            output.className = "answer";
            feedback.textContent = "";
            line.replaceChildren(...questionLine(question, output));
        };
        const pad = numberPad(output, value => {
            if (locked) return;
            const isRight = value === question.answer;
            sound(isRight ? "right" : "wrong");
            if (isRight) {
                score += 1;
                total.textContent = t("score", { n: score });
                ask();
                return;
            }
            locked = true;
            output.classList.add("wrong");
            feedback.textContent = `${question.a} × ${question.b} = ${question.answer}`;
            pause = setTimeout(ask, 1500);
        });
        const tick = () => {
            const left = Math.max(0, end - Date.now());
            clock.textContent = t("secondsLeft", { n: Math.ceil(left / 1000) });
            bar.firstChild.style.width = `${left / engine.CHALLENGE_SECONDS / 10}%`;
            if (left === 0) finish();
        };
        const interval = setInterval(tick, 200);
        leave = () => { pad.stop(); clearInterval(interval); clearTimeout(pause); };

        function finish() {
            leave();
            leave = () => {};
            const isRecord = score > profile.record;
            if (isRecord) {
                profile.record = score;
                profile.points += engine.RECORD_BONUS;
                store.save();
            }
            sound("win");
            show(h("section", { class: "sheet center result" },
                h("h1", { tabindex: -1 }, t("timeUp")),
                h("p", { class: "big" }, t("score", { n: score })),
                h("p", {}, isRecord ? t("newRecord", { n: engine.RECORD_BONUS }) : t("record", { n: profile.record })),
                rewards(profile),
                h("div", { class: "actions" },
                    button(t("playAgain"), run),
                    h("a", { class: "button quiet", href: "#" }, t("home")))));
        }

        ask();
        tick();
        show(h("section", { class: "play" }, h("p", { class: "wallet" }, clock, total), bar, line, h("div", { class: "stage" }, pad.pad, feedback)));
    }
    return start;
}

function discoverView() {
    const profile = store.profile;
    const stage = h("section", { class: "sheet discover" });
    let current = profile.tables[0];

    const draw = (n, b) => {
        const show = factor => {
            detail.replaceChildren(
                h("p", { class: "sum small-sum" }, `${n} × ${factor} = ${n * factor}`),
                dots(n, factor),
                h("p", { class: "tip" }, t.tip(engine.strategy(n, factor))));
            lines.querySelectorAll("button").forEach((line, i) => line.setAttribute("aria-pressed", String(i + 1 === factor)));
        };
        const detail = h("div", { class: "detail", "aria-live": "polite" });
        const lines = h("ol", { class: "lines" }, range(profile.max).map(factor =>
            h("li", {}, h("button", { type: "button", onclick: () => show(factor) }, `${n} × ${factor} = ${n * factor}`))));
        stage.replaceChildren(h("h2", {}, t("tableOf", { n })), h("div", { class: "columns" }, lines, detail),
            h("div", { class: "actions" }, button(t("train", { n }), () => trainOn(n))));
        show(b);
    };
    const trainOn = n => { leave(); show(missionView([n])); };

    draw(current, 2);
    return [
        h("h1", { tabindex: -1 }, t("discover")),
        h("fieldset", { class: "plain" }, h("legend", {}, t("chooseTable")), h("div", { class: "chips" }, range(profile.max).map(n =>
            h("label", { class: "chip" }, h("input", { type: "radio", name: "table", value: n, checked: n === current, onchange: () => { current = n; draw(n, 2); } }), h("span", {}, n))))),
        stage,
    ];
}

function albumView() {
    const profile = store.profile;
    return [
        h("h1", { tabindex: -1 }, t("album")),
        h("p", { class: "wallet" }, h("strong", {}, t("albumHint", { n: profile.images.length, total: IMAGES.length })), h("strong", {}, t("points", { n: profile.points }))),
        profile.missions === 0 && !profile.images.length && profile.points < engine.CARD_PRICE ? h("p", {}, t("albumEmpty")) : rewards(profile),
        h("ul", { class: "album" }, IMAGES.map((image, i) => h("li", {}, profile.images.includes(image.id)
            ? h("button", { type: "button", "aria-label": t("imageFact", { ...image, ...image[lang] }), onclick: () => imageDialog(image, false) }, imageCard(image))
            : h("div", { class: "picture locked", role: "img", "aria-label": t("lockedImage", { n: i + 1 }) }, i + 1)))),
    ];
}

function parentsView() {
    const status = h("p", { class: "hint", role: "status" });
    const file = h("input", { type: "file", accept: "application/json,.json", hidden: true, onchange: async () => {
        const text = await file.files[0]?.text();
        file.value = "";
        if (text === undefined) return;
        confirmDialog(t("restoreConfirm"), t("restore"), () => {
            const done = store.import(text);
            if (done) render();
            app.querySelector("[role=status]").textContent = t(done ? "restored" : "badFile");
        });
    } });
    const backup = () => {
        const url = URL.createObjectURL(new Blob([store.export()], { type: "application/json" }));
        h("a", { href: url, download: `cartable-${today()}.json` }).click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
    };
    const toggle = (label, checked, onchange) => h("label", { class: "toggle" }, h("input", { type: "checkbox", checked, onchange }), label);

    return [
        h("h1", { tabindex: -1 }, t("parents")),
        !store.persistent && h("p", { class: "note" }, t("noStorage")),
        h("section", { class: "sheet" }, h("h2", {}, t("howTitle")), h("ul", {}, t("how").map(line => h("li", {}, line)))),
        h("section", { class: "sheet" }, h("h2", {}, t("settings")),
            toggle(t("sound"), store.state.sound, event => { store.state.sound = event.target.checked; store.save(); sound("right"); }),
            store.state.profiles.map(p => h("div", { class: "child" },
                h("p", {}, `${p.avatar} `, h("strong", {}, p.name || t("player")), h("br"), t("summary", { missions: p.missions, days: p.days.length })),
                toggle(t("upTo12", p), p.max === 12, event => {
                    p.max = event.target.checked ? 12 : 10;
                    p.tables = p.tables.filter(n => n <= p.max);
                    if (!p.tables.length) p.tables = [2, 5, 10];
                    store.save();
                }),
                button(t("remove", p), () => confirmDialog(t("removeConfirm", p), t("remove", p), () => { store.removeProfile(p.id); render(); }), "danger small")))),
        h("section", { class: "sheet" }, h("h2", {}, t("privacyTitle")), h("p", {}, t("privacy")),
            h("div", { class: "actions start-aligned" }, button(t("backup"), backup), button(t("restore"), () => file.click(), "quiet"), file), status),
        h("section", { class: "sheet" }, h("h2", {}, t("installTitle")), h("p", {}, t("install"))),
    ];
}

const VIEWS = { "": homeView, mission: missionView, defi: challengeView, decouvrir: discoverView, album: albumView, parents: parentsView };

function show(content) {
    app.replaceChildren(...[content].flat().filter(Boolean));
    window.scrollTo(0, 0);
    app.querySelector("h1")?.focus({ preventScroll: true });
}

function render() {
    leave();
    leave = () => {};
    const view = location.hash.slice(1);
    const { avatar, name } = store.profile;
    document.querySelector("#player").replaceChildren(h("span", { class: "avatar" }, avatar), h("span", { class: "player-name" }, name || t("whoPlays")));
    document.querySelector("#back").hidden = !(view in VIEWS) || view === "";
    show((VIEWS[view] ?? homeView)());
}

document.querySelector("#player").addEventListener("click", profileDialog);
addEventListener("hashchange", () => {
    document.querySelectorAll("dialog[open]").forEach(dialog => dialog.close());
    render();
});
// Another tab changed the progress: take it, unless a game is running here
addEventListener("storage", event => {
    if (event.key !== "cartable" || document.querySelector(".play")) return;
    store.load();
    render();
});
store.save(); // tells at once whether this browser can remember anything
render();
