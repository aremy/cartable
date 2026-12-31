/**
 * Everything the site remembers stays in this browser (localStorage). Nothing is ever sent.
 * The key is prefixed: every site under the same github.io address shares the same storage.
 */
const KEY = "cartable";
const VERSION = 2;
export const AVATARS = ["🦊", "🐼", "🐸", "🦁", "🐧", "🐨", "🦄", "🐙", "🐯", "🐰", "🦖", "🐢"];

export const newProfile = (name = "", avatar = AVATARS[0], id = Date.now().toString(36)) => ({
    id, name, avatar,
    max: 10, points: 0, images: [], missions: 0, days: [],
    tools: {}, // by tool: { groups, facts, record, missions, best }
});

const newState = () => ({ version: VERSION, sound: true, current: "first", profiles: [newProfile("", AVATARS[0], "first")] });

const int = (value, min, max, fallback) => (Number.isInteger(value) && value >= min && value <= max ? value : fallback);
const list = value => (Array.isArray(value) ? value : []);

export const newProgress = () => ({ groups: [], facts: {}, record: 0, missions: 0, best: 0 });

function cleanProgress(raw) {
    const facts = {};
    for (const [key, fact] of Object.entries(raw?.facts ?? {})) {
        if (!/^[a-z0-9+:/-]{1,64}$/.test(key)) continue;
        facts[key] = { level: int(fact?.level, 0, 4, 0), due: Number.isFinite(fact?.due) ? fact.due : 0 };
    }
    return {
        // did the child choose the groups? Otherwise they follow the progress
        ...(typeof raw?.chosen === "boolean" && { chosen: raw.chosen }),
        // does the child write the calculations in columns?
        ...(typeof raw?.posed === "boolean" && { posed: raw.posed }),
        groups: [...new Set(list(raw?.groups).filter(id => typeof id === "string"))].slice(0, 40),
        facts,
        record: int(raw?.record, 0, 1e4, 0),
        missions: int(raw?.missions, 0, 1e6, 0),
        best: int(raw?.best, 0, 10, 0), // right at once, in the best mission
    };
}

/** Version 1 only had the times tables, directly in the profile */
const upgradeProfile = raw => ({
    ...raw,
    tools: { tables: { groups: list(raw?.tables).map(String), facts: raw?.facts, record: raw?.record } },
});

function cleanProfile(raw, index) {
    const base = newProfile("", AVATARS[0], `p${index}`);
    const tools = {};
    for (const [id, progress] of Object.entries(raw?.tools ?? {})) {
        if (/^[a-z]{1,20}$/.test(id)) tools[id] = cleanProgress(progress);
    }
    return {
        id: typeof raw?.id === "string" && raw.id ? raw.id.slice(0, 40) : base.id,
        name: typeof raw?.name === "string" ? raw.name.slice(0, 20) : "",
        avatar: AVATARS.includes(raw?.avatar) ? raw.avatar : base.avatar,
        max: raw?.max === 12 ? 12 : 10,
        ...(int(raw?.grade, 1, 6, 0) && { grade: raw.grade }), // school year, CP = 1 to CM2 = 5, then 6e = 6
        points: int(raw?.points, 0, 1e6, 0),
        images: [...new Set(list(raw?.images).filter(id => typeof id === "string"))].slice(0, 200),
        missions: int(raw?.missions, 0, 1e6, 0),
        days: [...new Set(list(raw?.days).filter(day => /^\d{4}-\d{2}-\d{2}$/.test(day)))].slice(-400),
        tools,
    };
}

/**
 * Turn anything (older version, edited file...) into a valid state, or null if it is not ours
 */
export function cleanState(raw) {
    if (!raw || typeof raw !== "object" || ![1, VERSION].includes(raw.version) || !list(raw.profiles).length) return null;
    const ids = new Set();
    const profiles = raw.profiles.slice(0, 12).map(p => (raw.version === 1 ? upgradeProfile(p) : p)).map(cleanProfile).map((profile, i) => {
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
        /** The school year only moves the starting point of the games that choose by themselves */
        setGrade(profile, grade) {
            if (profile.grade === grade) return;
            if (grade) profile.grade = grade; else delete profile.grade;
            for (const progress of Object.values(profile.tools)) if (progress.chosen === false) progress.groups = [];
            save();
        },
        /** Start again from nothing, keeping who the player is: name, animal and tables up to 10 or 12 */
        resetProfile(id) {
            const profile = state.profiles.find(p => p.id === id);
            if (!profile) return;
            const { name, avatar, max } = profile;
            Object.assign(profile, newProfile(name, avatar, id), { max });
            save();
        },
        /** Forget every player and every setting: nothing of ours is left in the browser */
        clear() {
            state = newState();
            try { storage.removeItem(KEY); } catch { /* blocked: there was nothing to erase */ }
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
