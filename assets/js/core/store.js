/**
 * Everything the site remembers stays in this browser (localStorage). Nothing is ever sent.
 * The key is prefixed: every site under the same github.io address shares the same storage.
 */
const KEY = "cartable";
const VERSION = 1;
export const AVATARS = ["🦊", "🐼", "🐸", "🦁", "🐧", "🐨", "🦄", "🐙", "🐯", "🐰", "🦖", "🐢"];

export const newProfile = (name = "", avatar = AVATARS[0], id = Date.now().toString(36)) => ({
    id, name, avatar,
    tables: [2, 5, 10], max: 10,
    facts: {}, points: 0, images: [], record: 0, missions: 0, days: [],
});

const newState = () => ({ version: VERSION, sound: true, current: "first", profiles: [newProfile("", AVATARS[0], "first")] });

const int = (value, min, max, fallback) => (Number.isInteger(value) && value >= min && value <= max ? value : fallback);
const list = value => (Array.isArray(value) ? value : []);

function cleanProfile(raw, index) {
    const max = raw?.max === 12 ? 12 : 10;
    const base = newProfile("", AVATARS[0], `p${index}`);
    const facts = {};
    for (const [key, fact] of Object.entries(raw?.facts ?? {})) {
        const match = /^(\d{1,2})x(\d{1,2})$/.exec(key);
        if (!match || +match[1] < 1 || +match[1] > +match[2] || +match[2] > 12) continue;
        facts[key] = { level: int(fact?.level, 0, 4, 0), due: Number.isFinite(fact?.due) ? fact.due : 0 };
    }
    const tables = [...new Set(list(raw?.tables).filter(n => int(n, 1, max, 0)))].sort((a, b) => a - b);
    return {
        id: typeof raw?.id === "string" && raw.id ? raw.id.slice(0, 40) : base.id,
        name: typeof raw?.name === "string" ? raw.name.slice(0, 20) : "",
        avatar: AVATARS.includes(raw?.avatar) ? raw.avatar : base.avatar,
        tables: tables.length ? tables : base.tables,
        max, facts,
        points: int(raw?.points, 0, 1e6, 0),
        images: [...new Set(list(raw?.images).filter(id => typeof id === "string"))].slice(0, 200),
        record: int(raw?.record, 0, 1e4, 0),
        missions: int(raw?.missions, 0, 1e6, 0),
        days: [...new Set(list(raw?.days).filter(day => /^\d{4}-\d{2}-\d{2}$/.test(day)))].slice(-400),
    };
}

/**
 * Turn anything (older version, edited file...) into a valid state, or null if it is not ours
 */
export function cleanState(raw) {
    if (!raw || typeof raw !== "object" || raw.version !== VERSION || !list(raw.profiles).length) return null;
    const ids = new Set();
    const profiles = raw.profiles.slice(0, 12).map(cleanProfile).map((profile, i) => {
        if (ids.has(profile.id)) profile.id = `${profile.id}-${i}`;
        ids.add(profile.id);
        return profile;
    });
    return {
        version: VERSION,
        sound: raw.sound !== false,
        current: ids.has(raw.current) ? raw.current : profiles[0].id,
        profiles,
    };
}

export function createStore(storage) {
    let state;
    let persistent = true;

    const load = () => {
        try {
            state = cleanState(JSON.parse(storage.getItem(KEY)));
        } catch {
            state = null;
        }
        state ??= newState();
    };
    const save = () => {
        try {
            storage.setItem(KEY, JSON.stringify(state));
            persistent = true;
        } catch {
            persistent = false; // private browsing or storage full: keep playing without saving
        }
    };
    load();

    return {
        load, save,
        get state() { return state; },
        get profile() { return state.profiles.find(p => p.id === state.current); },
        get persistent() { return persistent; },
        addProfile(name, avatar) {
            const profile = newProfile(name, avatar);
            state.profiles.push(profile);
            state.current = profile.id;
            save();
        },
        removeProfile(id) {
            state.profiles = state.profiles.filter(p => p.id !== id);
            if (!state.profiles.length) state.profiles = newState().profiles;
            if (!state.profiles.some(p => p.id === state.current)) state.current = state.profiles[0].id;
            save();
        },
        export: () => JSON.stringify(state, null, 2),
        import(text) {
            let imported = null;
            try { imported = cleanState(JSON.parse(text)); } catch { /* not JSON */ }
            if (!imported) return false;
            state = imported;
            save();
            return true;
        },
    };
}
