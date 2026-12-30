/** The page of the player: everything they have done, in every game */
import { h } from "./dom.js";
import { BADGES, summary, toolSummary } from "./badges.js";
import { levelOf } from "./engine.js";
import { IMAGES } from "./images.js";
import { ICONS, PATHS, SUBJECTS, pathTo } from "./paths.js";
import { avatar, icon, picture } from "./pictures.js";
import { createShell } from "./shell.js";
import { translator } from "./strings.js";

const sticker = level => h("span", { class: `sticker level-${level}`, "aria-hidden": "true" });

export function start(tools) {
const shell = createShell();
const { lang, t, store, imageCard, rewards } = shell;

/** Everything there is to learn in a tool: a grid for the times tables, lists otherwise */
function stickers(tool, say) {
    const { profile } = store;
    const known = profile.tools[tool.id]?.facts ?? {};
    const levels = t("levels");
    const cell = fact => {
        const question = tool.question(fact, 0, () => 0.9);
        const level = levelOf(known, fact.key);
        return h("button", { type: "button", "aria-label": t("level", { name: tool.solution(question), level: levels[level] }), onclick: () => shell.factDialog(tool, question, say) }, sticker(level));
    };
    let content;
    if (tool.grid) {
        const { size, sign, fact } = tool.grid(profile);
        const numbers = Array.from({ length: size }, (_, i) => i + 1);
        content = h("table", { class: "grid" },
            h("thead", {}, h("tr", {}, h("th", { "aria-label": sign }, sign), numbers.map(n => h("th", { scope: "col" }, n)))),
            h("tbody", {}, numbers.map(a => h("tr", {}, h("th", { scope: "row" }, a), numbers.map(b => h("td", {}, cell(fact(a, b))))))));
    } else {
        content = h("div", { class: "series" }, tool.groups(profile).map(id => h("div", {},
            h("h4", {}, say("groupTitle", { label: tool.label(id, say) })),
            h("ul", { class: "cells" }, tool.facts(id, profile).map(fact => h("li", {}, cell(fact)))))));
    }
    return [
        h("p", { class: "hint" }, say("gridHint")), content,
        h("ul", { class: "legend" }, levels.map((label, level) => h("li", {}, sticker(level), label))),
    ];
}

function game(tool) {
    const say = translator(lang, tool);
    const did = toolSummary(tool, store.profile);
    const scores = [
        did.missions > 0 && t("toolMissions", { n: did.missions }),
        did.best > 0 && t("toolBest", { n: did.best }),
        did.record > 0 && t("toolRecord", { n: did.record }),
    ].filter(Boolean).join(" · ");
    const bar = h("div", { class: "bar", "aria-hidden": "true" }, h("i"));
    bar.firstChild.style.width = `${(did.stickers / did.total) * 100}%`;
    const details = h("details", { ontoggle: () => {
        // drawn only when asked for
        if (details.open && !details.querySelector(".legend")) details.append(...stickers(tool, say));
    } }, h("summary", {}, t("showStickers")));
    return h("li", { class: "game" },
        h("span", { class: "tool-icon" }, icon(ICONS[tool.id])),
        h("div", {},
            h("h3", {}, h("a", { href: pathTo(tool.id, lang) }, say("title"))),
            did.seen ? [
                h("p", { class: "hint" }, t("toolStickers", { n: did.stickers, total: did.total })), bar,
                scores && h("p", { class: "hint" }, scores), details,
            ] : h("p", { class: "hint" }, t("notStarted"))));
}

function successView() {
    const { profile } = store;
    const all = summary(tools, profile);
    const stat = (n, label) => h("li", {}, h("strong", {}, n), h("span", {}, label));
    const latest = profile.images.slice(-5).map(id => IMAGES.find(image => image.id === id)).filter(Boolean);
    return [
        h("section", { class: "hero" }, avatar(profile.avatar, 80),
            h("h1", { tabindex: -1 }, t("success")),
            profile.name && all.missions > 0 && h("p", {}, t("successOf", profile))),
        !store.persistent && h("p", { class: "note" }, t("noStorage")),
        h("ul", { class: "stats" }, stat(all.points, t("statPoints", { n: all.points })), stat(all.stickers, t("statStickers", { n: all.stickers })), stat(all.missions, t("statMissions", { n: all.missions })), stat(all.days, t("statDays", { n: all.days }))),
        h("section", {}, h("h2", {}, t("badges")), h("ul", { class: "badges" }, BADGES.map(({ id, picture: name, won }) => {
            const [title, how] = t(`badge_${id}`);
            const has = won(all);
            return h("li", { class: has ? "won" : null }, picture(name, 48), h("strong", {}, title), h("span", {}, how),
                h("span", { class: "visually-hidden" }, t("badgeState", { won: has })));
        }))),
        h("section", {}, h("h2", {}, t("album")),
            latest.length > 0 && h("div", { class: "latest" }, latest.map(imageCard)),
            rewards(profile),
            h("p", {}, h("a", { href: "#album" }, t("albumHint", { n: profile.images.length, total: IMAGES.length })))),
        ...Object.keys(SUBJECTS).map(subject => {
            // learning English only exists on the French pages
            const own = tools.filter(tool => tool.subject === subject && PATHS[tool.id][lang]);
            return own.length > 0 && h("section", { "data-subject": subject }, h("h2", {}, t("games", { subject })), h("ul", { class: "games" }, own.map(game)));
        }),
        h("p", { class: "center" }, h("a", { href: "#parents" }, t("parents"))),
    ];
}

shell.run({ "": successView });
}
