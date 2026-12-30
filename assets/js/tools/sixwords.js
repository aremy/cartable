import { wordsTool } from "../english/games.js";
import { SIX_WORDS } from "../english/words.js";

export const tool = wordsTool({
    id: "sixwords",
    title: "Mots de 6e",
    howTool: "Le vocabulaire courant de la 6e, de la journée du collégien aux faux amis. D’abord comprendre, puis retrouver le mot anglais.",
}, SIX_WORDS);
