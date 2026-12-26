import test from "node:test";
import assert from "node:assert/strict";
import { cleanState, createStore } from "../assets/js/core/store.js";

const memory = (initial = {}) => ({
    data: { ...initial },
    getItem(key) { return this.data[key] ?? null; },
    setItem(key, value) { this.data[key] = value; },
});

test("progress survives a reload", () => {
    const storage = memory();
    const store = createStore(storage);
    store.profile.points = 7;
    store.profile.facts["3x7"] = { level: 2, due: 5 };
    store.save();
    const again = createStore(storage);
    assert.equal(again.profile.points, 7);
    assert.deepEqual(again.profile.facts, { "3x7": { level: 2, due: 5 } });
});

test("broken or blocked storage does not prevent playing", () => {
    assert.equal(createStore(memory({ cartable: "{oops" })).profile.points, 0);
    const blocked = createStore({ getItem() { throw new Error(); }, setItem() { throw new Error(); } });
    blocked.save();
    assert.equal(blocked.persistent, false);
    assert.ok(blocked.profile);
});

test("export then import gives the same state, for several children", () => {
    const store = createStore(memory());
    store.addProfile("Zoé", "🐼");
    store.profile.points = 12;
    const other = createStore(memory());
    assert.equal(other.import(store.export()), true);
    assert.deepEqual(other.state, store.state);
});

test("a foreign file is refused and leaves everything as it was", () => {
    const store = createStore(memory());
    store.profile.points = 3;
    for (const text of ["", "nope", "null", "[]", "{}", '{"version":99,"profiles":[{}]}']) assert.equal(store.import(text), false);
    assert.equal(store.profile.points, 3);
});

test("odd values are cleaned", () => {
    const { profiles: [p, q] } = cleanState({
        version: 1,
        profiles: [{ id: "a", points: -4, max: 99, tables: [0, 3, 3, "x", 42], avatar: "<b>", name: 5,
            facts: { "9x2": { level: 1 }, "2x9": { level: 77, due: "x" }, __proto__x: {} }, days: ["hier"] }, { id: "a" }],
    });
    assert.deepEqual([p.points, p.max, p.tables, p.name, p.days], [0, 10, [3], "", []]);
    assert.deepEqual(p.facts, { "2x9": { level: 0, due: 0 } });
    assert.notEqual(p.id, q.id);
});

test("removing the last child leaves a fresh one", () => {
    const store = createStore(memory());
    store.removeProfile("first");
    assert.equal(store.state.profiles.length, 1);
    assert.ok(store.profile);
});
