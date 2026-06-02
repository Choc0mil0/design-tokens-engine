# Design Tokens Engine

An interactive grid and design-token generator for turning layout systems into production-ready code. The tool lets designers and frontend engineers tune a modular grid, preview the structure, and export responsive HTML, CSS, Tailwind utilities, JSON tokens, and config snippets.

## Features

- Modular layout concepts for editorial, dashboard, gallery, and commerce systems
- Desktop, tablet, and mobile breakpoint controls
- Adjustable columns, gaps, max width, aspect ratio, density, and baseline overlay
- Live responsive grid preview
- Copy-ready HTML, CSS, Tailwind, token JSON, and config exports
- Responsive module spans generated from a normalized base-12 layout model
- Dependency-free static app that can run from a browser or GitHub Pages

## Live Demo

GitHub Pages deployment is planned for this repository. Once enabled, the public app URL will be:

```text
https://choc0mil0.github.io/design-tokens-engine/
```

## Local Usage

Open `index.html` directly in a browser, or run a static server:

```bash
python3 -m http.server 4173
```

Then visit:

```text
http://localhost:4173
```

## Export Modes

The engine generates several implementation-ready outputs:

- `HTML`: semantic module markup
- `CSS`: responsive grid variables and module placement rules
- `Tailwind`: arbitrary-value utilities for grids outside Tailwind's default scale
- `Tokens`: structured JSON for design-system handoff
- `Config`: reusable JavaScript token/config snippets

## Project Intent

Design Tokens Engine bridges systemic layout thinking and practical frontend implementation. It is built to show how grid decisions become reusable tokens, responsive rules, and developer-friendly code.
