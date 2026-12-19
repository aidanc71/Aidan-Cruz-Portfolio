// Links like  #projects?tools=csharp&sort=pride  open a section with its filters set.
//
// The part before "?" is the section's id; the part after is a list of filter
// settings. Each section registers a function that knows how to apply them.

const handlers = new Map();

export function parseHash() {
    const [section, query = ""] = location.hash.slice(1).split("?");
    return { section, params: new URLSearchParams(query) };
}

// `target` is the line just above the results: links with filters land there
// instead of at the top of the section.
export function registerSection(id, applyParams, target = null) {
    handlers.set(id, { applyParams, target });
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
    const handler = hasFilters ? handlers.get(section) : null;
    handler?.applyParams(params);
    (handler?.target ?? document.getElementById(section))?.scrollIntoView();
}

export function startRouter() {
    window.addEventListener("hashchange", go);
    // Clicking a link to the address we're already on doesn't fire "hashchange",
    // so handle it here. Otherwise the link would do nothing the second time.
    document.addEventListener("click", (event) => {
        const link = event.target.closest?.('a[href^="#"]');
        if (link && link.getAttribute("href") === location.hash) go();
    });
    go(); // also handle the address the page was opened with
}
