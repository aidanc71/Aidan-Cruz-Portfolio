// Checks that everything in /data is consistent: IDs are unique, and every tag
// or cross-reference points at something that exists.
//
// Run it with:  node scripts/validate-data.mjs
// It prints a list of problems (or "OK") and exits non-zero if it found any.

import { readFileSync, existsSync } from "node:fs";

const read = (name) => {
  const path = new URL(`../data/${name}.json`, import.meta.url);
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
};

const data = {
  tags: read("tags"),
  projects: read("projects"),
  certifications: read("certifications"),
  education: read("education"),
  involvement: read("involvement"),
  experience: read("experience"),
  courses: read("courses"),
  letters: read("letters"),
};

const problems = [];
const problem = (message) => problems.push(message);

// 1. Every ID is unique within its file.
for (const [file, rows] of Object.entries(data)) {
  const seen = new Set();
  for (const row of rows) {
    if (seen.has(row.id)) problem(`${file}: duplicate id "${row.id}"`);
    seen.add(row.id);
  }
}

const idsOf = (file) => new Set(data[file].map((row) => row.id));

// 2. Every reference points at a row that exists.
// Each entry reads: [file, field that holds IDs, file those IDs belong to]
const references = [
  ["projects", "tags", "tags"],
  ["projects", "certs", "certifications"],
  ["projects", "courses", "courses"],
  ["certifications", "courses", "courses"],
  ["education", "certs", "certifications"],
  ["involvement", "letters", "letters"],
  ["courses", "tags", "tags"],
  ["courses", "certs", "certifications"],
  ["courses", "projects", "projects"],
  ["courses", "letters", "letters"],
  ["experience", "tags", "tags"],
  ["experience", "projects", "projects"],
  ["experience", "letters", "letters"],
];

for (const [file, field, target] of references) {
  const valid = idsOf(target);
  for (const row of data[file]) {
    for (const id of row[field] ?? []) {
      if (!valid.has(id)) {
        problem(`${file}/${row.id}: "${field}" has unknown ${target} id "${id}"`);
      }
    }
  }
}

// Single (not list) references.
for (const row of data.involvement) {
  if (!idsOf("education").has(row.education)) {
    problem(`involvement/${row.id}: unknown education id "${row.education}"`);
  }
}

// The default project order in site.json should list every visible project once.
const order = read("site").projectOrder ?? [];
for (const id of order) {
  if (!idsOf("projects").has(id)) problem(`site: "projectOrder" has unknown project id "${id}"`);
}
if (new Set(order).size !== order.length) problem('site: "projectOrder" lists a project twice');
for (const row of data.projects) {
  if (!row.hidden && !order.includes(row.id)) problem(`projects/${row.id}: missing from "projectOrder" in site.json`);
}

// 3. Links that only work on your own computer will be broken for visitors.
for (const [file, rows] of Object.entries(data)) {
  const text = JSON.stringify(rows);
  if (text.includes("file:///")) problem(`${file}: contains a file:/// link (local path)`);
}

if (problems.length) {
  console.error(`Found ${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("OK: data files are consistent.");
