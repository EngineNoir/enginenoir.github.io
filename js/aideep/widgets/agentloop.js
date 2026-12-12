/*
 * widgets/agentloop.js: step through one run of a coding agent. The model does not run anything
 * itself: it writes a tool call, the harness runs the tool and puts the result back into the
 * context, and the model is called again with everything so far. That loop is an agent.
 *
 * The run is written out beforehand (an illustration, not a live model), with two switches:
 *   - "A tool fails once": the first test run times out; the agent has to recover.
 *   - "The agent checks its work": after an edit it runs the tests again. Without it, the agent
 *     stops after the first fix and says it is done, while one test still fails.
 * The counters show the context growing, and how many tokens the model reads in total (the whole
 * context again at every call).
 *
 *   AI.widgets.agentloop() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  alNext: { en: "Next step", nl: "Volgende stap" },
  alAll: { en: "Run to the end", nl: "Doorlopen tot het einde" },
  alFail: { en: "A tool fails once (the test run times out)", nl: "Een tool faalt één keer (de testrun loopt uit de tijd)" },
  alCheck: { en: "The agent checks its work (runs the tests after an edit)", nl: "De agent controleert zijn werk (draait de tests na een wijziging)" },
  al_user: { en: "User", nl: "Gebruiker" },
  al_model: { en: "Model", nl: "Model" },
  al_call: { en: "Tool call", nl: "Toolaanroep" },
  al_result: { en: "Tool result", nl: "Toolresultaat" },
  al_system: { en: "Harness", nl: "Harness" },
  alContext: { en: "Context now", nl: "Context nu" },
  alCalls: { en: "Model calls", nl: "Aanroepen van het model" },
  alRead: { en: "Tokens read in total", nl: "Tokens gelezen in totaal" },
  alStart: { en: "The harness starts the run with a system prompt and the tool definitions (about 1,200 tokens). Press \"Next step\".", nl: "De harness begint de run met een systeemprompt en de definities van de tools (ongeveer 1.200 tokens). Druk op \"Volgende stap\"." },
  alDoneOk: { en: "Done: all tests pass, and the agent saw them pass before it said so.", nl: "Klaar: alle tests slagen, en de agent zag ze slagen voordat hij dat zei." },
  alDoneBad: { en: "Done? The agent says so, but test_mean_empty still fails. It never ran the tests after its edit.", nl: "Klaar? De agent zegt het, maar test_mean_empty faalt nog. Hij heeft de tests na zijn wijziging nooit gedraaid." },
  alPhase_model: { en: "the model is called with the whole context", nl: "het model wordt aangeroepen met de hele context" },
  alPhase_tool: { en: "the harness runs the tool", nl: "de harness voert de tool uit" },
  alPhase_user: { en: "the task arrives", nl: "de taak komt binnen" },
  alPhase_end: { en: "the loop ends: the model answers without a tool call", nl: "de loop eindigt: het model antwoordt zonder toolaanroep" },
  alLoop: { en: "model → tool call → harness runs it → result into the context → model …", nl: "model → toolaanroep → harness voert hem uit → resultaat in de context → model …" },
});

AI.widgets.agentloop = function () {
  const s = { fail: false, check: true, i: 0 };
  const log = AI.el("ol", { class: "ad-trace", attrs: { "aria-live": "polite" } });
  const stats = AI.el("div", { class: "ai-stats" });
  const phase = AI.el("p", { class: "ad-phase" });
  const outcome = AI.el("p", { class: "ai-stat" });
  const wrap = AI.el("div", { class: "ad-trace-wrap" }, log);

  const step = (role, text, tokens) => ({ role, text: AI.L(text), tokens });
  function script() {
    const out = [step("user", { en: "The tests of the calc package fail. Please fix it.", nl: "De tests van het package calc falen. Wil je het oplossen?" }, 20)];
    out.push(step("model", { en: "Let me see which files there are.", nl: "Eerst kijken welke bestanden er zijn." }, 15), step("call", 'list_files(path="calc/")', 12), step("result", "calc/__init__.py\ncalc/ops.py\ntests/test_ops.py", 20));
    out.push(step("call", "run_tests()", 6));
    if (s.fail) {
      out.push(step("result", "Error: the test run timed out after 60 s.", 15));
      out.push(step("model", { en: "The full run timed out. I'll run only the tests of calc.", nl: "De volledige run liep uit de tijd. Ik draai alleen de tests van calc." }, 18), step("call", 'run_tests(path="tests/test_ops.py")', 12));
    }
    out.push(step("result", "12 passed, 2 failed:\n  test_divide_by_zero: expected ValueError\n  test_mean_empty: ZeroDivisionError", 45));
    out.push(step("call", 'read_file(path="calc/ops.py")', 10), step("result", "def divide(a, b):\n    return a / b\n\ndef mean(xs):\n    return sum(xs) / len(xs)", 40));
    out.push(
      step("model", { en: "divide should raise ValueError when b is 0, as the test expects.", nl: "divide moet ValueError geven als b 0 is, zoals de test verwacht." }, 22),
      step("call", 'edit_file(path="calc/ops.py",\n  old="    return a / b",\n  new="    if b == 0:\n        raise ValueError(\\"divide by zero\\")\n    return a / b")', 45),
      step("result", "Edited calc/ops.py (1 change).", 10)
    );
    if (!s.check) {
      out.push(step("model", { en: "I fixed divide in calc/ops.py. The tests should pass now.", nl: "Ik heb divide in calc/ops.py gerepareerd. De tests zouden nu moeten slagen." }, 20));
      return { steps: out, ok: false };
    }
    out.push(step("call", 'run_tests(path="tests/test_ops.py")', 12), step("result", "13 passed, 1 failed:\n  test_mean_empty: ZeroDivisionError", 25));
    out.push(
      step("model", { en: "One left: the test expects mean([]) to be 0.0.", nl: "Nog één: de test verwacht dat mean([]) 0.0 is." }, 20),
      step("call", 'edit_file(path="calc/ops.py",\n  old="    return sum(xs) / len(xs)",\n  new="    if not xs:\n        return 0.0\n    return sum(xs) / len(xs)")', 45),
      step("result", "Edited calc/ops.py (1 change).", 10),
      step("call", 'run_tests(path="tests/test_ops.py")', 12),
      step("result", "14 passed.", 5),
      step("model", { en: "Fixed both: divide now raises ValueError for b = 0, and mean([]) returns 0.0. All 14 tests pass.", nl: "Beide gerepareerd: divide geeft nu ValueError bij b = 0, en mean([]) geeft 0.0. Alle 14 tests slagen." }, 35)
    );
    return { steps: out, ok: true };
  }

  function draw() {
    const run = script();
    const shown = run.steps.slice(0, s.i);
    AI.fill(
      log,
      AI.el("li", { class: "ad-trace-item is-system" }, AI.el("span", { class: "ad-trace-role", text: AI.t("al_system") }), AI.el("span", { class: "ad-trace-text", text: AI.t("alStart") })),
      shown.map((st) => AI.el("li", { class: "ad-trace-item is-" + st.role }, AI.el("span", { class: "ad-trace-role", text: AI.t("al_" + st.role) }), AI.el("pre", { class: "ad-trace-text", text: st.text })))
    );
    // the model is called before each "model" or "call" step that follows a user message or a result
    let context = 1200;
    let calls = 0;
    let read = 0;
    shown.forEach((st, k) => {
      const prev = shown[k - 1];
      if ((st.role === "model" || st.role === "call") && (!prev || prev.role === "user" || prev.role === "result")) {
        calls += 1;
        read += context;
      }
      context += st.tokens;
    });
    AI.fill(
      stats,
      AI.el("span", null, AI.t("alContext"), " ", AI.el("strong", { text: context.toLocaleString(AI.lang) + " tokens" })),
      AI.el("span", null, AI.t("alCalls"), " ", AI.el("strong", { text: String(calls) })),
      AI.el("span", null, AI.t("alRead"), " ", AI.el("strong", { text: read.toLocaleString(AI.lang) }))
    );
    const last = shown.length > 0;
    const done = s.i >= run.steps.length;
    const next = run.steps[s.i];
    let key = "user";
    if (done) key = "end";
    else if (next.role === "result") key = "tool";
    else if (next.role !== "user") key = "model";
    phase.textContent = "▶ " + AI.t("alPhase_" + key);
    outcome.textContent = done ? AI.t(run.ok ? "alDoneOk" : "alDoneBad") : "";
    outcome.className = "ai-stat " + (done ? (run.ok ? "ad-good" : "ad-bad") : "");
    nextBtn.disabled = done;
    allBtn.disabled = done;
    if (last) wrap.scrollTop = wrap.scrollHeight;
  }

  const nextBtn = AI.button(AI.t("alNext"), () => ((s.i += 1), draw()));
  const allBtn = AI.button(AI.t("alAll"), () => ((s.i = script().steps.length), draw()), "btn-outline");
  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.toggle({ label: AI.t("alFail"), checked: s.fail, onChange: (v) => ((s.fail = v), (s.i = 0), draw()) }),
      AI.toggle({ label: AI.t("alCheck"), checked: s.check, onChange: (v) => ((s.check = v), (s.i = 0), draw()) }),
      AI.el("div", { class: "ai-actions" }, nextBtn, allBtn, AI.button(AI.t("reset"), () => ((s.i = 0), draw()), "btn-outline"))
    ),
    AI.el("p", { class: "ai-muted ai-small", text: AI.t("alLoop") }),
    phase,
    stats,
    wrap,
    outcome
  );
  draw();
  root.test = { state: s, script, draw };
  return root;
};
