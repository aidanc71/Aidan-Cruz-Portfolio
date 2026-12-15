// Shared pieces for building a page section.

import { h } from "./dom.js";

// Creates <section id=...><div class="container"> heading + (content goes here) </div></section>
export function sectionShell({ id, eyebrow, title, lede }) {
    const container = h(
        "div",
        { class: "container" },
        h(
            "div",
            { class: "section-head" },
            eyebrow ? h("p", { class: "eyebrow" }, eyebrow) : null,
            h("h2", {}, title),
            lede ? h("p", { class: "lede" }, lede) : null,
        ),
    );
    const section = h("section", { id }, container);
    return { section, container };
}

// What to show when a section has no data yet. By default the whole section is
// hidden; set "showEmptySections": true in data/site.json to show a placeholder.
export function emptySection(data, shell, message) {
    if (!data.site.showEmptySections) return null;
    shell.container.append(h("p", { class: "empty-results" }, message));
    return shell.section;
}

export function linkButton(label, href, { external = false, secondary = true } = {}) {
    return h(
        "a",
        {
            class: `btn btn-small ${secondary ? "btn-secondary" : ""}`,
            href,
            target: external ? "_blank" : null,
            rel: external ? "noopener noreferrer" : null,
        },
        label,
    );
}
