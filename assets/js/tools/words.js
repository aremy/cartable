import { wordsTool } from "../english/games.js";
import { WORDS } from "../english/words.js";

export const tool = wordsTool({
    id: "words",
    title: "Les mots",
    howTool: "L’enfant entend et lit un mot anglais, puis choisit son dessin ou son sens. Quand il le connaît, c’est l’inverse : à lui de retrouver le mot anglais.",
}, WORDS);
