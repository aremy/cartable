/** Small sounds made on the fly: no audio file to download */
let context;

/** The only audio output of the page. Browsers keep it silent until the first touch */
export function audio() {
    if (context) return context;
    context = new AudioContext();
    const wake = () => { if (context.state !== "running") context.resume(); };
    for (const type of ["click", "keydown"]) document.addEventListener(type, wake);
    return context;
}

const NOTES = {
    right: [[660, 0], [880, 0.09]],
    wrong: [[260, 0], [220, 0.12]],
    win: [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36]],
};

export function play(name, enabled) {
    if (!enabled) return;
    try {
        audio();
        if (context.state === "suspended") context.resume();
        for (const [frequency, delay] of NOTES[name]) {
            const start = context.currentTime + delay;
            const oscillator = context.createOscillator();
            const gain = context.createGain();
            oscillator.type = "triangle";
            oscillator.frequency.value = frequency;
            gain.gain.setValueAtTime(0.12, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
            oscillator.connect(gain).connect(context.destination);
            oscillator.start(start);
            oscillator.stop(start + 0.26);
        }
    } catch { /* no sound on this device */ }
}
