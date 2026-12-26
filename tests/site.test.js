import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { pages as generate } from "../scripts/pages.mjs";
import { dirname, join, relative } from "node:path";

const root = join(import.meta.dirname, "..");
const files = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => relative(root, join(entry.parentPath, entry.name)).replaceAll("\\", "/"))
    .filter(path => !/^(\.git|node_modules|_site)/.test(path));
const pages = files.filter(path => path.endsWith(".html"));
const target = path => (path === "" || path.endsWith("/") || path === "." ? join(path, "index.html") : path);

test("the offline list has every file of the site, and only existing ones", () => {
    const listed = [...readFileSync(join(root, "sw.js"), "utf8").match(/FILES = \[([^\]]+)/)[1].matchAll(/"([^"]+)"/g)]
        .map(([, path]) => target(path));
    const expected = files.filter(path => pages.includes(path) || path.endsWith(".webmanifest") || (path.startsWith("assets/") && !path.endsWith(".txt")));
    assert.deepEqual(listed.sort(), expected.sort());
});

test("links between pages and files are not broken, and stay relative", () => {
    for (const page of pages) {
        for (const [, url] of readFileSync(join(root, page), "utf8").matchAll(/(?:href|src)="([^"#]*)(?:#[^"]*)?"/g)) {
            if (!url || url.startsWith("https://aremy.github.io/cartable/")) continue;
            assert.ok(!/^(\/|https?:)/.test(url), `${page}: ${url}`);
            assert.ok(existsSync(join(root, target(join(dirname(page), url)))), `${page}: ${url}`);
        }
    }
});

test("the pages are up to date with scripts/pages.mjs (npm run pages)", () => {
    const expected = generate();
    assert.deepEqual(Object.keys(expected).sort(), [...pages].sort());
    for (const [path, html] of Object.entries(expected)) assert.equal(readFileSync(join(root, path), "utf8"), html, path);
});

test("the publication copies every page", () => {
    const [, copied] = readFileSync(join(root, ".github/workflows/test.yml"), "utf8").match(/cp -r (.+) _site/);
    for (const page of pages) assert.ok(copied.split(" ").includes(page.split("/")[0]), page);
});
