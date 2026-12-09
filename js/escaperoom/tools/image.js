/*
 * image.js — a photo for the OSINT layers: click to zoom in, optional download button.
 *
 * Options (from the level's tool): src, alt { en, nl }, download (file name; omit for no button).
 */
ER.registerTool("image", {
  render(container, level) {
    const tool = level.tool;
    const L = ER.L;
    container.innerHTML = `
      <figure class="er-photo">
        <button type="button" class="er-photo-frame" aria-pressed="false" title="${ER.escapeHtml(L({ en: "Click to zoom in or out", nl: "Klik om in of uit te zoomen" }))}">
          <img src="${tool.src}" alt="${ER.escapeHtml(L(tool.alt))}" draggable="false" />
        </button>
        <figcaption>
          <span>${L({ en: "🔍 Click the photo to zoom in; when zoomed, move your mouse to look around.", nl: "🔍 Klik op de foto om in te zoomen; ingezoomd beweeg je met de muis om rond te kijken." })}</span>
          ${tool.download ? `<a class="btn btn-small" href="${tool.src}" download="${tool.download}">⬇ ${ER.t("download")}</a>` : ""}
        </figcaption>
      </figure>`;

    const frame = container.querySelector(".er-photo-frame");
    const img = frame.querySelector("img");

    const pan = (x, y) => {
      const r = frame.getBoundingClientRect();
      img.style.transformOrigin = `${((x - r.left) / r.width) * 100}% ${((y - r.top) / r.height) * 100}%`;
    };

    frame.addEventListener("click", (e) => {
      const zoomed = frame.getAttribute("aria-pressed") !== "true";
      frame.setAttribute("aria-pressed", String(zoomed));
      if (zoomed && e.clientX) pan(e.clientX, e.clientY);
    });
    frame.addEventListener("pointermove", (e) => {
      if (frame.getAttribute("aria-pressed") === "true") pan(e.clientX, e.clientY);
    });
  },
});
