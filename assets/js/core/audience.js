/**
 * Audience measurement (Google Analytics 4), after the one of aremy/deputies, for a site used by children:
 *   - nothing is loaded or stored before a parent agrees; refusing is as easy as accepting;
 *   - the question is for the parents: on the home page and in their corner, never in a game;
 *   - it is asked again after six months, and can be changed at any time;
 *   - never sent: first name, animal, school year, answers, scores.
 */
import { h } from "./dom.js";
import { translator } from "./strings.js";

/** Same stream as the other sites of aremy.github.io: the path tells them apart. Empty: no measurement, no question */
const ID = "G-J273SWPCGX";
/** Anywhere else, events stay in window.dataLayer: nothing goes to Google */
const ONLINE = location.hostname === "aremy.github.io";
const KEY = "cartable-audience";
const SIX_MONTHS = 182 * 24 * 60 * 60 * 1000;
const THIRTEEN_MONTHS = 395 * 24 * 60 * 60; // in seconds
/** Cookies only for this site, not for its neighbours on the same address */
const ROOT = new URL("../../../", import.meta.url).pathname;

function read() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        return saved && Date.now() - saved.date < SIX_MONTHS ? saved.choice : null;
    } catch {
        return null;
    }
}
let choice = ID ? read() : null;
let started = false;

function gtag() { window.dataLayer.push(arguments); } // Google expects `arguments`, not an array

function begin() {
    window[`ga-disable-${ID}`] = false;
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    let from = "";
    try { from = document.referrer ? `${new URL(document.referrer).origin}/` : ""; } catch { /* unreadable */ }
    gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    // before "js": Google's script starts there and ignores what is set later
    gtag("set", {
        page_location: location.origin + location.pathname, page_referrer: from, send_page_view: false,
        allow_google_signals: false, allow_ad_personalization_signals: false,
        cookie_expires: THIRTEEN_MONTHS, cookie_update: false, cookie_path: ROOT,
    });
    gtag("js", new Date());
    gtag("config", ID);
    gtag("event", "page_view");
    if (ONLINE) document.head.append(h("script", { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${ID}` }));
}

function end() {
    window[`ga-disable-${ID}`] = true;
    for (const cookie of document.cookie.split("; ")) {
        const name = cookie.split("=")[0];
        if (!name.startsWith("_ga")) continue;
        for (const domain of ["", `;domain=${location.hostname}`]) document.cookie = `${name}=;max-age=0;path=${ROOT}${domain}`;
    }
}

function choose(answer) {
    choice = answer;
    try { localStorage.setItem(KEY, JSON.stringify({ choice, date: Date.now() })); } catch { /* private browsing: for this page only */ }
    if (choice === "yes") begin(); else end();
}

/** Something happened: only the name of the event and of the game */
export const track = (name, details = {}) => { if (choice === "yes") gtag("event", name, details); };

/** Back to the first visit: no answer, no cookie */
export function forgetChoice() {
    choice = null;
    try { localStorage.removeItem(KEY); } catch { /* blocked: nothing was saved */ }
    end();
}

/** The two answers, equally visible */
const answers = (t, onChoose) => h("div", { class: "actions" }, [["no", "audienceNo"], ["yes", "audienceYes"]].map(([answer, label]) =>
    h("button", { type: "button", class: "button quiet", onclick: () => { choose(answer); onChoose(); } }, t(label))));

/** For the parents' corner: what is measured, the current choice, how to change it */
export function audienceSettings(t) {
    if (!ID) return null;
    const status = h("p", { role: "status" });
    const refresh = () => { status.textContent = t("audienceState", { choice }); };
    refresh();
    return h("section", { class: "settings" }, h("h2", {}, t("audienceTitle")),
        h("ul", {}, t("audienceDetails").map(line => h("li", {}, line))),
        h("p", {}, h("a", { href: "https://policies.google.com/privacy", rel: "noopener" }, t("audienceGoogle"))),
        status, answers(t, refresh));
}

if (choice === "yes") begin();

// The home page asks, below the games. A browser that says "do not track me" (GPC) has already answered
const place = document.querySelector("#audience");
if (place && ID && !choice && !navigator.globalPrivacyControl) {
    const t = translator(document.documentElement.lang);
    place.append(h("h2", {}, t("audienceAsk")), h("p", {}, t("audienceWhy"), " ", h("a", { href: place.dataset.more }, t("audienceMore"))),
        answers(t, () => place.replaceChildren(h("p", { role: "status" }, t("audienceThanks")))));
    place.hidden = false;
}
