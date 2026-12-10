/*
 * teacher/charts.js: small, accessible charts made of plain HTML (no library, no canvas).
 *
 *   PY.chart.figure({ title, note, legend, plot, table })   a chart with its title, note, legend
 *        and a "Show as table" view. legend = [{ name, color }], table = { head: [...], rows: [[...]] }
 *   PY.chart.stacked({ rows, series })   100% bars split into parts (one row per lesson, exercise...)
 *        rows = [{ label, counts: [n per series], total }], series = [{ name, color }]
 *   PY.chart.bars({ rows, max, format })  one bar per row, its value printed at the tip
 *        rows = [{ label, value, tip }]
 *   PY.chart.columns({ bins })           a histogram: bins = [{ label, value, tip }]
 *   PY.chart.tiles(items)                big numbers: items = [{ label, value, note }]
 *
 * Colours are CSS variables from teacher.css (--tc-…), chosen and checked for colour-blind
 * readers on the dark background. Every part of a chart has a tooltip on hover and keyboard
 * focus, and an aria-label, so the chart never depends on colour alone; the table view has
 * every number.
 */
window.PY = window.PY || {};

(function () {
  const pct = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

  /* One shared tooltip for every chart on the page. */
  let tip = null;
  function showTip(target) {
    if (!tip) {
      tip = PY.el("div", { class: "tc-tip", attrs: { role: "tooltip" } });
      document.body.append(tip);
    }
    tip.textContent = target.dataset.tip;
    tip.hidden = false;
    const r = target.getBoundingClientRect();
    const w = tip.offsetWidth;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), document.documentElement.clientWidth - w - 8);
    tip.style.left = `${left + window.scrollX}px`;
    tip.style.top = `${r.top + window.scrollY - tip.offsetHeight - 8}px`;
  }
  function hideTip() {
    if (tip) tip.hidden = true;
  }
  /*
   * A mark that shows `text` on hover and focus, and reads it out to screen readers.
   * Sizes and colours are set through node.style: the page's Content-Security-Policy blocks
   * style="…" attributes, but not styles set from a script.
   */
  function mark(tag, props, text, style) {
    const node = PY.el(tag, props);
    Object.assign(node.style, style || {});
    node.dataset.tip = text;
    node.tabIndex = 0;
    node.setAttribute("aria-label", text);
    node.addEventListener("pointerenter", () => showTip(node));
    node.addEventListener("pointerleave", hideTip);
    node.addEventListener("focus", () => showTip(node));
    node.addEventListener("blur", hideTip);
    return node;
  }

  function swatch(color) {
    const node = PY.el("span", { class: "tc-swatch" });
    node.style.background = `var(${color})`;
    return node;
  }

  /* 0%, 25%, … 100% under a chart whose bars run left to right. */
  function axis() {
    return PY.el("div", { class: "tc-axis", attrs: { "aria-hidden": "true" } }, PY.el("span"), PY.el("div", { class: "tc-axis-ticks" }, [0, 25, 50, 75, 100].map((n) => PY.el("span", { text: n + "%" }))));
  }

  PY.chart = {
    figure({ title, note, legend, plot, table }) {
      const tableView = table
        ? PY.el(
            "details",
            { class: "tc-table-view" },
            PY.el("summary", { text: PY.t("tShowTable") }),
            PY.el(
              "div",
              { class: "py-table-wrap" },
              PY.el(
                "table",
                { class: "py-table tc-table" },
                PY.el("thead", null, PY.el("tr", null, table.head.map((h) => PY.el("th", { scope: "col", text: h })))),
                PY.el("tbody", null, table.rows.map((row) => PY.el("tr", null, row.map((cell, i) => PY.el(i ? "td" : "th", i ? null : { scope: "row" }, cell)))))
              )
            )
          )
        : null;
      return PY.el(
        "figure",
        { class: "tc-chart" },
        PY.el("figcaption", null, PY.el("h3", { class: "tc-chart-title", text: title }), note ? PY.el("p", { class: "py-muted tc-chart-note" }, PY.rich(note)) : null),
        legend && legend.length > 1
          ? PY.el(
              "ul",
              { class: "tc-legend" },
              legend.map((s) => PY.el("li", null, swatch(s.color), s.name))
            )
          : null,
        plot,
        tableView
      );
    },

    stacked({ rows, series }) {
      return PY.el(
        "div",
        { class: "tc-plot tc-hbars" },
        rows.map((row) => {
          if (row.heading) return PY.el("p", { class: "tc-group" }, row.heading);
          const total = row.total || row.counts.reduce((a, b) => a + b, 0);
          return PY.el(
            "div",
            { class: "tc-row" },
            PY.el("div", { class: "tc-label" }, row.label),
            PY.el(
              "div",
              { class: "tc-track tc-stack" },
              row.counts.map((n, i) =>
                n
                  ? mark(
                      "span",
                      { class: "tc-seg" },
                      `${row.labelText ? row.labelText + " · " : ""}${PY.t("tTipPart", { series: series[i].name, n, pct: pct(n, total) })}`,
                      { flexGrow: String(n), background: `var(${series[i].color})` }
                    )
                  : null
              )
            )
          );
        }),
        axis()
      );
    },

    bars({ rows, max, format }) {
      const top = max || Math.max(1, ...rows.map((r) => r.value));
      return PY.el(
        "div",
        { class: "tc-plot tc-hbars" },
        rows.map((row) =>
          PY.el(
            "div",
            { class: "tc-row" },
            PY.el("div", { class: "tc-label" }, row.label),
            PY.el(
              "div",
              { class: "tc-track" },
              row.value ? mark("span", { class: "tc-bar" }, row.tip, { width: `${(row.value / top) * 100}%` }) : null,
              PY.el("span", { class: "tc-value", text: format ? format(row.value) : String(row.value) })
            )
          )
        ),
        max === 1 ? axis() : null
      );
    },

    columns({ bins }) {
      const top = Math.max(1, ...bins.map((b) => b.value));
      return PY.el(
        "div",
        { class: "tc-plot tc-columns" },
        bins.map((bin) =>
          PY.el(
            "div",
            { class: "tc-col" },
            PY.el("span", { class: "tc-col-value", text: bin.value ? String(bin.value) : "" }),
            PY.el("div", { class: "tc-col-track" }, bin.value ? mark("span", { class: "tc-col-bar" }, bin.tip, { height: `${(bin.value / top) * 100}%` }) : null),
            PY.el("span", { class: "tc-col-label", text: bin.label })
          )
        )
      );
    },

    tiles(items) {
      return PY.el(
        "dl",
        { class: "tc-tiles" },
        items.map((item) =>
          PY.el("div", { class: "tc-tile" }, PY.el("dt", { text: item.label }), PY.el("dd", null, PY.el("span", { class: "tc-tile-value", text: item.value }), item.note ? PY.el("span", { class: "tc-tile-note", text: item.note }) : null))
        )
      );
    },

    pct,
    swatch,
  };

  window.addEventListener("scroll", hideTip, { passive: true });
})();
