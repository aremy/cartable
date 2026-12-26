/** Each page names its tool: <body data-tool="tables"> */
import { start } from "./core/game.js";

const { tool } = await import(`./tools/${document.body.dataset.tool}.js`);
start(tool);
