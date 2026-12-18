// Turns the rest of the data (education, jobs, projects, certifications,
// committees, courses) plus data/timeline.json into one list of dated events.
//
// Every event has:
//   id, date, endDate, range (show "start - end"?), category, importance,
//   title, description, tags, href (where "View" goes)
//
// importance is "essential", "standard" or "detailed", and drives the view
// presets in the timeline (Essentials, Highlights, Everything, ...).

export const CATEGORY_LABELS = {
    education: "Education",
    work: "Work",
    project: "Projects",
    certification: "Certifications",
    involvement: "Involvement",
    course: "Coursework",
    early: "Early projects",
    milestone: "Milestones",
    award: "Awards",
};

export function buildEvents(data) {
    const events = [];

    // Events without a date can't be placed on a timeline, so they are skipped.
    function add(event) {
        if (!event.date) return;
        events.push({ endDate: null, range: false, tags: [], description: "", importance: "standard", href: null, ...event });
    }

    for (const e of data.education) {
        add({
            id: `education-start-${e.id}`,
            date: e.start,
            category: "education",
            importance: "essential",
            title: `Started at ${e.school}`,
            description: [e.credentialType, e.credentialName].filter(Boolean).join(": "),
            href: `#school-${e.id}`,
        });
        add({
            id: `education-end-${e.id}`,
            date: e.end,
            category: "education",
            importance: "essential",
            title: `${e.endIsExpected ? "Expected graduation" : "Graduated"}: ${e.school}`,
            description: e.honors ?? "",
            href: `#school-${e.id}`,
        });
    }

    for (const job of data.experience) {
        add({
            id: `work-${job.id}`,
            date: job.start,
            endDate: job.end,
            range: true,
            category: "work",
            importance: "essential",
            title: `${job.position} at ${job.organization}`,
            description: job.summary ?? "",
            tags: job.tags,
            href: `#job-${job.id}`,
        });
    }

    for (const cert of data.certifications) {
        add({
            id: `cert-${cert.id}`,
            date: cert.earned,
            category: "certification",
            importance: "essential",
            title: `Earned: ${cert.name}`,
            description: cert.description ?? "",
            href: `#certifications?ids=${cert.id}`,
        });
    }

    for (const p of data.projects) {
        const start = p.started ?? p.completed ?? p.updated;
        const important = p.featured || p.rank === 1; // the top-ranked project counts as a milestone
        add({
            id: `project-${p.id}`,
            date: start,
            endDate: p.completed && p.completed !== start ? p.completed : null,
            range: Boolean(p.completed && p.completed !== start),
            category: "project",
            importance: important ? "essential" : "standard",
            title: p.title,
            description: p.summary,
            tags: p.tags,
            href: `#projects?ids=${p.id}`,
        });
    }

    for (const i of data.involvement) {
        add({
            id: `involvement-${i.id}`,
            date: i.start,
            endDate: i.end,
            range: true,
            category: "involvement",
            importance: "standard",
            title: `${i.role ?? "Member"}: ${i.name}`,
            description: i.description ?? "",
            href: `#school-${i.education}`,
        });
    }

    for (const c of data.courses) {
        add({
            id: `course-${c.id}`,
            date: c.start,
            category: "course",
            importance: "detailed",
            title: [c.code, c.title].filter(Boolean).join(": "),
            description: [c.term, c.grade && `grade ${c.grade}`].filter(Boolean).join(", "),
            tags: c.tags,
            href: `#education?ids=${c.id}`,
        });
    }

    // Anything you add by hand in data/timeline.json (early websites, AP tests, Udemy courses, ...)
    for (const extra of data.timeline) {
        add({
            ...extra,
            range: Boolean(extra.endDate),
            href: extra.link ?? extra.href ?? null,
        });
    }

    return events;
}

// The one-click views above the timeline filters.
export const PRESETS = [
    { id: "essentials", label: "Essentials", help: "Only the biggest milestones.", test: (e) => e.importance === "essential" },
    { id: "highlights", label: "Highlights", help: "Milestones plus notable projects and roles.", test: (e) => e.importance !== "detailed" },
    {
        id: "professional",
        label: "Professional",
        help: "Work, certifications, committees, and degrees.",
        test: (e) => ["work", "certification", "involvement"].includes(e.category) || (e.category === "education" && e.importance === "essential"),
    },
    { id: "learning", label: "Projects & learning", help: "Projects, coursework, and early experiments.", test: (e) => ["project", "course", "early"].includes(e.category) },
    { id: "everything", label: "Everything", help: "Every item, down to individual classes.", test: () => true },
];
