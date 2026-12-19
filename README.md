# Aidan Cruz: Portfolio

Personal portfolio for tech roles (help desk, IT support, software development).
Live site: https://aidancruz.netlify.app

> **Status:** the `redesign` branch is a work in progress. `main` is the site as
> currently deployed. The original version is also kept on the
> `archive/v1-original` branch.

## How this is built

The original site (branch `archive/v1-original`) was hand-coded in plain HTML, CSS and
JavaScript. The redesign is built with AI assistance (Claude) and directed and
reviewed by me. I keep the code readable and documented so I can understand and
change all of it myself.

## Project layout

```
index.html              page shell (sections are built by JavaScript)
css/                    theme.css (colors), base.css (layout), components.css
js/main.js              entry point: loads data, builds sections, starts router
js/sections/            one file per page section (projects, education, timeline, ...)
js/filters.js           the reusable search / filter / sort panel
js/typing.js            the animated "Aspiring ..." line at the top
js/router.js            links like #projects?tools=csharp&sort=pride
js/timeline-events.js   turns all the data into timeline events
data/                   all portfolio content as JSON (see below)
docs/                   resume and REDACTED transcripts (never commit raw transcripts)
scripts/validate-data.mjs   checks the data files for mistakes
assets/                 images
```

## Running it locally

The page loads its data with `fetch`, which browsers block on `file://`, so
use a tiny local server from this folder:

```
python3 -m http.server 8000
```

then open http://localhost:8000. (Netlify serves it normally.)

## Editing content

Portfolio content lives in `data/*.json`, one file per kind of thing (projects,
certifications, education, involvement, experience, tags). Projects, certs,
courses and jobs link to each other by `id`, and share one list of tags
(`data/tags.json`), which is what makes filtering work.

After editing any data file, run:

```
node scripts/validate-data.mjs
```

It reports unknown tags, broken cross-references, duplicate IDs, and links that
only work on a local computer. Needs [Node.js](https://nodejs.org) 18 or newer;
nothing else to install.

### Changing the default project order

Projects are shown in the order listed in `projectOrder` in `data/site.json`,
proudest first:

```
"projectOrder": ["date-generator", "maple-nails", "jumpy-guy"],
```

Move the ids around to re-rank. Each id matches a project's `id` in
`data/projects.json`; projects left out of the list are shown last.

### Changing the animated "Aspiring ..." text

Edit the `aspiringRoles` list in `data/site.json`. The typing speed is set at the
top of `js/typing.js`.

## Previewing changes safely

Work happens on the `redesign` branch. Netlify builds non-production branches as
branch deploys, so changes can be viewed at a separate URL without touching the
live site. Merging into `main` is what publishes. The `redesign` branch builds at
https://redesign--aidancruz.netlify.app (previews only; the live site is unaffected).

To look at the original version at any time: `git checkout archive/v1-original`
(then `git checkout redesign` to come back).

## Notes on data files

- `notes` fields (e.g. in `education.json`) are private reminders and are not shown on the site.
- Set `"hidden": true` on a project in `projects.json` to keep it off the site without deleting it.
- Entries with `"draft": true` (see `goals.json`) are placeholder text to review.
- Set `"openToWork": false` in `data/site.json` to hide the "Open to work" label.
- Set `"showEmptySections": true` in `data/site.json` to show placeholders for sections with no data yet.
- Transcripts in `docs/transcripts/` are redacted image-only copies. Do not add originals.
