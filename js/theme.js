// Theme picker. The colors live in css/theme.css; this file lists the themes,
// saves the visitor's choice, and builds the picker buttons.
// To add a theme: add a [data-theme="name"] block in css/theme.css and an entry here.

import { h } from "./dom.js";

export const THEMES = [
    { id: "dark", label: "Dark", color: "#0e1116" },
    { id: "light", label: "Light", color: "#f6f7f9" },
    { id: "red", label: "Red", color: "#d64545" },
    { id: "orange", label: "Orange", color: "#e8892b" },
    { id: "yellow", label: "Yellow", color: "#e6c229" },
    { id: "green", label: "Green", color: "#3fa56b" },
    { id: "blue", label: "Blue", color: "#3b82d6" },
    { id: "purple", label: "Purple", color: "#8b5cd6" },
];

function currentTheme() {
    return document.documentElement.dataset.theme || "dark";
}

function applyTheme(id) {
    document.documentElement.dataset.theme = id;
    try { localStorage.setItem("theme", id); } catch { /* storage unavailable: choice just isn't saved */ }
}

export function createThemePicker() {
    const swatches = THEMES.map((theme) =>
        h("button", {
            type: "button",
            class: "swatch",
            style: `background:${theme.color}`,
            title: theme.label,
            "aria-label": `${theme.label} theme`,
            "aria-pressed": String(theme.id === currentTheme()),
            onclick: () => {
                applyTheme(theme.id);
                swatches.forEach((s, i) => s.setAttribute("aria-pressed", String(THEMES[i].id === theme.id)));
                close();
            },
        }),
    );
    const menu = h("div", { class: "theme-menu", id: "theme-menu" }, swatches);
    const toggle = h("button", {
        type: "button",
        class: "btn btn-small btn-secondary",
        "aria-expanded": "false",
        "aria-controls": "theme-menu",
        onclick: () => (menu.classList.contains("open") ? close() : open()),
    }, "Theme");

    function open() { menu.classList.add("open"); toggle.setAttribute("aria-expanded", "true"); }
    function close() { menu.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }

    document.addEventListener("click", (e) => { if (!e.target.closest(".theme-picker")) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

    return h("div", { class: "theme-picker" }, toggle, menu);
}
