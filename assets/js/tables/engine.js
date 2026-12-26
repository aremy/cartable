/**
 * Times tables: which question to ask, and what the child knows so far.
 * No DOM and no storage here, so that everything can be unit tested.
 *
 * A "fact" is a product whatever the order: 3 × 7 and 7 × 3 share the key "3x7".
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

/** Days to wait before the next review, by level */
const REVIEW_DAYS = [0, 0, 1, 3, 10];

/** From the easiest table to the hardest */
export const TABLE_ORDER = [2, 10, 5, 1, 3, 4, 9, 6, 8, 7, 11, 12];

export const factKey = (a, b) => `${Math.min(a, b)}x${Math.max(a, b)}`;

export function factsOf(tables, max) {
    const keys = new Set();
    for (const a of tables) {
        for (let b = 1; b <= max; b++) keys.add(factKey(a, b));
    }
    return [...keys].map(key => {
        const [a, b] = key.split("x").map(Number);
        return { key, a, b };
    });
}

export const levelOf = (facts, key) => facts[key]?.level ?? 0;
const isNew = (facts, key) => !facts[key];
export const isDue = (facts, key, now) => !facts[key] || facts[key].due <= now;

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

/**
 * Show a fact in a random order. Once it is well known, sometimes hide a factor
 * (7 × ? = 56) rather than the product: a first step towards division.
 */
export function toQuestion(fact, level, random = Math.random) {
    const [a, b] = random() < 0.5 ? [fact.a, fact.b] : [fact.b, fact.a];
    const missing = level >= STICKER_LEVEL && random() < 0.5;
    return { key: fact.key, a, b, missing, answer: missing ? b : a * b };
}

/**
 * The questions of a mission: facts to review first (weakest first), then a few new ones.
 * What is already known only fills the gaps. Starts with the best known one, for confidence.
 */
export function buildMission(facts, tables, max, now, random = Math.random) {
    const pool = shuffle(factsOf(tables, max), random);
    const level = fact => levelOf(facts, fact.key);
    const byLevel = (x, y) => level(x) - level(y);

    const fresh = pool.filter(f => isNew(facts, f.key));
    const seen = pool.filter(f => !isNew(facts, f.key));
    const due = seen.filter(f => isDue(facts, f.key, now)).sort(byLevel);
    const early = seen.filter(f => !isDue(facts, f.key, now)).sort((x, y) => facts[x.key].due - facts[y.key].due);

    const chosen = [
        ...due.slice(0, MISSION_LENGTH),
        ...fresh.slice(0, MAX_NEW_FACTS),
        ...early,
        ...fresh.slice(MAX_NEW_FACTS),
    ].slice(0, MISSION_LENGTH);

    const ordered = shuffle(chosen, random);
    const best = ordered.reduce((top, f) => (level(f) > level(top) ? f : top), ordered[0]);
    return [best, ...ordered.filter(f => f !== best)].map(f => toQuestion(f, level(f), random));
}

/**
 * Next question of the challenge: known facts if there are enough of them, never the same in a row
 */
export function pickChallengeQuestion(facts, tables, max, previousKey, random = Math.random) {
    const all = factsOf(tables, max);
    const known = all.filter(f => levelOf(facts, f.key) >= 1);
    const pool = (known.length >= 5 ? known : all).filter(f => f.key !== previousKey);
    return toQuestion(pool[Math.floor(random() * pool.length)], 0, random);
}

/** Next table to suggest once every fact of the current ones has been answered well at least twice */
export function suggestTable(facts, tables, max) {
    if (!factsOf(tables, max).every(f => levelOf(facts, f.key) >= 2)) return null;
    return TABLE_ORDER.find(n => n <= max && !tables.includes(n)) ?? null;
}

/**
 * How to find a × b again without knowing it by heart.
 * Returns a tip name, to be worded in each language, and its numbers.
 */
export function strategy(a, b) {
    const product = a * b;
    const has = n => a === n || b === n;
    const other = n => (a === n ? b : a);
    if (has(1)) return { tip: "one", n: other(1), product };
    if (has(10)) return { tip: "ten", n: other(10), product };
    if (has(2)) return { tip: "double", n: other(2), product };
    if (has(5)) return { tip: "five", n: other(5), tens: 10 * other(5), product };
    if (has(9)) return { tip: "nine", n: other(9), tens: 10 * other(9), product };
    if (has(11)) return { tip: "eleven", n: other(11), tens: 10 * other(11), product };
    if (has(4)) return { tip: "four", n: other(4), twice: 2 * other(4), product };
    if (has(3)) return { tip: "three", n: other(3), twice: 2 * other(3), product };
    if (has(6)) return { tip: "six", n: other(6), five: 5 * other(6), product };
    if (has(8)) return { tip: "eight", n: other(8), four: 4 * other(8), product };
    if (has(12)) return { tip: "twelve", n: other(12), tens: 10 * other(12), twice: 2 * other(12), product };
    return { tip: "seven", n: other(7), five: 5 * other(7), twice: 2 * other(7), product };
}
