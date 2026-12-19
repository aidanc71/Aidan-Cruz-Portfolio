// The reusable search / filter / sort panel used by Projects, Certifications,
// Coursework, and the Timeline.
//
// How it works:
//   1. A section describes its filter groups ("facets") and sort choices.
//   2. createFilterPanel() builds the controls and keeps track of what is selected.
//   3. Whenever the visitor changes something, the panel calls onChange(state)
//      and the section re-draws its list using filterItems() and sortItems().
//
// Selecting several options inside one group means "any of these" (OR).
// Selecting options in different groups means "all of these" (AND).

import { h, helpTip } from "./dom.js";

export function createFilterPanel({
    facets = [],
    sorts = [],
    defaultSort = sorts[0]?.id,
    searchLabel = "Search",
    sortHelp = null, // text for a "?" shown inside the sort box while the default sort is chosen (optional)
    noun = "items",
    onChange,
}) {
    const state = { q: "", sort: defaultSort, selected: {}, ids: null };
    for (const facet of facets) state.selected[facet.key] = new Set();

    // ----- build the controls -----

    const searchInput = h("input", {
        type: "search",
        placeholder: searchLabel,
        "aria-label": searchLabel,
        oninput: () => { state.q = searchInput.value; changed(); },
    });

    const sortSelect = h(
        "select",
        { id: `sort-${noun}`, onchange: () => { state.sort = sortSelect.value; changed(); } },
        sorts.map((sort) => h("option", { value: sort.id }, sort.label)),
    );

    // A <select> can't contain a button, so the "?" is laid over the box. An invisible
    // copy of the default option's name pushes it to the spot right after the text.
    const defaultLabel = sorts.find((sort) => sort.id === defaultSort)?.label;
    const sortHelpEl = sortHelp
        ? h("span", { class: "sort-help" },
              h("span", { class: "sort-help-spacer", "aria-hidden": "true" }, defaultLabel),
              helpTip(sortHelp, "About the default order"))
        : null;

    const chipButtons = new Map(); // "facetKey:value" -> button
    const facetEls = facets.map((facet) =>
        h(
            "fieldset",
            { class: "facet" },
            h("legend", {}, facet.label),
            h(
                "div",
                { class: "chips" },
                facet.options.map((option) => {
                    const button = h(
                        "button",
                        {
                            type: "button",
                            class: "chip",
                            "aria-pressed": "false",
                            onclick: () => toggle(facet.key, option.value),
                        },
                        option.label,
                        option.count ? h("span", { class: "count" }, `(${option.count})`) : null,
                    );
                    chipButtons.set(`${facet.key}:${option.value}`, button);
                    return button;
                }),
            ),
        ),
    );

    const clearButton = h("button", { type: "button", class: "btn-link", onclick: () => reset() }, "Clear filters");
    const countEl = h("span", { "aria-live": "polite" });
    const statusEl = h("p", { class: "filter-status" }, countEl, clearButton); // filtered links land here
    const noticeEl = h("div", { class: "notice", hidden: true });

    const element = h(
        "form",
        { class: "filters", role: "search", onsubmit: (e) => e.preventDefault() },
        h(
            "div",
            { class: "filters-row" },
            h("label", { class: "field field-search" }, h("span", { class: "sr-only" }, searchLabel), searchInput),
            sorts.length > 1
                ? h(
                      "div",
                      { class: "field sort-field" },
                      h("label", { for: `sort-${noun}` }, "Sort by"),
                      h("div", { class: "sort-box" }, sortSelect, sortHelpEl),
                  )
                : null,
        ),
        facetEls.length ? h("div", { class: "facets" }, facetEls) : null,
        noticeEl,
        statusEl,
    );

    // ----- behavior -----

    function toggle(key, value) {
        const set = state.selected[key];
        set.has(value) ? set.delete(value) : set.add(value);
        changed();
    }

    function isFiltered() {
        return (
            state.q.trim() !== "" ||
            state.ids !== null ||
            Object.values(state.selected).some((set) => set.size > 0)
        );
    }

    // Refresh the controls so they match `state`.
    function sync() {
        searchInput.value = state.q;
        sortSelect.value = state.sort;
        if (sortHelpEl) sortHelpEl.hidden = state.sort !== defaultSort;
        for (const [id, button] of chipButtons) {
            const [key, ...rest] = id.split(":");
            button.setAttribute("aria-pressed", String(state.selected[key].has(rest.join(":"))));
        }
        clearButton.hidden = !isFiltered();
        if (state.ids) {
            noticeEl.hidden = false;
            noticeEl.replaceChildren(
                h("span", {}, `Showing ${state.ids.size} selected ${state.ids.size === 1 ? "item" : "items"}.`),
                h("button", { type: "button", class: "btn-link", onclick: () => { state.ids = null; changed(); } }, "Show all"),
            );
        } else {
            noticeEl.hidden = true;
        }
    }

    function changed() {
        sync();
        onChange?.(state);
    }

    function reset() {
        state.q = "";
        state.sort = defaultSort;
        state.ids = null;
        for (const set of Object.values(state.selected)) set.clear();
        changed();
    }

    // Set the panel from a URL query like  tools=csharp,godot&sort=pride  (does not call onChange).
    function setFromParams(params) {
        state.q = params.get("q") ?? "";
        state.sort = sorts.some((s) => s.id === params.get("sort")) ? params.get("sort") : defaultSort;
        for (const facet of facets) {
            state.selected[facet.key] = new Set((params.get(facet.key) ?? "").split(",").filter(Boolean));
        }
        const ids = (params.get("ids") ?? "").split(",").filter(Boolean);
        state.ids = ids.length ? new Set(ids) : null;
        sync();
    }

    // The reverse: turn the current choices into a URL query (defaults are left out).
    function toParams() {
        const params = new URLSearchParams();
        if (state.q.trim()) params.set("q", state.q.trim());
        if (state.sort !== defaultSort) params.set("sort", state.sort);
        for (const [key, set] of Object.entries(state.selected)) {
            if (set.size) params.set(key, [...set].join(","));
        }
        if (state.ids) params.set("ids", [...state.ids].join(","));
        return params;
    }

    function setCounts(shown, total) {
        // Name the active filters, e.g. "Showing 2 of 52 classes: Unity"
        const active = facets.flatMap((facet) => facet.options.filter((o) => state.selected[facet.key].has(o.value)).map((o) => o.label));
        countEl.textContent = `Showing ${shown} of ${total} ${noun}${active.length ? `: ${active.join(", ")}` : ""}`;
    }

    sync();
    return { element, statusEl, state, setFromParams, toParams, setCounts, reset };
}

// ----- helpers sections use to apply the panel's state -----

// matchers: { facetValues: { key: (item) => [values] }, searchText: (item) => string }
export function filterItems(items, state, { facetValues, searchText }) {
    const query = state.q.trim().toLowerCase();
    return items.filter((item) => {
        if (state.ids && !state.ids.has(item.id)) return false;
        if (query && !searchText(item).toLowerCase().includes(query)) return false;
        for (const [key, selected] of Object.entries(state.selected)) {
            if (selected.size === 0) continue;
            const values = facetValues[key]?.(item) ?? [];
            if (!values.some((value) => selected.has(value))) return false;
        }
        return true;
    });
}

export function sortItems(items, sorts, sortId) {
    const sort = sorts.find((s) => s.id === sortId) ?? sorts[0];
    return sort ? [...items].sort(sort.compare) : [...items];
}

// ----- ready-made comparison functions for the sort lists -----

const collator = new Intl.Collator("en", { sensitivity: "base", numeric: true });

export function byText(get, direction = "asc") {
    const sign = direction === "asc" ? 1 : -1;
    return (a, b) => sign * collator.compare(String(get(a) ?? ""), String(get(b) ?? ""));
}

// Numbers (and dates turned into numbers). Items with no value always go last.
export function byNumber(get, direction = "desc") {
    const sign = direction === "asc" ? 1 : -1;
    return (a, b) => {
        const x = get(a);
        const y = get(b);
        if (x == null && y == null) return 0;
        if (x == null) return 1;
        if (y == null) return -1;
        return sign * (x - y);
    };
}
