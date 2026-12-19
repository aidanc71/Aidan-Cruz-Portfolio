// The top of the page: hero, about me (with live stats), and skills.

import { h } from "../dom.js";
import { formatDate, formatDuration, totalMonths } from "../dates.js";
import { sectionShell } from "../section.js";
import { groupKeyOf } from "../tags.js";
import { typingLine } from "../typing.js";

export function createHero(data) {
    const { site } = data;
    const element = h(
        "section",
        { class: "hero", id: "top" },
        h(
            "div",
            { class: "container hero-grid" },
            h(
                "div",
                {},
                h("h1", {}, site.name),
                h("p", { class: "headline" }, site.headline),
                typingLine("Aspiring", site.aspiringRoles),
                site.openToWork ? h("p", { class: "open-to-work" }, "Open to work") : null,
                h(
                    "div",
                    { class: "button-row" },
                    h("a", { class: "btn", href: site.resume.onePage, target: "_blank", rel: "noopener" }, "View resume"),
                    h("a", { class: "btn btn-secondary", href: "#projects" }, "See my projects"),
                    h("a", { class: "btn btn-secondary", href: "#contact" }, "Contact me"),
                ),
            ),
            h("img", { class: "hero-photo", src: site.photo, alt: `Portrait of ${site.name}`, width: 320, height: 320 }),
        ),
    );
    return { id: "top", element };
}

export function createAbout(data) {
    const { site, experience, certifications, projects, education } = data;
    const shell = sectionShell({ id: "about", eyebrow: "Discover more", title: "About me" });

    // Stats are calculated from the data files, so they never go out of date.
    const stats = [];
    if (experience.length) {
        stats.push({ value: formatDuration(totalMonths(experience)), label: "of work experience, in customer service" });
    }
    const degree = education.find((e) => e.endIsExpected) ?? education[0];
    if (degree) {
        stats.push({
            value: formatDate(degree.end),
            label: [degree.endIsExpected ? "expected graduation" : "graduated", degree.honors, degree.school].filter(Boolean).join(" · "),
        });
    }
    const earned = certifications.filter((c) => c.status === "earned").length;
    const inProgress = certifications.filter((c) => c.status === "in-progress").length;
    const planned = certifications.filter((c) => c.status === "planned").length;
    if (earned || inProgress) {
        const upcoming = [inProgress && `${inProgress} in progress`, planned && `${planned} planned`].filter(Boolean).join(", ");
        stats.push({ value: `${earned} earned`, label: `certifications${upcoming ? `, plus ${upcoming}` : ""}` });
    }
    if (projects.length) {
        stats.push({ value: String(projects.length), label: "featured projects" });
    }

    shell.container.append(
        h(
            "div",
            { class: "about-grid" },
            h("img", { class: "about-photo", src: site.aboutPhoto, alt: `${site.name}`, loading: "lazy", width: 450, height: 600 }),
            h(
                "div",
                {},
                site.about.map((paragraph) => h("p", {}, paragraph)),
                h(
                    "div",
                    { class: "stats" },
                    stats.map((stat) =>
                        h("div", { class: "stat" }, h("div", { class: "value" }, stat.value), h("div", { class: "label" }, stat.label)),
                    ),
                ),
            ),
        ),
    );
    return { id: "about", nav: "About", element: shell.section };
}

export function createSkills(data) {
    if (!data.skills.length) return null;
    const shell = sectionShell({
        id: "skills",
        eyebrow: "What I work with",
        title: "Skills",
        lede: "Select a skill to see the projects or coursework where I've used it.",
    });

    // Link a skill to wherever it shows up: projects first, then coursework.
    function hrefFor(tag) {
        if (!tag) return null;
        const key = groupKeyOf(data, tag);
        if (!key) return null;
        if (data.projects.some((p) => p.tags.includes(tag))) return `#projects?${key}=${tag}`;
        if (data.courses.some((c) => c.tags.includes(tag))) return `#education?${key}=${tag}`;
        return null;
    }

    shell.container.append(
        h(
            "div",
            { class: "grid" },
            data.skills.map((group) =>
                h(
                    "div",
                    { class: "skill-group" },
                    h("h3", {}, group.title),
                    h(
                        "div",
                        { class: "chips" },
                        group.items.map((item) => {
                            const href = hrefFor(item.tag);
                            const content = [item.name, item.level ? h("span", { class: "skill-level" }, ` · ${item.level}`) : null];
                            return href
                                ? h("a", { class: "chip", href }, ...content)
                                : h("span", { class: "chip chip-static" }, ...content);
                        }),
                    ),
                ),
            ),
        ),
    );
    return { id: "skills", nav: "Skills", element: shell.section };
}
