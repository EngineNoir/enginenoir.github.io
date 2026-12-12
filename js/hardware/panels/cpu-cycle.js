/*
 * cpu-cycle.js — deep dive: how a CPU runs a program (fetch → decode → execute).
 *
 * A tiny 4-bit computer, small enough to follow every step:
 *   RAM        16 bytes (addresses 0–15). The program and its data share the same memory.
 *   buses      the address bus (4 wires) says WHICH byte; the data bus (8 wires) carries it
 *   registers  PC (program counter: address of the next instruction),
 *              IR (instruction register: the instruction being worked on),
 *              A and B (working numbers), Z (zero flag: was the last result 0?)
 *   control unit  reads the instruction and switches the right parts on
 *   ALU        arithmetic logic unit: does the actual calculating
 *
 * Every instruction is one byte: 4 bits opcode + 4 bits operand (usually an address).
 * The program adds up counter + (counter−1) + … + 1 with a loop.
 * Change PROGRAM or OPCODES below to give students a different program.
 */
(function () {
  const L = (en, nl) => (HW.lang === "nl" ? nl : en);

  /* opcode → name and meaning */
  const OPCODES = {
    1: { asm: (x) => `LOAD A, [${x}]`, en: (x) => `copy RAM[${x}] into A`, nl: (x) => `kopieer RAM[${x}] naar A` },
    2: { asm: (x) => `LOAD B, [${x}]`, en: (x) => `copy RAM[${x}] into B`, nl: (x) => `kopieer RAM[${x}] naar B` },
    3: { asm: () => "ADD A, B", en: () => "A = A + B", nl: () => "A = A + B" },
    4: { asm: () => "DEC B", en: () => "B = B − 1", nl: () => "B = B − 1" },
    5: { asm: (x) => `JNZ ${x}`, en: (x) => `if Z = 0, jump to ${x}`, nl: (x) => `als Z = 0, spring naar ${x}` },
    6: { asm: (x) => `STORE A, [${x}]`, en: (x) => `copy A into RAM[${x}]`, nl: (x) => `kopieer A naar RAM[${x}]` },
    15: { asm: () => "HALT", en: () => "stop", nl: () => "stop" },
  };

  /* address → byte. Instructions are (opcode << 4) | operand. */
  const PROGRAM = {
    0: (1 << 4) | 12,   // LOAD A, [12]   A = total
    1: (2 << 4) | 13,   // LOAD B, [13]   B = counter
    2: (3 << 4) | 0,    // ADD A, B       total = total + counter
    3: (4 << 4) | 0,    // DEC B          counter = counter − 1
    4: (5 << 4) | 2,    // JNZ 2          not zero yet? go back to address 2
    5: (6 << 4) | 14,   // STORE A, [14]  save the result
    6: (15 << 4) | 0,   // HALT
  };
  const DATA = { 12: { en: "total", nl: "totaal", value: 0 }, 13: { en: "counter", nl: "teller", value: 5 }, 14: { en: "result", nl: "resultaat", value: 0 } };
  const CODE_END = 6;

  let m = null;            // the machine state
  let counterStart = 5;
  let timer = null;
  let container = null, result = null;

  const bits = (n, width) => n.toString(2).padStart(width, "0");

  function reset() {
    stopRun();
    const ram = new Array(16).fill(0);
    for (const [addr, byte] of Object.entries(PROGRAM)) ram[addr] = byte;
    for (const [addr, d] of Object.entries(DATA)) ram[addr] = d.value;
    ram[13] = counterStart;
    m = {
      ram, pc: 0, ir: null, a: 0, b: 0, z: 0, phase: "fetch", halted: false, cycles: 0, instructions: 0,
      addressBus: null, dataBus: null, active: [], alu: null, lastPhase: null,
      caption: L(
        "Press Step to let the CPU fetch its first instruction. The program counter (PC) starts at address 0.",
        "Druk op Stap om de CPU zijn eerste instructie te laten ophalen. De programmateller (PC) begint bij adres 0."
      ),
    };
  }

  function step() {
    if (m.halted) return;
    m.cycles++;
    m.alu = null;
    m.addressBus = m.dataBus = null;

    if (m.phase === "fetch") {
      const addr = m.pc;
      m.addressBus = addr;
      m.dataBus = m.ram[addr];
      m.ir = m.ram[addr];
      m.pc = (m.pc + 1) % 16;
      m.active = ["pc", "abus", `ram-${addr}`, "dbus", "ir"];
      m.caption = L(
        `<b>Fetch.</b> The PC holds ${addr}, so the CPU puts <code>${bits(addr, 4)}</code> on the address bus. RAM answers with the byte stored there, <code>${bits(m.ir, 8)}</code>, on the data bus. It goes into the instruction register (IR), and the PC moves on to ${m.pc}.`,
        `<b>Ophalen (fetch).</b> De PC bevat ${addr}, dus de CPU zet <code>${bits(addr, 4)}</code> op de adresbus. Het RAM antwoordt met de byte die daar staat, <code>${bits(m.ir, 8)}</code>, op de databus. Die gaat naar het instructieregister (IR), en de PC schuift door naar ${m.pc}.`
      );
      m.lastPhase = "fetch";
      m.phase = "decode";
      return;
    }

    const op = m.ir >> 4;
    const x = m.ir & 15;
    const info = OPCODES[op] || OPCODES[15];

    if (m.phase === "decode") {
      m.active = ["ir", "cu"];
      m.caption = L(
        `<b>Decode.</b> The control unit splits the IR: the first four bits <code>${bits(op, 4)}</code> are the opcode, the last four <code>${bits(x, 4)}</code> the operand. Together: <code>${info.asm(x)}</code>, which means "${info.en(x)}". Now it knows which parts to switch on.`,
        `<b>Decoderen (decode).</b> De besturingseenheid splitst het IR: de eerste vier bits <code>${bits(op, 4)}</code> zijn de opcode, de laatste vier <code>${bits(x, 4)}</code> de operand. Samen: <code>${info.asm(x)}</code>, dat betekent "${info.nl(x)}". Nu weet hij welke onderdelen aan moeten.`
      );
      m.lastPhase = "decode";
      m.phase = "execute";
      return;
    }

    // execute
    m.lastPhase = "execute";
    m.phase = "fetch";
    m.instructions++;
    switch (op) {
      case 1:
      case 2: {
        const reg = op === 1 ? "a" : "b";
        m.addressBus = x;
        m.dataBus = m.ram[x];
        m[reg] = m.ram[x];
        m.active = ["abus", `ram-${x}`, "dbus", `reg-${reg}`];
        m.caption = L(
          `<b>Execute.</b> The address ${x} goes on the address bus, RAM puts its value ${m.ram[x]} on the data bus, and it is copied into register ${reg.toUpperCase()}.`,
          `<b>Uitvoeren (execute).</b> Het adres ${x} gaat op de adresbus, het RAM zet zijn waarde ${m.ram[x]} op de databus, en die wordt gekopieerd naar register ${reg.toUpperCase()}.`
        );
        break;
      }
      case 3: {
        const sum = (m.a + m.b) & 255;
        m.alu = `${m.a} + ${m.b} = ${sum}`;
        m.a = sum;
        m.z = sum === 0 ? 1 : 0;
        m.active = ["reg-a", "reg-b", "alu", "flag"];
        m.caption = L(
          `<b>Execute.</b> A and B go into the ALU, which adds them with logic gates: ${m.alu}. The answer goes back into A, and the zero flag becomes Z = ${m.z}.`,
          `<b>Uitvoeren.</b> A en B gaan de ALU in, die ze met logische poorten optelt: ${m.alu}. Het antwoord gaat terug naar A, en de nulvlag wordt Z = ${m.z}.`
        );
        break;
      }
      case 4: {
        const before = m.b;
        m.b = (m.b + 255) & 255;
        m.z = m.b === 0 ? 1 : 0;
        m.alu = `${before} − 1 = ${m.b}`;
        m.active = ["reg-b", "alu", "flag"];
        m.caption = L(
          `<b>Execute.</b> The ALU subtracts one from B: ${m.alu}. ${m.z ? "The result is 0, so the ALU sets the zero flag: Z = 1." : "The result is not 0, so Z = 0."}`,
          `<b>Uitvoeren.</b> De ALU trekt één af van B: ${m.alu}. ${m.z ? "Het resultaat is 0, dus de ALU zet de nulvlag: Z = 1." : "Het resultaat is niet 0, dus Z = 0."}`
        );
        break;
      }
      case 5: {
        m.active = ["flag", "pc", "cu"];
        if (!m.z) {
          m.pc = x;
          m.caption = L(
            `<b>Execute.</b> Z is 0 (B is not zero yet), so the control unit jumps: the PC becomes ${x}. The next fetch goes back to the ADD instruction. This is how a loop works.`,
            `<b>Uitvoeren.</b> Z is 0 (B is nog niet nul), dus de besturingseenheid springt: de PC wordt ${x}. De volgende fetch gaat terug naar de ADD-instructie. Zo werkt een lus.`
          );
        } else {
          m.caption = L(
            `<b>Execute.</b> Z is 1: B has reached zero, so there is no jump. The PC simply stays at ${m.pc} and the loop is over.`,
            `<b>Uitvoeren.</b> Z is 1: B is nul geworden, dus er wordt niet gesprongen. De PC blijft gewoon op ${m.pc} en de lus is klaar.`
          );
        }
        break;
      }
      case 6: {
        m.addressBus = x;
        m.dataBus = m.a;
        m.ram[x] = m.a;
        m.active = ["reg-a", "abus", "dbus", `ram-${x}`];
        m.caption = L(
          `<b>Execute.</b> This time the CPU writes: address ${x} on the address bus, the value of A (${m.a}) on the data bus, and RAM stores it.`,
          `<b>Uitvoeren.</b> Nu schrijft de CPU: adres ${x} op de adresbus, de waarde van A (${m.a}) op de databus, en het RAM slaat het op.`
        );
        break;
      }
      default: {
        m.halted = true;
        m.active = ["cu"];
        const ghz = result.parts.cpu ? result.parts.cpu.boostGHz : 4;
        m.caption = L(
          `<b>Halt.</b> Done! RAM[14] now holds ${m.ram[14]}. The program took ${m.cycles} clock cycles and ${m.instructions} instructions. At ${HW.num(ghz, 1)} GHz (${HW.num(ghz, 1)} billion cycles per second) that is ${HW.num(m.cycles / ghz, 1)} nanoseconds. Real CPUs are even faster: they overlap the steps of several instructions (pipelining) and have many cores.`,
          `<b>Stop.</b> Klaar! RAM[14] bevat nu ${m.ram[14]}. Het programma kostte ${m.cycles} klokcycli en ${m.instructions} instructies. Op ${HW.num(ghz, 1)} GHz (${HW.num(ghz, 1)} miljard cycli per seconde) is dat ${HW.num(m.cycles / ghz, 1)} nanoseconden. Echte CPU's zijn nog sneller: ze laten de stappen van meerdere instructies overlappen (pipelining) en hebben veel cores.`
        );
        stopRun();
      }
    }
  }

  function stopRun() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function toggleRun() {
    if (timer) return stopRun();
    if (m.halted) reset();
    timer = setInterval(() => {
      step();
      paint();
      if (m.halted) {
        stopRun();
        paint();
      }
    }, 900);
  }

  /* ---------- drawing ---------- */
  const on = (id) => (m.active.includes(id) ? " is-active" : "");

  function register(id, name, value, width, note) {
    const shown = value === null ? "—" : `<code>${bits(value, width)}</code> <span class="dim">${value}</span>`;
    return `<div class="cpu-reg${on(id)}"><span class="cpu-reg-name">${name}</span><span>${shown}</span><span class="cpu-reg-note">${note}</span></div>`;
  }

  function ramRow(addr) {
    const byte = m.ram[addr];
    let meaning = "";
    if (addr <= CODE_END) {
      const info = OPCODES[byte >> 4];
      meaning = info ? `<code>${info.asm(byte & 15)}</code>` : "";
    } else if (DATA[addr]) {
      meaning = `${HW.L(DATA[addr])} = ${byte}`;
    } else {
      meaning = `<span class="dim">—</span>`;
    }
    const pcHere = addr === m.pc && !m.halted ? `<span class="cpu-pc-arrow" title="PC">▶</span>` : "";
    return `<tr class="${on(`ram-${addr}`).trim()}"><td>${pcHere}${addr}</td><td><code>${bits(addr, 4)}</code></td><td><code>${bits(byte, 8)}</code></td><td>${meaning}</td></tr>`;
  }

  function paint() {
    if (!container) return;
    const op = m.ir === null ? null : m.ir >> 4;
    const decoded = op === null ? "—" : `<code>${OPCODES[op] ? OPCODES[op].asm(m.ir & 15) : "?"}</code>`;
    const phases = ["fetch", "decode", "execute"].map((p) => {
      const label = { fetch: L("1 Fetch", "1 Ophalen"), decode: L("2 Decode", "2 Decoderen"), execute: L("3 Execute", "3 Uitvoeren") }[p];
      return `<span class="cpu-phase${m.lastPhase === p ? " is-active" : ""}">${label}</span>`;
    }).join('<span class="dim">→</span>');

    container.querySelector(".cpu-board").innerHTML = `
      <div class="cpu-chip">
        <div class="cpu-chip-title">${HW.icon("cpu", "icon icon--label")} CPU <span class="dim">· ${L("clock cycle", "klokcyclus")} ${m.cycles}</span></div>
        <div class="cpu-cu${on("cu")}"><span class="cpu-reg-name">${L("Control unit", "Besturingseenheid")}</span>${decoded}</div>
        <div class="cpu-regs">
          ${register("pc", "PC", m.pc, 4, L("next address", "volgend adres"))}
          ${register("ir", "IR", m.ir, 8, L("current instruction", "huidige instructie"))}
          ${register("reg-a", "A", m.a, 8, L("register", "register"))}
          ${register("reg-b", "B", m.b, 8, L("register", "register"))}
          <div class="cpu-reg${on("flag")}"><span class="cpu-reg-name">Z</span><span><code>${m.z}</code></span><span class="cpu-reg-note">${L("zero flag", "nulvlag")}</span></div>
        </div>
        <div class="cpu-alu${on("alu")}"><span class="cpu-reg-name">ALU</span><span>${m.alu ? `<code>${m.alu}</code>` : `<span class="dim">${L("idle", "doet niets")}</span>`}</span></div>
      </div>
      <div class="cpu-buses">
        <div class="cpu-bus${on("abus")}"><span class="cpu-reg-name">${L("Address bus · 4 wires", "Adresbus · 4 draden")}</span><code>${m.addressBus === null ? "····" : bits(m.addressBus, 4)}</code><span class="cpu-bus-arrow">CPU → RAM</span></div>
        <div class="cpu-bus${on("dbus")}"><span class="cpu-reg-name">${L("Data bus · 8 wires", "Databus · 8 draden")}</span><code>${m.dataBus === null ? "········" : bits(m.dataBus, 8)}</code><span class="cpu-bus-arrow">CPU ⇄ RAM</span></div>
      </div>
      <div class="cpu-ram">
        <div class="cpu-chip-title">${HW.icon("ram", "icon icon--label")} RAM <span class="dim">· 16 bytes</span></div>
        <table class="cpu-ram-table">
          <thead><tr><th>${L("addr", "adres")}</th><th>${L("binary", "binair")}</th><th>${L("content", "inhoud")}</th><th>${L("meaning", "betekenis")}</th></tr></thead>
          <tbody>${Array.from({ length: 16 }, (_, i) => ramRow(i)).join("")}</tbody>
        </table>
      </div>`;
    container.querySelector(".cpu-phases").innerHTML = phases;
    container.querySelector(".cpu-caption").innerHTML = m.caption;
    container.querySelector("[data-cpu='run']").textContent = timer ? L("Pause", "Pauze") : L("Run", "Afspelen");
    container.querySelector("[data-cpu='step']").disabled = m.halted || !!timer;
  }

  function draw() {
    container.innerHTML = `
      <p>${L(
        "Every program, from a game to this web page, is a long list of tiny instructions in RAM [@patterson2020]. The CPU handles them one by one in the same three steps: <strong>fetch</strong> the instruction from RAM, <strong>decode</strong> what it means, <strong>execute</strong> it. Follow this mini computer as it adds up all numbers from the counter down to 1 (with 5: 5 + 4 + 3 + 2 + 1 = 15).",
        "Elk programma, van een game tot deze webpagina, is een lange lijst kleine instructies in het RAM [@patterson2020]. De CPU verwerkt ze één voor één in dezelfde drie stappen: de instructie <strong>ophalen</strong> uit het RAM, <strong>decoderen</strong> wat ze betekent, en <strong>uitvoeren</strong>. Volg deze minicomputer terwijl hij alle getallen van de teller tot en met 1 optelt (met 5: 5 + 4 + 3 + 2 + 1 = 15)."
      )}</p>
      <div class="defrag-actions">
        <button type="button" class="btn-mini" data-cpu="step">${L("Step", "Stap")}</button>
        <button type="button" class="btn-mini btn-mini--outline" data-cpu="run"></button>
        <button type="button" class="btn-mini btn-mini--outline" data-cpu="reset">${L("Reset", "Opnieuw")}</button>
        <label class="cpu-input">${L("Start counter at", "Teller begint bij")}
          <input type="number" min="1" max="15" value="${counterStart}" data-cpu="counter" />
        </label>
      </div>
      <p class="cpu-phases" aria-hidden="true"></p>
      <p class="cpu-caption" aria-live="polite"></p>
      <div class="cpu-board"></div>`;

    container.querySelector("[data-cpu='step']").addEventListener("click", () => { step(); paint(); });
    container.querySelector("[data-cpu='run']").addEventListener("click", () => { toggleRun(); paint(); });
    container.querySelector("[data-cpu='reset']").addEventListener("click", () => { reset(); paint(); });
    container.querySelector("[data-cpu='counter']").addEventListener("change", (e) => {
      counterStart = HW.clamp(parseInt(e.target.value, 10) || 1, 1, 15);
      e.target.value = counterStart;
      reset();
      paint();
    });
    paint();
  }

  HW.registerPanel({
    id: "cpu-cycle",
    category: "cpu",
    title: { en: "CPU: fetch, decode, execute", nl: "CPU: ophalen, decoderen, uitvoeren" },
    available: () => true,
    render(el, res) {
      result = res;
      if (!m) reset();
      container = el;
      draw();
    },
    stop: stopRun,
  });
})();
