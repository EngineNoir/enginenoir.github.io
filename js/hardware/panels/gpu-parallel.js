/*
 * gpu-parallel.js — deep dive: why a GPU draws pictures so much faster than a CPU.
 *
 * Both chips paint the same image, pixel by pixel. Every pixel needs the same small
 * calculation (a "shader"). A CPU has a few big, clever cores; a GPU has thousands of
 * small, simple ones that all run the same shader at the same time.
 *
 * Every animation frame is one "round": each CPU core paints CPU_PIXELS_PER_CORE pixels
 * (a CPU core is faster and can do several at once), each GPU shader core paints one.
 * The number of shader cores comes from the graphics "perf" points × SHADERS_PER_POINT.
 */
(function () {
  const L = (en, nl) => (HW.lang === "nl" ? nl : en);

  const W = 96, H = 54;                // image size in pixels
  const CPU_PIXELS_PER_CORE = 4;       // per round
  const SHADERS_PER_POINT = 80;        // shader cores per graphics perf point

  let container = null, result = null, frame = null;

  /* The "shader": colour of pixel (x, y). A sunset over the sea with a sun. */
  function shader(x, y) {
    const u = x / W, v = y / H;
    const horizon = 0.6;
    const dx = u - 0.5, dy = (v - 0.45) * (H / W);
    const sun = Math.sqrt(dx * dx + dy * dy) < 0.09;
    if (v < horizon) {
      if (sun) return [255, 214, 120];
      const t = v / horizon;
      return [40 + 200 * t, 30 + 90 * t, 90 - 30 * t];
    }
    const wave = Math.sin(u * 40 + v * 90) * 0.5 + 0.5;
    const glow = Math.abs(dx) < 0.08 * (1 - (v - horizon)) && wave > 0.4 ? 1 : 0;
    const t = (v - horizon) / (1 - horizon);
    return [20 + 30 * (1 - t) + 180 * glow, 30 + 40 * (1 - t) + 120 * glow, 70 + 50 * (1 - t) + 40 * glow];
  }

  function workers() {
    const p = result.parts;
    const g = result.ctx.graphics;
    const cpu = p.cpu || HW.PARTS.find((x) => x.id === "cpu-am5-6c");
    const gpuPerf = g && g.perf ? g.perf : 55;
    const gpuName = g && g.perf
      ? g.source === "gpu" ? HW.L(p.gpu.name) : `${HW.L(p.cpu.name)} · ${L("integrated graphics", "ingebouwde graphics")}`
      : `${L("Mid-range graphics card", "Middenklasse videokaart")} ${L("(example)", "(voorbeeld)")}`;
    return [
      { id: "cpu", icon: "cpu", label: `CPU · ${HW.L(cpu.name)}${p.cpu ? "" : ` ${L("(example)", "(voorbeeld)")}`}`,
        cores: cpu.cores, perRound: cpu.cores * CPU_PIXELS_PER_CORE,
        coresText: L(`${cpu.cores} big cores`, `${cpu.cores} grote cores`) },
      { id: "gpu", icon: "gpu", label: `GPU · ${gpuName}`,
        cores: gpuPerf * SHADERS_PER_POINT, perRound: gpuPerf * SHADERS_PER_POINT,
        coresText: L(`${HW.num(gpuPerf * SHADERS_PER_POINT, 0)} small shader cores`, `${HW.num(gpuPerf * SHADERS_PER_POINT, 0)} kleine shader-cores`) },
    ];
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
  }

  function race() {
    stop();
    const lanes = workers().map((w) => {
      const lane = container.querySelector(`[data-lane='${w.id}']`);
      const canvas = lane.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#08090a";
      ctx.fillRect(0, 0, W, H);
      lane.classList.remove("is-done");
      return { ...w, lane, ctx, image: ctx.getImageData(0, 0, W, H), done: 0, rounds: 0, clock: lane.querySelector(".search-clock") };
    });
    const total = W * H;
    container.querySelector(".defrag-result").textContent = "";

    const tick = () => {
      if (!container.isConnected) return stop();
      let running = false;
      for (const l of lanes) {
        if (l.done >= total) continue;
        running = true;
        l.rounds++;
        /* This round, every core paints its own pixels from the next block, all side by side. */
        const end = Math.min(total, l.done + l.perRound);
        for (let i = l.done; i < end; i++) {
          const [r, g, b] = shader(i % W, Math.floor(i / W));
          l.image.data.set([r, g, b, 255], i * 4);
        }
        l.done = end;
        l.ctx.putImageData(l.image, 0, 0);
        l.clock.textContent = l.rounds === 1 ? L("1 round", "1 ronde") : L(`${l.rounds} rounds`, `${l.rounds} rondes`);
        if (l.done >= total) l.lane.classList.add("is-done");
      }
      if (running) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = null;
        const [c, g] = lanes;
        container.querySelector(".defrag-result").innerHTML = L(
          `The CPU needed <strong>${c.rounds}</strong> rounds, the GPU <strong>${g.rounds}</strong>: the GPU was about <strong>${HW.num(c.rounds / g.rounds, 0)}×</strong> faster at this job. A game repeats this for about 2 million pixels, 60 or more times per second.`,
          `De CPU had <strong>${c.rounds}</strong> rondes nodig, de GPU <strong>${g.rounds}</strong>: de GPU was ongeveer <strong>${HW.num(c.rounds / g.rounds, 0)}×</strong> sneller in deze klus. Een game herhaalt dit voor zo'n 2 miljoen pixels, 60 keer per seconde of vaker.`
        );
      }
    };
    frame = requestAnimationFrame(tick);
  }

  function draw() {
    stop();
    const ws = workers();
    container.innerHTML = `
      <p>${L(
        "To show a picture, every pixel needs its colour calculated, and the calculation is the same for each pixel: only the position differs. A CPU is like a few professors: brilliant, and able to handle any complicated task. A GPU is like a stadium full of pupils who can only do simple sums, but all at the same time [@cuda]. For painting pixels, the stadium wins.",
        "Om een beeld te tonen moet voor elke pixel de kleur berekend worden, en die berekening is voor elke pixel hetzelfde: alleen de positie verschilt. Een CPU is als een paar professoren: briljant, en in staat elke ingewikkelde taak aan te pakken. Een GPU is als een stadion vol leerlingen die alleen simpele sommen kunnen, maar allemaal tegelijk [@cuda]. Voor pixels kleuren wint het stadion."
      )}</p>
      <div class="defrag-actions"><button type="button" class="btn-mini" data-gpu="go">${L(`Paint ${W} × ${H} pixels`, `Kleur ${W} × ${H} pixels`)}</button></div>
      <div class="search-lanes gpu-lanes">
        ${ws.map((w) => `
          <div class="search-lane" data-lane="${w.id}">
            <div class="search-lane-head">${HW.icon(w.icon, "icon icon--label")}<strong>${HW.escapeHtml(w.label)}</strong><span class="search-clock">—</span></div>
            <canvas class="gpu-canvas" width="${W}" height="${H}" role="img" aria-label="${L("Image being painted", "Afbeelding die gekleurd wordt")}"></canvas>
            <p class="search-lane-foot dim">${w.coresText} · ${L(`${HW.num(w.perRound, 0)} pixels per round`, `${HW.num(w.perRound, 0)} pixels per ronde`)}</p>
          </div>`).join("")}
      </div>
      <p class="defrag-result" aria-live="polite"></p>
      <p class="defrag-note dim">${L(
        "The same idea makes GPUs good at AI: a neural network is millions of simple multiplications that can all happen at once [@krizhevsky2017]. Work that has to happen step by step, where each step depends on the previous one (like game logic), stays on the CPU.",
        "Hetzelfde idee maakt GPU's goed in AI: een neuraal netwerk is miljoenen simpele vermenigvuldigingen die allemaal tegelijk kunnen [@krizhevsky2017]. Werk dat stap voor stap moet, waarbij elke stap van de vorige afhangt (zoals de logica van een game), blijft op de CPU."
      )}</p>`;
    for (const c of container.querySelectorAll(".gpu-canvas")) {
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#08090a";
      ctx.fillRect(0, 0, W, H);
    }
    container.querySelector("[data-gpu='go']").addEventListener("click", race);
  }

  HW.registerPanel({
    id: "gpu-parallel",
    category: "gpu",
    title: { en: "GPU: thousands of cores at once", nl: "GPU: duizenden cores tegelijk" },
    available: () => true,
    render(el, res) {
      container = el;
      result = res;
      draw();
    },
    stop,
  });
})();
