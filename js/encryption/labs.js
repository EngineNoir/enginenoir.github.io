/*
 * labs.js: the interactive labs of "Encryption".
 *
 *   { t: "lab", id, lab: "<name>", title, text, tryThis? }       a lab (LABS)
 *
 * The calculations are in ciphers.js, which tools/encryption-check.js tests; this file only shows them.
 * A lab gets `ui` (the kit at the bottom) and returns a function that draws it again after a change.
 * Styles: css/electronics/electronics.css (el-, the kit) and css/encryption/encryption.css (cy-).
 */
window.Course = window.Course || {};

(function () {
  const { el, T } = Course;
  const C = Ciphers;
  const AZ = C.AZ;
  const NL = Course.lang === "nl";
  /* the choices of the public key labs; the tool tests every combination */
  const PRIMES = [29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71];
  const EXPONENTS = [3, 5, 7, 11, 13, 17];
  const GROUPS = [[23, 5], [101, 2], [467, 2]];

  const NS = "http://www.w3.org/2000/svg";
  const s = (tag, attrs, ...children) => {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) node.setAttribute(k, v);
    node.append(...children.flat(Infinity).filter((c) => c != null));
    return node;
  };
  const svg = (w, h, label, ...children) => s("svg", { viewBox: `0 0 ${w} ${h}`, width: w, role: "img", "aria-label": label, class: "cy-svg" }, children);
  const random = (n) => [...crypto.getRandomValues(new Uint8Array(n))];
  const number = (n) => n.toLocaleString(NL ? "nl-NL" : "en-GB");
  const mono = (t, cls) => el("span", { class: "cy-mono" + (cls ? " " + cls : ""), text: t });
  const up = (n) => String(n).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]); // an exponent
  /* most fonts lack some of those small digits: show them as real superscripts */
  const raise = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 1) raise(child);
      else if (/[⁰¹²³⁴-⁹]/.test(child.data || "")) child.replaceWith(...child.data.split(/([⁰¹²³⁴-⁹]+)/).map((x) => (/^[⁰¹²³⁴-⁹]/.test(x) ? el("sup", { text: x.replace(/./g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(d)) }) : x)));
    }
  };
  const visible = (ch) => (ch === " " ? "␣" : ch);
  const table = (head, rows, cls) => el("div", { class: "py-table-wrap" }, el("table", { class: "py-table cy-table" + (cls ? " " + cls : "") },
    el("thead", null, el("tr", null, head.map((h) => el("th", { scope: "col", text: h })))),
    el("tbody", null, rows.map((row) => el("tr", { class: row.cls }, (row.cells || row).map((c) => el("td", null, c)))))));

  /* A message as a row of buttons, one per letter, with previous and next. Click or use the arrow
   * keys to choose a letter. items: [{ top, mid?, bottom?, label, lamp? }] (lamp: the middle one is the result); onPick(index) after a choice. */
  function strip(label, onPick) {
    const row = el("div", { class: "cy-strip", role: "group", "aria-label": label });
    const back = el("button", { type: "button", class: "btn btn-outline py-small", text: T("← Previous letter", "← Vorige letter") });
    const next = el("button", { type: "button", class: "btn btn-outline py-small", text: T("Next letter →", "Volgende letter →") });
    let at = -1;
    const pick = (i, focus) => {
      if (i < 0 || i >= row.children.length) return;
      onPick(i);
      if (focus) row.children[i].focus();
    };
    back.addEventListener("click", () => pick(at - 1));
    next.addEventListener("click", () => pick(at + 1));
    row.addEventListener("keydown", (event) => {
      const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: row.children.length - 1 }[event.key];
      if (to == null) return;
      event.preventDefault();
      pick(to, true);
    });
    const node = el("div", { class: "cy-stepper" }, row, el("div", { class: "py-actions" }, back, next));
    node.show = (items, index) => {
      at = index;
      const focused = row.contains(document.activeElement);
      Course.fill(row, items.map((x, i) => el("button", { type: "button", class: "cy-letter", tabindex: i === index ? "0" : "-1", "aria-pressed": String(i === index), "aria-label": x.label, on: { click: () => pick(i, true) } },
        el("span", { text: x.top }), x.mid != null ? el("span", { class: x.lamp ? "cy-low" : "cy-mid", text: x.mid }) : null, x.bottom != null ? el("span", { class: x.lamp ? "cy-mid" : "cy-low", text: x.bottom }) : null)));
      back.disabled = index <= 0;
      next.disabled = index >= items.length - 1;
      const now = row.children[index];
      if (!now) return;
      if (focused) now.focus({ preventScroll: true });
      reveal(row, now);
    };
    return node;
  }
  /* scroll sideways inside a box, without moving the page; sticky: the width of a header that stays on the left */
  function reveal(box, node, sticky = 0) {
    const b = box.getBoundingClientRect();
    const n = node.getBoundingClientRect();
    if (n.left < b.left + sticky || n.right > b.right) box.scrollLeft += n.left - b.left - b.width / 2;
  }

  const LABS = {
    /* ============================================================ Caesar */
    caesar(ui) {
      const message = ui.text(T("Message", "Bericht"), { value: T("Meet me at the bridge at nine.", "Kom om negen uur naar de brug."), max: 200, area: true });
      const shift = ui.slider(T("Shift", "Verschuiving"), { min: 0, max: 25, step: 1, value: 3 });
      const mode = ui.select(T("What to do", "Wat doe je?"), [["1", T("Encrypt: shift forwards", "Versleutelen: vooruit schuiven")], ["-1", T("Decrypt: shift back", "Ontsleutelen: terugschuiven")]], "1");
      const swap = ui.button(T("Use the result as the message", "Gebruik het resultaat als bericht"));
      let result = "";
      swap(() => {
        message.set(result);
        mode.set(mode() === "1" ? "-1" : "1");
      });
      const alphabet = el("div", { class: "cy-alphabet", role: "img" });
      const out = el("output", { class: "cy-result" });
      ui.view(alphabet, el("p", { class: "cr-out-label", text: T("Result", "Resultaat") }), out);
      return () => {
        const by = shift() * Number(mode());
        const last = C.letters(message().slice(0, message.caret())).slice(-1);
        result = C.caesar(message(), by);
        out.textContent = result || "…";
        alphabet.setAttribute("aria-label", T(`A becomes ${C.caesar("A", by)}, B becomes ${C.caesar("B", by)}, and so on`, `A wordt ${C.caesar("A", by)}, B wordt ${C.caesar("B", by)}, enzovoort`));
        Course.fill(alphabet, [...AZ].map((ch) => el("span", { class: ch === last ? "is-now" : null }, el("span", { text: ch }), el("span", { class: "cy-low", text: C.caesar(ch, by) }))));
        ui.say(shift() === 0 ? T("A shift of 0 changes nothing: this is one of the 26 keys, and a useless one.", "Een verschuiving van 0 verandert niets: het is een van de 26 sleutels, en een nutteloze.")
          : last ? T(`The last letter before the cursor: **${last}** becomes **${C.caesar(last, by)}**.`, `De laatste letter voor de cursor: **${last}** wordt **${C.caesar(last, by)}**.`) : "");
      };
    },

    brute(ui) {
      const start = T("Wkh vsb zloo dwwhqg wkh phhwlqj wrpruurz diwhuqrrq.", "Gh vslrq lv prujhqplggdj elm gh yhujdghulqj.");
      const message = ui.text(T("Intercepted message", "Onderschept bericht"), { value: start, max: 200, area: true });
      const order = ui.select(T("Order", "Volgorde"), [["shift", T("by shift", "op verschuiving")], ["score", T("most like English first", "meest Nederlands eerst")]], "shift");
      const list = el("ol", { class: "cy-tries" });
      ui.view(list);
      return () => {
        const all = C.crack(message(), Course.lang);
        const best = all[0];
        const shown = order() === "score" ? all : all.slice().sort((a, b) => a.shift - b.shift);
        Course.fill(list, shown.map((c) => el("li", { class: c === best && C.letters(message()) ? "is-best" : null }, mono(String(c.shift).padStart(2, " ")), el("span", { text: c.text }))));
        ui.say(C.letters(message()).length < 12 ? T("With so few letters, counting them says little. Read the list yourself.", "Met zo weinig letters zegt tellen niet veel. Lees de lijst zelf.")
          : T(`Judging by its letters alone, shift **${best.shift}** looks most like English. The page did not read a single word.`, `Alleen op basis van de letters lijkt verschuiving **${best.shift}** het meest op Nederlands. De pagina heeft geen woord gelezen.`));
      };
    },

    /* ============================================================ Vigenère */
    vigenere(ui) {
      const message = ui.text(T("Message", "Bericht"), { value: "ATTACK AT DAWN", max: 120 });
      const key = ui.text(T("Key word", "Sleutelwoord"), { value: "LEMON", max: 30 });
      const mode = ui.select(T("What to do", "Wat doe je?"), [["en", T("Encrypt", "Versleutelen")], ["de", T("Decrypt", "Ontsleutelen")]], "en");
      let result = "";
      ui.button(T("Use the result as the message", "Gebruik het resultaat als bericht"))(() => {
        message.set(result);
        mode.set(mode() === "en" ? "de" : "en");
      });
      let at = 0;
      const out = el("output", { class: "cy-result" });
      const letters = strip(T("The letters of the message", "De letters van het bericht"), (i) => { at = i; draw(); });
      const say = el("p", { class: "cy-explain", "aria-live": "polite" });
      const head = [...AZ].map((ch) => el("th", { scope: "col", text: ch }));
      const rows = [...AZ].map((k) => el("tr", null, el("th", { scope: "row", text: k }), [...AZ].map((ch) => el("td", { text: C.vigenere(ch, k).text }))));
      const box = el("div", { class: "cy-tabula", tabindex: "0", role: "region", "aria-label": T("Vigenère table: a row for each key letter, a column for each letter of the message", "Vigenèretabel: een rij voor elke sleutelletter, een kolom voor elke letter van het bericht") },
        el("table", null, el("thead", null, el("tr", null, el("td", { text: "" }), head)), el("tbody", null, rows)));
      ui.view(el("p", { class: "cr-out-label", text: T("Result", "Resultaat") }), out, el("p", { class: "cr-out-label", text: T("Letter by letter: message, key, result", "Letter voor letter: bericht, sleutel, resultaat") }), letters, say, box);

      const draw = () => {
        const de = mode() === "de";
        const r = C.vigenere(message(), key(), de);
        result = r.text;
        out.textContent = result || "…";
        at = Math.max(0, Math.min(at, r.steps.length - 1));
        letters.show(r.steps.map((x, i) => ({ top: x.in, mid: x.key, bottom: x.out, label: `${i + 1}: ${x.in}, ${T("key", "sleutel")} ${x.key}, ${T("result", "resultaat")} ${x.out}` })), at);
        const now = r.steps[at];
        const row = now ? AZ.indexOf(now.key) : -1;
        const col = now ? AZ.indexOf(de ? now.out : now.in) : -1;
        head.forEach((h, i) => (h.className = i === col ? "is-on" : ""));
        rows.forEach((tr, i) => {
          tr.className = i === row ? "is-on" : "";
          [...tr.children].slice(1).forEach((td, j) => (td.className = i === row && j === col ? "is-cell" : j === col ? "is-col" : ""));
        });
        if (now) reveal(box, rows[row].children[col + 1], rows[row].children[0].offsetWidth);
        Course.fill(say, Course.rich(!C.letters(key()) ? T("Type a key word: it needs at least one letter.", "Typ een sleutelwoord: het heeft minstens één letter nodig.")
          : !now ? T("Type a message.", "Typ een bericht.")
            : de ? T(`Go to row **${now.key}** (the key letter), look for **${now.in}** in that row, and read the letter at the top of its column: **${now.out}**.`, `Ga naar rij **${now.key}** (de sleutelletter), zoek **${now.in}** in die rij, en lees de letter boven die kolom: **${now.out}**.`)
              : T(`Row **${now.key}** (the key letter) and column **${now.in}** (the letter of the message) meet at **${now.out}**.`, `Rij **${now.key}** (de sleutelletter) en kolom **${now.in}** (de letter van het bericht) kruisen bij **${now.out}**.`)));
      };
      message.typed(() => (at = C.letters(message().slice(0, message.caret())).length - 1)); // the letter before the cursor
      return draw;
    },

    /* ============================================================ Vernam */
    vernam(ui) {
      const message = ui.text(T("Message", "Bericht"), { value: "HELLO", max: 40 });
      let key = random(5);
      ui.button(T("New random key", "Nieuwe willekeurige sleutel"))(() => (key = random(key.length)));
      let at = 0;
      const letters = strip(T("The bytes of the message", "De bytes van het bericht"), (i) => { at = i; draw(); });
      const bits = el("div", { class: "cy-bits", role: "group", "aria-label": T("One byte, bit by bit", "Eén byte, bit voor bit") });
      ui.view(el("p", { class: "cr-out-label", text: T("Byte by byte: message, key, ciphertext (hexadecimal)", "Byte voor byte: bericht, sleutel, cijfertekst (hexadecimaal)") }), letters, bits);
      const binary = (b) => [...b.toString(2).padStart(8, "0")];
      const draw = () => {
        const data = C.bytes(message());
        if (key.length < data.length) key = key.concat(random(data.length - key.length)); // as long as the message
        const secret = C.xor(data, key);
        const signs = [...message()].flatMap((ch) => C.bytes(ch).map((_, i) => (i ? "·" : visible(ch))));
        at = Math.max(0, Math.min(at, data.length - 1));
        letters.show(data.map((b, i) => ({ top: signs[i], mid: C.hex([key[i]]), bottom: C.hex([secret[i]]), label: `${i + 1}: ${signs[i]}, ${T("key", "sleutel")} ${C.hex([key[i]])}, ${T("ciphertext", "cijfertekst")} ${C.hex([secret[i]])}` })), at);
        if (!data.length) {
          Course.fill(bits);
          ui.out([]);
          return ui.say(T("Type a message.", "Typ een bericht."));
        }
        const focus = bits.contains(document.activeElement) ? [...bits.querySelectorAll("button")].indexOf(document.activeElement) : -1;
        const k = binary(key[at]);
        const cells = (list) => list.map((b) => el("span", { class: b === "1" ? "is-one" : null, text: b }));
        Course.fill(bits,
          el("span", { text: `${T("Message", "Bericht")} ${signs[at]}` }), cells(binary(data[at])),
          el("span", { text: T("Key (click a bit)", "Sleutel (klik een bit)") }), k.map((b, i) => el("button", { type: "button", class: b === "1" ? "is-one" : null, "aria-label": T(`Key bit ${i + 1} is ${b}: flip it`, `Sleutelbit ${i + 1} is ${b}: draai hem om`), text: b, on: { click: () => { key[at] ^= 128 >> i; draw(); } } })),
          el("span", { text: "XOR =" }), cells(binary(secret[at])));
        if (focus >= 0) bits.querySelectorAll("button")[focus].focus();
        ui.out([[T("Key, used once", "Sleutel, één keer gebruikt"), C.hex(key.slice(0, data.length))], [T("Ciphertext", "Cijfertekst"), C.hex(secret)], [T("Ciphertext XOR key", "Cijfertekst XOR sleutel"), C.text(C.xor(secret, key)), "good"]]);
        ui.say(T("Same bits give 0, different bits give 1. Doing it again with the same key brings the message back.", "Gelijke bits geven 0, verschillende bits geven 1. Doe je het nog eens met dezelfde sleutel, dan krijg je het bericht terug."));
      };
      return draw;
    },

    anykey(ui) {
      const secret = C.xor(C.bytes("ATTACK AT DAWN"), C.unhex("9f1c07b2e85530c4d1a96e24fb83"));
      const guess = ui.text(T("What the message might be (14 characters)", "Wat het bericht zou kunnen zijn (14 tekens)"), { value: "SEND MORE CAKE", max: 14, ascii: true });
      return () => {
        const wanted = guess().padEnd(secret.length, " ");
        const key = C.xor(secret, C.bytes(wanted));
        ui.out([[T("The intercepted ciphertext", "De onderschepte cijfertekst"), C.hex(secret)], [T("The key that belongs to your guess", "De sleutel die bij jouw gok hoort"), C.hex(key)], [T("Ciphertext XOR that key", "Cijfertekst XOR die sleutel"), C.text(C.xor(secret, key)), "good"]]);
        ui.say(T("Every text of 14 characters has a key that fits, and all keys were equally likely. So the ciphertext can't tell an attacker which one is true.", "Bij elke tekst van 14 tekens past een sleutel, en alle sleutels waren even waarschijnlijk. De cijfertekst kan een aanvaller dus niet vertellen welke de echte is."));
      };
    },

    reuse(ui) {
      const N = 48;
      const again = ui.select(T("Key for the second picture", "Sleutel voor het tweede plaatje"), [["same", T("the same key again", "nog een keer dezelfde sleutel")], ["new", T("a new random key", "een nieuwe willekeurige sleutel")]], "same");
      const inside = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 < r * r;
      const face = (x, y) => (inside(x, y, 24, 24, 20) && !inside(x, y, 17, 18, 3) && !inside(x, y, 31, 18, 3) && !(inside(x, y, 24, 26, 11) && !inside(x, y, 24, 22, 11)) ? 1 : 0);
      const lock = (x, y) => ((y >= 22 && y < 42 && x >= 9 && x < 39 && !inside(x, y, 24, 30, 3.5) && !(x > 22 && x < 26 && y >= 30 && y < 38)) || (y < 22 && inside(x, y, 24, 20, 13) && !inside(x, y, 24, 20, 8)) ? 1 : 0);
      const draw = (f) => Array.from({ length: N * N }, (_, i) => f(i % N, Math.floor(i / N)));
      const noise = () => random(N * N).map((b) => b & 1);
      const [one, two, key, key2] = [draw(face), draw(lock), noise(), noise()];
      const picture = (pixels, title) => {
        const canvas = el("canvas", { width: N, height: N, role: "img", "aria-label": title });
        const g = canvas.getContext("2d");
        const image = g.createImageData(N, N);
        pixels.forEach((p, i) => image.data.set(p ? [227, 193, 73, 255] : [19, 20, 22, 255], i * 4));
        g.putImageData(image, 0, 0);
        return el("figure", { class: "cy-picture" }, canvas, el("figcaption", { text: title }));
      };
      const box = el("div", { class: "cy-pictures" });
      ui.view(box);
      return () => {
        const same = again() === "same";
        const a = C.xor(one, key);
        const b = C.xor(two, same ? key : key2);
        Course.fill(box, picture(one, T("Picture 1", "Plaatje 1")), picture(a, T("Picture 1, encrypted", "Plaatje 1, versleuteld")), picture(two, T("Picture 2", "Plaatje 2")), picture(b, T("Picture 2, encrypted", "Plaatje 2, versleuteld")), picture(C.xor(a, b), T("The two encrypted pictures, XORed", "De twee versleutelde plaatjes, XOR")));
        ui.say(same ? T("Each encrypted picture is pure noise. But XOR them and the key cancels out: both drawings appear, and the attacker never had the key.", "Elk versleuteld plaatje is pure ruis. Maar doe je XOR met die twee, dan valt de sleutel weg: beide tekeningen verschijnen, en de aanvaller heeft de sleutel nooit gehad.")
          : T("With a new key nothing cancels out. Noise XOR noise is noise.", "Met een nieuwe sleutel valt er niets weg. Ruis XOR ruis is ruis."), same ? "bad" : null);
      };
    },

    crib(ui) {
      const A = T("THE MEETING IS IN BERLIN TONIGHT", "DE VERGADERING IS IN DE KERK NU");
      const B = T("PLEASE SEND THE MONEY TO THE BOAT", "STUUR HET GELD NAAR DE BOOT OM 9").slice(0, A.length).padEnd(A.length, " ");
      const both = C.xor(C.bytes(A), C.bytes(B)); // what is left of two ciphertexts with the same key
      const guess = ui.text(T("A word that may be in one of them", "Een woord dat in een van de twee kan staan"), { value: T(" THE ", " DE "), max: 14, ascii: true, upper: true });
      const list = el("ol", { class: "cy-tries cy-crib", tabindex: "0", "aria-label": T("The guess at every position", "De gok op elke plek") });
      ui.view(el("p", { class: "cr-out-label", text: T("Ciphertext 1 XOR ciphertext 2", "Cijfertekst 1 XOR cijfertekst 2") }), el("p", { class: "cy-result", text: C.hex(both) }), el("p", { class: "cr-out-label", text: T("If your word is at this position, the other message says", "Staat jouw woord op deze plek, dan staat in het andere bericht") }), list);
      return () => {
        const word = C.bytes(guess());
        const tries = word.length ? Array.from({ length: both.length - word.length + 1 }, (_, i) => ({ i, text: C.text(C.xor(both.slice(i, i + word.length), word)) })) : [];
        const good = tries.filter((x) => /^[A-Z ]+$/.test(x.text));
        Course.fill(list, tries.map((x) => el("li", { class: good.includes(x) ? "is-best" : null }, mono(String(x.i + 1).padStart(2, " ")), mono(x.text.replace(/[^\x20-\x7e]/g, "·").replace(/ /g, "␣")))));
        ui.say(!word.length ? T("Type a word, spaces included.", "Typ een woord, met spaties erbij.") : T(`**${good.length}** of ${tries.length} positions give only letters and spaces (marked). Pieces that look like language are probably right. Extend them, and swap between the two messages.`, `**${good.length}** van de ${tries.length} plekken geven alleen letters en spaties (gemarkeerd). Stukken die op taal lijken kloppen waarschijnlijk. Maak ze langer, en wissel tussen de twee berichten.`));
      };
    },

    /* ============================================================ Enigma */
    enigma(ui) {
      const PLACES = [T("Left", "Links"), T("Middle", "Midden"), T("Right (fast)", "Rechts (snel)")];
      const names = Object.keys(C.ROTORS).map((r) => [r, r]);
      const ring = [...AZ].map((ch, i) => [ch, `${ch} (${String(i + 1).padStart(2, "0")})`]);
      const start = [...AZ].map((ch) => [ch, ch]);
      const PRESETS = {
        plain: { rotors: ["I", "II", "III"], rings: "AAA", start: "AAA", reflector: "B", plugs: "AM FI", text: "HELLOWORLD" },
        double: { rotors: ["III", "II", "I"], rings: "AAA", start: "ADO", reflector: "B", plugs: "", text: "AAAAAA", at: 2 },
        manual: { rotors: ["II", "I", "III"], rings: "XMV", start: "ABL", reflector: "A", plugs: "AM FI NV PS TU WZ", text: "GCDSEAHUGWTQGRKVLFGXUCALXVYMIGMMNMFDXTGNVHVRMMEVOUYFZSLRHDRRXFJWCFHUHMUNZEFRDISIKBGPMYVXUZ" },
      };
      const wheels = ui.grid(PLACES, [[T("Rotor", "Rotor"), names, ["I", "II", "III"]], [T("Ring setting", "Ringstand"), ring, ["A", "A", "A"]], [T("Start position", "Beginstand"), start, ["A", "A", "A"]]]);
      const reflector = ui.select("Reflector", [["A", "A"], ["B", "B"], ["C", "C"]], "B");
      const cables = ui.text(T("Plugboard (pairs of letters)", "Stekkerbord (paren letters)"), { value: "AM FI", max: 40, upper: true });
      const message = ui.text(T("Message: type here, or use the keys below", "Bericht: typ hier, of gebruik de toetsen hieronder"), { value: "HELLOWORLD", max: 100, upper: true });
      let at = 0;
      let seen = false;
      let result = "";
      const load = (p) => {
        wheels.set([p.rotors, [...p.rings], [...p.start]]);
        reflector.set(p.reflector);
        cables.set(p.plugs);
        message.set(p.text);
        at = p.at || 0;
      };
      ui.button(T("Use the output as the message", "Gebruik de uitvoer als bericht"))(() => { message.set(result); at = 0; });
      ui.button(T("Show a double step", "Toon een dubbele stap"))(() => load(PRESETS.double));
      ui.button(T("The message from the 1930 manual", "Het bericht uit de handleiding van 1930"))(() => load(PRESETS.manual));
      ui.button(T("Start again", "Begin opnieuw"))(() => load(PRESETS.plain));

      const windows = el("div", { class: "cy-windows", "aria-live": "polite" });
      const board = el("div", { class: "cy-keyboard", role: "group", "aria-label": T("Keyboard and lamps", "Toetsenbord en lampen") });
      const keys = {};
      for (const line of ["QWERTZUIO", "ASDFGHJK", "PYXCVBNML"]) board.append(el("div", null, [...line].map((ch) => (keys[ch] = el("button", { type: "button", "aria-label": T(`Press ${ch}`, `Druk op ${ch}`), text: ch, on: { click: () => { message.set(C.letters(message()) + ch); at = Infinity; draw(); } } })))));
      const letters = strip(T("The letters of the message", "De letters van het bericht"), (i) => { at = i; draw(); });
      const wiring = el("div", { class: "el-scroll cy-wiring", tabindex: "0", role: "region", "aria-label": T("The path of the current", "Het pad van de stroom") });
      const route = el("p", { class: "cy-route" });
      const out = el("output", { class: "cy-result" });
      ui.view(windows, board, el("p", { class: "cr-out-label", text: T("Output", "Uitvoer") }), out, el("p", { class: "cr-out-label", text: T("Letter by letter: key, lamp, rotor positions", "Letter voor letter: toets, lamp, rotorstanden") }), letters, wiring, route);
      message.typed(() => (at = C.letters(message().slice(0, message.caret())).length - 1));

      const draw = () => {
        const [rotors, rings, begin] = wheels();
        const settings = { rotors, rings: rings.join(""), start: begin.join(""), reflector: reflector(), plugs: cables() };
        const { text, steps } = C.enigma(settings, message());
        const { pairs, bad } = C.plugs(cables());
        result = text;
        out.textContent = text.replace(/.{5}(?=.)/g, "$& ") || "…";
        at = Math.max(0, Math.min(at, steps.length - 1));
        const now = steps[at];
        letters.show(steps.map((x, i) => ({ top: x.in, mid: x.out, bottom: x.window, lamp: true, label: `${i + 1}: ${x.in} → ${x.out}, ${T("rotors", "rotors")} ${x.window}` })), at);
        for (const [ch, key] of Object.entries(keys)) key.className = now && ch === now.in ? "is-key" : now && ch === now.out ? "is-lamp" : "";
        const shown = now ? now.window : settings.start;
        Course.fill(windows, [...shown].map((ch, i) => el("div", { class: now && now.moved[i] ? "is-moved" : null }, el("span", { text: `${PLACES[i]}: ${rotors[i]}` }), el("strong", { text: ch }), el("span", { text: now && now.moved[i] ? T("moved", "gedraaid") : T("stayed", "bleef staan") }))));
        if (!now) {
          Course.fill(wiring);
          Course.fill(route);
        } else {
          const left = wiring.scrollLeft;
          Course.fill(wiring, wires(now, rotors, settings.reflector));
          wiring.scrollLeft = seen ? left : wiring.scrollWidth; // on a small screen, start at the keys and lamps
          seen = seen || wiring.clientWidth > 0;
          const [k, p, r, m, l, u, l2, m2, r2, z] = now.path.map((i) => AZ[i]);
          Course.fill(route, Course.rich(T(`Key **${k}** → plugboard ${p} → right ${r} → middle ${m} → left ${l} → reflector ${u} → left ${l2} → middle ${m2} → right ${r2} → plugboard and lamp **${z}**`, `Toets **${k}** → stekkerbord ${p} → rechts ${r} → midden ${m} → links ${l} → reflector ${u} → links ${l2} → midden ${m2} → rechts ${r2} → stekkerbord en lamp **${z}**`)));
        }
        const twice = now && now.moved[1] && steps[at - 1] && steps[at - 1].moved[1];
        ui.say(bad.length ? T(`This is not a pair, or a letter is used twice: ${bad.join(", ")}. It is ignored.`, `Dit is geen paar, of een letter is dubbel gebruikt: ${bad.join(", ")}. Het telt niet mee.`)
          : twice ? T("**Double step**: the middle rotor moved on the previous key press, and now it moves again, together with the left one.", "**Dubbele stap**: de middelste rotor draaide bij de vorige toets, en nu draait hij weer, samen met de linker.")
            : now && now.moved[1] ? T("The right rotor passed its notch, so the middle rotor moved too.", "De rechterrotor passeerde zijn inkeping, dus de middelste rotor draaide mee.")
              : T(`${pairs.length} cables on the plugboard. The rotors move first, then the current flows.`, `${pairs.length} kabels op het stekkerbord. Eerst draaien de rotors, dan gaat de stroom lopen.`), bad.length ? "bad" : null);
      };

      /* the drawing: columns from left to right, contacts from top to bottom; contact 0 is the window letter */
      function wires(now, rotors, mirror) {
        const Y = (i) => 44 + i * 13;
        const W = 84; // width of a part
        const X = [20, 128, 250, 372, 494]; // reflector, left, middle, right, plugboard
        const KEY = 625;
        const parts = [[X[0], `Reflector ${mirror}`], [X[1], `${T("Left", "Links")} ${rotors[0]}`], [X[2], `${T("Middle", "Midden")} ${rotors[1]}`], [X[3], `${T("Right", "Rechts")} ${rotors[2]}`], [X[4], T("Plugboard", "Stekkerbord")]];
        const nodes = parts.map(([x, name]) => [s("rect", { x, y: 32, width: W, height: 350, class: "el-box" }), s("text", { x: x + W / 2, y: 22, "text-anchor": "middle", class: "el-label" }, name)]);
        const line = (x1, i, x2, j, cls) => s("path", { d: `M${x1} ${Y(i)}L${x2} ${Y(j)}`, class: cls });
        const faint = [];
        const names = [];
        for (let i = 0; i < 26; i++) {
          now.maps.forEach((map, r) => faint.push(line(X[r + 1] + W, i, X[r + 1], map[i], "cy-wire")));
          faint.push(line(X[4] + W, i, X[4], now.board[i], "cy-wire"));
          if (now.mirror[i] > i) faint.push(loop(i, now.mirror[i], "cy-wire"));
          // the ring letter at each contact: the top one is the letter in the window
          for (const r of [0, 1, 2]) names.push(s("text", { x: X[r + 1] + W + 5, y: Y(i) + 3.5, class: "cy-tiny" }, AZ[(AZ.indexOf(now.window[r]) + i) % 26]));
          names.push(s("text", { x: KEY, y: Y(i) + 3.5, class: "cy-tiny" + (i === now.path[0] ? " is-key" : i === now.path[9] ? " is-lamp" : "") }, AZ[i]));
        }
        function loop(i, j, cls) {
          return s("path", { d: `M${X[0] + W} ${Y(i)}Q${X[0] + W - 24 - Math.abs(i - j) * 5} ${Y((i + j) / 2)} ${X[0] + W} ${Y(j)}`, class: cls });
        }
        const [k, p, r, m, l, u, l2, m2, r2, z] = now.path;
        const go = "cy-go";
        const back = "cy-back";
        const path = [
          line(KEY - 8, k, X[4] + W, k, go), line(X[4] + W, k, X[4], p, go), line(X[4], p, X[3] + W, p, go), line(X[3] + W, p, X[3], r, go), line(X[3], r, X[2] + W, r, go), line(X[2] + W, r, X[2], m, go), line(X[2], m, X[1] + W, m, go), line(X[1] + W, m, X[1], l, go), line(X[1], l, X[0] + W, l, go), loop(l, u, go),
          line(X[0] + W, u, X[1], u, back), line(X[1], u, X[1] + W, l2, back), line(X[1] + W, l2, X[2], l2, back), line(X[2], l2, X[2] + W, m2, back), line(X[2] + W, m2, X[3], m2, back), line(X[3], m2, X[3] + W, r2, back), line(X[3] + W, r2, X[4], r2, back), line(X[4], r2, X[4] + W, z, back), line(X[4] + W, z, KEY - 8, z, back),
        ];
        return svg(660, 415, T(`The current goes from key ${now.in} through the plugboard and three rotors to the reflector, and back to lamp ${now.out}`, `De stroom gaat van toets ${now.in} door het stekkerbord en drie rotors naar de reflector, en terug naar lamp ${now.out}`), nodes, faint, path, names,
          s("path", { d: "M130 402H170", class: go }), s("text", { x: 178, y: 407, class: "el-value" }, T("from the key", "vanaf de toets")), s("path", { d: "M330 402H370", class: back }), s("text", { x: 378, y: 407, class: "el-value" }, T("back to the lamp", "terug naar de lamp")));
      }
      return draw;
    },

    /* ============================================================ private and public keys */
    dh(ui) {
      const group = ui.select(T("Public numbers", "Openbare getallen"), GROUPS.map(([p, g], i) => [String(i), `p = ${p}, g = ${g}`]), "0");
      const a = ui.slider(T("Alice's private number a", "Alice' geheime getal a"), { min: 1, max: 21, step: 1, value: 4 });
      const b = ui.slider(T("Bob's private number b", "Bobs geheime getal b"), { min: 1, max: 21, step: 1, value: 3 });
      const box = el("div", { class: "cy-people" });
      ui.view(box);
      return () => {
        const [p, g] = GROUPS[Number(group())];
        for (const slider of [a, b]) slider.limit(p - 2);
        const r = C.dh(p, g, a(), b());
        let tries = 1;
        while (C.powmod(g, tries, p) !== r.A) tries++;
        const person = (name, cls, lines) => el("div", { class: cls }, el("h4", { text: name }), lines.map((x) => el("p", null, Course.rich(x))));
        Course.fill(box,
          person("Alice", "is-secret", [T(`keeps **a = ${a()}** secret`, `houdt **a = ${a()}** geheim`), T(`sends A = ${g}${up(a())} mod ${p} = **${r.A}**`, `stuurt A = ${g}${up(a())} mod ${p} = **${r.A}**`), T(`gets B = ${r.B}`, `krijgt B = ${r.B}`), `${r.B}${up(a())} mod ${p} = **${r.alice}**`]),
          person(T("Everyone can see", "Iedereen kan zien"), "is-public", [`p = ${p}, g = ${g}`, `A = **${r.A}**`, `B = **${r.B}**`]),
          person("Bob", "is-secret", [T(`keeps **b = ${b()}** secret`, `houdt **b = ${b()}** geheim`), T(`sends B = ${g}${up(b())} mod ${p} = **${r.B}**`, `stuurt B = ${g}${up(b())} mod ${p} = **${r.B}**`), T(`gets A = ${r.A}`, `krijgt A = ${r.A}`), `${r.A}${up(b())} mod ${p} = **${r.bob}**`]));
        raise(box);
        ui.out([[T("Shared secret", "Gedeeld geheim"), String(r.alice), "good"], [T("Tries an eavesdropper needs to find a", "Pogingen die een afluisteraar nodig heeft om a te vinden"), String(tries), "bad"]]);
        ui.say(T("With numbers this small, trying every a takes no time. Real systems use numbers of more than 600 digits, or points on an elliptic curve.", "Met zulke kleine getallen kost het geen tijd om elke a te proberen. Echte systemen gebruiken getallen van meer dan 600 cijfers, of punten op een elliptische kromme."));
      };
    },

    rsa(ui) {
      const options = PRIMES.map((x) => [String(x), String(x)]);
      const p = ui.select(T("First prime p", "Eerste priemgetal p"), options, "61");
      const q = ui.select(T("Second prime q", "Tweede priemgetal q"), options, "53");
      const e = ui.select(T("Public exponent e", "Openbare exponent e"), EXPONENTS.map((x) => [String(x), String(x)]), "17");
      const message = ui.text(T("Bob's message to Alice", "Bobs bericht aan Alice"), { value: "HELLO", max: 8, ascii: true });
      const box = el("div", null);
      ui.view(box);
      return () => {
        const bad = (t) => { Course.fill(box); ui.out([]); ui.say(t, "bad"); };
        if (p() === q()) return bad(T("Choose two different primes.", "Kies twee verschillende priemgetallen."));
        const k = C.rsa(Number(p()), Number(q()), Number(e()));
        if (k.d == null) return bad(T(`e = ${k.e} does not work here: it shares a factor with (p − 1) × (q − 1) = ${k.phi}. Choose another e.`, `e = ${k.e} werkt hier niet: het heeft een deler gemeen met (p − 1) × (q − 1) = ${k.phi}. Kies een andere e.`));
        const f = C.factor(k.n);
        ui.out([["n = p × q", String(k.n)], ["(p − 1) × (q − 1)", String(k.phi)], [T("Alice's public key (n, e)", "Alice' publieke sleutel (n, e)"), `(${k.n}, ${k.e})`, "good"], [T("Alice's private key d", "Alice' privésleutel d"), String(k.d), "bad"]]);
        Course.fill(box, table([T("Letter", "Letter"), T("Number m", "Getal m"), T(`Bob: m${up(k.e)} mod ${k.n}`, `Bob: m${up(k.e)} mod ${k.n}`), T(`Alice: c${up(k.d)} mod ${k.n}`, `Alice: c${up(k.d)} mod ${k.n}`), T("Letter", "Letter")],
          C.bytes(message()).map((m) => {
            const c = C.powmod(m, k.e, k.n);
            const back = C.powmod(c, k.d, k.n);
            return [visible(String.fromCharCode(m)), String(m), mono(String(c)), String(back), visible(String.fromCharCode(back))];
          })));
        raise(box);
        ui.say(T(`Toy numbers: splitting ${k.n} into ${f.p} × ${f.q} took ${f.tries} divisions, and then anyone can calculate d. Note also that equal letters give equal numbers.`, `Speelgoedgetallen: ${k.n} splitsen in ${f.p} × ${f.q} kostte ${f.tries} delingen, en dan kan iedereen d uitrekenen. Let ook op: gelijke letters geven gelijke getallen.`));
      };
    },

    sign(ui) {
      const k = C.rsa(61, 53, 17);
      const sent = ui.text(T("The message Alice signs", "Het bericht dat Alice ondertekent"), { value: T("Pay Bob 10 euros", "Betaal Bob 10 euro"), max: 60 });
      const got = ui.text(T("The message Bob receives (change it)", "Het bericht dat Bob krijgt (verander het)"), { value: T("Pay Bob 10 euros", "Betaal Bob 10 euro"), max: 60 });
      const small = (t) => Number(BigInt("0x" + C.sha256(t)) % BigInt(k.n));
      return () => {
        const h = small(sent());
        const signature = C.powmod(h, k.d, k.n);
        const mine = small(got());
        const opened = C.powmod(signature, k.e, k.n);
        const ok = mine === opened;
        ui.out([
          [T("Alice: hash of her message", "Alice: hash van haar bericht"), String(h)],
          [T(`Alice signs with her private key: ${h}${up(k.d)} mod ${k.n}`, `Alice ondertekent met haar privésleutel: ${h}${up(k.d)} mod ${k.n}`), String(signature)],
          [T("Bob: hash of what he received", "Bob: hash van wat hij kreeg"), String(mine), ok ? "good" : "bad"],
          [T(`Bob opens it with her public key: ${signature}${up(k.e)} mod ${k.n}`, `Bob opent hem met haar publieke sleutel: ${signature}${up(k.e)} mod ${k.n}`), String(opened), ok ? "good" : "bad"],
        ]);
        ui.say(ok && sent() !== got() ? T("The two short hashes happen to be equal. That is the danger of toy numbers: a real hash is never cut down to a few digits.", "De twee korte hashes zijn toevallig gelijk. Dat is het gevaar van speelgoedgetallen: een echte hash kort je nooit in tot een paar cijfers.")
          : ok ? T("**The signature is valid.** The two numbers are equal, so the message is unchanged and it was signed with Alice's private key. Anyone can read the message: it is not secret.", "**De handtekening klopt.** De twee getallen zijn gelijk, dus het bericht is niet veranderd en is ondertekend met Alice' privésleutel. Iedereen kan het bericht lezen: het is niet geheim.")
            : T("**The signature is not valid.** The message is not the one that Alice signed.", "**De handtekening klopt niet.** Dit is niet het bericht dat Alice ondertekende."), ok ? null : "bad");
      };
    },

    /* ============================================================ hashing */
    avalanche(ui) {
      const one = ui.text(T("Text 1", "Tekst 1"), { value: T("The cat sat on the mat.", "De kat zat op de mat."), max: 300, area: true });
      const two = ui.text(T("Text 2", "Tekst 2"), { value: T("The cat sat on the mat!", "De kat zat op de mat!"), max: 300, area: true });
      const box = el("div", null);
      ui.view(box);
      const bits = (h) => [...h].map((x) => parseInt(x, 16).toString(2).padStart(4, "0")).join("");
      return () => {
        const [a, b] = [C.sha256(one()), C.sha256(two())];
        const [x, y] = [bits(a), bits(b)];
        const changed = [...x].map((bit, i) => bit !== y[i]);
        const count = changed.filter(Boolean).length;
        const marked = (h, other) => el("p", { class: "cy-result cy-hash" }, [...h].map((ch, i) => (ch === other[i] ? ch : el("mark", { text: ch }))));
        Course.fill(box, el("p", { class: "cr-out-label", text: T("SHA-256 of text 1", "SHA-256 van tekst 1") }), marked(a, b), el("p", { class: "cr-out-label", text: T("SHA-256 of text 2", "SHA-256 van tekst 2") }), marked(b, a),
          el("p", { class: "cr-out-label", text: T("The 256 bits: yellow has changed", "De 256 bits: geel is veranderd") }),
          svg(640, 160, T(`${count} of the 256 bits are different`, `${count} van de 256 bits zijn anders`), changed.map((c, i) => s("rect", { x: (i % 32) * 20 + 1, y: Math.floor(i / 32) * 20 + 1, width: 18, height: 18, class: c ? "cy-changed" : "cy-same" }))));
        ui.say(count ? T(`**${count}** of the 256 bits changed (${Math.round((count / 256) * 100)}%). Any change, however small, flips about half of them.`, `**${count}** van de 256 bits veranderden (${Math.round((count / 256) * 100)}%). Elke verandering, hoe klein ook, draait ongeveer de helft om.`) : T("The same text always gives the same hash.", "Dezelfde tekst geeft altijd dezelfde hash."));
      };
    },

    pin(ui) {
      const pin = ui.text(T("A PIN of 4 digits (not your real one)", "Een pincode van 4 cijfers (niet je echte)"), { value: "4821", max: 4, digits: true });
      let found = null;
      ui.button(T("Find the PIN from the hash", "Vind de pincode vanuit de hash"))(() => {
        const target = C.sha256(pin());
        const begin = performance.now();
        found = { tries: 0 };
        for (let i = 0; i < 10000 && !found.pin; i++) {
          found.tries++;
          const guess = String(i).padStart(4, "0");
          if (C.sha256(guess) === target) found.pin = guess;
        }
        found.ms = Math.max(1, Math.round(performance.now() - begin));
      });
      let last = pin();
      return () => {
        if (pin() !== last) found = null;
        last = pin();
        const ok = /^\d{4}$/.test(pin());
        ui.out([["SHA-256", ok ? C.sha256(pin()) : "…"], ...(ok && found ? [[T("Found", "Gevonden"), found.pin, "bad"], [T("Tries", "Pogingen"), number(found.tries)], [T("Time on this device", "Tijd op dit apparaat"), `${found.ms} ms`]] : [])]);
        ui.say(!ok ? T("Type exactly four digits.", "Typ precies vier cijfers.") : found ? T("Nothing was calculated backwards. The page hashed 0000, 0001, 0002 … until one was equal.", "Er is niets teruggerekend. De pagina hashte 0000, 0001, 0002 … tot er een gelijk was.") : T("The hash looks impossible to read. Press the button.", "De hash ziet er onleesbaar uit. Druk op de knop."), !ok ? "bad" : null);
      };
    },

    /* ============================================================ salting */
    salt(ui) {
      const COMMON = ["123456", "password", "qwerty", "welkom01", "iloveyou", "dragon", "letmein", "football", "monkey", "sunshine"];
      const USERS = ["anna", "bilal", "chris"];
      const start = ["sunshine", "sunshine", "Tr4in-Lamp-Sock"];
      const pass = USERS.map((u, i) => ui.text(T(`Password of ${u}`, `Wachtwoord van ${u}`), { value: start[i], max: 40 }));
      const use = ui.select("Salt", [["no", T("no salt", "geen salt")], ["yes", T("a random salt per user", "een willekeurige salt per gebruiker")]], "no");
      let salts = USERS.map(() => C.hex(random(8)));
      ui.button(T("New salts", "Nieuwe salts"))(() => (salts = USERS.map(() => C.hex(random(8)))));
      const box = el("div", null);
      ui.view(box);
      const known = Object.fromEntries(COMMON.map((w) => [C.sha256(w), w])); // made once, in advance, without salt
      return () => {
        const salted = use() === "yes";
        const hashes = pass.map((p, i) => C.sha256((salted ? salts[i] : "") + p()));
        const same = hashes.filter((h, i) => hashes.indexOf(h) !== i || hashes.lastIndexOf(h) !== i).length;
        const hits = hashes.filter((h) => known[h]).length;
        Course.fill(box, el("p", { class: "cr-out-label", text: T("What a thief finds in the stolen database", "Wat een dief vindt in de gestolen database") }), table([T("User", "Gebruiker"), "Salt", "SHA-256", T("In the thief's list?", "In de lijst van de dief?")], USERS.map((u, i) => ({
          cls: hashes.filter((h) => h === hashes[i]).length > 1 ? "is-same" : null,
          cells: [u, mono(salted ? salts[i] : "–"), mono(hashes[i].slice(0, 12) + "…"), known[hashes[i]] ? el("strong", { class: "py-bad", text: known[hashes[i]] }) : T("no", "nee")],
        }))));
        ui.say(salted ? T("Equal passwords now have different hashes, and the list the thief made in advance is worthless: it would have to be made again for every salt.", "Gelijke wachtwoorden hebben nu verschillende hashes, en de lijst die de dief vooraf maakte is waardeloos: hij zou voor elke salt opnieuw gemaakt moeten worden.")
          : T(`${same ? `**${same}** users have the same hash, so they have the same password. ` : ""}${hits ? `**${hits}** of the hashes are in a list of ten common passwords, hashed in advance.` : "None of these hashes is in the thief's short list. Real lists hold many millions."}`, `${same ? `**${same}** gebruikers hebben dezelfde hash, dus hetzelfde wachtwoord. ` : ""}${hits ? `**${hits}** van de hashes staan in een lijst van tien veelgebruikte wachtwoorden, vooraf gehasht.` : "Geen van deze hashes staat in de korte lijst van de dief. Echte lijsten bevatten vele miljoenen."}`), !salted && (same || hits) ? "bad" : null);
      };
    },

    slow(ui) {
      const rounds = ui.select(T("Rounds of PBKDF2", "Rondes van PBKDF2"), [1, 1000, 10000, 100000, 600000, 2000000].map((n) => [String(n), number(n)]), "600000");
      let state = null;
      let running = false;
      ui.button(T("Measure one guess", "Meet één gok"))(async () => {
        if (running) return;
        running = true;
        const n = Number(rounds());
        state = { busy: true };
        ui.redraw();
        try {
          const key = await crypto.subtle.importKey("raw", new TextEncoder().encode("sunshine"), "PBKDF2", false, ["deriveBits"]);
          const derive = (times) => crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new Uint8Array(random(16)), iterations: times }, key, 256);
          await derive(1); // the first call also starts the machinery: don't count it
          const repeat = n < 100000 ? 20 : 3;
          const begin = performance.now();
          for (let i = 0; i < repeat; i++) await derive(n);
          state = { n, ms: Math.max((performance.now() - begin) / repeat, 0.01) };
        } catch (error) {
          state = { failed: true };
        }
        running = false;
        ui.redraw();
      });
      return () => {
        if (state && state.n && String(state.n) !== rounds()) state = null;
        const time = (sec) => (sec < 1 ? `${Math.round(sec * 1000)} ms` : sec < 120 ? `${Math.round(sec)} s` : sec < 7200 ? `${Math.round(sec / 60)} ${T("minutes", "minuten")}` : sec < 172800 ? `${Math.round(sec / 3600)} ${T("hours", "uur")}` : `${number(Math.round(sec / 86400))} ${T("days", "dagen")}`);
        const ms = state && state.ms;
        ui.out(ms ? [[T("One guess", "Eén gok"), `${ms < 10 ? number(Number(ms.toFixed(2))) : Math.round(ms)} ms`], [T("10,000 common passwords, for one user", "10.000 veelgebruikte wachtwoorden, voor één gebruiker"), time(ms * 10)], [T("The same for 1,000 users with their own salt", "Hetzelfde voor 1000 gebruikers met een eigen salt"), time(ms * 10000)]] : []);
        ui.say(!state ? T("Choose a number of rounds and measure.", "Kies een aantal rondes en meet.") : state.busy ? T("Measuring …", "Bezig met meten …") : state.failed ? T("This browser can't measure here: it needs https or localhost.", "Deze browser kan hier niet meten: daarvoor is https of localhost nodig.")
          : T("Measured on your device, one guess at a time. An attacker with many graphics cards is far faster, but pays for every extra round just the same.", "Gemeten op jouw apparaat, één gok tegelijk. Een aanvaller met veel videokaarten is veel sneller, maar betaalt net zo goed voor elke extra ronde."));
      };
    },
  };

  /* ------------------------------------------------------------ the kit */
  Course.widgets.lab = function (b) {
    const controls = el("div", { class: "el-controls" });
    const actions = el("div", { class: "py-actions" });
    const body = el("div", { class: "cy-view" });
    const outputs = el("dl", { class: "el-outs" });
    const advice = el("p", { class: "el-advice", "aria-live": "polite" });
    let redraw = () => {};
    const control = (label, value, input, cls) => controls.append(el("label", { class: "el-control" + (cls ? " " + cls : "") }, el("span", null, label), value, input));
    const choose = (options, start) => {
      const node = el("select", null, options.map(([v, t]) => el("option", { value: v, text: t })));
      node.value = start;
      return node;
    };
    const ui = {
      slider(label, o) {
        const input = el("input", { type: "range", min: o.min, max: o.max, step: o.step });
        input.value = o.value;
        const value = el("output", { class: "el-output", text: String(o.value) });
        input.addEventListener("input", () => { value.textContent = input.value; redraw(); });
        control(label, value, input);
        const get = () => Number(input.value);
        get.limit = (max) => { input.max = max; value.textContent = input.value; }; // a value above it moves down
        return get;
      },
      select(label, options, start) {
        const node = choose(options, start);
        node.addEventListener("change", () => redraw());
        control(label, null, node);
        const get = () => node.value;
        get.set = (v) => (node.value = v);
        return get;
      },
      /* rows of three selects; the first row (the rotors) never holds the same choice twice */
      grid(heads, rows) {
        const nodes = rows.map(([label, options, start]) => start.map((v, i) => { const node = choose(options, v); node.setAttribute("aria-label", `${label}, ${heads[i]}`); return node; }));
        let before = nodes[0].map((n) => n.value);
        nodes.flat().forEach((node) => node.addEventListener("change", () => {
          const i = nodes[0].indexOf(node);
          const twin = nodes[0].findIndex((n, j) => i >= 0 && j !== i && n.value === node.value);
          if (twin >= 0) nodes[0][twin].value = before[i]; // swap
          before = nodes[0].map((n) => n.value);
          redraw();
        }));
        body.before(el("table", { class: "cy-grid" }, el("thead", null, el("tr", null, el("td"), heads.map((h) => el("th", { scope: "col", text: h })))), el("tbody", null, rows.map(([label], r) => el("tr", null, el("th", { scope: "row", text: label }), nodes[r].map((n) => el("td", null, n)))))));
        const get = () => nodes.map((row) => row.map((n) => n.value));
        get.set = (values) => { values.forEach((row, r) => row.forEach((v, i) => (nodes[r][i].value = v))); before = values[0].slice(); };
        return get;
      },
      /* o: max, area (more lines), upper, ascii (no other characters), digits */
      text(label, o) {
        const input = el(o.area ? "textarea" : "input", { type: o.area ? null : "text", rows: o.area ? "2" : null, maxlength: o.max, spellcheck: "false", autocomplete: "off", autocapitalize: "off", inputmode: o.digits ? "numeric" : null, class: "cy-text", value: o.value });
        let typed = () => {};
        const clean = () => {
          let v = input.value;
          if (o.upper) v = v.toUpperCase();
          if (o.ascii) v = v.replace(/[^\x20-\x7e]/g, "");
          if (o.digits) v = v.replace(/\D/g, "");
          if (v === input.value) return;
          const at = input.selectionStart;
          input.value = v;
          input.setSelectionRange(at, at);
        };
        for (const type of ["input", "keyup", "click"]) input.addEventListener(type, () => { clean(); typed(); redraw(); }); // keyup, click: the cursor moved
        control(label, null, input, "cy-wide");
        const get = () => input.value;
        get.set = (v) => (input.value = v);
        get.caret = () => (document.activeElement === input ? input.selectionStart : input.value.length);
        get.typed = (f) => (typed = f);
        return get;
      },
      button(label) {
        const node = el("button", { type: "button", class: "btn btn-outline py-small", text: label });
        actions.append(node);
        return (f) => node.addEventListener("click", () => { f(); redraw(); });
      },
      view: (...nodes) => Course.append(body, nodes),
      out: (rows) => {
        Course.fill(outputs, rows.map(([label, value, state]) => el("div", { class: state ? "is-" + state : null }, el("dt", { text: label }), el("dd", { text: value }))));
        raise(outputs);
      },
      say: (t, state) => { advice.className = "el-advice" + (state ? " is-" + state : ""); Course.fill(advice, Course.rich(t)); },
      redraw: () => redraw(),
    };
    const box = el("div", { class: "py-block el-lab" },
      el("div", { class: "py-block-head" }, el("p", { class: "py-block-title" }, el("span", { class: "py-badge", text: T("Try it", "Probeer") }), " ", Course.rich(b.title))),
      b.text ? el("p", null, Course.rich(b.text)) : null,
      controls, actions, body, outputs, advice,
      b.tryThis ? [el("p", { class: "py-try-title", text: T("Try this", "Probeer dit") }), el("ul", { class: "py-list" }, b.tryThis.map((x) => el("li", null, Course.rich(x))))] : null);
    redraw = LABS[b.lab](ui);
    redraw();
    // the lab is not on the page yet: draw once more when it is, so that boxes scroll to the right place
    requestAnimationFrame(() => box.isConnected && redraw());
    return box;
  };
})();
