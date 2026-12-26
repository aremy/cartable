/**
 * Shared by the four tools about operations. A fact is { key, a, b, result }.
 */
export const range = (from, to, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/** 7.5 is written 7,5 in French. Also removes the noise of 0.1 + 0.2 */
export const isEnglish = () => globalThis.document?.documentElement.lang === "en";
export const round = n => Math.round(n * 100) / 100;
export const number = n => String(round(n)).replace(".", isEnglish() ? "." : ",");
export const numbers = values => Object.fromEntries(Object.entries(values).map(([name, n]) => [name, typeof n === "number" ? number(n) : n]));

/**
 * Show a fact in a random order when it does not matter. Once it is well known, sometimes hide
 * the second number (7 × ? = 56) rather than the result, which prepares the opposite operation.
 */
export function toQuestion(fact, level, random = Math.random, { swap = false } = {}) {
    const [a, b] = swap && !fact.fixed && random() < 0.5 ? [fact.b, fact.a] : [fact.a, fact.b];
    const missing = Boolean(fact.hole) || (!fact.posed && level >= 3 && random() < 0.5);
    return { fact, key: fact.key, a, b, result: fact.result, missing, answer: missing ? b : fact.result };
}

/** What to write on each side of the answer */
export const operationLine = (sign, { a, b, result, missing }) =>
    (missing ? [`${number(a)} ${sign} `, ` = ${number(result)}`] : [`${number(a)} ${sign} ${number(b)} = `, ""]);

export const solved = (sign, { a, b, result }) => `${number(a)} ${sign} ${number(b)} = ${number(result)}`;

/** Same picks every time, so that progress can be remembered: every `step`-th pair that fits */
export function sample(pairs, count) {
    const step = pairs.length / count;
    return Array.from({ length: Math.min(count, pairs.length) }, (_, i) => pairs[Math.floor(i * step)]);
}

/**
 * A written calculation, column by column from the right: { top, bottom, result, carry }.
 * `carry`: this column needed ten more (subtraction) or gives one to the next (addition).
 */
export function columnsOf(sign, { a, b, result }) {
    const decimals = Math.max(...[a, b, result].map(n => String(round(n)).split(".")[1]?.length ?? 0));
    const digits = n => [...String(Math.round(n * 10 ** decimals)).padStart(decimals + 1, "0")].reverse();
    const [top, bottom, below] = [a, b, result].map(digits);
    let carry = 0;
    const columns = Array.from({ length: Math.max(top.length, below.length) }, (_, i) => {
        const [x, y] = [Number(top[i] ?? 0), Number(bottom[i] ?? 0)];
        const received = carry;
        carry = Number(sign === "+" ? x + y + received >= 10 : x < y + received);
        return { top: top[i] ?? "", bottom: bottom[i] ?? "", result: below[i] ?? "", received, carry };
    });
    return { columns, decimals };
}

/** The first column with a carry, to explain it: { x, y, sum, digit }, or null */
export function firstCarry(sign, fact) {
    const column = columnsOf(sign, fact).columns.find(({ carry }) => carry);
    if (!column) return null;
    const [x, y] = [Number(column.top), Number(column.bottom)];
    return sign === "+" ? { x, y, sum: x + y, digit: x + y - 10 } : { x, y, ten: x + 10, digit: x + 10 - y };
}
