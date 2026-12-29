/**
 * The English voice: recordings hosted with the site (assets/voice, made by scripts/voice.py), so that
 * every device speaks the same good English and nothing is asked to an outside service.
 */
import { audio } from "./sound.js";

/** "What's your name?" is in what-s-your-name.mp3 */
export const slug = text => text.toLowerCase().replaceAll("’", "'").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

let current = null;
let turn = 0;

export function silence() {
    turn += 1;
    try { current?.stop(); } catch { /* already over */ }
    current = null;
}

/** Says it, and resolves once it is said: false if this device could not */
export async function say(text) {
    silence();
    const mine = turn;
    try {
        // an iPhone in silent mode still speaks, like a video would
        if (navigator.audioSession) navigator.audioSession.type = "playback";
        const context = audio();
        const response = await fetch(new URL(`../../voice/${slug(text)}.mp3`, import.meta.url));
        if (!response.ok) return false;
        const sound = await context.decodeAudioData(await response.arrayBuffer());
        if (mine !== turn) return true; // something else is being said
        if (context.state === "suspended") context.resume();
        const source = context.createBufferSource();
        source.buffer = sound;
        source.connect(context.destination);
        current = source;
        await new Promise(resolve => { source.onended = resolve; source.start(); });
        return true;
    } catch {
        return false;
    }
}
