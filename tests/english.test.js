import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { spoken } from "../scripts/spoken.mjs";
import { SUBJECTS } from "../assets/js/core/paths.js";
import { translator } from "../assets/js/core/strings.js";
import { slug } from "../assets/js/core/voice.js";
import { GRAMMAR, SIX_GRAMMAR } from "../assets/js/english/grammar.js";

const assets = join(import.meta.dirname, "../assets");
const tools = await Promise.all(SUBJECTS.english.map(async id => (await import(`../assets/js/tools/${id}.js`)).tool));
const everything = tools.flatMap(tool => tool.order.flatMap(id => tool.facts(id).map(fact => ({ tool, fact }))));

test("every question has its answer, once, among different choices, at every level", () => {
    for (const { tool, fact } of everything) for (const level of [0, 1, 2, 3, 4]) for (let i = 0; i < 5; i++) {
        const question = tool.question(fact, level);
        const name = `${tool.id} ${fact.key} ${level}`;
        if (question.kind === "choice") {
            const { options } = question;
            assert.ok(options.length >= 2 && options.length <= 4, name);
            assert.equal(options.filter(option => tool.isRight(question, option.value)).length, 1, name);
            assert.equal(new Set(options.map(option => option.text)).size, options.length, name);
            assert.ok(options.every(option => option.text), name);
        } else {
            const spell = question.kind === "spell";
            const left = [...question.tiles];
            for (const piece of spell ? question.answer : question.answer.split(" ")) {
                assert.ok(left.includes(piece), name);
                left.splice(left.indexOf(piece), 1);
            }
            if (!spell) assert.equal(left.length, 0, name);
            assert.notEqual(question.tiles.join(spell ? "" : " "), question.answer, name);
        }
    }
});

test("the instructions exist and the tips are written", () => {
    for (const { tool, fact } of everything) for (const level of [0, 1, 2]) {
        const question = tool.question(fact, level);
        const t = translator("fr", tool);
        assert.ok(t(question.ask));
        assert.ok(!/undefined/.test(t(question.ask) + tool.tip(question, t) + tool.solution(question)), fact.key);
    }
});

test("from the easiest to the hardest: school years follow each other", () => {
    for (const tool of tools) {
        const grades = tool.order.map(id => tool.grades[id]);
        assert.deepEqual(grades, [...grades].sort(), tool.id);
        const primary = !tool.id.startsWith("six");
        for (const grade of primary ? [1, 2, 3, 4, 5] : [6]) assert.ok(grades.includes(grade), `${tool.id} ${grade}`);
    }
});

test("each sentence with a gap has its French, its rule and wrong answers", () => {
    for (const [id, series] of Object.entries({ ...GRAMMAR, ...SIX_GRAMMAR })) {
        assert.ok(series.rule, id);
        for (const [text, french, wrong] of series.items) {
            assert.equal(text.match(/\{[^}]+\}/g)?.length, 1, text);
            assert.ok(french, text);
            const answer = text.match(/\{(.+)\}/)[1];
            assert.ok(wrong ? !wrong.split("|").includes(answer) : series.options.includes(answer), text);
        }
    }
});

test("every drawing exists", () => {
    for (const { fact } of everything) if (fact.picture && !/^\d+$/.test(fact.picture)) assert.ok(existsSync(join(assets, `pictures/${fact.picture}.svg`)), fact.picture);
});

test("everything that is said has its recording, and only that (scripts/voice.py)", () => {
    const names = spoken.map(slug);
    assert.equal(new Set(names).size, names.length);
    assert.deepEqual(readdirSync(join(assets, "voice")).filter(name => name.endsWith(".mp3")).sort(), names.map(name => `${name}.mp3`).sort());
    for (const name of names) assert.ok(readFileSync(join(assets, `voice/${name}.mp3`)).length > 1200, name);
});
