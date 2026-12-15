// Links like  #projects?tools=csharp&sort=pride  open a section with its filters set.
//
// The part before "?" is the section's id; the part after is a list of filter
// settings. Each section registers a function that knows how to apply them.

const handlers = new Map();

export function parseHash() {
    const [section, query = ""] = location.hash.slice(1).split("?");
    return { section, params: new URLSearchParams(query) };
}

export function registerSection(id, applyParams) {
    handlers.set(id, applyParams);
}

// Called by a section when the visitor changes a filter, so the address bar
// always describes what is on screen (and can be copied and shared).
export function updateHash(section, params) {
    const query = params.toString();
    history.replaceState(null, "", `#${section}${query ? "?" + query : ""}`);
}

function go() {
    const { section, params } = parseHash();
    if (!section) return;
    const hasFilters = [...params.keys()].length > 0;
    if (hasFilters) handlers.get(section)?.(params);
    document.getElementById(section)?.scrollIntoView();
}

export function startRouter() {
    window.addEventListener("hashchange", go);
    go(); // also handle the address the page was opened with
}
