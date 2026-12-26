/** Pictures (assets/pictures, Fluent Emoji) and interface icons (assets/icons/ui.svg, Phosphor) */
import { h, svg } from "./dom.js";

const ASSETS = new URL("../../", import.meta.url).href;

/** Decorative: whatever it says is always written next to it */
export const picture = (name, size = 32) => h("img", { src: `${ASSETS}pictures/${name}.svg`, alt: "", width: size, height: size });
export const icon = name => svg("svg", { class: "icon", "aria-hidden": "true" }, svg("use", { href: `${ASSETS}icons/ui.svg#${name}` }));

/** The animals are saved as characters */
export const AVATAR_PICTURES = {
    "🦊": "fox", "🐼": "panda", "🐸": "frog", "🦁": "lion", "🐧": "penguin", "🐨": "koala",
    "🦄": "unicorn", "🐙": "octopus", "🐯": "tiger", "🐰": "rabbit", "🦖": "dinosaur", "🐢": "turtle",
};
export const avatar = (animal, size) => h("span", { class: "avatar" }, picture(AVATAR_PICTURES[animal], size));
