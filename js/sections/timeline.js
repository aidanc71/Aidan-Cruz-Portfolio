// The timeline: projects, school, work, certifications, and extra milestones
// in one chronological view, with presets and the same filters as projects.

import { h, plural } from "../dom.js";
import { dateValue, formatDate, formatRange, yearOf } from "../dates.js";
import { createFilterPanel, filterItems, sortItems, byNumber } from "../filters.js";
import { emptySection, sectionShell } from "../section.js";
import { tagFacets, tagLabel } from "../tags.js";
import { registerSection, updateHash } from "../router.js";
import { CATEGORY_LABELS, PRESETS, buildEvents } from "../timeline-events.js";

const DEFAULT_PRESET = "highlights";
const VIEW_LABELS = { project: "View project", work: "View job", education: "View education", certification: "View certification", course: "View coursework", involvement: "View details" };

export function create(data) {
    const events = buildEvents(data);
    const shell = sectionShell({
        id: "timeline",
        eyebrow: "My journey",
        title: "Timeline",
        lede: "Projects, school, work, and certifications in one place. Pick a view, then filter by skill or topic.",
    });
    if (!events.length) {
        const section = emptySection(data, shell, "The timeline is coming soon.");
        return section && { id: "timeline", nav: "Timeline", element: section };
    }

    // ----- filters: same tag groups as projects, plus category -----

    const { facets: tagGroups, values: tagValues } = tagFacets(data, events, (e) => e.tags);
    const categories = [...new Set(events.map((e) => e.category))];
    const facets = [
        { key: "category", label: "Category", options: categories.map((c) => ({ value: c, label: CATEGORY_LABELS[c] ?? c })) },
        ...tagGroups,
    ];
    const matchers = {
        facetValues: { ...tagValues, category: (e) => [e.category] },
        searchText: (e) => [e.title, e.description, ...e.tags.map((id) => tagLabel(data, id))].join(" "),
    };
    const sorts = [
        { id: "newest", label: "Newest first", compare: byNumber((e) => dateValue(e.date)) },
        { id: "oldest", label: "Oldest first", compare: byNumber((e) => dateValue(e.date), "asc") },
    ];

    let preset = DEFAULT_PRESET;

    const presetButtons = PRESETS.map((p) =>
        h("button", { type: "button", class: "chip", "aria-pressed": "false", onclick: () => { preset = p.id; changed(); } }, p.label),
    );
    const presetHelp = h("p", { class: "preset-help" });
    const yearJump = h("div", { class: "year-jump", "aria-label": "Jump to year" });
    const timeline = h("div", { class: "timeline" });

    const panel = createFilterPanel({
        facets,
        sorts,
        defaultSort: "newest",
        searchLabel: "Search the timeline",
        noun: "events",
        onChange: () => changed(),
    });

    function changed() {
        draw();
        const params = panel.toParams();
        if (preset !== DEFAULT_PRESET) params.set("preset", preset);
        updateHash("timeline", params);
    }

    const expandAll = (open) => timeline.querySelectorAll("details.event").forEach((d) => (d.open = open));

    function draw() {
        const active = PRESETS.find((p) => p.id === preset) ?? PRESETS[0];
        presetButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(PRESETS[i].id === active.id)));
        presetHelp.textContent = active.help;

        const inPreset = events.filter(active.test);
        const shown = sortItems(filterItems(inPreset, panel.state, matchers), sorts, panel.state.sort);
        panel.setCounts(shown.length, inPreset.length);

        // Group by year, keeping the chosen sort order.
        const byYear = new Map();
        for (const event of shown) {
            const year = yearOf(event.date);
            if (!byYear.has(year)) byYear.set(year, []);
            byYear.get(year).push(event);
        }

        yearJump.replaceChildren(
            ...[...byYear.keys()].map((year) =>
                h("button", { type: "button", class: "chip", onclick: () => document.getElementById(`year-${year}`)?.scrollIntoView() }, String(year)),
            ),
        );
        timeline.replaceChildren(
            ...(shown.length
                ? [...byYear.entries()].map(([year, items]) =>
                      h("div", { class: "timeline-year", id: `year-${year}` }, h("h3", {}, String(year)), h("div", { class: "timeline-list" }, items.map(eventItem))),
                  )
                : [h("p", { class: "empty-results" }, "Nothing matches those filters. Try a different view or clear the filters.")]),
        );
    }

    function eventItem(event) {
        const when = event.range ? formatRange(event.date, event.endDate) : formatDate(event.date);
        const body = [
            event.description ? h("p", {}, event.description) : null,
            event.tags.length ? h("div", { class: "chips" }, event.tags.map((id) => h("span", { class: "chip chip-static" }, tagLabel(data, id)))) : null,
            event.href ? h("a", { class: "btn btn-small btn-secondary", href: event.href }, VIEW_LABELS[event.category] ?? "Learn more") : null,
        ].filter(Boolean);

        return h(
            "details",
            { class: "event", open: event.importance === "essential" && body.length > 0 },
            h(
                "summary",
                {},
                h("span", { class: "when" }, when),
                h("span", { class: "event-title" }, event.title),
                h("span", { class: `category-chip cat-${event.category}` }, CATEGORY_LABELS[event.category] ?? event.category),
            ),
            body.length ? h("div", { class: "event-body" }, body) : null,
        );
    }

    shell.container.append(
        h("div", { class: "presets", role: "group", "aria-label": "Timeline view" }, presetButtons),
        presetHelp,
        panel.element,
        h(
            "div",
            { class: "button-row", style: "margin: 0 0 1rem" },
            h("button", { type: "button", class: "btn btn-small btn-secondary", onclick: () => expandAll(true) }, "Expand all"),
            h("button", { type: "button", class: "btn btn-small btn-secondary", onclick: () => expandAll(false) }, "Collapse all"),
        ),
        yearJump,
        timeline,
    );
    draw();

    registerSection("timeline", (params) => {
        const requested = params.get("preset");
        preset = PRESETS.some((p) => p.id === requested) ? requested : DEFAULT_PRESET;
        // Opening the timeline filtered to a skill should show every matching item, not just highlights.
        if (!requested && [...params.keys()].some((key) => key !== "sort")) preset = "everything";
        panel.setFromParams(params);
        draw();
    }, panel.statusEl);
    return { id: "timeline", nav: "Timeline", element: shell.section };
}
