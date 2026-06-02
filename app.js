const concepts = {
  editorial: {
    title: "Editorial Swiss",
    spans: [5, 3, 4, 2, 6, 4, 3, 3, 6, 2, 4, 5],
    rows: [2, 1, 2, 1, 2, 2, 1, 1, 2, 1, 1, 2],
  },
  dashboard: {
    title: "Product Dashboard",
    spans: [4, 4, 4, 3, 3, 3, 3, 6, 6, 8, 4, 4],
    rows: [2, 2, 2, 1, 1, 1, 1, 2, 2, 3, 2, 1],
  },
  gallery: {
    title: "Portfolio Gallery",
    spans: [4, 4, 4, 6, 3, 3, 3, 3, 6, 4, 4, 4],
    rows: [2, 2, 2, 3, 1, 1, 1, 1, 3, 2, 2, 2],
  },
  commerce: {
    title: "Commerce Matrix",
    spans: [3, 3, 3, 3, 6, 6, 4, 4, 4, 3, 6, 3],
    rows: [1, 1, 1, 1, 2, 2, 2, 2, 2, 1, 2, 1],
  },
};

const breakpointLabels = {
  desktop: "Desktop",
  tablet: "Tablet",
  mobile: "Mobile",
};

const breakpointOrder = ["mobile", "tablet", "desktop"];

const breakpointQueries = {
  tablet: "768px",
  desktop: "1180px",
};

const state = {
  codeMode: "html",
  breakpoints: {
    desktop: {
      columns: 12,
      gap: 24,
      maxWidth: 1200,
    },
    tablet: {
      columns: 8,
      gap: 20,
      maxWidth: 900,
    },
    mobile: {
      columns: 4,
      gap: 12,
      maxWidth: 420,
    },
  },
};

const form = document.querySelector("#grid-form");
const preview = document.querySelector("#grid-preview");
const conceptInput = document.querySelector("#concept");
const breakpointInputs = [...document.querySelectorAll("input[name='breakpoint']")];
const columnsInput = document.querySelector("#columns");
const gapInput = document.querySelector("#gap");
const maxWidthInput = document.querySelector("#max-width");
const baselineInput = document.querySelector("#show-baseline");
const codeOutput = document.querySelector("#code-output");
const copyButton = document.querySelector("#copy-code");
const tabs = [...document.querySelectorAll(".tab")];

function getActiveBreakpoint() {
  return document.querySelector("input[name='breakpoint']:checked").value;
}

function getGridState() {
  const breakpoint = getActiveBreakpoint();
  const activeTokens = state.breakpoints[breakpoint];

  return {
    concept: conceptInput.value,
    breakpoint,
    columns: activeTokens.columns,
    gap: activeTokens.gap,
    maxWidth: activeTokens.maxWidth,
    ratio: document.querySelector("input[name='ratio']:checked").value,
    density: Number(document.querySelector("input[name='density']:checked").value),
    baseline: baselineInput.checked,
    breakpoints: structuredClone(state.breakpoints),
  };
}

function ratioLabel(ratio) {
  return ratio.replace(" / ", ":");
}

function ratioScale(ratio) {
  const [width, height] = ratio.split("/").map((value) => Number(value.trim()));
  return height / width;
}

function normalizedSpan(span, columns) {
  return Math.max(1, Math.min(columns, Math.round((span / 12) * columns)));
}

function normalizedRows(rows, ratio) {
  return Math.max(1, Math.min(4, Math.round(rows * ratioScale(ratio) * 1.25)));
}

function syncControlsToBreakpoint() {
  const activeTokens = state.breakpoints[getActiveBreakpoint()];
  columnsInput.value = activeTokens.columns;
  gapInput.value = activeTokens.gap;
  maxWidthInput.value = activeTokens.maxWidth;
}

function updateActiveBreakpointTokens(event) {
  if (!["columns", "gap", "max-width"].includes(event.target.id)) return;

  const activeTokens = state.breakpoints[getActiveBreakpoint()];
  if (event.target.id === "columns") activeTokens.columns = Number(event.target.value);
  if (event.target.id === "gap") activeTokens.gap = Number(event.target.value);
  if (event.target.id === "max-width") activeTokens.maxWidth = Number(event.target.value);
}

function renderPreview() {
  const grid = getGridState();
  const concept = concepts[grid.concept];
  const spans = concept.spans.slice(0, grid.density);

  preview.style.setProperty("--grid-columns", grid.columns);
  preview.style.setProperty("--grid-gap", `${grid.gap}px`);
  preview.style.setProperty("--grid-max-width", `${grid.maxWidth}px`);
  preview.style.setProperty("--card-ratio", grid.ratio);
  preview.style.setProperty("--baseline-opacity", grid.baseline ? "1" : "0");

  document.querySelector("#preview-title").textContent = concept.title;
  document.querySelector("#columns-value").textContent = grid.columns;
  document.querySelector("#gap-value").textContent = `${grid.gap}px`;
  document.querySelector("#max-width-value").textContent = `${grid.maxWidth}px`;
  document.querySelector("#readout-columns").textContent = grid.columns;
  document.querySelector("#readout-gap").textContent = grid.gap;
  document.querySelector("#readout-ratio").textContent = ratioLabel(grid.ratio);
  document.querySelector("#readout-breakpoint").textContent = breakpointLabels[grid.breakpoint];

  preview.innerHTML = spans
    .map((span, index) => {
      const width = normalizedSpan(span, grid.columns);
      const rows = normalizedRows(concept.rows[index], grid.ratio);
      return `<article class="grid-card" style="grid-column: span ${width}; grid-row: span ${rows}">Module ${String(index + 1).padStart(2, "0")}</article>`;
    })
    .join("");

  renderCode();
}

function moduleMarkup(grid, format = "html") {
  const concept = concepts[grid.concept];
  return concept.spans
    .slice(0, grid.density)
    .map((span, index) => {
      const rows = normalizedRows(concept.rows[index], grid.ratio);
      if (format === "tailwind") {
        const mobileSpan = normalizedSpan(span, grid.breakpoints.mobile.columns);
        const tabletSpan = normalizedSpan(span, grid.breakpoints.tablet.columns);
        const desktopSpan = normalizedSpan(span, grid.breakpoints.desktop.columns);
        return `    <article class="[grid-column:span_${mobileSpan}/span_${mobileSpan}] md:[grid-column:span_${tabletSpan}/span_${tabletSpan}] xl:[grid-column:span_${desktopSpan}/span_${desktopSpan}] row-span-${rows} aspect-[${grid.ratio.replaceAll(" ", "")}] min-w-0">Module ${index + 1}</article>`;
      }

      return `  <article class="module module-${index + 1}">Module ${index + 1}</article>`;
    })
    .join("\n");
}

function generateModuleCss(grid, breakpoint) {
  const concept = concepts[grid.concept];
  const tokens = grid.breakpoints[breakpoint];

  return concept.spans
    .slice(0, grid.density)
    .map((span, index) => {
      const width = normalizedSpan(span, tokens.columns);
      const rows = normalizedRows(concept.rows[index], grid.ratio);
      return `.module-${index + 1} {
  grid-column: span ${width};
  grid-row: span ${rows};
}`;
    })
    .join("\n\n");
}

function generateHtml(grid) {
  const concept = concepts[grid.concept];
  return `<section class="modular-grid" aria-label="${concept.title} layout">
${moduleMarkup(grid)}
</section>`;
}

function generateCss(grid) {
  const tokens = grid.breakpoints;

  return `.modular-grid {
  --columns: ${tokens.mobile.columns};
  --gap: ${tokens.mobile.gap}px;
  --max-width: ${tokens.mobile.maxWidth}px;
  display: grid;
  grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
  grid-auto-rows: minmax(4rem, auto);
  gap: var(--gap);
  max-width: var(--max-width);
  margin-inline: auto;
}

.module {
  aspect-ratio: ${grid.ratio};
  min-width: 0;
}

${generateModuleCss(grid, "mobile")}

@media (min-width: ${breakpointQueries.tablet}) {
  .modular-grid {
    --columns: ${tokens.tablet.columns};
    --gap: ${tokens.tablet.gap}px;
    --max-width: ${tokens.tablet.maxWidth}px;
  }

${generateModuleCss(grid, "tablet")}
}

@media (min-width: ${breakpointQueries.desktop}) {
  .modular-grid {
    --columns: ${tokens.desktop.columns};
    --gap: ${tokens.desktop.gap}px;
    --max-width: ${tokens.desktop.maxWidth}px;
  }

${generateModuleCss(grid, "desktop")}
}`;
}

function generateTailwind(grid) {
  const tokens = grid.breakpoints;

  return `<section class="mx-auto grid max-w-[${tokens.mobile.maxWidth}px] grid-cols-[repeat(${tokens.mobile.columns},minmax(0,1fr))] gap-[${tokens.mobile.gap}px] auto-rows-[minmax(4rem,auto)] md:max-w-[${tokens.tablet.maxWidth}px] md:grid-cols-[repeat(${tokens.tablet.columns},minmax(0,1fr))] md:gap-[${tokens.tablet.gap}px] xl:max-w-[${tokens.desktop.maxWidth}px] xl:grid-cols-[repeat(${tokens.desktop.columns},minmax(0,1fr))] xl:gap-[${tokens.desktop.gap}px]">
${moduleMarkup(grid, "tailwind")}
</section>`;
}

function generateTokens(grid) {
  return JSON.stringify(
    {
      layout: {
        concept: grid.concept,
        density: grid.density,
        aspectRatio: grid.ratio,
      },
      breakpoints: Object.fromEntries(
        breakpointOrder.map((key) => [
          key,
          {
            columns: grid.breakpoints[key].columns,
            gap: `${grid.breakpoints[key].gap}px`,
            maxWidth: `${grid.breakpoints[key].maxWidth}px`,
          },
        ]),
      ),
      modules: concepts[grid.concept].spans.slice(0, grid.density).map((span, index) => {
        const rowSpan = normalizedRows(concepts[grid.concept].rows[index], grid.ratio);
        return {
          id: `module-${index + 1}`,
          spanBase12: span,
          rowSpan,
          spans: Object.fromEntries(
            breakpointOrder.map((key) => [key, normalizedSpan(span, grid.breakpoints[key].columns)]),
          ),
        };
      }),
    },
    null,
    2,
  );
}

function generateConfig(grid) {
  const tokens = grid.breakpoints;

  return `export const designTokens = ${generateTokens(grid)};

export const gridUtilities = {
  ".token-grid": {
    display: "grid",
    gridTemplateColumns: "repeat(var(--grid-columns), minmax(0, 1fr))",
    gap: "var(--grid-gap)",
    maxWidth: "var(--grid-max-width)",
    marginInline: "auto",
  },
};

export const cssVariables = {
  mobile: {
    "--grid-columns": "${tokens.mobile.columns}",
    "--grid-gap": "${tokens.mobile.gap}px",
    "--grid-max-width": "${tokens.mobile.maxWidth}px",
  },
  tablet: {
    "--grid-columns": "${tokens.tablet.columns}",
    "--grid-gap": "${tokens.tablet.gap}px",
    "--grid-max-width": "${tokens.tablet.maxWidth}px",
  },
  desktop: {
    "--grid-columns": "${tokens.desktop.columns}",
    "--grid-gap": "${tokens.desktop.gap}px",
    "--grid-max-width": "${tokens.desktop.maxWidth}px",
  },
};`;
}

function renderCode() {
  const grid = getGridState();
  const generators = {
    html: generateHtml,
    css: generateCss,
    tailwind: generateTailwind,
    tokens: generateTokens,
    config: generateConfig,
  };

  codeOutput.textContent = generators[state.codeMode](grid);
}

form.addEventListener("input", (event) => {
  updateActiveBreakpointTokens(event);
  renderPreview();
});

breakpointInputs.forEach((input) => {
  input.addEventListener("change", () => {
    syncControlsToBreakpoint();
    renderPreview();
  });
});

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    state.codeMode = tab.dataset.code;
    tabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", String(selected));
    });
    renderCode();
  });
});

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (error) {
      console.warn("Clipboard API unavailable, using fallback copy.", error);
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.inset = "0 auto auto 0";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

copyButton.addEventListener("click", async () => {
  await copyText(codeOutput.textContent);
  copyButton.classList.add("is-copied");
  copyButton.textContent = "Copied";
  window.setTimeout(() => {
    copyButton.classList.remove("is-copied");
    copyButton.textContent = "Copy";
  }, 1200);
});

syncControlsToBreakpoint();
renderPreview();
