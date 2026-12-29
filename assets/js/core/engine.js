/**
 * Which question to ask, and what the child knows so far. Shared by every tool.
 * No DOM and no storage here, so that everything can be unit tested.
 *
 * A "fact" is something to learn, with a unique key: "3x7" for 3 × 7 and 7 × 3.
 * Each fact has a level (Leitner boxes): it climbs with each right answer given when a review
 * is due, and the higher it is, the longer we wait before asking again.
 */
export const DAY = 24 * 60 * 60 * 1000;
export const MISSION_LENGTH = 10;
export const MAX_NEW_FACTS = 6;
export const STICKER_LEVEL = 3;
export const MAX_LEVEL = 4;
export const CARD_PRICE = 10;
export const RECORD_BONUS = 5;
export const CHALLENGE_SECONDS = 60;

/** How missions adapt by themselves: questions borrowed from the next series, or from the previous one */
export const HARDER_FACTS = 3;
export const EASIER_FACTS = 3;
/** Answers needed before judging how a series is going */
const ENOUGH = 6;

/** Days to wait before the next review, by level */
const REVIEW_DAYS = [0, 0, 1, 3, 10];

export const levelOf = (known, key) => known[key]?.level ?? 0;
const isNew = (known, key) => !known[key];
export const isDue = (known, key, now) => !known[key] || known[key].due <= now;

/** The facts of several groups, without duplicates (5 + 5 is both a double and a sum up to 10) */
export function factsOf(tool, groupIds, settings) {
    const facts = new Map();
    for (const id of groupIds) {
        for (const fact of tool.facts(id, settings)) if (!facts.has(fact.key)) facts.set(fact.key, fact);
    }
    return [...facts.values()];
}

/**
 * Result of a first answer to a fact. Returns the new state of this fact.
 */
export function review(fact, isRight, now) {
    const level = fact?.level ?? 0;
    if (!isRight) {
        return { level: Math.max(level - 1, 0), due: now };
    }
    if (fact && fact.due > now) return fact; // right but too early to prove anything new
    const next = Math.min(level + 1, MAX_LEVEL);
    return { level: next, due: now + REVIEW_DAYS[next] * DAY };
}

export function shuffle(list, random = Math.random) {
    const result = [...list];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

/** Facts sorted by usefulness: to review (weakest first), a few new ones, then the rest */
function prioritize(known, pool, now, random) {
    const all = shuffle(pool, random);
    const fresh = all.filter(f => isNew(known, f.key));
    const seen = all.filter(f => !isNew(known, f.key));
    const due = seen.filter(f => isDue(known, f.key, now)).sort((x, y) => levelOf(known, x.key) - levelOf(known, y.key));
    const early = seen.filter(f => !isDue(known, f.key, now)).sort((x, y) => known[x.key].due - known[y.key].due);
    return { due, fresh, early };
}

/**
 * The facts of a mission. What is already known only fills the gaps.
 * Starts with the best known one, for confidence.
 */
export function buildMission(known, pool, now, random = Math.random, extra = { facts: [], count: 0 }) {
    const keys = new Set(pool.map(f => f.key));
    const others = prioritize(known, extra.facts.filter(f => !keys.has(f.key)), now, random);
    const { due, fresh, early } = prioritize(known, pool, now, random);
    const chosen = [
        ...[...others.fresh, ...others.due, ...others.early].slice(0, extra.count),
        ...due.slice(0, MISSION_LENGTH),
        ...fresh.slice(0, MAX_NEW_FACTS),
        ...early,
        ...fresh.slice(MAX_NEW_FACTS),
    ].slice(0, MISSION_LENGTH);
    const ordered = shuffle(chosen, random);
    const best = ordered.reduce((top, f) => (levelOf(known, f.key) > levelOf(known, top.key) ? f : top), ordered[0]);
    return [best, ...ordered.filter(f => f !== best)];
}

/** The facts of a printed worksheet: to review first, in a random order */
export function buildWorksheet(known, pool, count, now, random = Math.random) {
    const { due, fresh, early } = prioritize(known, pool, now, random);
    return shuffle([...due, ...fresh, ...early].slice(0, count), random);
}

/**
 * Next fact of the challenge: known ones if there are enough of them, never the same in a row
 */
export function pickChallengeFact(known, pool, previousKey, random = Math.random) {
    // no time for written calculations in columns, unless there is nothing else
    const quick = pool.filter(f => !f.posed);
    if (quick.length) pool = quick;
    const familiar = pool.filter(f => levelOf(known, f.key) >= 1);
    const candidates = (familiar.length >= 5 ? familiar : pool).filter(f => f.key !== previousKey);
    return candidates[Math.floor(random() * candidates.length)];
}

/** Share of the facts already met that are known, or null when it is too early to say */
function successRate(known, facts) {
    const seen = facts.filter(f => known[f.key]);
    return seen.length < ENOUGH ? null : seen.filter(f => levelOf(known, f.key) >= 1).length / seen.length;
}
const goesWell = (known, facts) => (successRate(known, facts) ?? 0) >= 0.75;

/** The hardest of these groups, with the ones just before and after it */
function around(tool, groupIds, settings) {
    const available = tool.groups(settings);
    const order = tool.order.filter(id => available.includes(id));
    const last = Math.max(...groupIds.map(id => order.indexOf(id)));
    return { previous: order[last - 1], hardest: order[last], next: order[last + 1] };
}

/** Where to start: the school year (1 to 6) only chooses the first groups, everything else stays open */
export const startGroups = (tool, grade) => [...(tool.start[grade] ?? tool.defaults)];

/**
 * What to slip into a mission besides the current groups: a taste of the next one when all goes well,
 * some of the previous one when it is hard. Nothing tells the child.
 */
export function extraFacts(tool, known, groupIds, settings) {
    const { previous, hardest, next } = around(tool, groupIds, settings);
    const rate = successRate(known, tool.facts(hardest, settings));
    if (rate !== null && rate >= 0.75 && next) return { facts: tool.facts(next, settings), count: HARDER_FACTS };
    if (rate !== null && rate < 0.5 && previous) return { facts: tool.facts(previous, settings), count: EASIER_FACTS };
    return { facts: [], count: 0 };
}

/** The groups, with the next ones once their first questions went well */
export function climb(tool, known, groupIds, settings) {
    const groups = [...groupIds];
    for (;;) {
        const { next } = around(tool, groups, settings);
        if (!next || !goesWell(known, tool.facts(next, settings))) return groups;
        groups.push(next);
    }
}

/** Next group to suggest once every fact of the current ones has been answered well at least twice */
export function suggestGroup(tool, known, groupIds, settings) {
    if (!factsOf(tool, groupIds, settings).every(f => levelOf(known, f.key) >= 2)) return null;
    const available = tool.groups(settings);
    return tool.order.find(id => available.includes(id) && !groupIds.includes(id)) ?? null;
}
