import test from "node:test";
import assert from "node:assert/strict";
import { strategy } from "../assets/js/tables/engine.js";
import { STRINGS, translator } from "../assets/js/tables/strings.js";
import { IMAGES } from "../assets/js/tables/images.js";

const OPERATIONS = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b };

test("both languages have the same texts", () => {
    assert.deepEqual(Object.keys(STRINGS.fr), Object.keys(STRINGS.en));
    assert.deepEqual(Object.keys(STRINGS.fr.tips), Object.keys(STRINGS.en.tips));
    for (const key of Object.keys(STRINGS.fr)) {
        assert.equal(typeof STRINGS.fr[key], typeof STRINGS.en[key], key);
        if (Array.isArray(STRINGS.fr[key])) assert.equal(STRINGS.fr[key].length, STRINGS.en[key].length, key);
    }
});

test("plurals follow each language", () => {
    const [fr, en] = [translator("fr"), translator("en")];
    assert.deepEqual([0, 1, 2].map(n => fr("points", { n })), ["0 bon point", "1 bon point", "2 bons points"]);
    assert.deepEqual([0, 1, 2].map(n => en("points", { n })), ["0 merit points", "1 merit point", "2 merit points"]);
});

test("every tip is right, in both languages", () => {
    for (const lang of ["fr", "en"]) {
        const t = translator(lang);
        for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) {
            const text = t.tip(strategy(a, b));
            assert.ok(!/undefined|NaN/.test(text), text);
            assert.ok(text.includes(String(a * b)), text);
            for (const [, x, sign, y, z] of text.matchAll(/(\d+) ([+−×]) (\d+) = (\d+)/g)) {
                assert.equal(OPERATIONS[sign](+x, +y), +z, text);
            }
        }
    }
});

test("picture cards are unique and translated", () => {
    assert.equal(new Set(IMAGES.map(i => i.id)).size, IMAGES.length);
    assert.equal(new Set(IMAGES.map(i => i.emoji)).size, IMAGES.length);
    for (const image of IMAGES) assert.ok(image.fr.things && image.fr.parts && image.en.things && image.en.parts, image.id);
});
