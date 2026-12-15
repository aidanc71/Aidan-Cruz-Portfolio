// Projects: searchable, filterable, sortable.

import { h, helpTip } from "../dom.js";
import { dateValue, formatDate } from "../dates.js";
import { createFilterPanel, filterItems, sortItems, byText, byNumber } from "../filters.js";
import { emptySection, linkButton, sectionShell } from "../section.js";
import { tagFacets, tagHref, tagLabel } from "../tags.js";
import { registerSection, updateHash } from "../router.js";

const STATUS_LABELS = {
    finished: "Finished",
    "in-progress": "Under development",
    paused: "Development paused",
    planned: "Planned",
};

const PRIDE_EXPLANATION =
    "Pride: I gave each project a score from 1 to 10 based on how proud I am to showcase it. It's a personal rating, not a measure of size or difficulty.";

export function create(data) {
    const projects = data.projects;
    const shell = sectionShell({
        id: "projects",
        eyebrow: "See my work",
        title: "Projects",
        lede: "Filter by language, tool, field, or certification, or sort by date or pride.",
    });
    if (!projects.length) {
        const section = emptySection(data, shell, "Projects are coming soon.");
        return section && { id: "projects", nav: "Projects", element: section };
    }

    // ----- filter groups and sort choices -----

    const { facets: tagGroups, values: tagValues } = tagFacets(data, projects, (p) => p.tags);
    const certIds = [...new Set(projects.flatMap((p) => p.certs))];
    const facets = [...tagGroups];
    if (certIds.length) {
        facets.push({
            key: "certs",
            label: "Certifications",
            options: certIds.map((id) => ({ value: id, label: data.byId.certifications.get(id)?.name ?? id })),
        });
    }
    const statusIds = [...new Set(projects.map((p) => p.status))];
    facets.push({
        key: "status",
        label: "Status",
        options: statusIds.map((id) => ({ value: id, label: STATUS_LABELS[id] ?? id })),
    });

    const matchers = {
        facetValues: { ...tagValues, certs: (p) => p.certs, status: (p) => [p.status] },
        searchText: (p) =>
            [p.title, p.summary, p.details, ...p.tags.map((id) => tagLabel(data, id)), STATUS_LABELS[p.status]]
                .filter(Boolean)
                .join(" "),
    };

    const sorts = [
        { id: "pride", label: "Pride (highest first)", compare: byNumber((p) => p.pride) },
        { id: "updated", label: "Recently updated", compare: byNumber((p) => dateValue(p.updated)) },
        { id: "started-new", label: "Date started (newest)", compare: byNumber((p) => dateValue(p.started)) },
        { id: "started-old", label: "Date started (oldest)", compare: byNumber((p) => dateValue(p.started), "asc") },
        { id: "completed", label: "Date completed (newest)", compare: byNumber((p) => dateValue(p.completed)) },
        { id: "title-az", label: "Title (A to Z)", compare: byText((p) => p.title) },
        { id: "title-za", label: "Title (Z to A)", compare: byText((p) => p.title, "desc") },
    ];

    // ----- drawing -----

    const list = h("div", { class: "grid" });

    const panel = createFilterPanel({
        facets,
        sorts,
        defaultSort: "pride",
        searchLabel: "Search projects",
        sortHelp: PRIDE_EXPLANATION,
        noun: "projects",
        onChange: () => {
            draw();
            updateHash("projects", panel.toParams());
        },
    });

    function draw() {
        const shown = sortItems(filterItems(projects, panel.state, matchers), sorts, panel.state.sort);
        list.replaceChildren(
            ...(shown.length ? shown.map(projectCard) : [h("p", { class: "empty-results" }, "No projects match those filters.")]),
        );
        panel.setCounts(shown.length, projects.length);
    }

    function projectCard(p) {
        const dates = [
            p.started && `Started ${formatDate(p.started)}`,
            p.completed ? `Completed ${formatDate(p.completed)}` : p.updated && `Updated ${formatDate(p.updated)}`,
        ].filter(Boolean);

        const buttons = [
            p.links.live && linkButton("Live site", p.links.live, { external: true }),
            p.links.github && linkButton("GitHub", p.links.github, { external: true }),
            p.links.demo && linkButton("Demo video", p.links.demo, { external: true }),
        ].filter(Boolean);

        return h(
            "article",
            { class: "card project", id: `project-${p.id}` },
            p.image ? h("img", { class: "project-img", src: p.image, alt: `Screenshot of ${p.title}`, loading: "lazy" }) : null,
            h(
                "div",
                { class: "card-body" },
                h("div", { class: "card-head" }, h("h3", {}, p.title), h("span", { class: `badge badge-${p.status}` }, STATUS_LABELS[p.status])),
                h("p", { class: "summary" }, p.summary),
                p.details ? h("p", { class: "details" }, p.details) : null,
                dates.length ? h("p", { class: "meta" }, dates.join(" · ")) : null,
                p.pride != null ? h("p", { class: "meta" }, `Pride: ${p.pride}/10 `, helpTip(PRIDE_EXPLANATION, "About pride")) : null,
                h("div", { class: "chips" }, p.tags.map((id) => h("a", { class: "chip", href: tagHref(data, id, "projects") }, tagLabel(data, id)))),
                p.certs.length
                    ? h(
                          "div",
                          { class: "chips" },
                          p.certs.map((id) =>
                              h("a", { class: "chip", href: `#certifications?ids=${id}` }, `Cert: ${data.byId.certifications.get(id)?.name ?? id}`),
                          ),
                      )
                    : null,
                buttons.length ? h("div", { class: "card-actions" }, buttons) : null,
            ),
        );
    }

    shell.container.append(panel.element, list);
    draw();

    function applyParams(params) {
        panel.setFromParams(params);
        draw();
    }
    registerSection("projects", applyParams);
    return { id: "projects", nav: "Projects", element: shell.section };
}
