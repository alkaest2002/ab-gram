# AB-Gram

**AB-Gram** is a browser-based tool for building and reading **group sociograms**. It helps people who work with groups — teachers, educators, psychologists, sociologists, and team coordinators — understand the social dynamics between members without needing a background in math or computer science.

You collect each member's **choices** (who they would like to work or spend time with) and **rejections** (who they would prefer to avoid). AB-Gram turns those answers into a sociogram, sociometric indices, and social network measures — for the group as a whole and for each individual member.

> The application UI and its in-app documentation are written in Italian.

## What it does

AB-Gram combines two complementary approaches:

- **Sociometry** (originating with Jacob L. Moreno) provides the method for collecting a group's preferences and the indices for reading them.
- **Social Network Analysis (SNA)** provides structural measures of how members are connected to one another.

From the collected data, AB-Gram produces:

- A **sociogram** — the visual map of relationships.
- **Sociometric (Moreno) indices** at the group and individual level:
  - _Group:_ cohesion (types I and II), conflict (types I and II), and positive and negative reciprocity.
  - _Individual:_ received/given positive and negative nominations, mutual positive and negative connections, impact, balance, expressivity, orientation, affiliation, influence, sociometric status, and order-weighted bonus/malus scores.
- **Social network measures**, computed separately for the likes and dislikes graphs:
  - _Group:_ node, edge, mutual-edge, and mutual-pair counts; in-/out-degree distribution summaries; density; centralization; reciprocity; transitivity; fragmentation; and global efficiency (mean inverse length of directed shortest paths).
  - _Individual:_ in-degree, out-degree, and degree centrality, incoming closeness, broadcast (outgoing) closeness, betweenness, Valente–Fujimoto bridging centrality (**BC**, the raw mean loss of network cohesion when an incident directed link is removed), PageRank, HITS (authority and hub), local clustering, Burt constraint (**CT**, how redundant a member's contacts are; a lower score means less constrained investment), core number (**CN**, the highest _k_ for which the member belongs to a subgraph of minimum total degree _k_), and proximity to central nodes (minimum directed distance to a top-centrality member).
  - _Structures:_ symmetric and asymmetric dyads, maximal cliques, strongly connected components (plain and reciprocal-edge), weakly connected components, and Louvain and Leiden communities. The structures page, and each member page, then list quasi-closed groups (exactly one outgoing tie to a nonmember), closed groups (no outgoing ties to nonmembers), and closed dyads (a mutual pair whose only outgoing ties are to each other). A member page shows how many structures of each category include that member, and that count's share of the category. Two ties to the same nonmember count as two. Closed and quasi-closed groups allow any number of incoming ties, list each distinct member set once across categories, and require at least three members and at least one non-isolated node outside the group.
- **Classified relationship edges** — six edge types spanning healthy, potentially problematic, and problematic relationships (e.g. mutual like, one-sided dislike, mutual dislike).
- **Ego plots** (Moreno) and **network plots** (ForceAtlas2) for visual inspection.

## The workflow

1. Start a new project, import an archived one, or load the bundled demo group. The demo skips straight to managing members.
2. Otherwise, load the list of members.
3. Manage the member list.
4. Define each member's choices and rejections.
5. Review the collected data, then generate the report. Analysis and plot layout run in Web Workers so the UI stays responsive.
6. Read, filter, print, and archive the results.

## Downloads and data protection

- **Project archive (`.txt`, “Scarica progetto”):** saves the member names and relationships so you can import the project and resume your work. Its contents are **obfuscated using Base64 encoding, not encrypted**. Anyone with the file can decode it and recover the original data. Store archives securely, restrict access, use secure transfer channels, and delete copies when no longer needed. Use separate encryption tools if encryption is required.
- **Report JSON (`.json`, “JSON”):** intended for further analysis with external tools, not for restoring a project. In production builds, member names are replaced with `<REDACTED>`; development builds keep them for debugging. Member IDs, relationships, plots, and analysis results are preserved; network nodes are labelled with IDs, not names. This does not change names in the displayed report or PDF.

**Name redaction does not guarantee anonymity, and the JSON is not encrypted.** Relationships and other information may still allow people to be identified, especially when combined with external data. Protect JSON exports and share them only with authorized recipients.

## Tech stack

- [Vue 3](https://vuejs.org/) with the Composition API
- [Vite+](https://viteplus.dev/) — the unified web toolchain built on Vite (includes Vitest for testing)
- [Pinia](https://pinia.vuejs.org/) for state management
- [Vue Router](https://router.vuejs.org/) for navigation
- [Tailwind CSS](https://tailwindcss.com/) v4
- [graphology](https://graphology.github.io/) for graph structures, metrics, and layout (ForceAtlas2, Louvain, Leiden, components, operators)
- [numpy-ts](https://github.com/dupontcyborg/numpy-ts) for vectorized matrix calculations
- [MathJax](https://www.mathjax.org/) v4 for rendering formulas in the docs
- Markdown files rendered as documentation pages via `unplugin-vue-markdown`

## Prerequisites

- [Node.js](https://nodejs.org/) `^22.18.0 || ^24.11.0 || >=26.0.0`
- [pnpm](https://pnpm.io/) `12.23.0`

## Getting started

```sh
# Install dependencies
pnpm install

# Start the dev server with hot reload
vp dev

# Build for production
vp build

# Preview the production build
vp preview

# Run the test suite in watch mode
vp test

# Run the test suite once (e.g. for CI)
vp test run

# Format, lint, and type check
vp check
```

The project uses the Vite+ toolchain, so its commands are run through the `vp` CLI. `dev`, `build`, `preview`, and `test` are also `package.json` scripts (`pnpm dev` runs `vp dev`). The one-shot test script is `pnpm test:run`. `vp check` is a Vite+ built-in, not a package script.

Two additional scripts generate site artifacts:

```sh
# Regenerate the sitemap
vp run generate:sitemap

# Regenerate third-party notices
vp run generate:notices
```

## Project structure

```
src/
├── App.vue          # Root component
├── main.js          # App bootstrap
├── analysis/        # Sociometry and SNA computations (entry: analysisMain.js)
│   ├── common/      # Adjacency matrices, ranked scores, and stats helpers
│   ├── edges/       # Six edge-type classification
│   ├── moreno/      # Moreno metrics (group, individual, sociometric status) and ego plots
│   ├── sna/         # SNA metrics, ForceAtlas2 plots, and graph base
│   ├── structures/  # Dyads, cliques, components, and community detection
│   └── analysisRegistry.js  # Catalog of metrics, edge types, and structures
├── assets/styles/   # Global CSS and IBM Plex fonts
├── components/      # Layouts, views, and UI components
│   ├── layouts/     # Default, empty, and report layouts
│   ├── ui/          # Shared controls, header/footer, cards, and icons
│   └── views/       # One folder per view: home, group, report, docs, privacy, about, notify
│       └── report/  # report-generating/ and report-generated/ (the generated view owns its partials)
├── composables/     # Reusable logic, grouped by feature
│   ├── docs/        # MathJax and prev/next documentation navigation
│   ├── groups/      # Group navigation, search, preferences, text import, and validation
│   ├── report/      # Report columns, plot filter state, plot rotation, SVG highlight, SNA plot worker
│   └── *.js         # Copy link, disclosure, download, export, and nav items
├── docs/            # Italian Markdown documentation (docs/mds/) and its navigation
├── router/          # Route setup (index.js) and one file per route under routes/
├── stores/          # Pinia stores: app, group, report
├── utils/           # Helpers, color palette, and Vite plugins
│   ├── app/         # Deferred startup preloads
│   ├── group/       # Member helpers, validation, and the bundled example dataset
│   ├── report/      # Report metric ids and sociometric-status UI helpers
│   ├── vite/        # Markdown heading anchors and router-link rewrite
│   └── workers/     # Worker construction and preloading (workerHelpers.js)
└── workers/         # Web Worker entry points
    ├── reportWorker.js    # Runs the full report analysis off the main thread
    └── snaPlotWorker.js   # Regenerates ForceAtlas2 layout off the main thread

tests/
├── fixtures/        # Shared Hogwarts, sociometric, and SNA metric fixtures
└── unit/            # Vitest specs: analysis, composables, group helpers, exports, privacy, report pages, license headers

scripts/             # Node scripts for the sitemap and third-party notices
public/              # Favicons, sitemap, metric catalog (analysis.json), brochure PDF, .well-known/security.txt
```

## Notes

- **Privacy-first:** entered data is processed in the browser and is not sent to a server or stored permanently.
- The report analysis (`src/analysis/analysisMain.js`) is orchestrated in a Web Worker (`src/workers/reportWorker.js`) and returns a single combined result consumed by the report store. Worker construction and preloading are centralized in `src/utils/workers/workerHelpers.js`.
- Group members and their choices live in the Pinia `group` store (`src/stores/group.js`).
- SNA plot layout regeneration (`src/workers/snaPlotWorker.js`) also runs off the main thread so adjusting ForceAtlas2 settings doesn't freeze the UI.
