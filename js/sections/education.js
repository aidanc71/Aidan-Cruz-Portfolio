// Education: one card per school (degree, certificates, committees, letters, transcript)
// plus a filterable "full coursework" explorer.

import { h, plural } from "../dom.js";
import { dateValue, formatRange } from "../dates.js";
import { lettersAbout, projectsForCourse } from "../data.js";
import { createFilterPanel, filterItems, sortItems, byText, byNumber } from "../filters.js";
import { emptySection, linkButton, sectionShell } from "../section.js";
import { tagFacets, tagHref, tagLabel } from "../tags.js";
import { registerSection, updateHash } from "../router.js";

const CERT_STATUS = { earned: "Earned", "in-progress": "In progress", planned: "Planned" };
const INVOLVEMENT_HEADINGS = {
    committee: "Committees",
    club: "Clubs",
    scholarship: "Scholarships",
    award: "Awards and honors",
};

const GRADE_POINTS = { "A+": 4.3, A: 4, "A-": 3.7, "B+": 3.3, B: 3, "B-": 2.7, "C+": 2.3, C: 2, "C-": 1.7, D: 1 };

// Letter ids connected to a record, from either side of the link.
function letterIdsFor(data, id, explicitIds = []) {
    return [...new Set([...explicitIds, ...lettersAbout(data, id).map((l) => l.id)])].filter((letterId) =>
        data.byId.letters.has(letterId),
    );
}

export function create(data) {
    const shell = sectionShell({
        id: "education",
        eyebrow: "Where I've studied",
        title: "Education",
        lede: "Degrees, certificates, committee work, and every class I've taken.",
    });
    if (!data.education.length) {
        const section = emptySection(data, shell, "Education details are coming soon.");
        return section && { id: "education", nav: "Education", element: section };
    }

    const schools = [...data.education].sort(byNumber((e) => dateValue(e.start)));
    const schoolCards = schools.map(schoolCard);
    shell.container.append(h("div", { class: "stack" }, schoolCards));

    let explorer = null;
    if (data.courses.length) {
        explorer = courseExplorer();
        shell.container.append(explorer.element);
    }

    function schoolCard(e) {
        const courseCount = data.courses.filter((c) => c.education === e.id).length;
        const involvement = data.involvement.filter((i) => i.education === e.id);
        const certs = e.certs.map((id) => data.byId.certifications.get(id)).filter(Boolean);
        const letterIds = letterIdsFor(data, e.id, involvement.flatMap((i) => i.letters));

        const groups = Object.entries(INVOLVEMENT_HEADINGS)
            .map(([type, heading]) => [heading, involvement.filter((i) => i.type === type)])
            .filter(([, items]) => items.length);

        const buttons = [
            e.transcript ? linkButton("Transcript (PDF)", e.transcript, { external: true, secondary: false }) : null,
            courseCount ? linkButton(`Full coursework (${courseCount})`, `#education?school=${e.id}`) : null,
            letterIds.length ? linkButton(`Letters (${letterIds.length})`, `#letters?ids=${letterIds.join(",")}`) : null,
        ].filter(Boolean);

        return h(
            "article",
            { class: "card", id: `school-${e.id}` },
            h(
                "div",
                { class: "card-pad" },
                h("div", { class: "card-head" }, h("h3", {}, e.school), e.honors ? h("span", { class: "badge badge-finished" }, e.honors) : null),
                h("p", { class: "sub" }, [e.credentialType, e.credentialName].filter(Boolean).join(": ")),
                h("p", { class: "meta" }, [formatRange(e.start, e.end, { expected: e.endIsExpected }), e.location].filter(Boolean).join(" · ")),
                certs.length
                    ? [
                          h("h4", { class: "subhead" }, "Certificates"),
                          h(
                              "ul",
                              { class: "plain-list" },
                              certs.map((c) =>
                                  h("li", {}, h("a", { href: `#certifications?ids=${c.id}` }, c.name), ` (${CERT_STATUS[c.status] ?? c.status})`),
                              ),
                          ),
                      ]
                    : null,
                groups.map(([heading, items]) => [
                    h("h4", { class: "subhead" }, heading),
                    h(
                        "div",
                        { class: "stack" },
                        items.map((i) =>
                            h(
                                "div",
                                { class: "involvement" },
                                h("strong", {}, i.name),
                                i.role ? ` · ${i.role}` : null,
                                i.start ? h("span", { class: "sub" }, ` · ${formatRange(i.start, i.end)}`) : null,
                                i.description ? h("p", {}, i.description) : null,
                            ),
                        ),
                    ),
                ]),
                buttons.length ? h("div", { class: "button-row" }, buttons) : null,
            ),
        );
    }

    // ---------- the coursework explorer ----------

    function courseExplorer() {
        const courses = data.courses;
        const termOf = (c) => c.term ?? "High school";

        const { facets: tagGroups, values: tagValues } = tagFacets(data, courses, (c) => c.tags);
        const facets = [
            {
                key: "school",
                label: "School",
                options: schools
                    .filter((e) => courses.some((c) => c.education === e.id))
                    .map((e) => ({ value: e.id, label: e.school })),
            },
            ...tagGroups,
        ];
        const certIds = [...new Set(courses.flatMap((c) => c.certs))];
        if (certIds.length) {
            facets.push({
                key: "certs",
                label: "Certifications",
                options: certIds.map((id) => ({ value: id, label: data.byId.certifications.get(id)?.name ?? id })),
            });
        }
        // Terms, newest first
        const terms = [...new Set(courses.map(termOf))].sort(
            (a, b) => termStart(b) - termStart(a),
        );
        function termStart(term) {
            const course = courses.find((c) => termOf(c) === term);
            return dateValue(course?.start) ?? -1;
        }
        facets.push({ key: "term", label: "Term", options: terms.map((t) => ({ value: t, label: t })) });

        const matchers = {
            facetValues: { ...tagValues, school: (c) => [c.education], certs: (c) => c.certs, term: (c) => [termOf(c)] },
            searchText: (c) => [c.code, c.title, termOf(c), ...c.tags.map((id) => tagLabel(data, id))].filter(Boolean).join(" "),
        };

        const sorts = [
            { id: "newest", label: "Term (newest first)", compare: byNumber((c) => dateValue(c.start)) },
            { id: "oldest", label: "Term (oldest first)", compare: byNumber((c) => dateValue(c.start), "asc") },
            { id: "title", label: "Title (A to Z)", compare: byText((c) => c.title) },
            { id: "code", label: "Course code", compare: byText((c) => c.code ?? "~") },
            { id: "grade", label: "Grade (highest first)", compare: byNumber((c) => GRADE_POINTS[c.grade] ?? null) },
            { id: "credits", label: "Credit hours", compare: byNumber((c) => c.credits || null) },
        ];

        const list = h("ul", { class: "course-list" });
        const panel = createFilterPanel({
            facets,
            sorts,
            defaultSort: "newest",
            searchLabel: "Search classes",
            noun: "classes",
            onChange: () => {
                draw();
                updateHash("education", panel.toParams());
            },
        });

        const details = h(
            "details",
            { class: "coursework", id: "coursework" },
            h("summary", {}, `Full coursework (${courses.length} classes)`),
            h("div", { class: "coursework-body" }, panel.element, list),
        );

        function draw() {
            const shown = sortItems(filterItems(courses, panel.state, matchers), sorts, panel.state.sort);
            list.replaceChildren(
                ...(shown.length ? shown.map(courseRow) : [h("li", { class: "empty-results" }, "No classes match those filters.")]),
            );
            panel.setCounts(shown.length, courses.length);
        }

        function courseRow(c) {
            const projects = projectsForCourse(data, c);
            const letterIds = letterIdsFor(data, c.id, c.letters);
            const gradeText = c.grade ?? (c.status === "in-progress" ? "In progress" : c.status === "planned" ? "Planned" : "");
            return h(
                "li",
                { class: "course" },
                h("span", { class: "code" }, c.code ?? ""),
                h("span", { class: "title" }, c.title),
                h("span", { class: "term" }, termOf(c)),
                h("span", { class: "grade" }, gradeText),
                h("span", { class: "credits" }, c.credits ? `${c.credits} cr` : ""),
                h(
                    "span",
                    { class: "extras" },
                    c.tags.map((id) => h("a", { class: "chip", href: tagHref(data, id, "education") }, tagLabel(data, id))),
                    c.certs.map((id) => h("a", { class: "chip", href: `#certifications?ids=${id}` }, data.byId.certifications.get(id)?.name ?? id)),
                    projects.length ? linkButton(`${plural(projects.length, "project")}`, `#projects?ids=${projects.map((p) => p.id).join(",")}`) : null,
                    letterIds.length ? linkButton(`${plural(letterIds.length, "letter")}`, `#letters?ids=${letterIds.join(",")}`) : null,
                    c.link ? linkButton("Coursework", c.link, { external: true }) : null,
                ),
            );
        }

        draw();
        return {
            element: details,
            target: panel.statusEl,
            apply(params) {
                panel.setFromParams(params);
                draw();
                details.open = true;
            },
        };
    }

    registerSection("education", (params) => explorer?.apply(params), explorer?.target);
    return { id: "education", nav: "Education", element: shell.section };
}
