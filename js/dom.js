// Tiny helpers for building page elements without writing HTML strings.
//
//   h("a", { class: "chip", href: "#projects" }, "Projects")
//
// creates <a class="chip" href="#projects">Projects</a>. Attributes whose value
// is null, undefined or false are skipped, and attributes starting with "on"
// (onclick, oninput, ...) are attached as event listeners.

export function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs ?? {})) {
        if (value === null || value === undefined || value === false) continue;
        if (key.startsWith("on") && typeof value === "function") {
            el.addEventListener(key.slice(2), value);
        } else if (key === "dataset") {
            Object.assign(el.dataset, value);
        } else if (value === true) {
            el.setAttribute(key, "");
        } else {
            el.setAttribute(key, value);
        }
    }
    el.append(...children.flat(Infinity).filter((child) => child !== null && child !== undefined && child !== false));
    return el;
}

// A small "?" button that shows an explanation on hover or keyboard focus.
let helpCounter = 0;
export function helpTip(text, label = "What does this mean?") {
    const id = `help-${++helpCounter}`;
    return h(
        "span",
        { class: "help" },
        h("button", { type: "button", class: "help-button", "aria-label": label, "aria-describedby": id }, "?"),
        h("span", { class: "help-text", role: "tooltip", id }, text),
    );
}

export function plural(count, singular, pluralForm = `${singular}s`) {
    return `${count} ${count === 1 ? singular : pluralForm}`;
}
