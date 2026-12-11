/*
 * widgets/quiz.js: questions with feedback.
 *
 *   OS.widgets.quiz({ questions, skill, key })
 *     questions: [{ q: text, options: [text, ...], answer: index, explain: text }]
 *     Multiple choice. "Check" marks every question and shows why the answer is right.
 *
 *   OS.widgets.commands({ tasks, skill, key })
 *     tasks: [{ task: text, linux: [answers], windows: [answers], macos: [answers] }]
 *     A table: for every task, type the command on each system. The first answer in each list
 *     is shown as the model answer; the others are also accepted. Spaces and capitals do not
 *     matter on Windows (PowerShell ignores capitals); on Linux and macOS capitals do matter.
 *
 * skill, key: answers are reported to OS.progress (js/os/feedback.js) as skill <skill> (the topic),
 * item <key>:<question> (fixed questions: the item is kept in the progress file).
 */
window.OS = window.OS || {};
OS.widgets = OS.widgets || {};

(function () {
  const report = (skill, item, ok) => skill && OS.progress && OS.progress.attempt(skill, ok, { item, keep: true });
  const reportHelp = (skill, item) => skill && OS.progress && OS.progress.helped(skill, { item, keep: true });

  OS.widgets.quiz = function ({ questions, skill, key }) {
    const name = OS.id("quiz");
    const items = questions.map((q, qi) => {
      const feedback = OS.el("p", { class: "os-q-feedback", attrs: { "aria-live": "polite" } });
      const options = q.options.map((text, oi) => {
        const input = OS.el("input", { type: "radio", name: `${name}-${qi}`, value: String(oi) });
        return OS.el("label", { class: "os-q-option" }, input, OS.el("span", null, OS.rich(text)));
      });
      const li = OS.el("li", { class: "os-q" }, OS.el("p", { class: "os-q-text" }, OS.rich(q.q)), OS.el("fieldset", { class: "os-q-options" }, OS.el("legend", { class: "os-sr", text: OS.L(q.q).replace(/[*`]/g, "") }), options), feedback);
      return { q, li, options, feedback };
    });
    const score = OS.el("p", { class: "os-muted", attrs: { "aria-live": "polite" } });

    function check() {
      let right = 0;
      for (const it of items) {
        const chosen = it.options.findIndex((o) => o.querySelector("input").checked);
        it.options.forEach((o, i) => {
          o.classList.toggle("is-right", chosen >= 0 && i === it.q.answer);
          o.classList.toggle("is-wrong", i === chosen && chosen !== it.q.answer);
        });
        if (chosen < 0) {
          OS.fill(it.feedback, OS.t("quizPick"));
          it.feedback.className = "os-q-feedback os-muted";
          continue;
        }
        const ok = chosen === it.q.answer;
        if (ok) right++;
        report(skill, `${key}:q${items.indexOf(it)}`, ok);
        OS.fill(it.feedback, OS.el("strong", { text: OS.t(ok ? "quizRight" : "quizWrong") + " " }), it.q.explain ? OS.rich(it.q.explain) : null);
        it.feedback.className = "os-q-feedback " + (ok ? "os-good" : "os-bad");
      }
      score.textContent = OS.t("quizScore", { n: right, total: items.length });
    }

    return OS.el("div", null, OS.el("ol", { class: "os-quiz" }, items.map((it) => it.li)), OS.el("div", { class: "os-quiz-foot" }, OS.button(OS.t("quizCheck"), check), score));
  };

  /* ---------------------------------------------------------------- commands per system */
  const normalise = (text, system) => {
    let s = String(text).trim().replace(/\s+/g, " ");
    if (system === "windows") s = s.toLowerCase().replace(/\//g, "\\");
    return s;
  };

  OS.widgets.commands = function ({ tasks, skill, key }) {
    const fields = [];
    const rows = tasks.map((t, ti) => {
      const cells = OS.SYSTEMS.map((system) => {
        const input = OS.el("input", { type: "text", attrs: { "aria-label": `${OS.L(t.task).replace(/[*`]/g, "")}: ${OS.systemName(system)}`, spellcheck: "false", autocomplete: "off", autocapitalize: "off" } });
        const answer = OS.el("span", { class: "os-cmd-answer" });
        fields.push({ input, answer, accepted: t[system], system, item: `${key}:c${ti}:${system}` });
        return OS.el("td", { dataset: { label: OS.systemName(system) } }, input, answer);
      });
      return OS.el("tr", null, OS.el("th", { attrs: { scope: "row" } }, OS.rich(t.task)), cells);
    });

    function check() {
      for (const f of fields) {
        const given = normalise(f.input.value, f.system);
        const ok = given && f.accepted.some((a) => normalise(a, f.system) === given);
        f.input.classList.toggle("is-right", Boolean(ok));
        f.input.classList.toggle("is-wrong", Boolean(given) && !ok);
        f.answer.textContent = given && !ok ? OS.t("cmdWrong") : "";
        if (given) report(skill, f.item, Boolean(ok));
      }
    }

    function show() {
      for (const f of fields) {
        reportHelp(skill, f.item);
        const others = f.accepted.slice(1);
        f.answer.textContent = f.accepted[0] + (others.length ? "   · " + OS.t("cmdAlso", { list: others.join(", ") }) : "");
      }
    }

    return OS.el(
      "div",
      null,
      OS.el(
        "div",
        { class: "os-scroll" },
        OS.el("table", { class: "os-cmd-table" }, OS.el("thead", null, OS.el("tr", null, OS.el("th", { scope: "col", text: OS.t("cmdTask") }), OS.SYSTEMS.map((s) => OS.el("th", { scope: "col", text: OS.systemName(s) })))), OS.el("tbody", null, rows))
      ),
      OS.el("div", { class: "os-quiz-foot" }, OS.button(OS.t("cmdCheck"), check), OS.button(OS.t("cmdShow"), show, "btn-outline"))
    );
  };
})();
