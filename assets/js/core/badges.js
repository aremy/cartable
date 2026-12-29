/** Badges are worked out from the progress: nothing more to save. Texts: `badge_<id>` in strings.js */
import { STICKER_LEVEL, factsOf, levelOf } from "./engine.js";

/** What a child has done with one tool */
export function toolSummary(tool, profile) {
    const mine = profile.tools[tool.id];
    const facts = factsOf(tool, tool.groups(profile), profile);
    const known = mine?.facts ?? {};
    return {
        total: facts.length,
        seen: facts.filter(fact => known[fact.key]).length,
        stickers: facts.filter(fact => levelOf(known, fact.key) >= STICKER_LEVEL).length,
        record: mine?.record ?? 0,
        missions: mine?.missions ?? 0,
        best: mine?.best ?? 0,
    };
}

export function summary(tools, profile) {
    const each = tools.map(tool => toolSummary(tool, profile));
    return {
        points: profile.points,
        missions: profile.missions,
        days: profile.days.length,
        images: profile.images.length,
        stickers: each.reduce((sum, one) => sum + one.stickers, 0),
        record: Math.max(...each.map(one => one.record)),
        best: Math.max(...each.map(one => one.best)),
        /** every game of one subject tried: maths or English */
        explored: ["maths", "english"].some(subject => tools.every((tool, i) => tool.subject !== subject || each[i].seen)),
    };
}

export const BADGES = [
    { id: "first", picture: "rocket", won: s => s.missions >= 1 },
    { id: "perfect", picture: "target", won: s => s.best >= 10 },
    { id: "days", picture: "fire", won: s => s.days >= 5 },
    { id: "sticker", picture: "sparkle", won: s => s.stickers >= 1 },
    { id: "treasure", picture: "gem", won: s => s.stickers >= 50 },
    { id: "fast", picture: "lightning", won: s => s.record >= 20 },
    { id: "explorer", picture: "compass", won: s => s.explored },
    { id: "collection", picture: "frame", won: s => s.images >= 12 },
];
