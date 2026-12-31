/**
 * The screens of a game, shared by every tool: missions, challenge, explore, worksheet.
 * A tool (see assets/js/tools) says what there is to learn, how to ask it and how to explain it.
 */
import { track } from "./audience.js";
import { h } from "./dom.js";
import { newProgress } from "./store.js";
import * as engine from "./engine.js";
import { number, round } from "./operations.js";
import { pathTo } from "./paths.js";
import { icon, picture } from "./pictures.js";
import { createShell } from "./shell.js";
import { posed } from "./visuals.js";

export function start(tool) {
const shell = createShell(tool);
const { lang, t, store, onLeave, stop, today, sound, button, mainButton, rewards, gradePicker, show, render } = shell;

const pick = list => list[Math.floor(Math.random() * list.length)];
const stickerCount = () => Object.values(progress().facts).filter(f => f.level >= engine.STICKER_LEVEL).length;

/** What the current child has done with this tool. Groups that no longer exist are dropped */
function progress(profile = store.profile) {
    const mine = profile.tools[tool.id] ??= newProgress();
    const available = tool.groups(profile);
    // saved before the games could choose by themselves: keep what was picked on purpose
    if (mine.chosen === undefined) {
        mine.chosen = mine.groups.length > 0 && String([...mine.groups].sort()) !== String([...tool.defaults].sort());
        if (!mine.chosen) mine.groups = [];
    }
    mine.groups = mine.groups.filter(id => available.includes(id));
    if (!mine.groups.length) mine.groups = engine.startGroups(tool, profile.grade);
    if (!mine.chosen) mine.groups = engine.climb(tool, mine.facts, mine.groups, profile);
    return mine;
}
const groupLabel = id => tool.label(id, t);
const factsOf = groups => engine.factsOf(tool, groups, store.profile);
const ask = fact => tool.question(fact, engine.levelOf(progress().facts, fact.key));
/** The plain question, not turned round: to explain or to list it */
const plain = fact => tool.question(fact, 0, () => 0.9);
const isRight = (question, value) => (tool.isRight ? tool.isRight(question, value) : value === question.answer);
const chipClass = tool.groups({ max: 10 }).every(id => groupLabel(id).length < 3) ? "chips" : "chips wide";

/* ---------- Shared pieces ---------- */

/**
 * Number pad, that also listens to the physical keyboard. Like any input of a tool:
 * ask(question) returns what to write in the heading, lock() forbids answering, mark() shows the result
 * (and may return a promise: what it says aloud is not cut by the next question)
 */
function numberPad(onAnswer, { mine, onLayout } = {}) {
    let typed = "";
    /** A calculation in columns: its digits are typed from right to left, as on paper */
    let columns = null;
    let question;
    /** Where the calculation is written, in a line or in columns */
    const holder = h("span", { class: "calculation" });
    const output = h("output", { class: "answer", "aria-label": t("yourAnswer") });
    const refresh = () => {
        if (columns) columns.fill(typed);
        else output.textContent = typed || "?";
    };
    const press = digit => {
        if (typed.length >= (columns?.length ?? 5)) return;
        typed = columns ? digit + typed : typed + digit;
        refresh();
    };
    const erase = () => { typed = columns ? typed.slice(1) : typed.slice(0, -1); refresh(); };
    const comma = number(0.5)[1];
    const point = () => {
        if (commaKey.hidden || typed.includes(comma)) return;
        typed = `${typed || "0"}${comma}`;
        refresh();
    };
    const submit = () => {
        if (!typed) return;
        onAnswer(columns ? round(Number(typed) / 10 ** columns.decimals) : Number(typed.replace(comma, ".")));
    };
    const key = (label, action, extra = {}) => h("button", { type: "button", class: "key", onclick: action, ...extra }, label);
    const onKey = event => {
        if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector("dialog[open]")) return;
        if (element.classList.contains("locked")) return;
        // the code of the key: on a French keyboard, digits normally need Shift
        const digit = /^\d$/.test(event.key) ? event.key : event.code.match(/^Digit(\d)$/)?.[1];
        if (digit) press(digit);
        else if (event.key === "," || event.key === ".") point();
        else if (event.key === "Backspace") erase();
        else if (event.key === "=") submit();
        // Enter on a focused button already clicks it
        else if (event.key === "Enter" && !event.repeat && !event.target.closest("button, a")) submit();
        else return;
        event.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    /** Only in a mission: the challenge is a race, in the head */
    const canPose = ({ a, b, result, missing }) => Boolean(mine) && "+−".includes(tool.sign) && !missing
        && (Math.max(a, b) > 10 || ![a, b, result].every(Number.isInteger));
    const layout = button("", () => {
        mine.posed = !mine.posed;
        store.save();
        draw();
        onLayout();
    }, "text");
    const how = h("p", { class: "hint" }, t("carryHow"));
    const layoutRow = h("div", { class: "layout" }, how, layout);
    const draw = () => {
        const always = question.fact.posed;
        const possible = canPose(question);
        typed = "";
        columns = always || (possible && mine.posed) ? posed(tool.sign, question, { markLabel: n => t("carry", { n }) }) : null;
        commaKey.hidden = Boolean(columns) || [question.a, question.b, question.result].every(Number.isInteger);
        layout.hidden = always || !possible;
        layout.textContent = t(columns ? "inLine" : "inColumns");
        how.hidden = !columns;
        layoutRow.hidden = how.hidden && layout.hidden;
        output.className = "answer";
        refresh();
        const [before, after] = tool.line(question);
        holder.replaceChildren(...(columns ? [columns.element] : [before, output, after]));
    };
    const commaKey = key(comma, point, { "aria-label": t("comma") });
    // a click must not take the focus: Enter would press the same digit again
    const element = h("div", { class: "pad", onmousedown: event => event.preventDefault() },
        layoutRow,
        [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => key(n, () => press(String(n)))),
        h("div", { class: "pad-row" },
            key(icon("erase"), erase, { "aria-label": t("erase") }),
            key("0", () => press("0")),
            commaKey,
            key(t("ok"), submit, { class: "key key-ok" })));
    return {
        element,
        hint: () => t(columns ? "keysColumns" : "keysNumber"),
        ask(next) {
            question = next;
            draw();
            return [holder];
        },
        /** The question as the child sees it, to explain it the same way */
        get shown() { return columns ? { ...question, fact: { ...question.fact, posed: true } } : question; },
        lock(isLocked) {
            element.classList.toggle("locked", isLocked);
            element.querySelectorAll("button").forEach(b => { b.disabled = isLocked; });
        },
        mark: right => (columns?.element ?? output).classList.add(right ? "right" : "wrong"),
        stop: () => document.removeEventListener("keydown", onKey),
    };
}
const createInput = (onAnswer, options) => (tool.input ? tool.input(onAnswer, t, () => store.state.sound) : numberPad(onAnswer, options));

const explain = question => shell.explain(tool, question, t);
const factDialog = question => shell.factDialog(tool, question, t);
/** Only shown where there is a keyboard */
const keyboardHint = (text = "") => h("p", { class: "keyboard-hint" }, text);

/* ---------- Views ---------- */

function homeView() {
    const profile = store.profile;
    const mine = progress();
    // the games suggest nothing when they choose by themselves
    const suggested = mine.chosen && engine.suggestGroup(tool, mine.facts, mine.groups, profile);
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
            mine.chosen = true;
            letChoose.hidden = false;
            mine.groups = inOrder(box.checked ? [...mine.groups, id] : mine.groups.filter(other => other !== id));
            hint.textContent = "";
            store.save();
        } }), h("span", {}, groupLabel(id))));
    const letChoose = button(t("chooseForMe"), () => {
        mine.chosen = false;
        mine.groups = [];
        progress();
        store.save();
        render();
    }, "quiet small");
    letChoose.hidden = !mine.chosen;
    const tile = (href, name, label) => h("a", { class: "tile", href }, icon(name), h("span", {}, label));

    return [
        h("section", { class: "hero" },
            h("h1", { tabindex: -1 }, t("title")),
            h("p", {}, t("hello", profile))),
        !store.persistent && h("p", { class: "note" }, t("noStorage")),
        !profile.grade && profile.missions === 0 && h("div", { class: "choose" }, gradePicker(profile, grade => { store.setGrade(profile, grade); render(); }, t("whichGrade"))),
        suggested && h("p", { class: "note" }, t("suggest", { label: groupLabel(suggested) }), " ", button(t("addGroup", { label: groupLabel(suggested) }), () => {
            mine.groups = inOrder([...mine.groups, suggested]);
            store.save();
            render();
        }, "text")),
        h("div", { class: "launch" },
            h("a", { class: "button start", href: "#mission", "data-enter": "" }, t("startMission")),
            rewards(profile)),
        h("details", { class: "choose", open: mine.chosen }, h("summary", {}, t("chooseMine")),
            h("fieldset", {}, h("legend", {}, t("groupsLabel")), h("div", { class: chipClass }, chips), hint), letChoose),
        h("nav", { class: "tiles" },
            tile("#decouvrir", tool.workshop ? "hand" : "book", t("discover")),
            tool.challenge !== false && tile("#defi", "timer", t("challengeShort")),
            tool.worksheet !== false && tile("#fiche", "printer", t("worksheet")),
            tile(pathTo("success", lang), "trophy", t("success"))),
    ];
}

/** `only`: these groups and nothing else, instead of the ones of the player */
function missionView(only) {
    const profile = store.profile;
    const mine = progress();
    const groups = only ?? [...mine.groups];
    const extra = only || mine.chosen ? undefined : engine.extraFacts(tool, mine.facts, groups, profile);
    const queue = engine.buildMission(mine.facts, factsOf(groups), Date.now(), Math.random, extra).map(ask);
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
    const input = createInput(answer, { mine, onLayout: () => { keys.textContent = input.hint(); } });
    const keys = keyboardHint();
    let left = false;
    onLeave(() => { left = true; input.stop(); clearTimeout(timer); });

    function next() {
        const hadFocus = feedback.contains(document.activeElement);
        if (position >= queue.length) { finish(); return; }
        locked = false;
        feedback.replaceChildren();
        line.replaceChildren(...input.ask(queue[position]));
        keys.textContent = input.hint();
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
        const said = input.mark(right);
        sound(right ? "right" : "wrong");
        position += 1;

        if (right) {
            profile.points += 1;
            const day = today();
            if (!profile.days.includes(day)) profile.days.push(day);
            steps.children[earned].className = isRetry ? "done retried" : "done";
            earned += 1;
            feedback.replaceChildren(h("p", { class: "bravo" }, pick(t("bravo"))));
            timer = setTimeout(() => Promise.race([said, new Promise(resolve => { timer = setTimeout(resolve, 3000); })])
                .then(() => { clearTimeout(timer); if (!left) next(); }), 900);
        } else {
            missed.set(question.key, question);
            queue.push(question);
            const resume = button(t("understood"), next);
            const isFirst = missed.size === 1 && !isRetry;
            feedback.replaceChildren(h("div", { class: "correction" },
                h("p", { class: "big" }, t("almost", { solution: tool.solution(question) })),
                ...explain(input.shown ?? question),
                isFirst ? h("p", { class: "hint" }, t("again")) : null,
                resume));
            resume.focus();
        }
        store.save();
    }

    function finish() {
        stop();
        const right = length - missed.size;
        profile.missions += 1;
        mine.missions += 1;
        track("mission_completed", { game: tool.id });
        mine.best = Math.max(mine.best, right);
        store.save();
        navigator.storage?.persist?.().catch(() => {}); // asks the browser not to clean up our data
        sound("win");
        const newStickers = stickerCount() - stickersBefore;
        const added = only ? [] : progress().groups.filter(id => !groups.includes(id));
        store.save();
        show([
            h("section", { class: "result" },
                picture(missed.size ? "party" : "trophy", 96),
                h("h1", { tabindex: -1 }, t("missionDone")),
                h("p", { class: "big" }, t("firstTry", { n: right, total: length })),
                h("p", {}, t("earned", { n: earned }), newStickers > 0 && ` ${t("newStickers", { n: newStickers })}`),
                added.length > 0 && h("p", { class: "note" }, t("newInMissions", { label: t("groupTitle", { label: groupLabel(added.at(-1)) }) })),
                missed.size > 0 && h("div", {}, h("p", {}, t("toReview")), h("p", { class: "review" },
                    [...missed.values()].map(question => button(tool.solution(question), () => factDialog(question), "quiet small")))),
                rewards(profile),
                h("div", { class: "actions" },
                    mainButton(t("playAgain"), () => show(missionView(only))),
                    h("a", { class: "button quiet", href: "#" }, t("home")))),
        ]);
    }

    next();
    return h("section", { class: "play" }, steps, count, line, h("div", { class: "stage" }, input.element, feedback), keys);
}

function challengeView() {
    if (tool.challenge === false) return homeView();
    const profile = store.profile;
    const mine = progress();
    const start = h("section", { class: "result" },
        picture("lightning", 96),
        h("h1", { tabindex: -1 }, t("ready")),
        h("p", {}, t("readyHint")),
        mine.record > 0 && h("p", {}, t("record", { n: mine.record })),
        h("div", { class: "actions" }, mainButton(t("go"), run)));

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
        onLeave(() => { input.stop(); clearInterval(interval); clearTimeout(pause); });

        function finish() {
            stop();
            const isRecord = score > mine.record;
            track("challenge_completed", { game: tool.id });
            if (isRecord) {
                mine.record = score;
                profile.points += engine.RECORD_BONUS;
                store.save();
            }
            sound("win");
            const again = button(t("playAgain"), run);
            // the last Enter of the game must not start another one
            setTimeout(() => { again.dataset.enter = ""; }, 1000);
            show(h("section", { class: "result" },
                picture(isRecord ? "trophy" : "lightning", 96),
                h("h1", { tabindex: -1 }, t("timeUp")),
                h("p", { class: "big" }, t("score", { n: score })),
                h("p", {}, isRecord ? t("newRecord", { n: engine.RECORD_BONUS }) : t("record", { n: mine.record })),
                rewards(profile),
                h("div", { class: "actions" },
                    again,
                    h("a", { class: "button quiet", href: "#" }, t("home")))));
        }

        next();
        tick();
        show(h("section", { class: "play" }, h("p", { class: "clock" }, clock, total), bar, line, h("div", { class: "stage" }, input.element, feedback), keyboardHint(input.hint())));
    }
    return start;
}

function discoverView() {
    if (tool.workshop) return [h("h1", { tabindex: -1 }, t("discover")), ...tool.workshop(t)];
    const stage = h("section", { class: "discover" });

    const draw = id => {
        const questions = tool.facts(id, store.profile).map(plain);
        const detail = h("div", { class: tool.tall ? "detail tall" : "detail", "aria-live": "polite" });
        const lines = h("ol", { class: tool.long ? "lines long" : "lines" }, questions.map(question =>
            h("li", {}, h("button", { type: "button", onclick: () => { open(question); tool.say?.(question); } }, tool.solution(question)))));
        const open = question => {
            detail.replaceChildren(h("p", { class: "sum small-sum" }, tool.solution(question)), ...explain(question));
            lines.querySelectorAll("button").forEach((line, i) => line.setAttribute("aria-pressed", String(questions[i] === question)));
        };
        const label = groupLabel(id);
        stage.replaceChildren(h("h2", {}, t("groupTitle", { label })), h("div", { class: "columns" }, detail, lines),
            h("div", { class: "actions" }, button(t("train", { label }), () => { stop(); show(missionView([id])); })));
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
    if (tool.worksheet === false) return homeView();
    const mine = progress();
    const pool = factsOf(mine.groups);
    const paper = h("section", { class: "paper" });
    let count = 20;
    let withAnswers = true;

    const written = question => {
        if (question.fact.posed) return posed(tool.sign, question).element;
        if (tool.print) return tool.print(question, t);
        const [before, after] = tool.line(question);
        return [before, "……", after];
    };
    const draw = () => {
        const questions = engine.buildWorksheet(mine.facts, pool, count, Date.now()).map(ask);
        const list = (kind, content) => h("ol", { class: `exercises ${kind} ${tool.print ? "drawn" : ""} ${tool.long ? "long" : ""}` }, questions.map(question => h("li", {}, h("span", {}, content(question)))));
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
        h("section", { class: "controls" },
            h("p", {}, t("worksheetText")),
            h("fieldset", { class: "plain" }, h("legend", {}, t("howMany")), h("div", { class: "chips" }, [10, 20, 30, 40].map(n =>
                h("label", { class: "chip" }, h("input", { type: "radio", name: "count", checked: n === count, onchange: () => { count = n; draw(); } }), h("span", {}, n))))),
            h("label", { class: "toggle" }, h("input", { type: "checkbox", checked: withAnswers, onchange: event => { withAnswers = event.target.checked; draw(); } }), t("withAnswers")),
            h("div", { class: "actions start-aligned" }, button(t("print"), () => { track("print_opened", { game: tool.id }); window.print(); }), button(t("otherQuestions"), draw, "quiet"))),
        paper,
    ];
}

shell.run({ "": homeView, mission: missionView, defi: challengeView, decouvrir: discoverView, fiche: worksheetView });
}
