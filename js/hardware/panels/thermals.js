/*
 * thermals.js — deep dive: how the CPU temperature changes over two minutes.
 *
 * The test: 10 s idle, 80 s full load (rendering a video), 30 s idle again.
 * Simple physics, one step every DT seconds:
 *   heat in   = CPU power (watts)
 *   heat out  = (temperature − room) / R      R = °C per watt of the cooler
 *   warming   = (heat in − heat out) / C      C = heat capacity (heatCapacityJK of the cooler)
 * Above HW.MODEL.throttleC the CPU lowers its power so it stays at that temperature,
 * and its clock drops (clock ∝ power^0.4, the same rule as engine/evaluate.js).
 *
 * Every cooler from the catalogue is drawn faintly; the installed one is drawn bold.
 */
(function () {
  const L = (en, nl) => (HW.lang === "nl" ? nl : en);

  const TEST = { seconds: 120, loadFrom: 10, loadTo: 90, idleShare: 0.15 };
  const DT = 0.25;
  const PLAY_SECONDS = 8;   // how long the cursor takes to sweep the graph

  let container = null, result = null, frame = null;

  function simulate(cpu, cooler) {
    const M = HW.MODEL;
    const R = (M.coolerRatedC - M.ambientC) / cooler.ratedW;
    const C = cooler.heatCapacityJK || 40;
    let temp = M.ambientC + cpu.powerW * TEST.idleShare * R;   // start warmed up at idle
    const points = [];
    for (let t = 0; t <= TEST.seconds; t += DT) {
      const load = t >= TEST.loadFrom && t < TEST.loadTo;
      let power = cpu.powerW * (load ? 1 : TEST.idleShare);
      let clock = load ? cpu.boostGHz : cpu.baseGHz * 0.4;
      if (temp >= M.throttleC && load) {
        const allowed = (M.throttleC - M.ambientC) / R;   // the power that keeps it exactly at the limit
        if (allowed < power) {
          clock = cpu.boostGHz * Math.pow(allowed / power, 0.4);
          power = allowed;
        }
      }
      temp += ((power - (temp - M.ambientC) / R) / C) * DT;
      points.push({ t, temp, clock, throttling: load && clock < cpu.boostGHz - 0.01 });
    }
    return points;
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
  }

  function css(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#ccc";
  }

  function paint(canvas, cpu, runs, mine, cursorT) {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const g = canvas.getContext("2d");
    g.scale(dpr, dpr);
    const pad = { l: 38, r: 38, t: 10, b: 24 };
    const x = (t) => pad.l + ((w - pad.l - pad.r) * t) / TEST.seconds;
    const tempY = (c) => pad.t + (h - pad.t - pad.b) * (1 - (c - 20) / 90);           // 20–110 °C
    const clockY = (ghz) => pad.t + (h - pad.t - pad.b) * (1 - ghz / (cpu.boostGHz * 1.1));

    g.font = `11px ${css("--font-mono")}`;
    g.fillStyle = css("--surface-2");
    g.fillRect(x(TEST.loadFrom), pad.t, x(TEST.loadTo) - x(TEST.loadFrom), h - pad.t - pad.b);
    g.fillStyle = css("--text-dim");
    g.fillText(L("full load", "volle belasting"), x(TEST.loadFrom) + 6, pad.t + 13);

    // grid + axis labels
    g.strokeStyle = css("--line");
    g.lineWidth = 1;
    for (const c of [30, 50, 70, 90]) {
      g.beginPath(); g.moveTo(pad.l, tempY(c)); g.lineTo(w - pad.r, tempY(c)); g.stroke();
      g.fillText(`${c}°`, 4, tempY(c) + 4);
    }
    for (let t = 0; t <= TEST.seconds; t += 30) g.fillText(`${t}s`, x(t) - 8, h - 6);

    // throttle limit
    g.strokeStyle = css("--bad");
    g.setLineDash([4, 4]);
    g.beginPath(); g.moveTo(pad.l, tempY(HW.MODEL.throttleC)); g.lineTo(w - pad.r, tempY(HW.MODEL.throttleC)); g.stroke();
    g.setLineDash([]);
    g.fillStyle = css("--bad");
    g.fillText(L("throttle limit", "throttlegrens"), w - pad.r - 92, tempY(HW.MODEL.throttleC) - 5);

    const line = (pts, yOf, colour, width, alpha) => {
      g.globalAlpha = alpha;
      g.strokeStyle = colour;
      g.lineWidth = width;
      g.beginPath();
      pts.forEach((p, i) => (i ? g.lineTo(x(p.t), yOf(p)) : g.moveTo(x(p.t), yOf(p))));
      g.stroke();
      g.globalAlpha = 1;
    };

    for (const run of runs) if (run !== mine) line(run.points, (p) => tempY(p.temp), css("--text-dim"), 1, 0.45);
    if (mine) {
      line(mine.points, (p) => clockY(p.clock), css("--good"), 1.5, 0.9);
      line(mine.points, (p) => tempY(p.temp), css("--accent"), 2.5, 1);
      g.fillStyle = css("--good");
      g.fillText("GHz", w - pad.r + 6, clockY(cpu.boostGHz) + 4);
    }

    if (cursorT !== null && mine) {
      g.strokeStyle = css("--text");
      g.lineWidth = 1;
      g.beginPath(); g.moveTo(x(cursorT), pad.t); g.lineTo(x(cursorT), h - pad.b); g.stroke();
    }
  }

  function draw() {
    stop();
    const p = result.parts;
    const cpu = p.cpu;
    const coolers = HW.PARTS.filter((x) => x.category === "cooler");
    const runs = coolers.map((c) => ({ cooler: c, points: simulate(cpu, c) }));
    const mine = p.cooler ? runs.find((r) => r.cooler.id === p.cooler.id) : null;

    const rows = runs.map((r) => {
      const peak = Math.max(...r.points.map((pt) => pt.temp));
      const loadPts = r.points.filter((pt) => pt.t >= TEST.loadFrom && pt.t < TEST.loadTo);
      const avgClock = loadPts.reduce((s, pt) => s + pt.clock, 0) / loadPts.length;
      const firstThrottle = r.points.find((pt) => pt.throttling);
      return `<tr class="${r === mine ? "is-mine" : ""}">
        <th scope="row">${HW.escapeHtml(HW.L(r.cooler.name))}</th>
        <td>${HW.num(peak, 0)} °C</td>
        <td>${HW.num(avgClock, 2)} GHz</td>
        <td>${firstThrottle ? L(`after ${HW.num(firstThrottle.t - TEST.loadFrom, 0)} s`, `na ${HW.num(firstThrottle.t - TEST.loadFrom, 0)} s`) : `<span class="good">${L("never", "nooit")}</span>`}</td>
      </tr>`;
    }).join("");

    container.innerHTML = `
      <p>${L(
        `A CPU turns almost all its power into heat: the ${HW.escapeHtml(HW.L(cpu.name))} makes up to ${cpu.powerW} W. The cooler carries that heat away. It doesn't get hot instantly: the metal (and water) first has to soak up heat, a bit like a pan on the stove. A cooler that is too small will be fine for a few seconds, and then the CPU has to slow down to stay under ${HW.MODEL.throttleC} °C.`,
        `Een CPU zet bijna al zijn stroom om in warmte: de ${HW.escapeHtml(HW.L(cpu.name))} maakt tot ${cpu.powerW} W. De koeler voert die warmte af. Hij wordt niet meteen heet: het metaal (en water) moet eerst warmte opnemen, een beetje zoals een pan op het fornuis. Een te kleine koeler gaat een paar seconden goed, en daarna moet de CPU afremmen om onder ${HW.MODEL.throttleC} °C te blijven.`
      )}</p>
      <div class="defrag-actions"><button type="button" class="btn-mini" data-thermal="play">${L("Play the test", "Speel de test af")}</button></div>
      <p class="defrag-live" aria-live="off">${mine ? "" : L("No cooler installed: all coolers are shown. Install one to highlight it.", "Geen koeler geïnstalleerd: alle koelers worden getoond. Installeer er een om hem uit te lichten.")}</p>
      <figure class="thermal-figure">
        <canvas class="thermal-canvas" role="img" aria-label="${L("Temperature over 120 seconds for every cooler", "Temperatuur over 120 seconden voor elke koeler")}"></canvas>
        <figcaption>
          <span class="vram-swatch" style="background:var(--accent)"></span>${mine ? HW.escapeHtml(HW.L(mine.cooler.name)) : ""} ${L("temperature", "temperatuur")}
          <span class="vram-swatch" style="background:var(--good)"></span>${L("clock speed", "kloksnelheid")}
          <span class="vram-swatch" style="background:var(--text-dim)"></span>${L("other coolers", "andere koelers")}
        </figcaption>
      </figure>
      <div class="mem-scroll">
        <table class="mem-table thermal-table">
          <thead><tr><th>${L("Cooler", "Koeler")}</th><th>${L("Hottest", "Heetst")}</th><th>${L("Average clock under load", "Gemiddelde klok bij belasting")}</th><th>${L("Throttles", "Throttlet")}</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;

    const canvas = container.querySelector(".thermal-canvas");
    paint(canvas, cpu, runs, mine, null);

    container.querySelector("[data-thermal='play']").addEventListener("click", () => {
      stop();
      const live = container.querySelector(".defrag-live");
      const run = mine || runs[0];
      const start = performance.now();
      const step = (now) => {
        if (!canvas.isConnected) return stop();
        const t = Math.min(TEST.seconds, ((now - start) / 1000 / PLAY_SECONDS) * TEST.seconds);
        const pt = run.points[Math.min(run.points.length - 1, Math.round(t / DT))];
        paint(canvas, cpu, runs, mine || run, t);
        const phase = t >= TEST.loadFrom && t < TEST.loadTo ? L("load", "belasting") : L("idle", "rust");
        live.textContent = `${HW.num(t, 0)} s · ${phase} · ${HW.num(pt.temp, 0)} °C · ${HW.num(pt.clock, 2)} GHz${pt.throttling ? L(" · throttling!", " · throttling!") : ""}`;
        frame = t < TEST.seconds ? requestAnimationFrame(step) : null;
      };
      frame = requestAnimationFrame(step);
    });
  }

  HW.registerPanel({
    id: "thermals",
    category: "cooler",
    title: { en: "Cooling: temperature over time", nl: "Koeling: temperatuur in de tijd" },
    available: (res) => !!res.parts.cpu,
    unavailable: { en: "Install a CPU to see how hot it gets.", nl: "Installeer een CPU om te zien hoe heet hij wordt." },
    render(el, res) {
      container = el;
      result = res;
      draw();
    },
    stop,
  });
})();
