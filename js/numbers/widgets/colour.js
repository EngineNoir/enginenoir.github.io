/*
 * widgets/colour.js: a colour is three bytes. Sliders for red, green and blue (0–255) show each
 * byte in decimal, binary and hex; the hex code is the three bytes written one after another.
 *
 *   NB.widgets.colour({ rgb: [30, 144, 255] }) → element
 */
window.NB = window.NB || {};
NB.widgets = NB.widgets || {};

NB.addText({
  colourCode: { en: "Hex colour code", nl: "Hexkleurcode" },
  colourInvalid: { en: "Type 3 or 6 hex digits, like #1E90FF or #F80.", nl: "Typ 3 of 6 hexcijfers, zoals #1E90FF of #F80." },
  colourSwatch: { en: "The colour {hex}", nl: "De kleur {hex}" },
  colourBytes: { en: "3 bytes = 24 bits = {count} possible colours", nl: "3 bytes = 24 bits = {count} mogelijke kleuren" },
  channelRed: { en: "Red", nl: "Rood" },
  channelGreen: { en: "Green", nl: "Groen" },
  channelBlue: { en: "Blue", nl: "Blauw" },
  showSteps: { en: "Show the steps", nl: "Toon de stappen" },
  colourPresets: { en: "Try:", nl: "Probeer:" },
});

NB.widgets.colour = function (options) {
  const N = NB.num;
  const state = { rgb: ((options && options.rgb) || [30, 144, 255]).slice() };
  const names = [NB.t("channelRed"), NB.t("channelGreen"), NB.t("channelBlue")];
  const swatch = NB.el("div", { class: "nb-colour-swatch", attrs: { role: "img" } });
  const bytes = NB.el("div", { class: "nb-colour-bytes" });
  const steps = NB.el("div");
  const hexInput = NB.input({ label: NB.t("colourCode"), value: "", width: "10rem" });
  const error = NB.el("p", { class: "nb-bad", attrs: { "aria-live": "polite" } });

  const sliders = state.rgb.map((v, i) =>
    NB.slider({ label: names[i], min: 0, max: 255, value: v, onInput: (x) => ((state.rgb[i] = x), draw(true)) })
  );
  sliders.forEach((s, i) => s.classList.add("is-" + ["red", "green", "blue"][i]));

  hexInput.input.addEventListener("input", () => {
    const c = N.clean(hexInput.input.value);
    if (!/^([0-9A-F]{3}|[0-9A-F]{6})$/.test(c)) return (error.textContent = NB.t("colourInvalid"));
    error.textContent = "";
    state.rgb = N.hexToRgb(c).result;
    sliders.forEach((s, i) => s.set(state.rgb[i]));
    draw(false);
  });

  function draw(updateInput) {
    const s = N.rgbToHex(state.rgb);
    swatch.style.background = s.hex;
    swatch.setAttribute("aria-label", NB.t("colourSwatch", { hex: s.hex }));
    if (updateInput) {
      hexInput.input.value = s.hex;
      error.textContent = "";
    }
    NB.fill(
      bytes,
      NB.el("p", { class: "nb-colour-hex" }, "#", s.channels.map((c, i) => NB.el("span", { class: "nb-ch is-" + ["red", "green", "blue"][i], text: c.pair }))),
      NB.el(
        "table",
        { class: "nb-steps-table nb-colour-table" },
        NB.el("tbody", null, s.channels.map((c, i) => NB.el("tr", null, NB.el("th", { scope: "row", text: names[i] }), NB.el("td", { class: "nb-mono", text: String(c.value) }), NB.el("td", { class: "nb-mono", text: N.format(c.value, 2, { width: 8, group: 4 }) }), NB.el("td", { class: "nb-mono", text: c.pair }))))
      ),
      NB.el("p", { class: "nb-muted nb-small", text: NB.t("colourBytes", { count: (2 ** 24).toLocaleString(NB.lang === "nl" ? "nl-NL" : "en-GB") }) })
    );
    NB.fill(steps, NB.el("details", { class: "nb-details" }, NB.el("summary", { text: NB.t("showSteps") }), NB.steps(s)));
  }

  const presets = [["#FF0000"], ["#00FF00"], ["#0000FF"], ["#FFFFFF"], ["#000000"], ["#808080"], ["#FFFF00"], ["#FF00FF"], ["#F80"]].map(([hex]) =>
    NB.el("button", { type: "button", class: "nb-preset", text: hex, on: { click: () => ((hexInput.input.value = hex), hexInput.input.dispatchEvent(new Event("input"))) } })
  );
  draw(true);
  return NB.el(
    "div",
    { class: "nb-split" },
    NB.el("div", { class: "nb-stack" }, swatch, bytes),
    NB.el("div", { class: "nb-stack" }, sliders, hexInput, error, NB.el("div", { class: "nb-presets" }, NB.el("span", { class: "nb-muted nb-small", text: NB.t("colourPresets") }), presets), steps)
  );
};
