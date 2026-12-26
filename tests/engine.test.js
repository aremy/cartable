import test from "node:test";
import assert from "node:assert/strict";
import * as engine from "../assets/js/core/engine.js";
import { tool as tables } from "../assets/js/tools/tables.js";
import { tool as subtractions } from "../assets/js/tools/subtractions.js";
import { tool as additions } from "../assets/js/tools/additions.js";

const NOW = Date.UTC(2026, 0, 10);
const TEN = { max: 10 };
const { DAY } = engine;
const facts = (...ids) => engine.factsOf(tables, ids.map(String), TEN);
const known = (list, level, due) => Object.fromEntries(list.map(f => [f.key, { level, due }]));

test("3 × 7 and 7 × 3 are the same fact, 55 facts up to 10", () => {
    assert.equal(facts(1, 2, 3, 4, 5, 6, 7, 8, 9, 10).length, 55);
});

test("a fact shared by two groups is only asked once", () => {
    const keys = engine.factsOf(additions, ["ten", "doubles"], TEN).map(f => f.key);
    assert.equal(new Set(keys).size, keys.length);
});

test("a fact climbs only when its review is due", () => {
    let fact = engine.review(undefined, true, NOW);
    assert.deepEqual(fact, { level: 1, due: NOW });
    fact = engine.review(fact, true, NOW);
    assert.deepEqual(fact, { level: 2, due: NOW + DAY });
    assert.equal(engine.review(fact, true, NOW + 1), fact);
    fact = engine.review(fact, true, NOW + DAY);
    assert.deepEqual(fact, { level: 3, due: NOW + 4 * DAY });
    fact = engine.review(engine.review(fact, true, NOW + 4 * DAY), true, NOW + 14 * DAY);
    assert.equal(fact.level, engine.MAX_LEVEL);
});

test("a mistake goes down one level and is due at once, never below 0", () => {
    assert.deepEqual(engine.review({ level: 3, due: NOW + DAY }, false, NOW), { level: 2, due: NOW });
    assert.deepEqual(engine.review(undefined, false, NOW), { level: 0, due: NOW });
});

test("a mission has 10 different facts", () => {
    for (let i = 0; i < 200; i++) {
        const mission = engine.buildMission(i % 2 ? known(facts(7), 3, NOW) : {}, facts(7), NOW);
        assert.equal(new Set(mission.map(f => f.key)).size, engine.MISSION_LENGTH);
    }
});

test("reviews come before new facts, and new facts are limited", () => {
    const state = known(facts(2), 1, NOW);
    delete state["2x9"];
    const mission = engine.buildMission(state, facts(2, 5), NOW);
    assert.equal(mission.filter(f => state[f.key]).length, 9);
    const rested = known(facts(2), 2, NOW + DAY);
    assert.equal(engine.buildMission(rested, facts(2, 3, 4), NOW).filter(f => !rested[f.key]).length, engine.MAX_NEW_FACTS);
});

test("a mission starts with the best known fact", () => {
    const state = { ...known(facts(6), 1, NOW), "2x6": { level: 4, due: NOW } };
    assert.equal(engine.buildMission(state, facts(6), NOW)[0].key, "2x6");
});

test("a worksheet takes what needs review first, without repeating", () => {
    const state = known(facts(2), 1, NOW);
    const sheet = engine.buildWorksheet(state, facts(2, 5, 10), 20, NOW).map(f => f.key);
    assert.equal(new Set(sheet).size, 20);
    assert.ok(Object.keys(state).every(key => sheet.includes(key)));
    assert.equal(engine.buildWorksheet({}, facts(2), 40, NOW).length, 10);
});

test("the challenge never asks the same fact twice in a row", () => {
    let previous;
    for (let i = 0; i < 500; i++) {
        const { key } = engine.pickChallengeFact({}, facts(1), previous);
        assert.notEqual(key, previous);
        previous = key;
    }
});

test("suggests the next group when the current ones are known", () => {
    assert.equal(engine.suggestGroup(tables, {}, ["2"], TEN), null);
    assert.equal(engine.suggestGroup(tables, known(facts(2, 5, 10), 2, NOW), ["2", "5", "10"], TEN), "1");
    const all = tables.groups(TEN);
    assert.equal(engine.suggestGroup(tables, known(facts(...all), 4, NOW), all, TEN), null);
});

const series = id => subtractions.facts(id, TEN);
const answered = (id, level, count = 6) => known(series(id).slice(0, count), level, NOW);

test("missions adapt: harder questions when all goes well, easier ones when it does not, nothing before knowing", () => {
    const extra = (state, groups) => engine.extraFacts(subtractions, state, groups, TEN);
    assert.equal(extra({}, ["twenty"]).count, 0);
    assert.equal(extra(answered("twenty", 1, 5), ["twenty"]).count, 0);
    assert.deepEqual(extra(answered("twenty", 1), ["twenty"]), { facts: series("tens"), count: engine.HARDER_FACTS });
    assert.deepEqual(extra(answered("twenty", 0), ["twenty"]), { facts: series("ten"), count: engine.EASIER_FACTS });
    assert.equal(extra(answered("ten", 0), ["ten"]).count, 0);
    const hardest = subtractions.order.at(-1);
    assert.equal(extra(answered(hardest, 1), [hardest]).count, 0);
});

test("the extra questions are in the mission, which keeps its length", () => {
    const state = answered("twenty", 1);
    const extra = engine.extraFacts(subtractions, state, ["twenty"], TEN);
    const mission = engine.buildMission(state, series("twenty"), NOW, Math.random, extra);
    const harder = new Set(series("tens").map(f => f.key));
    assert.equal(new Set(mission.map(f => f.key)).size, engine.MISSION_LENGTH);
    assert.equal(mission.filter(f => harder.has(f.key)).length, engine.HARDER_FACTS);
});

test("the next series joins once its first questions went well, one after the other", () => {
    const climb = state => engine.climb(subtractions, state, ["twenty"], TEN);
    assert.deepEqual(climb({}), ["twenty"]);
    assert.deepEqual(climb(answered("tens", 0)), ["twenty"]);
    assert.deepEqual(climb(answered("tens", 1)), ["twenty", "tens"]);
    assert.deepEqual(climb({ ...answered("tens", 1), ...answered("unit", 2) }), ["twenty", "tens", "unit"]);
});

test("the school year only moves the starting point", () => {
    assert.deepEqual(engine.startGroups(subtractions, undefined), subtractions.defaults);
    assert.notDeepEqual(engine.startGroups(subtractions, 1), engine.startGroups(subtractions, 5));
});

test("the challenge leaves out the calculations in columns, unless there is nothing else", () => {
    const pool = [...series("three"), ...series("ten")];
    for (let i = 0; i < 100; i++) assert.ok(!engine.pickChallengeFact({}, pool).posed);
    assert.ok(engine.pickChallengeFact({}, series("three")).posed);
});
