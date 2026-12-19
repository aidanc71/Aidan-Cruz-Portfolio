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

    // Highlight the link for the section currently on screen: the last one whose top
    // has passed a line 40% of the way down the window. At the very bottom of the page
    // the last section always wins, since a short one may never reach that line.
    const tracked = sections.filter((s) => s.nav);
    function highlight() {
        const line = window.innerHeight * 0.4;
        const atBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        const current = atBottom ? tracked.at(-1) : tracked.findLast((s) => s.element.getBoundingClientRect().top <= line);
        links.forEach((a) => a.setAttribute("aria-current", String(a.dataset.section === current?.id)));
    }
    window.addEventListener("scroll", highlight, { passive: true });
    window.addEventListener("resize", highlight);
    highlight();
}
