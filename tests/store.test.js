import test from "node:test";
import assert from "node:assert/strict";
import { cleanState, createStore } from "../assets/js/core/store.js";

const memory = (initial = {}) => ({
    data: { ...initial },
    getItem(key) { return this.data[key] ?? null; },
    setItem(key, value) { this.data[key] = value; },
    removeItem(key) { delete this.data[key]; },
});

test("progress survives a reload", () => {
    const storage = memory();
    const store = createStore(storage);
    store.profile.points = 7;
    store.profile.tools.tables = { groups: ["3"], facts: { "3x7": { level: 2, due: 5 } }, record: 4, missions: 3, best: 9 };
    store.save();
    const again = createStore(storage);
    assert.equal(again.profile.points, 7);
    assert.deepEqual(again.profile.tools.tables, { groups: ["3"], facts: { "3x7": { level: 2, due: 5 } }, record: 4, missions: 3, best: 9 });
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

test("the first version, with the times tables only, is taken over", () => {
    const { version, profiles: [p] } = cleanState({
        version: 1,
        profiles: [{ id: "a", name: "Zoé", points: 8, max: 12, tables: [3, 12], record: 14, images: ["cat"], missions: 2, days: ["2026-12-26"],
            facts: { "3x7": { level: 2, due: 5 } } }],
    });
    assert.equal(version, 2);
    assert.deepEqual([p.name, p.points, p.max, p.images, p.missions, p.days], ["Zoé", 8, 12, ["cat"], 2, ["2026-12-26"]]);
    assert.deepEqual(p.tools, { tables: { groups: ["3", "12"], facts: { "3x7": { level: 2, due: 5 } }, record: 14, missions: 0, best: 0 } });
});

test("odd values are cleaned", () => {
    const { profiles: [p, q] } = cleanState({
        version: 2,
        profiles: [{ id: "a", points: -4, max: 99, avatar: "<b>", name: 5, days: ["hier"],
            tools: { tables: { groups: [3, "3", "3"], facts: { "2x9": { level: 77, due: "x" }, "<i>": {} } }, "B@d": {} } }, { id: "a" }],
    });
    assert.deepEqual([p.points, p.max, p.name, p.days], [0, 10, "", []]);
    assert.deepEqual(p.tools, { tables: { groups: ["3"], facts: { "2x9": { level: 0, due: 0 } }, record: 0, missions: 0, best: 0 } });
    assert.notEqual(p.id, q.id);
});

test("removing the last child leaves a fresh one", () => {
    const store = createStore(memory());
    store.removeProfile("first");
    assert.equal(store.state.profiles.length, 1);
    assert.ok(store.profile);
});

test("resetting a player erases their progress only, and keeps who they are", () => {
    const storage = memory();
    const store = createStore(storage);
    store.profile.points = 5;
    store.addProfile("Zoé", "🐼");
    const { id } = store.profile;
    Object.assign(store.profile, { max: 12, points: 12, images: ["cat"], missions: 2, days: ["2026-12-26"], tools: { tables: { groups: ["3"], facts: { "3x7": { level: 2, due: 5 } }, record: 4, missions: 2, best: 9 } } });
    store.save();
    store.resetProfile(id);
    const again = createStore(storage);
    assert.deepEqual(again.profile, { id, name: "Zoé", avatar: "🐼", max: 12, points: 0, images: [], missions: 0, days: [], tools: {} });
    assert.equal(again.state.profiles[0].points, 5);
});

test("erasing everything leaves nothing in the browser, and nothing of the other sites is touched", () => {
    const storage = memory({ other: "kept" });
    const store = createStore(storage);
    store.addProfile("Zoé", "🐼");
    store.clear();
    assert.deepEqual(storage.data, { other: "kept" });
    assert.equal(store.state.profiles.length, 1);
    assert.equal(store.profile.name, "");
});

test("the school year is kept, and restarts only the games that choose by themselves", () => {
    const storage = memory();
    const store = createStore(storage);
    const progress = chosen => ({ chosen, groups: ["ten"], facts: { "3-1": { level: 2, due: 5 } }, record: 0, missions: 1, best: 9 });
    Object.assign(store.profile.tools, { additions: progress(true), subtractions: progress(false) });
    store.setGrade(store.profile, 4);
    const { profile } = createStore(storage);
    assert.equal(profile.grade, 4);
    assert.deepEqual(profile.tools.additions, progress(true));
    assert.deepEqual(profile.tools.subtractions, { ...progress(false), groups: [] });
    assert.equal("grade" in cleanState({ version: 2, profiles: [{ grade: 9 }] }).profiles[0], false);
});
