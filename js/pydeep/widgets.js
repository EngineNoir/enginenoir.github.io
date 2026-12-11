/*
 * widgets.js: the interactive blocks of "Python in depth". Nothing runs in the browser: outputs were
 * recorded with real Python by tools/pydeep-record.js (content/recorded.js).
 *
 *   DP.widgets.example(block)           code with its recorded output and a Copy button
 *   DP.widgets.predict(block, ctx)      predict the output: type it, or pick one of the options
 *   DP.widgets.quiz(block, ctx)         multiple-choice questions
 *   DP.widgets.bug(block, ctx)          click the line with the bug
 *   DP.widgets.order(block, ctx)        put the lines of a program in the right order
 *   DP.widgets.exercise(block, ctx)     a task for the notebook: test cell, hints, solution, verdict
 *
 * ctx = { lesson, key }: key identifies the question in the progress record ("<lesson>/<block id>").
 * Block formats: see the top of content/part1.js.
 */
window.DP = window.DP || {};

(function () {
  const { el } = DP;

  const head = (badge, badgeClass, title, key) =>
    el("div", { class: "py-block-head" },
      el("p", { class: "py-block-title" }, el("span", { class: "py-badge" + (badgeClass ? " " + badgeClass : ""), text: badge }), " ", title ? DP.rich(title) : null),
      key ? doneMark(key) : null);

  function doneMark(key) {
    const s = DP.state(key);
    const text = { right: "✓ right the first time", solved: "✓ solved", tried: "tried before" }[s];
    return text ? el("span", { class: "py-done-mark" + (s === "tried" ? " is-tried" : ""), text }) : null;
  }

  /* output of a recording: normal lines, then the error's last line in red */
  function outputBox(rec) {
    const pre = el("pre", { class: "py-console-out dp-out" });
    if (rec.out) pre.append(DP.normalize(rec.out) + (rec.err ? "\n" : ""));
    if (rec.err) pre.append(el("span", { class: "py-out-err", text: rec.err }));
    if (!rec.out && !rec.err) pre.append(el("span", { class: "py-out-prompt", text: "(nothing is printed)" }));
    return pre;
  }

  const copyButton = (text, label) => {
    const b = el("button", { type: "button", class: "btn btn-outline py-small", text: label || "Copy" });
    b.addEventListener("click", () => DP.copy(text, b));
    return b;
  };

  /* ------------------------------------------------------------ example */
  DP.widgets.example = function (b) {
    const rec = b.run === false ? null : DP.recording(b.code);
    return el("div", { class: "py-block dp-example" },
      el("div", { class: "py-block-head" },
        el("p", { class: "py-block-title" }, DP.rich(b.title || "Example")),
        el("div", { class: "py-actions" }, copyButton(b.code))),
      DP.code(b.code),
      b.output
        ? [el("p", { class: "dp-out-label", text: b.varies || "Output (yours may differ)" }), outputBox({ out: b.output })]
        : rec
          ? [el("p", { class: "dp-out-label", text: "Output" }), outputBox(rec)]
          : null,
      b.after ? el("p", { class: "dp-after" }, DP.rich(b.after)) : null);
  };

  /* ------------------------------------------------------------ predict */
  DP.widgets.predict = function (b, ctx) {
    const { lesson, key } = ctx;
    const rec = DP.recording(b.code);
    const real = DP.fullOutput(rec);
    const box = el("div", { class: "py-block py-predict" });
    const result = el("div", { class: "py-quiz-feedback", "aria-live": "polite" });
    let choice = null;
    let field = null;
    let answer;

    if (b.options) {
      const name = "dp-" + key.replace(/\W/g, "-");
      answer = el("div", { class: "py-options", role: "radiogroup", "aria-label": "Your prediction" },
        b.options.map((opt, i) => el("label", { class: "py-option" },
          el("input", { type: "radio", name, value: String(i), on: { change: () => { choice = i; check.disabled = false; } } }),
          el("pre", { class: "py-option-code", text: opt }))));
    } else {
      field = el("textarea", { class: "py-predict-field", rows: String(Math.max(2, real.split("\n").length)), spellcheck: "false", "aria-label": "What will it print?", placeholder: "Write what it prints, line by line" });
      field.addEventListener("input", () => (check.disabled = !field.value.trim()));
      answer = field;
    }

    const check = el("button", { type: "button", class: "btn", text: "Check", disabled: true });
    const again = el("button", { type: "button", class: "btn btn-outline", text: "Try again", hidden: true });

    check.addEventListener("click", () => {
      const given = b.options ? DP.normalize(b.options[choice]) : DP.normalize(field.value);
      const ok = given === real;
      DP.answer(lesson, key, ok, b.tag);
      check.disabled = true;
      again.hidden = false;
      if (field) field.readOnly = true;
      answer.querySelectorAll("input").forEach((input) => {
        input.disabled = true;
        const label = input.closest(".py-option");
        if (DP.normalize(b.options[+input.value]) === real) label.classList.add("is-right");
        else if (+input.value === choice) label.classList.add("is-wrong");
      });
      box.classList.toggle("is-done", ok);
      DP.fill(result,
        el("p", { class: ok ? "py-good" : "py-bad", text: ok ? "Right!" : "Not quite. Compare your prediction with what Python printed:" }),
        !ok && field ? el("div", { class: "py-compare" },
          el("div", null, el("p", { class: "dp-out-label", text: "You predicted" }), el("pre", { class: "py-console-out dp-out", text: field.value })),
          el("div", null, el("p", { class: "dp-out-label", text: "Python printed" }), outputBox(rec))) : null,
        ok || !field ? [el("p", { class: "dp-out-label", text: "Python printed" }), outputBox(rec)] : null,
        b.explain ? el("div", { class: "py-explain" }, DP.rich(b.explain)) : null);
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
      DP.fill(result);
    });

    return DP.append(box, [
      head("Predict", "", b.title || "What does this print?", key),
      DP.code(b.code),
      rec ? null : el("p", { class: "py-bad", text: "(This prediction has not been recorded yet: run tools/pydeep-record.js.)" }),
      b.task ? el("p", null, DP.rich(b.task)) : null,
      answer,
      el("div", { class: "py-actions" }, check, again),
      result,
    ]);
  };

  /* ------------------------------------------------------------ quiz */
  DP.widgets.quiz = function (b, ctx) {
    const { lesson, key } = ctx;
    const items = b.questions.map((q, qi) => {
      const qkey = `${key}/${qi}`;
      const name = "dp-" + qkey.replace(/\W/g, "-");
      const feedback = el("div", { class: "py-quiz-feedback", "aria-live": "polite" });
      let done = false;
      let answered = false;
      const show = el("button", { type: "button", class: "btn btn-outline py-small", text: "Show the answer" });
      const options = el("div", { class: "py-options", role: "radiogroup", "aria-label": DP.plain(q.q) },
        q.options.map((opt, i) => {
          const input = el("input", { type: "radio", name, value: String(i) });
          const label = el("label", { class: "py-option" }, input, el("span", { class: "py-option-letter", text: "ABCDEFG"[i] }), el("span", null, DP.rich(opt)));
          input.addEventListener("change", () => {
            if (done) return;
            const ok = i === q.answer;
            if (!answered) DP.answer(lesson, qkey, ok, ok ? null : q.tag);
            answered = true;
            label.classList.add(ok ? "is-right" : "is-wrong");
            if (ok) finish(true);
            else DP.fill(feedback, el("p", { class: "py-bad", text: "Not this one. Try another option." }), (q.why && q.why[i]) ? el("p", null, DP.rich(q.why[i])) : null);
          });
          return label;
        }));
      function finish(right) {
        done = true;
        show.hidden = true;
        options.querySelectorAll("input").forEach((inp) => (inp.disabled = true));
        options.children[q.answer].classList.add("is-right");
        DP.fill(feedback, el("p", { class: right ? "py-good" : "py-muted", text: right ? "Right!" : "The answer:" }), q.explain ? el("p", null, DP.rich(q.explain)) : null);
      }
      show.addEventListener("click", () => {
        DP.help(lesson, qkey);
        if (!answered) DP.answer(lesson, qkey, false, q.tag);
        answered = true;
        finish(false);
      });
      return el("div", { class: "py-quiz-item py-question" },
        el("p", { class: "py-quiz-number" }, `Question ${qi + 1} of ${b.questions.length} `, doneMark(qkey)),
        el("p", { class: "py-question-text" }, DP.rich(q.q)),
        q.code ? DP.code(q.code) : null,
        options,
        el("div", { class: "py-actions" }, show),
        feedback);
    });
    return el("div", { class: "py-block py-quiz" }, head("Quiz", "", b.title || "Check your understanding"), items);
  };

  /* ------------------------------------------------------------ find the bug */
  DP.widgets.bug = function (b, ctx) {
    const { lesson, key } = ctx;
    const lines = b.code.split("\n");
    const right = [].concat(b.line);
    const feedback = el("div", { class: "py-quiz-feedback", "aria-live": "polite" });
    let answered = false;
    let wrong = 0;
    let done = false;
    const show = el("button", { type: "button", class: "btn btn-outline py-small", text: "Show the bug" });
    const list = el("ol", { class: "dp-lines" }, lines.map((line, i) => {
      const code = el("code");
      code.append(window.PY && PY.highlight ? PY.highlight(line || " ") : line);
      const btn = el("button", { type: "button", class: "dp-line", "aria-label": `Line ${i + 1}: ${line.trim() || "(empty)"}` }, el("span", { class: "dp-line-n", text: String(i + 1) }), el("pre", { class: "dp-line-code" }, code));
      btn.addEventListener("click", () => {
        if (done) return;
        const ok = right.includes(i + 1);
        if (!answered) DP.answer(lesson, key, ok, ok ? null : b.tag);
        answered = true;
        if (ok) return finish(true);
        btn.classList.add("is-wrong");
        wrong++;
        DP.fill(feedback, el("p", { class: "py-bad", text: wrong > 1 ? "Not that line either. Read the explanation of the lesson again, or show the bug." : "Not that line. Look again." }));
      });
      return el("li", null, btn);
    }));
    function finish(ok) {
      done = true;
      show.hidden = true;
      list.querySelectorAll(".dp-line").forEach((btn, i) => {
        btn.disabled = true;
        if (right.includes(i + 1)) btn.classList.add("is-right");
      });
      DP.fill(feedback,
        el("p", { class: ok ? "py-good" : "py-muted", text: ok ? "Found it!" : `The bug is on line ${right.join(" and ")}.` }),
        b.explain ? el("p", null, DP.rich(b.explain)) : null,
        b.fixed ? [el("p", { class: "dp-out-label", text: "Fixed" }), DP.code(b.fixed)] : null);
    }
    show.addEventListener("click", () => {
      DP.help(lesson, key);
      if (!answered) DP.answer(lesson, key, false, b.tag);
      answered = true;
      finish(false);
    });
    return el("div", { class: "py-block py-quiz dp-bug" },
      head("Find the bug", "is-fix", b.title || "Which line is wrong?", key),
      b.task ? el("p", null, DP.rich(b.task)) : null,
      list,
      el("div", { class: "py-actions" }, show),
      feedback);
  };

  /* ------------------------------------------------------------ put in order */
  DP.widgets.order = function (b, ctx) {
    const { lesson, key } = ctx;
    const parse = (code) => code.split("\n").filter((l) => l.trim());
    const solutions = [parse(b.code)].concat((b.also || []).map(parse));
    const lines = solutions[0];
    let order = lines.map((text, i) => ({ text, id: i }));
    for (let n = 0; n < 20 && solutions.some((s) => s.join("\n") === order.map((o) => o.text).join("\n")); n++) order = DP.shuffle(order);
    const feedback = el("div", { class: "py-quiz-feedback", "aria-live": "polite" });
    const list = el("ol", { class: "py-parsons-list py-parsons-program dp-order" });
    let answered = false;

    const move = (i, d) => {
      const j = i + d;
      if (j < 0 || j >= order.length) return;
      [order[i], order[j]] = [order[j], order[i]];
      draw(j, d);
      DP.fill(feedback);
    };
    function draw(focusIndex, d) {
      DP.fill(list, order.map((o, i) => {
        const code = el("code");
        code.append(window.PY && PY.highlight ? PY.highlight(o.text) : o.text);
        const up = el("button", { type: "button", class: "py-parsons-tool", "aria-label": `Move up: ${o.text.trim()}`, text: "↑", disabled: i === 0, on: { click: () => move(i, -1) } });
        const down = el("button", { type: "button", class: "py-parsons-tool", "aria-label": `Move down: ${o.text.trim()}`, text: "↓", disabled: i === order.length - 1, on: { click: () => move(i, 1) } });
        return el("li", { class: "py-parsons-line" }, el("pre", { class: "py-parsons-code" }, code), el("span", { class: "py-parsons-tools" }, up, down));
      }));
      if (focusIndex != null) {
        const row = list.children[focusIndex];
        const btn = row && row.querySelectorAll("button")[d < 0 ? 0 : 1];
        (btn && !btn.disabled ? btn : row && row.querySelector("button:not(:disabled)"))?.focus();
      }
    }
    draw();

    const check = el("button", { type: "button", class: "btn", text: "Check" });
    const show = el("button", { type: "button", class: "btn btn-outline", text: "Show the solution" });
    check.addEventListener("click", () => {
      const now = order.map((o) => o.text);
      const best = solutions.find((s) => s.join("\n") === now.join("\n"));
      const ok = !!best;
      if (!answered) DP.answer(lesson, key, ok, ok ? null : b.tag);
      answered = true;
      [...list.children].forEach((li, i) => li.classList.toggle("is-wrong", !ok && now[i] !== solutions[0][i]));
      DP.fill(feedback, el("p", { class: ok ? "py-good" : "py-bad", text: ok ? "Right: this program works." : "Not yet: the lines marked in red are not in the right place." }), ok && b.explain ? el("p", null, DP.rich(b.explain)) : null);
      if (ok) {
        check.disabled = show.disabled = true;
        list.querySelectorAll("button").forEach((x) => (x.disabled = true));
      }
    });
    show.addEventListener("click", () => {
      DP.help(lesson, key);
      if (!answered) DP.answer(lesson, key, false, b.tag);
      answered = true;
      order = lines.map((text, i) => ({ text, id: i }));
      draw();
      list.querySelectorAll("button").forEach((x) => (x.disabled = true));
      check.disabled = show.disabled = true;
      DP.fill(feedback, el("p", { class: "py-muted", text: "This is the right order." }), b.explain ? el("p", null, DP.rich(b.explain)) : null);
    });
    return el("div", { class: "py-block py-parsons" },
      head("Put in order", "", b.title || "Put the lines in the right order", key),
      b.task ? el("p", null, DP.rich(b.task)) : null,
      el("p", { class: "py-muted", text: "Move the lines with the arrow buttons. The indentation is already right." }),
      list,
      el("div", { class: "py-actions" }, check, show),
      feedback);
  };

  /* ------------------------------------------------------------ exercise (in the notebook) */
  const VERDICTS = [
    ["own", "Solved it on my own"],
    ["help", "Solved it with hints or the solution"],
    ["notyet", "Not yet"],
  ];

  DP.widgets.exercise = function (b, ctx) {
    const { lesson, key } = ctx;
    const P = DP.progress;
    const box = el("div", { class: "py-block py-exercise", id: "ex-" + b.id });
    const hintsBox = el("div", { class: "py-hints" });
    const solutionBox = el("div", { class: "py-solution" });
    const hints = b.hints || [];
    let shown = 0;
    const hintBtn = el("button", { type: "button", class: "btn btn-outline", text: hints.length ? `Hint (${hints.length})` : "Hint", hidden: !hints.length });
    hintBtn.addEventListener("click", () => {
      DP.help(lesson, key);
      hintsBox.append(el("p", { class: "py-hint" }, el("strong", { text: `Hint ${shown + 1}: ` }), DP.rich(hints[shown])));
      shown++;
      hintBtn.textContent = shown < hints.length ? `Next hint (${hints.length - shown} left)` : "No more hints";
      hintBtn.disabled = shown >= hints.length;
    });
    const solBtn = el("button", { type: "button", class: "btn btn-outline", text: "Model solution" });
    solBtn.addEventListener("click", () => {
      if (!window.confirm("Show the model solution? Try the hints first: you learn much more from finding it yourself.")) return;
      DP.help(lesson, key);
      solBtn.disabled = true;
      DP.fill(solutionBox, el("p", { class: "dp-out-label", text: "One possible solution" }), DP.code(b.solution), b.explainSolution ? el("p", null, DP.rich(b.explainSolution)) : null);
    });

    const chips = el("div", { class: "py-chips", role: "group", "aria-label": "How did it go?" });
    const drawChips = () => {
      const current = P.marked("v:" + key);
      DP.fill(chips, VERDICTS.map(([id, label]) => el("button", {
        type: "button", class: "py-chip", "aria-pressed": String(current === id), text: label,
        on: { click: () => {
          if (id === "help") DP.help(lesson, key);
          DP.answer(lesson, key, id !== "notyet");
          P.mark("v:" + key, id);
          box.classList.toggle("is-done", id !== "notyet");
          drawChips();
        } },
      })));
    };
    drawChips();
    box.classList.toggle("is-done", ["own", "help"].includes(P.marked("v:" + key)));

    return DP.append(box, [
      head("In your notebook", "is-write", b.title, key),
      el("div", { class: "py-task" }, [].concat(b.task).map((p) => el("p", null, DP.rich(p)))),
      b.starter ? el("div", { class: "py-starter" },
        el("div", { class: "py-block-head" }, el("p", { class: "dp-out-label", text: "Start from this" }), copyButton(b.starter)),
        DP.code(b.starter)) : null,
      b.tests ? el("div", { class: "py-checks" },
        el("div", { class: "py-block-head" }, el("p", { class: "dp-out-label", text: "Test cell" }), copyButton(b.tests, "Copy the test cell")),
        el("p", { class: "py-muted" }, DP.rich("Run your code, then this cell under it. It prints `All tests passed.` when your code does what the task asks; otherwise an `AssertionError` shows which check failed.")),
        DP.code(b.tests)) : null,
      el("div", { class: "py-actions" }, hintBtn, solBtn),
      hintsBox,
      solutionBox,
      b.ideas && b.ideas.length ? el("div", { class: "py-try" }, el("p", { class: "py-try-title", text: "Take it further" }), el("ul", null, b.ideas.map((x) => el("li", null, DP.rich(x))))) : null,
      el("div", { class: "py-verdict" }, el("p", { class: "dp-out-label", text: "How did it go? (for your feedback page)" }), chips),
    ]);
  };
})();
