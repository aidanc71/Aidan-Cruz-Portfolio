// The sticky header: logo, section links, mobile menu, and theme picker.
// Links are built from the sections that actually exist, so empty sections never appear in the nav.

import { h } from "./dom.js";
import { createThemePicker } from "./theme.js";

export function buildNav(header, name, sections) {
    const links = sections
        .filter((s) => s.nav)
        .map((s) => h("a", { href: `#${s.id}`, "data-section": s.id, onclick: () => closeMenu() }, s.nav));
    const list = h("nav", { class: "nav-links", id: "nav-links", "aria-label": "Sections" }, links);
    const toggle = h("button", {
        type: "button",
        class: "btn btn-small btn-secondary menu-toggle",
        "aria-expanded": "false",
        "aria-controls": "nav-links",
        onclick: () => {
            const open = list.classList.toggle("open");
            toggle.setAttribute("aria-expanded", String(open));
        },
    }, "Menu");

    function closeMenu() {
        list.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
    }

    header.replaceChildren(
        h("div", { class: "container header-inner" },
            h("a", { class: "logo", href: "#top" }, name),
            list,
            h("div", { class: "header-tools" }, createThemePicker(), toggle),
        ),
    );

    // Highlight the link for the section currently on screen.
    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                links.forEach((a) => a.setAttribute("aria-current", String(a.dataset.section === entry.target.id)));
            }
        },
        { rootMargin: "-40% 0px -55% 0px" },
    );
    sections.filter((s) => s.nav).forEach((s) => observer.observe(s.element));
}
