/**
 * What every page shares: the players, the dialogs, the album, the parents' corner, the address (#view)
 * and the Enter key. The games are in game.js, the page of the player in success.js.
 */
import { audienceSettings, forgetChoice } from "./audience.js";
import { h } from "./dom.js";
import { play } from "./sound.js";
import { AVATARS, createStore } from "./store.js";
import * as engine from "./engine.js";
import { IMAGES } from "./images.js";
import { AVATAR_PICTURES, avatar, icon, picture } from "./pictures.js";
import { translator } from "./strings.js";

/** `tool` is missing on the pages that are not a game */
export function createShell(tool) {
const lang = document.documentElement.lang;
const t = translator(lang, tool);
const app = document.querySelector("#app");
let browserStorage = null;
try { browserStorage = window.localStorage; } catch { /* blocked: the store copes with it */ }
const store = createStore(browserStorage);
let views = {};

/** Called when leaving a view: stops its timers and its keyboard listener */
let leave = () => {};
const onLeave = action => { leave = action; };
const stop = () => { leave(); leave = () => {}; };

const today = () => {
    const d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-");
};
const sound = name => play(name, store.state.sound);
const go = view => { location.hash = view; };

const button = (label, onclick, kind = "") => h("button", { type: "button", class: `button ${kind}`, onclick }, label);

/** A button that Enter presses from anywhere on the page */
const mainButton = (label, onclick) => {
    const element = button(label, onclick);
    element.dataset.enter = "";
    return element;
};

/** The drawing and the tip of a question. `say` speaks for the tool */
const explain = (of, question, say) => [of.visual(question, say), h("p", { class: "tip" }, of.tip(question, say))];

function factDialog(of, question, say) {
    openDialog(of.solution(question), close => [
        ...explain(of, question, say),
        h("div", { class: "actions" }, button(t("close"), close, "quiet")),
    ]);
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
    return h("div", { class: "picture" }, picture(image.id, 64));
};

/** 10 merit points = 1 picture, chosen face down among three */
function exchangeDialog() {
    const profile = store.profile;
    const missing = engine.shuffle(IMAGES.filter(image => !profile.images.includes(image.id))).slice(0, 3);
    let chosen = null;
    openDialog(t("chooseCard"), close => [h("p", { class: "center" }, t("chooseCardHow")), h("div", { class: "cards" }, missing.map((image, i) =>
        h("button", { type: "button", class: "card-back", "aria-label": t("cardBack", { n: i + 1 }), onclick: event => {
            if (chosen) return;
            chosen = image;
            profile.points -= engine.CARD_PRICE;
            profile.images.push(image.id);
            store.save();
            sound("win");
            // turn the card over, then show it in full
            const card = event.currentTarget;
            card.classList.add("turned");
            card.replaceChildren(picture(image.id, 64));
            setTimeout(close, 900);
        } }, "?")))], () => { if (chosen) imageDialog(chosen, true); });
}

/** Ten dots to fill, then a picture to choose */
function rewards(profile) {
    if (profile.images.length >= IMAGES.length) return null;
    const { points } = profile;
    const ready = points >= engine.CARD_PRICE;
    const pictures = Math.min(Math.floor(points / engine.CARD_PRICE), IMAGES.length - profile.images.length);
    const track = h("div", { class: ready ? "track ready" : "track", role: "img", "aria-label": t("trackLabel", { n: points, total: engine.CARD_PRICE }) },
        Array.from({ length: engine.CARD_PRICE }, (_, i) => h("i", { class: i < points ? "on" : null })), icon("gift"));
    let choose = null;
    if (ready) {
        choose = button("", exchangeDialog, "reward");
        choose.append(icon("gift"), t("exchange", { n: pictures }));
    }
    return h("div", { class: "rewards" }, track,
        choose ?? h("p", { class: "hint" }, points || profile.images.length ? t("pointsLeft", { n: engine.CARD_PRICE - points }) : t("rewardHow")));
}

/** The school year only chooses where the games start: the exercises themselves never show a level */
function gradePicker(profile, onPick, label) {
    return h("fieldset", { class: "plain" }, h("legend", {}, label), h("div", { class: "chips wide grades" }, t("grades").map((name, i) =>
        h("label", { class: "chip" }, h("input", { type: "radio", name: `grade-${profile?.id ?? "new"}`, value: i + 1, checked: profile?.grade === i + 1, onchange: () => onPick(i + 1) }), h("span", {}, name)))));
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
                } }, avatar(p.avatar), p.name || t("player")),
                button(t("edit"), () => { close(); editProfile(p); }, "quiet small")))),
        h("div", { class: "actions" },
            store.state.profiles.length < 12 && button(t("addChild"), () => { close(); editProfile(null); }),
            button(t("manage"), () => { close(); go("parents"); }, "quiet"),
            button(t("close"), close, "quiet")),
    ]);
}

function editProfile(profile) {
    openDialog(profile ? t("edit") : t("addChild"), close => {
        const name = h("input", { id: "name", type: "text", maxlength: 20, autocomplete: "off", value: profile?.name ?? "" });
        const current = profile?.avatar ?? AVATARS.find(a => !store.state.profiles.some(p => p.avatar === a)) ?? AVATARS[0];
        let grade = profile?.grade;
        const form = h("form", { onsubmit: event => {
            event.preventDefault();
            const animal = form.elements.avatar.value;
            if (profile) Object.assign(profile, { name: name.value.trim(), avatar: animal });
            else store.addProfile(name.value.trim(), animal);
            store.setGrade(store.state.profiles.find(p => p === profile) ?? store.profile, grade);
            store.save();
            close();
            render();
        } },
            h("label", { for: "name" }, t("childName")), name,
            h("fieldset", { class: "avatars" }, h("legend", {}, t("avatar")), AVATARS.map(a =>
                h("label", {}, h("input", { type: "radio", name: "avatar", value: a, checked: a === current }), h("span", {}, picture(AVATAR_PICTURES[a]))))),
            gradePicker(profile, value => { grade = value; }, t("grade")),
            h("div", { class: "actions" },
                h("button", { type: "submit", class: "button" }, t("save")),
                button(t("cancel"), close, "quiet")));
        return form;
    });
}

/* ---------- Views ---------- */

function albumView() {
    const profile = store.profile;
    return [
        h("h1", { tabindex: -1 }, t("album")),
        h("p", { class: "hint" }, t("albumHint", { n: profile.images.length, total: IMAGES.length }), " · ", t("points", { n: profile.points })),
        rewards(profile),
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
        h("section", { class: "settings" }, h("h2", {}, t("howTitle")), h("ul", {}, [...(tool ? [t("howTool")] : []), ...t("how")].map(line => h("li", {}, line)))),
        h("section", { class: "settings" }, h("h2", {}, t("settings")),
            toggle(t("sound"), store.state.sound, event => { store.state.sound = event.target.checked; store.save(); sound("right"); }),
            store.state.profiles.map(p => h("div", { class: "child" },
                h("p", {}, avatar(p.avatar), " ", h("strong", {}, p.name || t("player")), h("br"), t("summary", { missions: p.missions, days: p.days.length })),
                gradePicker(p, grade => store.setGrade(p, grade), t("grade")),
                toggle(t("upTo12", p), p.max === 12, event => {
                    p.max = event.target.checked ? 12 : 10;
                    store.save();
                }),
                h("div", { class: "actions start-aligned" },
                    button(t("reset", p), () => confirmDialog(t("resetConfirm", p), t("reset", p), () => { store.resetProfile(p.id); render(); }), "quiet small"),
                    button(t("remove", p), () => confirmDialog(t("removeConfirm", p), t("remove", p), () => { store.removeProfile(p.id); render(); }), "danger small"))))),
        h("section", { class: "settings" }, h("h2", {}, t("privacyTitle")), h("p", {}, t("privacy")),
            h("div", { class: "actions start-aligned" }, button(t("backup"), backup), button(t("restore"), () => file.click(), "quiet"), file,
                button(t("clear"), () => confirmDialog(t("clearConfirm"), t("clear"), () => {
                    store.clear();
                    forgetChoice();
                    render();
                    app.querySelector("[role=status]").textContent = t("cleared");
                }), "danger")), status),
        audienceSettings(t),
        h("section", { class: "settings" }, h("h2", {}, t("installTitle")), h("p", {}, t("install"))),
    ];
}

function show(content) {
    app.replaceChildren(...[content].flat().filter(Boolean));
    window.scrollTo(0, 0);
    app.querySelector("h1")?.focus({ preventScroll: true });
}

const back = document.querySelector("#back");
const outside = back.getAttribute("href");

function render() {
    stop();
    const view = location.hash.slice(1);
    const { avatar: animal, name } = store.profile;
    document.querySelector("#player").replaceChildren(avatar(animal), h("span", { class: "player-name" }, name || t("whoPlays")));
    // back to the first view of the page, then to the home of the site
    back.setAttribute("href", view in views && view !== "" ? "#" : outside);
    show((views[view] ?? views[""])());
}

function run(own) {
    views = { album: albumView, parents: parentsView, ...own };
    document.querySelector("#player").addEventListener("click", profileDialog);
    addEventListener("hashchange", () => {
        document.querySelectorAll("dialog[open]").forEach(dialog => dialog.close());
        render();
    });
    document.addEventListener("keydown", event => {
        if (event.key !== "Enter") return;
        // a key held down must not skip what comes next
        if (event.repeat) { event.preventDefault(); return; }
        if (event.defaultPrevented || document.querySelector("dialog[open]") || event.target.closest("a, button, summary, input[type=text]")) return;
        const main = app.querySelector("[data-enter]");
        if (!main) return;
        event.preventDefault();
        main.click();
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

return { lang, t, store, onLeave, stop, today, sound, button, mainButton, explain, factDialog, imageCard, rewards, gradePicker, show, render, run };
}
