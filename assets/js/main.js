import { SUBJECTS } from "./core/paths.js";

/** Each page names what it shows: a tool, <body data-tool="tables">, or the page of the player */
const { tool: id } = document.body.dataset;

if (id) {
    const [{ start }, { tool }] = await Promise.all([import("./core/game.js"), import(`./tools/${id}.js`)]);
    start(tool);
} else {
    const [{ start }, ...modules] = await Promise.all([import("./core/success.js"),
        ...Object.values(SUBJECTS).flat().map(name => import(`./tools/${name}.js`))]);
    start(modules.map(({ tool }) => tool));
}
