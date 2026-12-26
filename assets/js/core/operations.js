/**
 * Shared by the four tools about operations. A fact is { key, a, b, result }.
 */
export const range = (from, to, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/**
 * Show a fact in a random order when it does not matter. Once it is well known, sometimes hide
 * the second number (7 × ? = 56) rather than the result, which prepares the opposite operation.
 */
export function toQuestion(fact, level, random = Math.random, { swap = false } = {}) {
    const [a, b] = swap && !fact.fixed && random() < 0.5 ? [fact.b, fact.a] : [fact.a, fact.b];
    const missing = Boolean(fact.hole) || (level >= 3 && random() < 0.5);
    return { fact, key: fact.key, a, b, result: fact.result, missing, answer: missing ? b : fact.result };
}

/** What to write on each side of the answer */
export const operationLine = (sign, { a, b, result, missing }) =>
    (missing ? [`${a} ${sign} `, ` = ${result}`] : [`${a} ${sign} ${b} = `, ""]);

export const solved = (sign, { a, b, result }) => `${a} ${sign} ${b} = ${result}`;

/** Same picks every time, so that progress can be remembered: every `step`-th pair that fits */
export function sample(pairs, count) {
    const step = pairs.length / count;
    return Array.from({ length: Math.min(count, pairs.length) }, (_, i) => pairs[Math.floor(i * step)]);
}
