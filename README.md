# Aidan Cruz: Portfolio

Personal portfolio for tech roles (help desk, IT support, software development).
Live site: https://aidancruz.netlify.app

> **Status:** the `redesign` branch is a work in progress. `main` is the site as
> currently deployed. The original version is also tagged `v1-original`.

## How this is built

The original site (tag `v1-original`) was hand-coded in plain HTML, CSS and
JavaScript. The redesign is built with AI assistance (Claude) and directed and
reviewed by me. I keep the code readable and documented so I can understand and
change all of it myself.

## Project layout

```
index.html              page structure
style.css, mediaqueries.css   styling
script.js, pageStyleSelector.js   behavior (theme switcher, menus)
data/                   all portfolio content as JSON (see below)
scripts/validate-data.mjs   checks the data files for mistakes
assets/                 images, resume, demo video
```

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

## Previewing changes safely

Work happens on the `redesign` branch. Netlify builds non-production branches as
branch deploys, so changes can be viewed at a separate URL without touching the
live site. Merging into `main` is what publishes.

To get back to the original version at any time: `git checkout v1-original`.
