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
                                    // one paragraph, or a list of paragraphs
                                    [goal.description].flat().map((text) => h("p", { class: "details" }, text)),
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
    const shell = sectionShell({
        id: "contact",
        eyebrow: "Get in touch",
        title: "Contact me",
        lede: "I'm looking for help desk, IT support, and software development roles. I'd love to hear from you.",
    });

    // Each method is one large tile: what it is, then the address itself.
    const tile = (label, text, href, external = false) =>
        h(
            "a",
            { class: "contact-tile", href, target: external ? "_blank" : null, rel: external ? "noopener noreferrer" : null },
            h("span", { class: "contact-label" }, label),
            h("span", { class: "contact-value" }, text),
        );
    const shortUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

    shell.container.append(
        h(
            "div",
            { class: "contact-grid" },
            tile("Email", contact.email, `mailto:${contact.email}`),
            tile("Phone", contact.phoneDisplay, `tel:${contact.phone}`),
            tile("LinkedIn", shortUrl(contact.linkedin), contact.linkedin, true),
            tile("GitHub", shortUrl(contact.github), contact.github, true),
        ),
        h(
            "div",
            { class: "button-row" },
            copyButton(contact.email),
            h("a", { class: "btn btn-secondary", href: resume.onePage, target: "_blank", rel: "noopener" }, "Resume (1 page)"),
            h("a", { class: "btn btn-secondary", href: resume.full, target: "_blank", rel: "noopener" }, "Resume (full)"),
        ),
    );
    return { id: "contact", nav: "Contact", element: shell.section };
}

// For visitors whose computer has no mail app set up, where email links do nothing.
function copyButton(email) {
    const button = h("button", { type: "button", class: "btn", "aria-live": "polite", onclick: copy }, "Copy email address");
    async function copy() {
        try {
            await navigator.clipboard.writeText(email);
            button.textContent = "Copied!";
        } catch {
            button.textContent = email; // copying was blocked: show the address instead
        }
        setTimeout(() => { button.textContent = "Copy email address"; }, 2000);
    }
    return button;
}
