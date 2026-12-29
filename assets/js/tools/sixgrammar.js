import { grammarTool } from "../english/games.js";
import { SIX_GRAMMAR } from "../english/grammar.js";

export const tool = grammarTool({
    id: "sixgrammar",
    title: "Grammaire de 6e",
    howTool: "Les deux présents, le passé, le futur, les comparaisons. Une phrase à compléter, avec sa traduction, et la règle en cas d’erreur.",
}, SIX_GRAMMAR);
