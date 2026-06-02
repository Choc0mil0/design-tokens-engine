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

const state = {
  codeMode: "html",
};

const form = document.querySelector("#grid-form");
const preview = document.querySelector("#grid-preview");
const conceptInput = document.querySelector("#concept");
const columnsInput = document.querySelector("#columns");
const gapInput = document.querySelector("#gap");
const maxWidthInput = document.querySelector("#max-width");
const baselineInput = document.querySelector("#show-baseline");
const codeOutput = document.querySelector("#code-output");
const copyButton = document.querySelector("#copy-code");
const tabs = [...document.querySelectorAll(".tab")];

function getGridState() {
  return {
    concept: conceptInput.value,
    columns: Number(columnsInput.value),
    gap: Number(gapInput.value),
    maxWidth: Number(maxWidthInput.value),
    ratio: document.querySelector("input[name='ratio']:checked").value,
    density: Number(document.querySelector("input[name='density']:checked").value),
    baseline: baselineInput.checked,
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

  preview.innerHTML = spans
    .map((span, index) => {
      const width = normalizedSpan(span, grid.columns);
      const rows = normalizedRows(concept.rows[index], grid.ratio);
      return `<article class="grid-card" style="grid-column: span ${width}; grid-row: span ${rows}">Module ${String(index + 1).padStart(2, "0")}</article>`;
    })
    .join("");

  renderCode();
}

function generateHtml(grid) {
  const concept = concepts[grid.concept];
  return `<section class="modular-grid" aria-label="${concept.title} layout">
${concept.spans
  .slice(0, grid.density)
  .map((span, index) => `  <article class="module module-${index + 1}" style="grid-column: span ${normalizedSpan(span, grid.columns)}; grid-row: span ${normalizedRows(concept.rows[index], grid.ratio)}">Module ${index + 1}</article>`)
  .join("\n")}
</section>`;
}

function generateCss(grid) {
  return `.modular-grid {
  --columns: ${grid.columns};
  --gap: ${grid.gap}px;
  --max-width: ${grid.maxWidth}px;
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
}`;
}

function generateTailwind(grid) {
  const concept = concepts[grid.concept];
  const modules = concept.spans
    .slice(0, grid.density)
    .map((span, index) => {
      const width = normalizedSpan(span, grid.columns);
      const rows = normalizedRows(concept.rows[index], grid.ratio);
      return `    <article class="[grid-column:span_${width}/span_${width}] row-span-${rows} aspect-[${grid.ratio.replaceAll(" ", "")}] min-w-0">Module ${index + 1}</article>`;
    })
    .join("\n");

  return `<section class="mx-auto grid max-w-[${grid.maxWidth}px] auto-rows-[minmax(4rem,auto)] grid-cols-[repeat(${grid.columns},minmax(0,1fr))] gap-[${grid.gap}px]">
${modules}
</section>`;
}

function renderCode() {
  const grid = getGridState();
  const generators = {
    html: generateHtml,
    css: generateCss,
    tailwind: generateTailwind,
  };

  codeOutput.textContent = generators[state.codeMode](grid);
}

form.addEventListener("input", renderPreview);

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

renderPreview();
