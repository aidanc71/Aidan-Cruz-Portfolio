// Goals, values and current focus, and the contact section.

import { h } from "../dom.js";
import { emptySection, linkButton, sectionShell } from "../section.js";

const GROUPS = [
    { type: "focus", heading: "Current focus" },
    { type: "goal", heading: "Goals" },
    { type: "value", heading: "Values" },
];

export function createGoals(data) {
    const shell = sectionShell({
        id: "goals",
        eyebrow: "What drives me",
        title: "Goals, values, and current focus",
    });
    if (!data.goals.length) {
        const section = emptySection(data, shell, "Goals and values are coming soon.");
        return section && { id: "goals", nav: "Goals", element: section };
    }

    shell.container.append(
        h(
            "div",
            { class: "goal-columns" },
            GROUPS.map(({ type, heading }) => {
                const items = data.goals.filter((g) => g.type === type);
                if (!items.length) return null;
                return h(
                    "div",
                    {},
                    h("h3", {}, heading),
                    h(
                        "div",
                        { class: "stack" },
                        items.map((goal) =>
                            h(
                                "article",
                                { class: "card" },
                                h(
                                    "div",
                                    { class: "card-body" },
                                    h("h4", {}, goal.title),
                                    h("p", { class: "details" }, goal.description),
                                    goal.projects?.length ? h("div", { class: "card-actions" }, linkButton("See related projects", `#projects?ids=${goal.projects.join(",")}`)) : null,
                                ),
                            ),
                        ),
                    ),
                );
            }),
        ),
    );
    return { id: "goals", nav: "Goals", element: shell.section };
}

export function createContact(data) {
    const { contact, resume } = data.site;
    const shell = sectionShell({ id: "contact", eyebrow: "Interested?", title: "Get in touch" });
    shell.container.append(
        h(
            "div",
            { class: "contact-card" },
            h("p", {}, "I'm looking for help desk, IT support, and software development roles. I'd love to hear from you."),
            h(
                "div",
                { class: "button-row" },
                h("a", { class: "btn", href: `mailto:${contact.email}` }, contact.email),
                h("a", { class: "btn btn-secondary", href: `tel:${contact.phone}` }, contact.phoneDisplay),
                h("a", { class: "btn btn-secondary", href: contact.linkedin, target: "_blank", rel: "noopener noreferrer" }, "LinkedIn"),
                h("a", { class: "btn btn-secondary", href: contact.github, target: "_blank", rel: "noopener noreferrer" }, "GitHub"),
                h("a", { class: "btn btn-secondary", href: resume.onePage, target: "_blank", rel: "noopener" }, "Resume (1 page)"),
                h("a", { class: "btn btn-secondary", href: resume.full, target: "_blank", rel: "noopener" }, "Resume (full)"),
            ),
        ),
    );
    return { id: "contact", nav: "Contact", element: shell.section };
}
