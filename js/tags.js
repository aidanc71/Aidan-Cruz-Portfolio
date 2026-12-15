// Tags are the shared vocabulary behind every filter (see data/tags.json).
// Each tag has a type, and each type maps to one filter group on the page.

export const TAG_GROUPS = [
    { key: "tools", label: "Languages & tools", types: ["language", "tool"] },
    { key: "fields", label: "Fields & topics", types: ["field"] },
    { key: "level", label: "Level", types: ["level"] },
];

export function tagLabel(data, id) {
    return data.byId.tags.get(id)?.name ?? id;
}

// Which filter group a tag belongs to ("tools", "fields", ...), or null.
export function groupKeyOf(data, id) {
    const type = data.byId.tags.get(id)?.type;
    return TAG_GROUPS.find((group) => group.types.includes(type))?.key ?? null;
}

// A link that opens `section` filtered to this tag, e.g. #projects?tools=csharp
export function tagHref(data, id, section) {
    const key = groupKeyOf(data, id);
    return key ? `#${section}?${key}=${encodeURIComponent(id)}` : `#${section}`;
}

// Builds the tag filter groups for a list of items.
// Only tags that at least one item uses are offered, most common first.
// Returns { facets, values } where `values[key](item)` lists an item's tags in that group.
export function tagFacets(data, items, getTags) {
    const facets = [];
    const values = {};
    for (const group of TAG_GROUPS) {
        const inGroup = (id) => group.types.includes(data.byId.tags.get(id)?.type);
        values[group.key] = (item) => getTags(item).filter(inGroup);

        const counts = new Map();
        for (const item of items) {
            for (const id of values[group.key](item)) counts.set(id, (counts.get(id) ?? 0) + 1);
        }
        if (counts.size === 0) continue;

        const options = [...counts.entries()]
            .sort((a, b) => b[1] - a[1] || tagLabel(data, a[0]).localeCompare(tagLabel(data, b[0])))
            .map(([value, count]) => ({ value, label: tagLabel(data, value), count }));
        facets.push({ key: group.key, label: group.label, options });
    }
    return { facets, values };
}
