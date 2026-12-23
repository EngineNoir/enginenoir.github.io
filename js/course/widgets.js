/*
 * widgets.js: the interactive blocks of the in-depth courses. Nothing runs in the browser: outputs
 * were recorded with the real language by the course's tool in tools/ (content/recorded.js).
 *
 *   Course.widgets.example(block)           code with its recorded output and a Copy button
 *   Course.widgets.predict(block, ctx)      predict the output: type it, or pick one of the options
 *   Course.widgets.quiz(block, ctx)         multiple-choice questions
 *   Course.widgets.bug(block, ctx)          click the line with the bug
 *   Course.widgets.order(block, ctx)        put the lines of a program in the right order
 *   Course.widgets.exercise(block, ctx)     a task to do yourself: tests, hints, solution, verdict
 *
 * ctx = { lesson, key }: key identifies the question in the progress record ("<lesson>/<block id>").
 * Block formats: see the top of content/part1.js.
 */
window.Course = window.Course || {};

(function () {
  const { el, T } = Course;

  const head = (badge, badgeClass, title, key) =>
    el("div", { class: "py-block-head" },
      el("p", { class: "py-block-title" }, el("span", { class: "py-badge" + (badgeClass ? " " + badgeClass : ""), text: badge }), " ", title ? Course.rich(title) : null),
      key ? doneMark(key) : null);

  function doneMark(key) {
    const s = Course.state(key);
    const text = { right: T("✓ right the first time", "✓ in één keer goed"), solved: T("✓ solved", "✓ opgelost"), tried: T("tried before", "eerder geprobeerd") }[s];
    return text ? el("span", { class: "py-done-mark" + (s === "tried" ? " is-tried" : ""), text }) : null;
  }

  /* what the label above a recording says: a refused program has no output, only the compiler's message */
  const printed = (rec) => (rec && rec.kind === "compile" ? Course.t("compiled") : Course.t("printed"));

  /* how an option of a prediction is shown: whole lines found in the course text "optionLines" (such as
     "It does not compile") are shown in the page's language; the option itself, which is compared with
     the recording, stays as written */
  const shownOption = (opt) => {
    const lines = Course.t("optionLines");
    return lines && typeof lines === "object" ? opt.split("\n").map((line) => lines[line] || line).join("\n") : opt;
  };

  /* output of a recording: normal lines, then the error in red */
  function outputBox(rec) {
    const pre = el("pre", { class: "py-console-out cr-out" });
    if (rec.out) pre.append(Course.normalize(rec.out) + (rec.err ? "\n" : ""));
    if (rec.err) pre.append(el("span", { class: "py-out-err", text: rec.err }));
    if (!rec.out && !rec.err) pre.append(el("span", { class: "py-out-prompt", text: T("(nothing is printed)", "(er wordt niets geprint)") }));
    return pre;
  }

  const copyButton = (text, label) => {
    const b = el("button", { type: "button", class: "btn btn-outline py-small", text: label || T("Copy", "Kopieer") });
    b.addEventListener("click", () => Course.copy(text, b));
    return b;
  };

  /* a link that opens code in an online playground of the language (Course.config.playground), if the course has one */
  const playLink = (code, b) => {
    const href = Course.config.playground && Course.config.playground(code, b || {});
    return href ? el("a", { class: "btn btn-outline py-small", href, target: "_blank", rel: "noopener", text: Course.t("playground") }) : null;
  };

  /* how the program is started, when that matters: arguments, typed input, the JavaScript that loads it */
  const runInfo = (b) => [
    b.host ? [el("p", { class: "cr-out-label", text: b.hostLabel || "JavaScript" }), Course.code(b.host, null, "js")] : null,
    b.args ? el("p", { class: "cr-run" }, Course.rich(`${T("Run with", "Start met")} \`${Course.t("runArgs")}${b.args.map((a) => (/[\s"]/.test(a) ? JSON.stringify(a) : a)).join(" ")}\``)) : null,
    b.files ? Object.entries(b.files).map(([name, text]) => [el("p", { class: "cr-out-label", text: `${T("The file", "Het bestand")} ${name}` }), el("pre", { class: "py-console-out cr-out cr-file", text })]) : null,
    b.stdin ? [el("p", { class: "cr-out-label", text: T("Typed in", "Ingetypt") }), el("pre", { class: "py-console-out cr-out cr-typed", text: b.stdin.replace(/\n$/, "") })] : null,
  ];

  /* ------------------------------------------------------------ example */
  Course.widgets.example = function (b) {
    const rec = b.run === false ? null : Course.recording(b);
    return el("div", { class: "py-block cr-example" },
      el("div", { class: "py-block-head" },
        el("p", { class: "py-block-title" }, Course.rich(b.title || T("Example", "Voorbeeld"))),
        el("div", { class: "py-actions" }, b.run === false && !b.play ? null : playLink(b.code, b), copyButton(b.code))),
      Course.code(b.code, null, b.lang),
      runInfo(b),
      b.output
        ? [el("p", { class: "cr-out-label", text: b.varies || T("Output (yours may differ)", "Uitvoer (die van jou kan anders zijn)") }), outputBox({ out: b.output })]
        : rec
          ? [
              rec.warnings ? [el("p", { class: "cr-out-label", text: Course.t("warned") }), el("pre", { class: "py-console-out cr-out cr-warn", text: rec.warnings })] : null,
              el("p", { class: "cr-out-label", text: rec.kind === "compile" ? Course.t("compiled") : T("Output", "Uitvoer") }), outputBox(rec),
            ]
          : null,
      b.after ? el("p", { class: "cr-after" }, Course.rich(b.after)) : null);
  };

  /* ------------------------------------------------------------ predict */
  Course.widgets.predict = function (b, ctx) {
    const { lesson, key } = ctx;
    const rec = Course.recording(b);
    const real = Course.expected(rec);
    const box = el("div", { class: "py-block py-predict" });
    const result = el("div", { class: "py-quiz-feedback", "aria-live": "polite" });
    let choice = null;
    let field = null;
    let answer;

    if (b.options) {
      const name = "cr-" + key.replace(/\W/g, "-");
      answer = el("div", { class: "py-options", role: "radiogroup", "aria-label": T("Your prediction", "Je voorspelling") },
        b.options.map((opt, i) => el("label", { class: "py-option" },
          el("input", { type: "radio", name, value: String(i), on: { change: () => { choice = i; check.disabled = false; } } }),
          el("pre", { class: "py-option-code", text: shownOption(opt) }))));
    } else {
      field = el("textarea", { class: "py-predict-field", rows: String(Math.max(2, real.split("\n").length)), spellcheck: "false", "aria-label": T("What will it print?", "Wat print het?"), placeholder: T("Write what it prints, line by line", "Schrijf op wat het print, regel voor regel") });
      field.addEventListener("input", () => (check.disabled = !field.value.trim()));
      answer = field;
    }

    const check = el("button", { type: "button", class: "btn", text: T("Check", "Controleer"), disabled: true });
    const again = el("button", { type: "button", class: "btn btn-outline", text: T("Try again", "Probeer opnieuw"), hidden: true });

    check.addEventListener("click", () => {
      const given = b.options ? Course.normalize(b.options[choice]) : Course.normalize(field.value);
      const ok = given === real;
      Course.answer(lesson, key, ok, b.tag);
      check.disabled = true;
      again.hidden = false;
      if (field) field.readOnly = true;
      answer.querySelectorAll("input").forEach((input) => {
        input.disabled = true;
        const label = input.closest(".py-option");
        if (Course.normalize(b.options[+input.value]) === real) label.classList.add("is-right");
        else if (+input.value === choice) label.classList.add("is-wrong");
      });
      box.classList.toggle("is-done", ok);
      Course.fill(result,
        el("p", { class: ok ? "py-good" : "py-bad", text: ok ? T("Right!", "Goed!") : T(`Not quite. Compare your prediction with what ${printed(rec).replace(/^The /, "the ")}:`, `Niet helemaal. Vergelijk je voorspelling met wat ${printed(rec).replace(/^(De|Het) /, (m) => m.toLowerCase())}:`) }),
        !ok && field ? el("div", { class: "py-compare" },
          el("div", null, el("p", { class: "cr-out-label", text: T("You predicted", "Jouw voorspelling") }), el("pre", { class: "py-console-out cr-out", text: field.value })),
          el("div", null, el("p", { class: "cr-out-label", text: printed(rec) }), outputBox(rec))) : null,
        ok || !field ? [el("p", { class: "cr-out-label", text: printed(rec) }), outputBox(rec)] : null,
        b.explain ? el("div", { class: "py-explain" }, Course.rich(b.explain)) : null);
    });

    again.addEventListener("click", () => {
      choice = null;
      check.disabled = true;
      again.hidden = true;
      if (field) {
        field.readOnly = false;
        field.value = "";
        field.focus();
      }
      answer.querySelectorAll("input").forEach((input) => {
        input.disabled = false;
        input.checked = false;
        input.closest(".py-option").classList.remove("is-right", "is-wrong");
      });
      Course.fill(result);
    });

    return Course.append(box, [
      head(T("Predict", "Voorspel"), "", b.title || T("What does this print?", "Wat print dit?"), key),
      Course.code(b.code, null, b.lang),
      runInfo(b),
      rec ? null : el("p", { class: "py-bad", text: T(`(This prediction has not been recorded yet: run ${Course.t("tool")}.)`, `(Deze voorspelling is nog niet opgenomen: draai ${Course.t("tool")}.)`) }),
      b.task ? el("p", null, Course.rich(b.task)) : null,
      answer,
      el("div", { class: "py-actions" }, check, again),
      result,
    ]);
  };

  /* ------------------------------------------------------------ quiz */
  Course.widgets.quiz = function (b, ctx) {
    const { lesson, key } = ctx;
    const items = b.questions.map((q, qi) => {
      const qkey = `${key}/${qi}`;
      const name = "cr-" + qkey.replace(/\W/g, "-");
      const feedback = el("div", { class: "py-quiz-feedback", "aria-live": "polite" });
      let done = false;
      let answered = false;
      const show = el("button", { type: "button", class: "btn btn-outline py-small", text: T("Show the answer", "Toon het antwoord") });
      const options = el("div", { class: "py-options", role: "radiogroup", "aria-label": Course.plain(q.q) },
        q.options.map((opt, i) => {
          const input = el("input", { type: "radio", name, value: String(i) });
          const label = el("label", { class: "py-option" }, input, el("span", { class: "py-option-letter", text: "ABCDEFG"[i] }), el("span", null, Course.rich(opt)));
          input.addEventListener("change", () => {
            if (done) return;
            const ok = i === q.answer;
            if (!answered) Course.answer(lesson, qkey, ok, ok ? null : q.tag);
            answered = true;
            label.classList.add(ok ? "is-right" : "is-wrong");
            if (ok) finish(true);
            else Course.fill(feedback, el("p", { class: "py-bad", text: T("Not this one. Try another option.", "Deze niet. Probeer een ander antwoord.") }), (q.why && q.why[i]) ? el("p", null, Course.rich(q.why[i])) : null);
          });
          return label;
        }));
      function finish(right) {
        done = true;
        show.hidden = true;
        options.querySelectorAll("input").forEach((inp) => (inp.disabled = true));
        options.children[q.answer].classList.add("is-right");
        Course.fill(feedback, el("p", { class: right ? "py-good" : "py-muted", text: right ? T("Right!", "Goed!") : T("The answer:", "Het antwoord:") }), q.explain ? el("p", null, Course.rich(q.explain)) : null);
      }
      show.addEventListener("click", () => {
        Course.help(lesson, qkey);
        if (!answered) Course.answer(lesson, qkey, false, q.tag);
        answered = true;
        finish(false);
      });
      return el("div", { class: "py-quiz-item py-question" },
        el("p", { class: "py-quiz-number" }, T(`Question ${qi + 1} of ${b.questions.length} `, `Vraag ${qi + 1} van ${b.questions.length} `), doneMark(qkey)),
        el("p", { class: "py-question-text" }, Course.rich(q.q)),
        q.code ? Course.code(q.code, null, q.lang) : null,
        options,
        el("div", { class: "py-actions" }, show),
        feedback);
    });
    return el("div", { class: "py-block py-quiz" }, head("Quiz", "", b.title || T("Check your understanding", "Test je begrip")), items);
  };

  /* ------------------------------------------------------------ find the bug */
  Course.widgets.bug = function (b, ctx) {
    const { lesson, key } = ctx;
    const lines = b.code.split("\n");
    const right = [].concat(b.line);
    const feedback = el("div", { class: "py-quiz-feedback", "aria-live": "polite" });
    let answered = false;
    let wrong = 0;
    let done = false;
    const show = el("button", { type: "button", class: "btn btn-outline py-small", text: T("Show the bug", "Toon de fout") });
    const list = el("ol", { class: "cr-lines" }, lines.map((line, i) => {
      const code = el("code");
      code.append(Course.hl(line || " ", b.lang));
      const btn = el("button", { type: "button", class: "cr-line", "aria-label": `${T("Line", "Regel")} ${i + 1}: ${line.trim() || T("(empty)", "(leeg)")}` }, el("span", { class: "cr-line-n", text: String(i + 1) }), el("pre", { class: "cr-line-code" }, code));
      btn.addEventListener("click", () => {
        if (done) return;
        const ok = right.includes(i + 1);
        if (!answered) Course.answer(lesson, key, ok, ok ? null : b.tag);
        answered = true;
        if (ok) return finish(true);
        btn.classList.add("is-wrong");
        wrong++;
        Course.fill(feedback, el("p", { class: "py-bad", text: wrong > 1 ? T("Not that line either. Read the explanation of the lesson again, or show the bug.", "Die regel ook niet. Lees de uitleg van de les nog eens, of toon de fout.") : T("Not that line. Look again.", "Niet die regel. Kijk nog eens.") }));
      });
      return el("li", null, btn);
    }));
    function finish(ok) {
      done = true;
      show.hidden = true;
      list.querySelectorAll(".cr-line").forEach((btn, i) => {
        btn.disabled = true;
        if (right.includes(i + 1)) btn.classList.add("is-right");
      });
      Course.fill(feedback,
        el("p", { class: ok ? "py-good" : "py-muted", text: ok ? T("Found it!", "Gevonden!") : T(`The bug is on line ${right.join(" and ")}.`, `De fout zit op regel ${right.join(" en ")}.`) }),
        b.explain ? el("p", null, Course.rich(b.explain)) : null,
        b.fixed ? [el("p", { class: "cr-out-label", text: T("Fixed", "Verbeterd") }), Course.code(b.fixed, null, b.lang)] : null);
    }
    show.addEventListener("click", () => {
      Course.help(lesson, key);
      if (!answered) Course.answer(lesson, key, false, b.tag);
      answered = true;
      finish(false);
    });
    return el("div", { class: "py-block py-quiz cr-bug" },
      head(T("Find the bug", "Zoek de fout"), "is-fix", b.title || T("Which line is wrong?", "Welke regel is fout?"), key),
      b.task ? el("p", null, Course.rich(b.task)) : null,
      list,
      el("div", { class: "py-actions" }, show),
      feedback);
  };

  /* ------------------------------------------------------------ put in order */
  Course.widgets.order = function (b, ctx) {
    const { lesson, key } = ctx;
    const parse = (code) => code.split("\n").filter((l) => l.trim());
    const solutions = [parse(b.code)].concat((b.also || []).map(parse));
    const lines = solutions[0];
    let order = lines.map((text, i) => ({ text, id: i }));
    for (let n = 0; n < 20 && solutions.some((s) => s.join("\n") === order.map((o) => o.text).join("\n")); n++) order = Course.shuffle(order);
    const feedback = el("div", { class: "py-quiz-feedback", "aria-live": "polite" });
    const list = el("ol", { class: "py-parsons-list py-parsons-program cr-order" });
    let answered = false;

    const move = (i, d) => {
      const j = i + d;
      if (j < 0 || j >= order.length) return;
      [order[i], order[j]] = [order[j], order[i]];
      draw(j, d);
      Course.fill(feedback);
    };
    function draw(focusIndex, d) {
      Course.fill(list, order.map((o, i) => {
        const code = el("code");
        code.append(Course.hl(o.text, b.lang));
        const up = el("button", { type: "button", class: "py-parsons-tool", "aria-label": `${T("Move up", "Omhoog")}: ${o.text.trim()}`, text: "↑", disabled: i === 0, on: { click: () => move(i, -1) } });
        const down = el("button", { type: "button", class: "py-parsons-tool", "aria-label": `${T("Move down", "Omlaag")}: ${o.text.trim()}`, text: "↓", disabled: i === order.length - 1, on: { click: () => move(i, 1) } });
        return el("li", { class: "py-parsons-line" }, el("pre", { class: "py-parsons-code" }, code), el("span", { class: "py-parsons-tools" }, up, down));
      }));
      if (focusIndex != null) {
        const row = list.children[focusIndex];
        const btn = row && row.querySelectorAll("button")[d < 0 ? 0 : 1];
        (btn && !btn.disabled ? btn : row && row.querySelector("button:not(:disabled)"))?.focus();
      }
    }
    draw();

    const check = el("button", { type: "button", class: "btn", text: T("Check", "Controleer") });
    const show = el("button", { type: "button", class: "btn btn-outline", text: T("Show the solution", "Toon de oplossing") });
    check.addEventListener("click", () => {
      const now = order.map((o) => o.text);
      const best = solutions.find((s) => s.join("\n") === now.join("\n"));
      const ok = !!best;
      if (!answered) Course.answer(lesson, key, ok, ok ? null : b.tag);
      answered = true;
      [...list.children].forEach((li, i) => li.classList.toggle("is-wrong", !ok && now[i] !== solutions[0][i]));
      Course.fill(feedback, el("p", { class: ok ? "py-good" : "py-bad", text: ok ? T("Right: this program works.", "Goed: dit programma werkt.") : T("Not yet: the lines marked in red are not in the right place.", "Nog niet: de rood gemarkeerde regels staan niet op de goede plek.") }), ok && b.explain ? el("p", null, Course.rich(b.explain)) : null);
      if (ok) {
        check.disabled = show.disabled = true;
        list.querySelectorAll("button").forEach((x) => (x.disabled = true));
      }
    });
    show.addEventListener("click", () => {
      Course.help(lesson, key);
      if (!answered) Course.answer(lesson, key, false, b.tag);
      answered = true;
      order = lines.map((text, i) => ({ text, id: i }));
      draw();
      list.querySelectorAll("button").forEach((x) => (x.disabled = true));
      check.disabled = show.disabled = true;
      Course.fill(feedback, el("p", { class: "py-muted", text: T("This is the right order.", "Dit is de goede volgorde.") }), b.explain ? el("p", null, Course.rich(b.explain)) : null);
    });
    return el("div", { class: "py-block py-parsons" },
      head(T("Put in order", "Zet op volgorde"), "", b.title || T("Put the lines in the right order", "Zet de regels in de goede volgorde"), key),
      b.task ? el("p", null, Course.rich(b.task)) : null,
      el("p", { class: "py-muted", text: T("Move the lines with the arrow buttons. The indentation is already right.", "Verplaats de regels met de pijlknoppen. Het inspringen klopt al.") }),
      list,
      el("div", { class: "py-actions" }, check, show),
      feedback);
  };

  /* ------------------------------------------------------------ exercise (in your own notebook or editor) */
  const VERDICTS = [
    ["own", T("Solved it on my own", "Zelf opgelost")],
    ["help", T("Solved it with hints or the solution", "Opgelost met hints of de uitwerking")],
    ["notyet", T("Not yet", "Nog niet")],
  ];

  Course.widgets.exercise = function (b, ctx) {
    const { lesson, key } = ctx;
    const P = Course.progress;
    const box = el("div", { class: "py-block py-exercise", id: "ex-" + b.id });
    const hintsBox = el("div", { class: "py-hints" });
    const solutionBox = el("div", { class: "py-solution" });
    const hints = b.hints || [];
    let shown = 0;
    const hintBtn = el("button", { type: "button", class: "btn btn-outline", text: hints.length ? `Hint (${hints.length})` : "Hint", hidden: !hints.length });
    hintBtn.addEventListener("click", () => {
      Course.help(lesson, key);
      hintsBox.append(el("p", { class: "py-hint" }, el("strong", { text: `Hint ${shown + 1}: ` }), Course.rich(hints[shown])));
      shown++;
      hintBtn.textContent = shown < hints.length ? T(`Next hint (${hints.length - shown} left)`, `Volgende hint (nog ${hints.length - shown})`) : T("No more hints", "Geen hints meer");
      hintBtn.disabled = shown >= hints.length;
    });
    const solBtn = el("button", { type: "button", class: "btn btn-outline", text: T("Model solution", "Uitwerking") });
    solBtn.addEventListener("click", () => {
      if (!window.confirm(T("Show the model solution? Try the hints first: you learn much more from finding it yourself.", "De uitwerking tonen? Probeer eerst de hints: je leert veel meer als je het zelf vindt."))) return;
      Course.help(lesson, key);
      solBtn.disabled = true;
      Course.fill(solutionBox, el("p", { class: "cr-out-label", text: T("One possible solution", "Een mogelijke oplossing") }), Course.code(b.solution, null, b.lang), b.explainSolution ? el("p", null, Course.rich(b.explainSolution)) : null);
    });

    const chips = el("div", { class: "py-chips", role: "group", "aria-label": T("How did it go?", "Hoe ging het?") });
    const drawChips = () => {
      const current = P.marked("v:" + key);
      Course.fill(chips, VERDICTS.map(([id, label]) => el("button", {
        type: "button", class: "py-chip", "aria-pressed": String(current === id), text: label,
        on: { click: () => {
          if (id === "help") Course.help(lesson, key);
          Course.answer(lesson, key, id !== "notyet");
          P.mark("v:" + key, id);
          box.classList.toggle("is-done", id !== "notyet");
          drawChips();
        } },
      })));
    };
    drawChips();
    box.classList.toggle("is-done", ["own", "help"].includes(P.marked("v:" + key)));

    return Course.append(box, [
      head(Course.t("where"), "is-write", b.title, key),
      el("div", { class: "py-task" }, [].concat(b.task).map((p) => el("p", null, Course.rich(p)))),
      b.starter ? el("div", { class: "py-starter" },
        el("div", { class: "py-block-head" }, el("p", { class: "cr-out-label", text: T("Start from this", "Begin hiermee") }), el("div", { class: "py-actions" }, b.tests ? playLink(`${b.starter}\n\n${b.tests}\n`, b) : null, copyButton(b.starter))),
        Course.code(b.starter, null, b.lang)) : null,
      b.tests ? el("div", { class: "py-checks" },
        el("div", { class: "py-block-head" }, el("p", { class: "cr-out-label", text: Course.t("testLabel") }), copyButton(b.tests, Course.t("testCopy"))),
        el("p", { class: "py-muted" }, Course.rich(Course.t("testHelp"))),
        Course.code(b.tests)) : null,
      el("div", { class: "py-actions" }, hintBtn, solBtn),
      hintsBox,
      solutionBox,
      b.ideas && b.ideas.length ? el("div", { class: "py-try" }, el("p", { class: "py-try-title", text: T("Take it further", "Ga verder") }), el("ul", null, b.ideas.map((x) => el("li", null, Course.rich(x))))) : null,
      el("div", { class: "py-verdict" }, el("p", { class: "cr-out-label", text: T("How did it go? (for your feedback page)", "Hoe ging het? (voor je feedbackpagina)") }), chips),
    ]);
  };
})();
