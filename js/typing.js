// The animated "Aspiring ___" line in the hero: types a role, pauses, erases it,
// then moves on to the next one. The roles come from "aspiringRoles" in data/site.json.

import { h } from "./dom.js";

// Speeds in milliseconds. Raise a number to slow that part down.
const TYPE_SPEED = 50; // per letter
const ERASE_SPEED = 40; // per letter
const HOLD_TIME = 1450; // how long a finished role stays on screen
const GAP_TIME = 220; // pause before the next role starts

export function typingLine(prefix, roles) {
    const word = h("span", {}, roles[0]);
    const line = h(
        "p",
        { class: "typing" },
        // Screen readers get one plain sentence instead of letters changing constantly.
        h("span", { class: "sr-only" }, `${prefix} ${roles.join(", ")}`),
        h("span", { "aria-hidden": "true" }, `${prefix} `, word, h("span", { class: "typing-cursor" })),
    );

    // Visitors who turned off animations on their device just see the first role.
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || roles.length < 2) return line;

    let roleIndex = 0;
    let letters = 0;
    let erasing = false;

    function step() {
        const role = roles[roleIndex];
        letters += erasing ? -1 : 1;
        word.textContent = role.slice(0, letters);

        let wait = erasing ? ERASE_SPEED : TYPE_SPEED;
        if (!erasing && letters === role.length) {
            erasing = true;
            wait = HOLD_TIME;
        } else if (erasing && letters === 0) {
            erasing = false;
            roleIndex = (roleIndex + 1) % roles.length;
            wait = GAP_TIME;
        }
        setTimeout(step, wait);
    }
    word.textContent = "";
    setTimeout(step, GAP_TIME);
    return line;
}
