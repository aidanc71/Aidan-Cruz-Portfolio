// Entry point: load the data, build each section in order, and start the router.
// To reorder sections, change the list below.

import { loadData } from "./data.js";
import { startRouter } from "./router.js";
import { buildNav } from "./nav.js";
import { createHero, createAbout, createSkills } from "./sections/intro.js";
import { create as createProjects } from "./sections/projects.js";
import { create as createCertifications } from "./sections/certifications.js";
import { create as createEducation } from "./sections/education.js";
import { create as createExperience } from "./sections/experience.js";
import { create as createLetters } from "./sections/letters.js";
import { create as createTimeline } from "./sections/timeline.js";
import { createGoals, createContact } from "./sections/goals-contact.js";

const BUILDERS = [
    createHero, createAbout, createSkills, createProjects, createCertifications,
    createEducation, createExperience, createLetters, createTimeline, createGoals, createContact,
];

async function main() {
    const main = document.getElementById("main");
    try {
        const data = await loadData();
        document.title = `${data.site.name} | ${data.site.headline}`;
        // A builder returns { id, nav, element }, or null when its section has no content yet.
        const sections = BUILDERS.map((build) => build(data)).filter(Boolean);
        main.replaceChildren(...sections.map((s) => s.element));
        buildNav(document.getElementById("site-header"), data.site.name, sections);
        const year = document.getElementById("year");
        if (year) year.textContent = new Date().getFullYear();
        startRouter();
    } catch (error) {
        console.error(error);
        main.replaceChildren(
            Object.assign(document.createElement("p"), {
                className: "container notice",
                textContent: `Sorry, the page could not load (${error.message}). If you opened index.html directly from your files, run "python3 -m http.server" in this folder and visit http://localhost:8000 instead.`,
            }),
        );
    }
}
main();
