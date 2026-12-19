// Letters of recommendation and support. The section stays hidden until
// data/letters.json has entries (each one needs a "file" to link to).

import { h } from "../dom.js";
import { dateValue, formatDate } from "../dates.js";
import { createFilterPanel, filterItems, sortItems, byNumber, byText } from "../filters.js";
import { emptySection, linkButton, sectionShell } from "../section.js";
import { registerSection, updateHash } from "../router.js";

const TYPE_LABELS = { recommendation: "Letter of recommendation", support: "Letter of support" };

export function create(data) {
    const letters = data.letters.filter((letter) => letter.file);
    const shell = sectionShell({
        id: "letters",
        eyebrow: "In their words",
        title: "Letters of recommendation and support",
    });
    if (!letters.length) {
        const section = emptySection(data, shell, "Letters will be added here.");
        return section && { id: "letters", nav: "Letters", element: section };
    }

    const types = [...new Set(letters.map((l) => l.type))];
    const facets = types.length > 1 ? [{ key: "type", label: "Type", options: types.map((t) => ({ value: t, label: TYPE_LABELS[t] ?? t })) }] : [];
    const matchers = {
        facetValues: { type: (l) => [l.type] },
        searchText: (l) => [l.from, l.role, l.organization, l.summary].filter(Boolean).join(" "),
    };
    const sorts = [
        { id: "newest", label: "Newest first", compare: byNumber((l) => dateValue(l.date)) },
        { id: "from", label: "Name (A to Z)", compare: byText((l) => l.from) },
    ];

    const list = h("div", { class: "grid grid-wide" });
    const panel = createFilterPanel({
        facets,
        sorts,
        searchLabel: "Search letters",
        noun: "letters",
        onChange: () => {
            draw();
            updateHash("letters", panel.toParams());
        },
    });

    function draw() {
        const shown = sortItems(filterItems(letters, panel.state, matchers), sorts, panel.state.sort);
        list.replaceChildren(...(shown.length ? shown.map(card) : [h("p", { class: "empty-results" }, "No letters match those filters.")]));
        panel.setCounts(shown.length, letters.length);
    }

    function card(letter) {
        return h(
            "article",
            { class: "card letter", id: `letter-${letter.id}` },
            h(
                "div",
                { class: "card-body" },
                h("h3", {}, letter.from),
                h("p", { class: "meta" }, [letter.role, letter.organization, letter.date && formatDate(letter.date)].filter(Boolean).join(" · ")),
                h("p", { class: "meta" }, TYPE_LABELS[letter.type] ?? letter.type),
                letter.summary ? h("p", { class: "quote" }, letter.summary) : null,
                h("div", { class: "card-actions" }, linkButton("Read letter (PDF)", letter.file, { external: true, secondary: false })),
            ),
        );
    }

    shell.container.append(panel.element, list);
    draw();
    registerSection("letters", (params) => {
        panel.setFromParams(params);
        draw();
    }, panel.statusEl);
    return { id: "letters", nav: "Letters", element: shell.section };
}
