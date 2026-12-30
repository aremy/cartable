"""Records the English of the games in assets/voice, one small MP3 per text. Only the missing ones.

    pip install kokoro-onnx soundfile        (and ffmpeg)
    node scripts/spoken.mjs | python3 scripts/voice.py kokoro-v1.0.onnx voices-v1.0.bin

The two files of the voice, Kokoro (Apache 2.0), come from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
To record a text again, delete its file first.
"""
import pathlib, re, subprocess, sys
import numpy as np
from kokoro_onnx import Kokoro

OUT = pathlib.Path(__file__).parent.parent / "assets" / "voice"
RATE = 24000
# What the voice would misread: these sounds, replaced by the right ones
SOUNDS = [
    ("klˈoʊs", "klˈoʊz"),  # close the door, not close to it
    ("ɛkskjˈuːs", "ɪkskjˈuːz"), ("sˈɪsɚz", "sˈɪzɚz"), ("tɹˈaʊsɚz", "tɹˈaʊzɚz"), ("ˈɛmɚ", "ˈɛmə"),
    # thirTEEN and THIRty must not sound the same
    ("θˈɜːtiːn", "θɜːtˈiːn"), ("fˈɔːɹtiːn", "fɔːɹtˈiːn"), ("fˈɪftiːn", "fɪftˈiːn"), ("sˈɪkstiːn", "sɪkstˈiːn"),
    ("sˈɛvəntˌiːn", "sɛvəntˈiːn"), ("ˈeɪtiːn", "eɪtˈiːn"), ("nˈaɪntiːn", "naɪntˈiːn"),
]
WHOLE = {"read, read": "ɹˈiːd, ɹˈɛd.", "PE": "pˌiː ˈiː."}


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower().replace("’", "'")).strip("-")


def trim(samples):
    loud = np.flatnonzero(np.abs(samples) > 0.01 * np.abs(samples).max())
    return samples[max(0, loud[0] - RATE // 20): loud[-1] + RATE // 8]


def hush(samples, said):
    """The voice often breathes out after its last sound, and "a ball" is heard as "a balls".
    After a vowel, l, m, n, ng, r or v, nothing should hiss: the end is faded out where it starts to."""
    if not re.search(r"[aeiouæɑɐɒɔəɚɛɜɪʊʌᵊᵻAIOWYlmnŋɹɾvː][.!?]*$", said.strip()):
        return samples
    step, top, end, hisses = RATE // 100, np.abs(samples).max(), None, 0
    # backwards from the end, as long as it hisses: the s of "easy" is followed by a vowel, and stays
    for start in range(len(samples) - 2 * step, 0, -step):
        window = samples[start:start + 2 * step]
        if np.abs(window).max() < 0.03 * top:
            continue
        power = np.abs(np.fft.rfft(window * np.hanning(len(window)))) ** 2
        share = power[len(power) // 3:].sum() / power.sum()
        if share < 0.3:
            break
        end, hisses = start + step, hisses + (share > 0.6)
    if hisses < 2:
        return samples
    fade = min(end, RATE // 40)
    samples = samples[:end].copy()
    samples[-fade:] *= np.linspace(1, 0, fade)
    return np.concatenate([samples, np.zeros(RATE // 10, samples.dtype)])


def main():
    kokoro = Kokoro(sys.argv[1], sys.argv[2])
    # the clearest voice: the British ones add a little vowel after the last consonant ("doggy" for "dog")
    voice = sys.argv[3] if len(sys.argv) > 3 else "af_heart"
    OUT.mkdir(exist_ok=True)
    for text in filter(None, (line.strip() for line in sys.stdin)):
        path = OUT / f"{slug(text)}.mp3"
        if path.exists():
            continue
        # a lone word is said better with the end of a sentence
        plain = text.replace("’", "'")
        said = kokoro.tokenizer.phonemize(plain if plain[-1] in ".!?" else f"{plain}.", "en-us")
        for wrong, right in SOUNDS:
            said = said.replace(wrong, right)
        said = WHOLE.get(text, said)
        samples, _ = kokoro.create(said, voice=voice, speed=0.9, is_phonemes=True)
        samples = trim(hush(trim(samples), said))
        samples = samples / np.abs(samples).max() * 0.85
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-",
                        "-c:a", "libmp3lame", "-b:a", "32k", "-map_metadata", "-1", str(path)],
                       input=samples.astype(np.float32).tobytes(), check=True)


main()
