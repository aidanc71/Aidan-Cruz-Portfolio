// Loads every JSON file in /data once and builds a few lookup tables.

const FILES = [
    "site", "tags", "skills", "projects", "certifications", "education", "courses",
    "involvement", "experience", "letters", "timeline", "goals",
];

export async function loadData() {
    const loaded = await Promise.all(
        FILES.map(async (name) => {
            const response = await fetch(`data/${name}.json`);
            if (!response.ok) throw new Error(`Could not load data/${name}.json (HTTP ${response.status})`);
            return [name, await response.json()];
        }),
    );
    const data = Object.fromEntries(loaded);

    // Projects marked "hidden": true stay in the file but never appear on the site.
    data.projects = data.projects.filter((project) => !project.hidden);

    // Default project order: the ranking in data/site.json ("projectOrder").
    // Each project gets a rank (1 = first). Projects missing from the list go last.
    const order = data.site.projectOrder ?? [];
    for (const project of data.projects) {
        const position = order.indexOf(project.id);
        project.rank = position === -1 ? order.length + 1 : position + 1;
    }

    // A course and a certification can be linked from either file. Copy the links onto
    // the courses so filtering classes by certification always works.
    for (const cert of data.certifications) {
        for (const course of data.courses) {
            if (cert.courses.includes(course.id) && !course.certs.includes(cert.id)) course.certs.push(cert.id);
        }
    }

    // data.byId.projects.get("jumpy-guy") -> that project
    data.byId = {};
    for (const [name, rows] of Object.entries(data)) {
        if (Array.isArray(rows) && rows.every((row) => row.id)) {
            data.byId[name] = new Map(rows.map((row) => [row.id, row]));
        }
    }
    return data;
}

// Projects connected to a course (linked from either side).
export function projectsForCourse(data, course) {
    return data.projects.filter((p) => p.courses.includes(course.id) || course.projects.includes(p.id));
}

// Courses connected to a certification (linked from either side).
export function coursesForCert(data, cert) {
    return data.courses.filter((c) => c.certs.includes(cert.id) || cert.courses.includes(c.id));
}

// Letters that mention a given record (an education, course, job, or committee id).
export function lettersAbout(data, id) {
    return data.letters.filter((letter) => (letter.about ?? []).includes(id));
}
