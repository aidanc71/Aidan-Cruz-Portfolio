// Certifications: what each one is, links to the credential, the coursework behind it,
// and the projects that use it.

import { h } from "../dom.js";
import { dateValue, formatDate } from "../dates.js";
import { coursesForCert } from "../data.js";
import { createFilterPanel, filterItems, sortItems, byText, byNumber } from "../filters.js";
import { emptySection, linkButton, sectionShell } from "../section.js";
import { registerSection, updateHash } from "../router.js";

const STATUS_LABELS = { earned: "Earned", "in-progress": "In progress", planned: "Planned" };

const STATUS_EXPLANATION =
    "Earned certifications come first. Some certifications expire, so the ones closest to expiring are listed later. Planned ones are at the end.";

// Default order: earned, then in progress, then planned. Within each, certifications
// that never expire come first and the one expiring soonest comes last.
const STATUS_ORDER = ["earned", "in-progress", "planned"];
function byStatus(a, b) {
    const expiry = (c) => (c.expires ? dateValue(c.expires) : Infinity);
    const difference = STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
    if (difference || expiry(a) === expiry(b)) return difference;
    return expiry(b) - expiry(a);
}

function facetFrom(key, label, items, getValues, labels = {}) {
    const values = [...new Set(items.flatMap(getValues).filter(Boolean))];
    if (!values.length) return null;
    return { key, label, options: values.map((value) => ({ value, label: labels[value] ?? value })) };
}

export function create(data) {
    const certs = data.certifications;
    const shell = sectionShell({
        id: "certifications",
        eyebrow: "Credentials",
        title: "Certifications",
        lede: "What each certification covers, the coursework behind it, and the projects where I've applied it.",
    });
    if (!certs.length) {
        const section = emptySection(data, shell, "Certifications are coming soon.");
        return section && { id: "certifications", nav: "Certifications", element: section };
    }

    const facets = [
        facetFrom("provider", "Provider", certs, (c) => [c.provider]),
        facetFrom("field", "Field", certs, (c) => [c.field]),
        facetFrom("status", "Status", certs, (c) => [c.status], STATUS_LABELS),
        facetFrom("activeFor", "Active for", certs, (c) => c.activeFor),
    ].filter(Boolean);

    const matchers = {
        facetValues: {
            provider: (c) => [c.provider],
            field: (c) => [c.field],
            status: (c) => [c.status],
            activeFor: (c) => c.activeFor,
        },
        searchText: (c) => [c.name, c.provider, c.field, c.description, ...c.activeFor].filter(Boolean).join(" "),
    };

    const sorts = [
        { id: "status", label: "Status", compare: byStatus },
        { id: "earned", label: "Date earned (newest)", compare: byNumber((c) => dateValue(c.earned)) },
        { id: "name", label: "Name (A to Z)", compare: byText((c) => c.name) },
        { id: "provider", label: "Provider (A to Z)", compare: byText((c) => c.provider) },
    ];

    const list = h("div", { class: "grid grid-wide" });
    const panel = createFilterPanel({
        facets,
        sorts,
        defaultSort: "status",
        searchLabel: "Search certifications",
        sortHelp: STATUS_EXPLANATION,
        noun: "certifications",
        onChange: () => {
            draw();
            updateHash("certifications", panel.toParams());
        },
    });

    function draw() {
        const shown = sortItems(filterItems(certs, panel.state, matchers), sorts, panel.state.sort);
        list.replaceChildren(
            ...(shown.length ? shown.map(certCard) : [h("p", { class: "empty-results" }, "No certifications match those filters.")]),
        );
        panel.setCounts(shown.length, certs.length);
    }

    function certCard(cert) {
        const relatedProjects = data.projects.filter((p) => p.certs.includes(cert.id));
        const courses = coursesForCert(data, cert);

        const buttons = [
            cert.links.credential && linkButton("View credential", cert.links.credential, { external: true, secondary: false }),
            cert.links.coursework
                ? linkButton("Coursework", cert.links.coursework, { external: true })
                : courses.length
                  ? linkButton(`Coursework (${courses.length})`, `#education?certs=${cert.id}`)
                  : null,
            relatedProjects.length ? linkButton(`Projects (${relatedProjects.length})`, `#projects?certs=${cert.id}`) : null,
        ].filter(Boolean);

        return h(
            "article",
            { class: "card", id: `cert-${cert.id}` },
            h(
                "div",
                { class: "card-body" },
                h("div", { class: "card-head" }, h("h3", {}, cert.name), h("span", { class: `badge badge-${cert.status}` }, STATUS_LABELS[cert.status])),
                h("p", { class: "meta" }, [cert.provider, cert.field, cert.earned && `Earned ${formatDate(cert.earned)}`, cert.expires && `Expires ${formatDate(cert.expires)}`].filter(Boolean).join(" · ")),
                cert.description ? h("p", { class: "summary" }, cert.description) : null,
                cert.activeFor.length ? h("div", { class: "chips" }, cert.activeFor.map((label) => h("span", { class: "chip chip-static" }, label))) : null,
                buttons.length ? h("div", { class: "card-actions" }, buttons) : null,
            ),
        );
    }

    shell.container.append(panel.element, list);
    draw();
    registerSection("certifications", (params) => {
        panel.setFromParams(params);
        draw();
    }, panel.statusEl);
    return { id: "certifications", nav: "Certifications", element: shell.section };
}
