import test from "node:test";
import assert from "node:assert/strict";
import * as engine from "../assets/js/tables/engine.js";

const NOW = Date.UTC(2026, 0, 10);
const { DAY } = engine;
const known = (tables, level, due) => Object.fromEntries(engine.factsOf(tables, 10).map(f => [f.key, { level, due }]));

test("3 × 7 and 7 × 3 are the same fact, 55 facts up to 10", () => {
    assert.equal(engine.factKey(7, 3), engine.factKey(3, 7));
    assert.equal(engine.factsOf([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 10).length, 55);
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

test("a mission has 10 different facts of the chosen tables, with right answers", () => {
    for (let i = 0; i < 300; i++) {
        const facts = i % 2 ? known([7], 3, NOW) : {};
        const mission = engine.buildMission(facts, [7], 10, NOW);
        assert.equal(new Set(mission.map(q => q.key)).size, engine.MISSION_LENGTH);
        for (const q of mission) {
            assert.ok(q.a === 7 || q.b === 7);
            assert.equal(q.missing ? q.a * q.answer : q.answer, q.a * q.b);
            assert.ok(!q.missing || facts[q.key].level >= engine.STICKER_LEVEL);
        }
    }
});

test("reviews come before new facts, and new facts are limited", () => {
    const facts = known([2], 1, NOW);
    delete facts["2x9"];
    const mission = engine.buildMission(facts, [2, 5], 10, NOW).map(q => q.key);
    assert.equal(mission.filter(key => facts[key]).length, 9);
    const rested = known([2], 2, NOW + DAY);
    const mixed = engine.buildMission(rested, [2, 3, 4], 10, NOW).map(q => q.key);
    assert.equal(mixed.filter(key => !rested[key]).length, engine.MAX_NEW_FACTS);
});

test("a mission starts with the best known fact", () => {
    const facts = { ...known([6], 1, NOW), "2x6": { level: 4, due: NOW } };
    assert.equal(engine.buildMission(facts, [6], 10, NOW)[0].key, "2x6");
});

test("the challenge never asks the same fact twice in a row", () => {
    let previous;
    for (let i = 0; i < 500; i++) {
        const { key } = engine.pickChallengeQuestion({}, [1], 10, previous);
        assert.notEqual(key, previous);
        previous = key;
    }
});

test("suggests the next table when the current ones are known", () => {
    assert.equal(engine.suggestTable({}, [2], 10), null);
    assert.equal(engine.suggestTable(known([2, 5, 10], 2, NOW), [2, 5, 10], 10), 1);
    const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    assert.equal(engine.suggestTable(known(all, 4, NOW), all, 10), null);
});
