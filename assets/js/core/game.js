/**
 * The screens, shared by every tool: missions, challenge, stickers, album, worksheet, parents.
 * A tool (see assets/js/tools) says what there is to learn, how to ask it and how to explain it.
 */
import { h } from "./dom.js";
import { play } from "./sound.js";
import { AVATARS, createStore, newProgress } from "./store.js";
import * as engine from "./engine.js";
import { IMAGES } from "./images.js";
import { translator } from "./strings.js";

export function start(tool) {
const lang = document.documentElement.lang;
const t = translator(lang, tool);
const app = document.querySelector("#app");
let browserStorage = null;
try { browserStorage = window.localStorage; } catch { /* blocked: the store copes with it */ }
const store = createStore(browserStorage);

/** Called when leaving a view: stops its timers and its keyboard listener */
let leave = () => {};

const pick = list => list[Math.floor(Math.random() * list.length)];
const today = () => {
    const d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-");
};
const sound = name => play(name, store.state.sound);
const go = view => { location.hash = view; };
const stickerCount = () => Object.values(progress().facts).filter(f => f.level >= engine.STICKER_LEVEL).length;

/** What the current child has done with this tool. Groups that no longer exist are dropped */
function progress(profile = store.profile) {
    const mine = profile.tools[tool.id] ??= newProgress();
    const available = tool.groups(profile);
    mine.groups = mine.groups.filter(id => available.includes(id));
    if (!mine.groups.length) mine.groups = [...tool.defaults];
    return mine;
}
const groupLabel = id => tool.label(id, t);
const factsOf = groups => engine.factsOf(tool, groups, store.profile);
const ask = fact => tool.question(fact, engine.levelOf(progress().facts, fact.key));
/** The plain question, not turned round: to explain or to list it */
const plain = fact => tool.question(fact, 0, () => 0.9);
const isRight = (question, value) => (tool.isRight ? tool.isRight(question, value) : value === question.answer);
const chipClass = tool.groups({ max: 10 }).every(id => groupLabel(id).length < 3) ? "chips" : "chips wide";

const button = (label, onclick, kind = "") => h("button", { type: "button", class: `button ${kind}`, onclick }, label);

/* ---------- Shared pieces ---------- */

function sticker(level) {
    return h("span", { class: `sticker level-${level}`, "aria-hidden": "true" });
}

/**
 * Number pad, that also listens to the physical keyboard. Like any input of a tool:
 * ask(question) returns what to write in the heading, lock() forbids answering, mark() shows the result
 */
function numberPad(onAnswer) {
    let typed = "";
    const output = h("output", { class: "answer", "aria-label": t("yourAnswer") });
    const refresh = () => { output.textContent = typed || "?"; };
    const press = digit => { if (typed.length < 3) { typed += digit; refresh(); } };
    const erase = () => { typed = typed.slice(0, -1); refresh(); };
    const submit = () => { if (typed) onAnswer(Number(typed)); };
    const key = (label, action, extra = {}) => h("button", { type: "button", class: "key", onclick: action, ...extra }, label);
    const onKey = event => {
        if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return;
        if (element.classList.contains("locked")) return;
        if (/^\d$/.test(event.key)) press(event.key);
        else if (event.key === "Backspace") erase();
        // Enter on a focused button already clicks it
        else if (event.key === "Enter" && !event.target.closest("button, a")) submit();
        else return;
        event.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    const element = h("div", { class: "pad" },
        [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => key(n, () => press(String(n)))),
        key("⌫", erase, { "aria-label": t("erase") }),
        key("0", () => press("0")),
        key(t("ok"), submit, { class: "key key-ok" }));
    return {
        element,
        ask(question) {
            typed = "";
            refresh();
            output.className = "answer";
            const [before, after] = tool.line(question);
            return [before, output, after];
        },
        lock(isLocked) {
            element.classList.toggle("locked", isLocked);
            element.querySelectorAll("button").forEach(b => { b.disabled = isLocked; });
        },
        mark: right => output.classList.add(right ? "right" : "wrong"),
        stop: () => document.removeEventListener("keydown", onKey),
    };
}
const createInput = onAnswer => (tool.input ? tool.input(onAnswer, t) : numberPad(onAnswer));

const explain = question => [tool.visual(question, t), h("p", { class: "tip" }, tool.tip(question, t))];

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
    const mine = progress();
    const suggested = engine.suggestGroup(tool, mine.facts, mine.groups, profile);
    const available = tool.groups(profile);
    const inOrder = groups => available.filter(id => groups.includes(id));
    const hint = h("p", { class: "hint", "aria-live": "polite" });
    const chips = available.map(id => h("label", { class: "chip" },
        h("input", { type: "checkbox", value: id, checked: mine.groups.includes(id), onchange: event => {
            const box = event.target;
            if (!box.checked && mine.groups.length === 1) {
                box.checked = true;
                hint.textContent = t("needOne");
                return;
            }
            mine.groups = inOrder(box.checked ? [...mine.groups, id] : mine.groups.filter(other => other !== id));
            hint.textContent = "";
            store.save();
        } }), h("span", {}, groupLabel(id))));
    const link = (view, title, detail) => h("a", { class: "tab", href: `#${view}` }, h("strong", {}, title), h("span", {}, detail));

    return [
        h("section", { class: "hero" },
            h("h1", { tabindex: -1 }, t("title")),
            h("p", {}, profile.missions === 0 ? t("helloNew") : t("hello", profile)),
            h("p", { class: "wallet" }, h("strong", {}, t("points", { n: profile.points })), h("strong", {}, t("stickers", { n: stickerCount() })))),
        !store.persistent && h("p", { class: "note" }, t("noStorage")),
        h("fieldset", { class: "sheet" }, h("legend", {}, t("groupsLabel")), h("div", { class: chipClass }, chips), hint,
            suggested && h("div", { class: "note" }, h("p", {}, t("suggest", { label: groupLabel(suggested) })), button(t("addGroup", { label: groupLabel(suggested) }), () => {
                mine.groups = inOrder([...mine.groups, suggested]);
                store.save();
                render();
            }, "small")),
            h("a", { class: "button start", href: "#mission" }, h("strong", {}, t("startMission")), h("span", {}, t("missionHint")))),
        profile.points >= engine.CARD_PRICE && rewards(profile),
        h("nav", { class: "tabs" },
            link("decouvrir", t("discover"), t("discoverHint")),
            tool.challenge !== false && link("defi", t("challenge"), t("challengeHint", { n: mine.record })),
            link("album", t("album"), t("albumHint", { n: profile.images.length, total: IMAGES.length })),
            link("fiche", t("worksheet"), t("worksheetHint"))),
        stickersSection(),
        h("p", { class: "center" }, h("a", { href: "#parents" }, t("parents"))),
    ];
}

/** Everything there is to learn, with the stickers earned: a grid for the times tables, lists otherwise */
function stickersSection() {
    const profile = store.profile;
    const { facts } = progress();
    const levels = t("levels");
    const cell = fact => {
        const question = plain(fact);
        const level = engine.levelOf(facts, fact.key);
        return h("button", { type: "button", "aria-label": t("level", { name: tool.solution(question), level: levels[level] }), onclick: () => factDialog(question) }, sticker(level));
    };
    let content;
    if (tool.grid) {
        const { size, sign, fact } = tool.grid(profile);
        const numbers = Array.from({ length: size }, (_, i) => i + 1);
        content = h("table", { class: "grid" },
            h("thead", {}, h("tr", {}, h("th", { "aria-label": sign }, sign), numbers.map(n => h("th", { scope: "col" }, n)))),
            h("tbody", {}, numbers.map(a => h("tr", {}, h("th", { scope: "row" }, a), numbers.map(b => h("td", {}, cell(fact(a, b))))))));
    } else {
        content = h("div", { class: "series" }, tool.groups(profile).map(id => {
            const items = tool.facts(id, profile);
            const list = h("ul", { class: items.length <= 12 ? "cells row" : "cells" }, items.map(fact => h("li", {}, cell(fact))));
            list.style.setProperty("--count", items.length);
            return h("div", {}, h("h3", {}, t("groupTitle", { label: groupLabel(id) })), list);
        }));
    }
    return h("section", { class: "sheet" },
        h("h2", {}, t("grid")), h("p", {}, t("gridHint")), content,
        h("ul", { class: "legend" }, levels.map((label, level) => h("li", {}, sticker(level), label))));
}

function factDialog(question) {
    openDialog(tool.solution(question), close => [
        ...explain(question),
        h("div", { class: "actions" }, button(t("close"), close, "quiet")),
    ]);
}

function missionView(groups = progress().groups) {
    const profile = store.profile;
    const mine = progress();
    const queue = engine.buildMission(mine.facts, factsOf(groups), Date.now()).map(ask);
    const length = queue.length;
    const stickersBefore = stickerCount();
    const missed = new Map();
    let position = 0;
    let earned = 0;
    let locked = false;
    let timer;

    const line = h("h1", { class: "sum", tabindex: -1 });
    const count = h("p", { class: "visually-hidden", "aria-live": "polite" });
    const feedback = h("div", { class: "feedback", "aria-live": "assertive" });
    const steps = h("ol", { class: "progress", "aria-hidden": "true" }, queue.map(() => h("li")));
    const input = createInput(answer);
    leave = () => { input.stop(); clearTimeout(timer); };

    function next() {
        const hadFocus = feedback.contains(document.activeElement);
        if (position >= queue.length) { finish(); return; }
        locked = false;
        feedback.replaceChildren();
        line.replaceChildren(...input.ask(queue[position]));
        input.lock(false);
        count.textContent = t("question", { n: Math.min(earned + 1, length), total: length });
        steps.children[earned]?.classList.add("current");
        if (hadFocus) line.focus();
    }

    function answer(value) {
        if (locked) return;
        locked = true;
        input.lock(true);
        const question = queue[position];
        const right = isRight(question, value);
        const isRetry = missed.has(question.key);
        // finding it again a minute later does not prove that it is known: only the first answer counts
        if (!isRetry) mine.facts[question.key] = engine.review(mine.facts[question.key], right, Date.now());
        input.mark(right);
        sound(right ? "right" : "wrong");
        position += 1;

        if (right) {
            profile.points += 1;
            const day = today();
            if (!profile.days.includes(day)) profile.days.push(day);
            steps.children[earned].className = isRetry ? "done retried" : "done";
            earned += 1;
            feedback.replaceChildren(h("p", { class: "bravo" }, pick(t("bravo"))));
            timer = setTimeout(next, 900);
        } else {
            missed.set(question.key, question);
            queue.push(question);
            const resume = button(t("understood"), next);
            feedback.replaceChildren(h("div", { class: "correction" },
                h("p", { class: "big" }, t("almost", { solution: tool.solution(question) })),
                ...explain(question),
                h("p", { class: "hint" }, t("again")),
                resume));
            resume.focus();
        }
        store.save();
    }

    function finish() {
        leave();
        leave = () => {};
        profile.missions += 1;
        store.save();
        navigator.storage?.persist?.().catch(() => {}); // asks the browser not to clean up our data
        sound("win");
        const newStickers = stickerCount() - stickersBefore;
        show([
            h("section", { class: "sheet center result" },
                h("h1", { tabindex: -1 }, t("missionDone")),
                h("p", { class: "big" }, t("earned", { n: earned })),
                newStickers > 0 && h("p", { class: "big" }, sticker(engine.STICKER_LEVEL), " ", t("newStickers", { n: newStickers })),
                missed.size > 0 && h("div", {}, h("p", {}, t("toReview")), h("p", { class: "review" },
                    [...missed.values()].map(question => button(tool.solution(question), () => factDialog(question), "quiet small")))),
                rewards(profile),
                h("div", { class: "actions" },
                    button(t("playAgain"), () => show(missionView(groups))),
                    h("a", { class: "button quiet", href: "#" }, t("home")))),
        ]);
    }

    next();
    return h("section", { class: "play" }, steps, count, line, h("div", { class: "stage" }, input.element, feedback));
}

function challengeView() {
    if (tool.challenge === false) return homeView();
    const profile = store.profile;
    const mine = progress();
    const start = h("section", { class: "sheet center result" },
        h("h1", { tabindex: -1 }, t("ready")),
        h("p", {}, t("readyHint")),
        mine.record > 0 && h("p", {}, t("record", { n: mine.record })),
        h("div", { class: "actions" }, button(t("go"), run)));

    function run() {
        const end = Date.now() + engine.CHALLENGE_SECONDS * 1000;
        let score = 0;
        let question;
        let locked = false;
        let pause;
        const line = h("h1", { class: "sum", tabindex: -1 });
        const clock = h("strong", { role: "timer" });
        const total = h("strong", {}, t("score", { n: 0 }));
        const bar = h("div", { class: "time-left", "aria-hidden": "true" }, h("i"));
        const feedback = h("p", { class: "feedback", "aria-live": "assertive" });

        const pool = factsOf(mine.groups);
        const next = () => {
            locked = false;
            question = tool.question(engine.pickChallengeFact(mine.facts, pool, question?.key), 0);
            feedback.textContent = "";
            line.replaceChildren(...input.ask(question));
        };
        const input = createInput(value => {
            if (locked) return;
            const right = isRight(question, value);
            sound(right ? "right" : "wrong");
            if (right) {
                score += 1;
                total.textContent = t("score", { n: score });
                next();
                return;
            }
            locked = true;
            input.mark(false);
            feedback.textContent = tool.solution(question);
            pause = setTimeout(next, 1500);
        });
        const tick = () => {
            const left = Math.max(0, end - Date.now());
            clock.textContent = t("secondsLeft", { n: Math.ceil(left / 1000) });
            bar.firstChild.style.width = `${left / engine.CHALLENGE_SECONDS / 10}%`;
            if (left === 0) finish();
        };
        const interval = setInterval(tick, 200);
        leave = () => { input.stop(); clearInterval(interval); clearTimeout(pause); };

        function finish() {
            leave();
            leave = () => {};
            const isRecord = score > mine.record;
            if (isRecord) {
                mine.record = score;
                profile.points += engine.RECORD_BONUS;
                store.save();
            }
            sound("win");
            show(h("section", { class: "sheet center result" },
                h("h1", { tabindex: -1 }, t("timeUp")),
                h("p", { class: "big" }, t("score", { n: score })),
                h("p", {}, isRecord ? t("newRecord", { n: engine.RECORD_BONUS }) : t("record", { n: mine.record })),
                rewards(profile),
                h("div", { class: "actions" },
                    button(t("playAgain"), run),
                    h("a", { class: "button quiet", href: "#" }, t("home")))));
        }

        next();
        tick();
        show(h("section", { class: "play" }, h("p", { class: "wallet" }, clock, total), bar, line, h("div", { class: "stage" }, input.element, feedback)));
    }
    return start;
}

function discoverView() {
    if (tool.workshop) return [h("h1", { tabindex: -1 }, t("discover")), ...tool.workshop(t)];
    const stage = h("section", { class: "sheet discover" });

    const draw = id => {
        const questions = tool.facts(id, store.profile).map(plain);
        const detail = h("div", { class: tool.tall ? "detail tall" : "detail", "aria-live": "polite" });
        const lines = h("ol", { class: "lines" }, questions.map(question =>
            h("li", {}, h("button", { type: "button", onclick: () => open(question) }, tool.solution(question)))));
        const open = question => {
            detail.replaceChildren(h("p", { class: "sum small-sum" }, tool.solution(question)), ...explain(question));
            lines.querySelectorAll("button").forEach((line, i) => line.setAttribute("aria-pressed", String(questions[i] === question)));
        };
        const label = groupLabel(id);
        stage.replaceChildren(h("h2", {}, t("groupTitle", { label })), h("div", { class: "columns" }, detail, lines),
            h("div", { class: "actions" }, button(t("train", { label }), () => { leave(); show(missionView([id])); })));
        open(questions[1]);
    };
    const [current] = progress().groups;
    draw(current);
    return [
        h("h1", { tabindex: -1 }, t("discover")),
        h("fieldset", { class: "plain" }, h("legend", {}, t("chooseGroup")), h("div", { class: chipClass }, tool.groups(store.profile).map(id =>
            h("label", { class: "chip" }, h("input", { type: "radio", name: "group", checked: id === current, onchange: () => draw(id) }), h("span", {}, groupLabel(id)))))),
        stage,
    ];
}

/** Exercises on paper */
function worksheetView() {
    const mine = progress();
    const pool = factsOf(mine.groups);
    const paper = h("section", { class: "paper" });
    let count = 20;
    let withAnswers = true;

    const written = question => {
        if (tool.print) return tool.print(question, t);
        const [before, after] = tool.line(question);
        return [before, "……", after];
    };
    const draw = () => {
        const questions = engine.buildWorksheet(mine.facts, pool, count, Date.now()).map(ask);
        const list = (kind, content) => h("ol", { class: `exercises ${kind} ${tool.print ? "drawn" : ""}` }, questions.map(question => h("li", {}, h("span", {}, content(question)))));
        paper.replaceChildren(...[
            h("div", { class: "paper-page" },
                h("h2", {}, t("title")),
                h("p", { class: "names" }, h("span", {}, t("sheetName")), h("span", {}, t("sheetDate")), h("span", {}, t("sheetScore", { n: questions.length }))),
                list("", written)),
            withAnswers && h("div", { class: "paper-page answers" }, h("h2", {}, `${t("title")} (${t("answers")})`), list("solved", question => tool.solution(question))),
        ].filter(Boolean));
    };
    draw();
    return [
        h("h1", { tabindex: -1 }, t("worksheet")),
        h("section", { class: "sheet controls" },
            h("p", {}, t("worksheetText")),
            h("fieldset", { class: "plain" }, h("legend", {}, t("howMany")), h("div", { class: "chips" }, [10, 20, 30, 40].map(n =>
                h("label", { class: "chip" }, h("input", { type: "radio", name: "count", checked: n === count, onchange: () => { count = n; draw(); } }), h("span", {}, n))))),
            h("label", { class: "toggle" }, h("input", { type: "checkbox", checked: withAnswers, onchange: event => { withAnswers = event.target.checked; draw(); } }), t("withAnswers")),
            h("div", { class: "actions start-aligned" }, button(t("print"), () => window.print()), button(t("otherQuestions"), draw, "quiet"))),
        paper,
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
        h("section", { class: "sheet" }, h("h2", {}, t("howTitle")), h("ul", {}, [t("howTool"), ...t("how")].map(line => h("li", {}, line)))),
        h("section", { class: "sheet" }, h("h2", {}, t("settings")),
            toggle(t("sound"), store.state.sound, event => { store.state.sound = event.target.checked; store.save(); sound("right"); }),
            store.state.profiles.map(p => h("div", { class: "child" },
                h("p", {}, `${p.avatar} `, h("strong", {}, p.name || t("player")), h("br"), t("summary", { missions: p.missions, days: p.days.length })),
                toggle(t("upTo12", p), p.max === 12, event => {
                    p.max = event.target.checked ? 12 : 10;
                    store.save();
                }),
                button(t("remove", p), () => confirmDialog(t("removeConfirm", p), t("remove", p), () => { store.removeProfile(p.id); render(); }), "danger small")))),
        h("section", { class: "sheet" }, h("h2", {}, t("privacyTitle")), h("p", {}, t("privacy")),
            h("div", { class: "actions start-aligned" }, button(t("backup"), backup), button(t("restore"), () => file.click(), "quiet"), file), status),
        h("section", { class: "sheet" }, h("h2", {}, t("installTitle")), h("p", {}, t("install"))),
    ];
}

const VIEWS = { "": homeView, mission: missionView, defi: challengeView, decouvrir: discoverView, album: albumView, fiche: worksheetView, parents: parentsView };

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
}
