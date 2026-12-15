// Professional experience: each position with duties, time spent, and links
// to related projects and letters.

import { h } from "../dom.js";
import { dateValue, formatDuration, formatRange, monthsBetween } from "../dates.js";
import { lettersAbout } from "../data.js";
import { byNumber } from "../filters.js";
import { emptySection, linkButton, sectionShell } from "../section.js";
import { tagHref, tagLabel } from "../tags.js";

export function create(data) {
    const shell = sectionShell({
        id: "experience",
        eyebrow: "Where I've worked",
        title: "Professional experience",
    });
    if (!data.experience.length) {
        const section = emptySection(data, shell, "Experience details are coming soon.");
        return section && { id: "experience", nav: "Experience", element: section };
    }

    const jobs = [...data.experience].sort(byNumber((job) => dateValue(job.start)));

    shell.container.append(
        h(
            "div",
            { class: "stack" },
            jobs.map((job) => {
                const letterIds = [
                    ...new Set([...job.letters, ...lettersAbout(data, job.id).map((l) => l.id)]),
                ].filter((id) => data.byId.letters.has(id));
                const buttons = [
                    job.projects.length ? linkButton(`Related projects (${job.projects.length})`, `#projects?ids=${job.projects.join(",")}`) : null,
                    letterIds.length ? linkButton(`Letters (${letterIds.length})`, `#letters?ids=${letterIds.join(",")}`) : null,
                ].filter(Boolean);

                return h(
                    "article",
                    { class: "card job", id: `job-${job.id}` },
                    h(
                        "div",
                        { class: "card-pad" },
                        h("h3", {}, job.position),
                        h("p", { class: "sub" }, [job.organization, job.location].filter(Boolean).join(" · ")),
                        h("p", { class: "when" }, `${formatRange(job.start, job.end)} · ${formatDuration(monthsBetween(job.start, job.end))}`),
                        job.summary ? h("p", {}, job.summary) : null,
                        job.duties.length
                            ? [h("h4", { class: "subhead" }, "What I did"), h("ul", { class: "plain-list" }, job.duties.map((duty) => h("li", {}, duty)))]
                            : null,
                        job.tags.length
                            ? h("div", { class: "chips", style: "margin-top: 1rem" }, job.tags.map((id) => h("a", { class: "chip", href: tagHref(data, id, "timeline") }, tagLabel(data, id))))
                            : null,
                        buttons.length ? h("div", { class: "button-row" }, buttons) : null,
                    ),
                );
            }),
        ),
    );
    return { id: "experience", nav: "Experience", element: shell.section };
}
