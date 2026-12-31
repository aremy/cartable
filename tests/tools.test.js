import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { engineLimits, OPERATIONS } from "./helpers.js";
import { MISSION_LENGTH } from "../assets/js/core/engine.js";
import { BADGES, summary } from "../assets/js/core/badges.js";
import { AVATAR_PICTURES } from "../assets/js/core/pictures.js";
import { AVATARS, newProfile } from "../assets/js/core/store.js";
import { IMAGES } from "../assets/js/core/images.js";
import { STRINGS, translator } from "../assets/js/core/strings.js";
import { cleanState } from "../assets/js/core/store.js";
import { columnsOf, firstCarry, number, round } from "../assets/js/core/operations.js";
import * as additions from "../assets/js/tools/additions.js";
import * as subtractions from "../assets/js/tools/subtractions.js";
import * as fractions from "../assets/js/tools/fractions.js";

/** 7,5 in French, 7.5 in English */
const value = text => Number(text.replace(",", "."));
const NUMBER = "(\\d+(?:[.,]\\d+)?)";
const same = (x, y, message) => assert.ok(Math.abs(x - y) < 1e-9, `${message} (${x} / ${y})`);
const names = readdirSync(join(import.meta.dirname, "../assets/js/tools"));
const tools = (await Promise.all(names.map(name => import(`../assets/js/tools/${name}`)))).map(module => module.tool);
const settings = { max: 12 };
const everything = tools.flatMap(tool => tool.groups(settings).flatMap(id => tool.facts(id, settings).map(fact => ({ tool, id, fact }))));

function sameKeys(fr, en, name) {
    assert.deepEqual(Object.keys(fr), Object.keys(en), name);
    for (const key of Object.keys(fr)) {
        assert.equal(typeof fr[key], typeof en[key], `${name}.${key}`);
        if (Array.isArray(fr[key])) assert.equal(fr[key].length, en[key].length, `${name}.${key}`);
    }
}

test("both languages have the same texts", () => {
    sameKeys(STRINGS.fr, STRINGS.en, "common");
    for (const tool of tools.filter(tool => tool.subject === "maths")) sameKeys(tool.strings.fr, tool.strings.en, tool.id);
});

test("a tool never replaces a common text by accident", () => {
    for (const tool of tools) assert.deepEqual(Object.keys(tool.strings.fr).filter(key => key in STRINGS.fr), [], tool.id);
});

test("every text used by the screens exists, for each tool", () => {
    const keysOf = (file, pattern) => [...readFileSync(join(import.meta.dirname, `../assets/js/core/${file}.js`), "utf8").matchAll(pattern)].map(([, key]) => key);
    const shared = keysOf("shell", /\bt\("(\w+)"/g);
    const used = new Set([...shared, ...keysOf("game", /\bt\("(\w+)"/g), ...keysOf("success", /\bsay\("(\w+)"/g)]);
    assert.ok(used.size > 50);
    for (const lang of ["fr", "en"]) {
        const t = translator(lang);
        for (const key of [...shared, ...keysOf("success", /\bt\("(\w+)"/g)]) if (key !== "howTool") t(key, { won: true });
        for (const { id } of BADGES) assert.equal(t(`badge_${id}`).length, 2, id);
    }
    const discoverOnly = ["chooseGroup", "train"]; // replaced by the workshop
    for (const tool of tools) {
        const t = translator("fr", tool);
        for (const key of used) {
            if (tool.workshop && discoverOnly.includes(key)) continue;
            assert.doesNotThrow(() => t(key, { label: "x" }), `${tool.id}: ${key}`);
        }
    }
});

test("every group fills a mission, in a known order, with default choices", () => {
    for (const tool of tools) {
        const groups = tool.groups(settings);
        assert.deepEqual([...tool.order].sort(), [...groups].sort(), tool.id);
        assert.ok(tool.defaults.every(id => groups.includes(id)));
        for (const id of groups) {
            const keys = tool.facts(id, engineLimits).map(f => f.key);
            assert.ok(keys.length >= MISSION_LENGTH, `${tool.id} ${id}: ${keys.length}`);
            assert.equal(new Set(keys).size, keys.length, `${tool.id} ${id}`);
        }
    }
});

test("a key always means the same thing, and survives a save", () => {
    for (const tool of tools) {
        const results = new Map();
        for (const { fact } of everything.filter(e => e.tool === tool)) {
            const value = JSON.stringify([fact.result, fact.one, fact.two, fact.en, fact.fr]);
            assert.equal(results.get(fact.key) ?? value, value, fact.key);
            results.set(fact.key, value);
        }
        const facts = Object.fromEntries([...results.keys()].map(key => [key, { level: 1, due: 5 }]));
        const state = cleanState({ version: 2, profiles: [{ tools: { [tool.id]: { groups: [], facts } } }] });
        assert.deepEqual(state.profiles[0].tools[tool.id].facts, facts);
    }
});

test("every operation is right, turned round or not", () => {
    for (const { tool, fact } of everything.filter(e => e.tool.line)) {
        for (const random of [() => 0.1, () => 0.9]) for (const level of [0, 4]) {
            const question = tool.question(fact, level, random);
            const [, a, sign, b, result] = tool.solution(question).match(new RegExp(`^${NUMBER} (.) ${NUMBER} = ${NUMBER}$`));
            same(OPERATIONS[sign](value(a), value(b)), value(result), tool.solution(question));
            const [before, after] = tool.line(question);
            assert.equal(`${before}${number(question.answer)}${after}`, tool.solution(question));
            assert.ok(question.answer >= 0 && question.answer < 10000 && round(question.answer) === question.answer);
        }
    }
});

test("every tip is complete and right, in both languages", () => {
    for (const lang of ["fr", "en"]) for (const { tool, fact } of everything) {
        if (!tool.strings[lang]) continue; // learning English is explained in French only
        const question = tool.question(fact, 0, () => 0.9);
        const text = tool.tip(question, translator(lang, tool)).replaceAll("\u00a0", " ");
        assert.ok(text && !/undefined|NaN/.test(text), `${fact.key}: ${text}`);
        for (const [, x, sign, y, z] of text.matchAll(new RegExp(`${NUMBER} ([+−×÷]) ${NUMBER} = ${NUMBER}`, "g"))) {
            same(OPERATIONS[sign](value(x), value(y)), value(z), text);
        }
        if (fact.result !== undefined && !fact.posed) assert.match(text, new RegExp(`\\b${number(fact.result)}\\b`), text);
    }
});

test("the stops on the number line lead to the result", () => {
    for (const { strategy, tool } of [additions, subtractions]) {
        for (const { fact } of everything.filter(e => e.tool === tool && !e.fact.posed)) {
            const { steps, up } = strategy(fact.a, fact.b, fact);
            if (up) assert.deepEqual([steps[0], steps.at(-1)], [fact.b, fact.a], fact.key);
            else assert.equal(steps.at(-1), fact.result);
            assert.ok(steps.length <= 3 && new Set(steps).size === steps.length || fact.b === 0 || fact.a === 0, fact.key);
        }
    }
});

test("fractions: answers are judged by value", () => {
    const { tool, choices, compare } = fractions;
    const find = key => tool.question(everything.find(e => e.fact.key === key).fact, 0);
    assert.equal(tool.isRight(find("make:3/4"), [3, 4]), true);
    assert.equal(tool.isRight(find("make:3/4"), [6, 8]), true);
    assert.equal(tool.isRight(find("make:3/4"), [3, 5]), false);
    assert.equal(tool.isRight(find("same:1/2:8"), [4, 8]), true);
    assert.equal(tool.isRight(find("compare:1/2:2/4"), 0), true);
    assert.equal(tool.isRight(find("compare:1/5:1/10"), 1), true);
    assert.equal(tool.isRight(find("compare:2/3:3/4"), -1), true);
    for (const { fact } of everything.filter(e => e.fact.kind === "read")) {
        const options = choices(fact.one);
        assert.equal(options.length, 4, fact.key);
        assert.equal(options.filter(option => compare(option, fact.one) === 0).length, 1, fact.key);
    }
    for (const { fact } of everything.filter(e => e.fact.kind === "same")) {
        assert.equal(compare(fact.one, fact.two), 0, fact.key);
        assert.ok(Number.isInteger(fact.two[0]));
    }
});

test("plurals follow each language", () => {
    const [fr, en] = [translator("fr"), translator("en")];
    assert.deepEqual([0, 1, 2].map(n => fr("points", { n })), ["0 bon point", "1 bon point", "2 bons points"]);
    assert.deepEqual([0, 1, 2].map(n => en("points", { n })), ["0 merit points", "1 merit point", "2 merit points"]);
});

test("picture cards are unique and translated", () => {
    assert.equal(new Set(IMAGES.map(i => i.id)).size, IMAGES.length);
    for (const image of IMAGES) assert.ok(image.fr.things && image.fr.parts && image.en.things && image.en.parts, image.id);
});

test("every animal, picture and badge has its drawing", () => {
    assert.deepEqual(Object.keys(AVATAR_PICTURES), AVATARS);
    for (const name of [...Object.values(AVATAR_PICTURES), ...IMAGES.map(i => i.id), ...BADGES.map(b => b.picture)]) {
        assert.ok(existsSync(join(import.meta.dirname, `../assets/pictures/${name}.svg`)), name);
    }
});

test("badges follow the progress of the player", () => {
    const won = profile => BADGES.filter(badge => badge.won(summary(tools, profile))).map(badge => badge.id);
    const profile = newProfile();
    assert.deepEqual(won(profile), []);
    profile.missions = 1;
    profile.tools.tables = { groups: ["2"], facts: { "2x3": { level: 3, due: 0 }, "not a fact": { level: 4, due: 0 } }, record: 20, missions: 1, best: 10 };
    assert.deepEqual(won(profile), ["first", "perfect", "sticker", "fast"]);
    assert.equal(summary(tools, profile).stickers, 1);
    for (const tool of tools.filter(tool => tool.subject === "maths")) profile.tools[tool.id] = { groups: [], facts: { [everything.find(e => e.tool === tool).fact.key]: { level: 0, due: 0 } }, record: 0, missions: 0, best: 0 };
    assert.ok(won(profile).includes("explorer"));
});

test("every school year has a starting point in every tool", () => {
    for (const tool of tools) for (const grade of [1, 2, 3, 4, 5, 6]) {
        assert.ok(tool.start[grade].length && tool.start[grade].every(id => tool.groups(engineLimits).includes(id)), `${tool.id} ${grade}`);
    }
});

test("calculations in columns: carries lead to the result, the French and the English way", () => {
    const written = everything.filter(e => e.fact.posed);
    assert.ok(written.length > 100);
    for (const { tool, fact } of written) {
        const { columns, decimals } = columnsOf(tool.sign, fact);
        assert.ok(firstCarry(tool.sign, fact), fact.key);
        assert.equal(Number(columns.map(c => c.result || "0").reverse().join("")) / 10 ** decimals, fact.result, fact.key);
        for (const { top, bottom, result, received, carry } of columns) {
            const [x, y] = [Number(top), Number(bottom)];
            assert.equal(tool.sign === "+" ? x + y + received - 10 * carry : x + 10 * carry - y - received, Number(result), fact.key);
        }
    }
});

test("any addition or subtraction can be explained in columns, with or without a carry", () => {
    for (const lang of ["fr", "en"]) for (const { tool, fact } of everything.filter(e => "+−".includes(e.tool.sign ?? "?") && !e.fact.posed)) {
        const question = tool.question(fact, 0, () => 0.9);
        const text = tool.tip({ ...question, fact: { ...fact, posed: true } }, translator(lang, tool));
        assert.ok(text && !/undefined|NaN/.test(text), `${fact.key}: ${text}`);
        const { columns, decimals } = columnsOf(tool.sign, question);
        assert.equal(Number(columns.map(c => c.result || "0").reverse().join("")) / 10 ** decimals, fact.result, fact.key);
    }
});
