import { grammarTool } from "../english/games.js";
import { GRAMMAR } from "../english/grammar.js";

export const tool = grammarTool({
    id: "grammar",
    title: "La grammaire",
    howTool: "Une phrase à compléter, avec sa traduction. En cas d’erreur, la règle s’affiche en une ligne et la phrase entière est lue à voix haute.",
}, GRAMMAR);
