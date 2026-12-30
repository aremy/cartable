/** Everything the English games say aloud, one text per line: node scripts/spoken.mjs */
import { SUBJECTS } from "../assets/js/core/paths.js";
import { slug } from "../assets/js/core/voice.js";

const tools = await Promise.all(SUBJECTS.english.map(async id => (await import(`../assets/js/tools/${id}.js`)).tool));
const texts = tools.flatMap(tool => tool.order.flatMap(id => tool.facts(id).map(fact => fact.spoken ?? fact.en)));
/** "go straight on" and "Go straight on." share one recording */
export const spoken = [...new Map(texts.map(text => [slug(text), text])).values()].sort();

if (process.argv[1] === import.meta.filename) console.log(spoken.join("\n"));
