/*
 * js/dutch/app.js: the Dutch practice page (dutch/practice.html).
 *
 *   tabs      Flash cards · Fill in · Rules · Word list · Feedback (the tab is kept in the address: #cards …)
 *             #rules/<article id> opens a rule; #cards/<kind> and #fill/<type> start practice of one part
 *   cards     de or het? for a random deck of nouns; the back shows the rule and all forms
 *   fill      sentences with one blank: de / het / deze / dit / die / dat
 *   words     the whole word pool, searchable
 *   feedback  what went well and what to practise (feedback.js); progress is saved to a file only
 *
 * Every load (and every "New deck" / "New sentences") draws a new random selection.
 */
(function () {
  const { el, fill, rich, button } = DU;
  const $ = (id) => document.getElementById(id);
  const CHOICES = ["de", "het", "deze", "dit", "die", "dat"];
  let answered = 0;

  /* ---------- tabs ---------- */
  const TABS = ["cards", "fill", "rules", "words", "feedback"];
  let current = "cards";
  const shown = {};

  function showTab(address, focus) {
    let [name, sub] = String(address).split("/");
    if (!TABS.includes(name)) name = "cards";
    current = name;
    for (const t of TABS) {
      const tab = $("tab-" + t);
      const on = t === name;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      $("panel-" + t).hidden = !on;
    }
    if (focus) $("tab-" + name).focus();
    history.replaceState(null, "", "#" + name);
    if (!shown[name]) {
      shown[name] = true;
      if (name === "words") words.render();
    }
    if (name === "feedback") DU.drawFeedback($("feedback-view"));
    if (sub) openPart(name, sub);
  }

  /* a link from the feedback tab: one rule, or practice of one kind of word or sentence */
  function openPart(name, sub) {
    if (name === "rules") {
      const target = document.getElementById(sub);
      if (target) {
        target.scrollIntoView({ block: "start" });
        target.focus({ preventScroll: true });
      }
    } else if (name === "cards" && [...$("cards-kind").options].some((o) => o.value === sub)) {
      $("cards-kind").value = sub;
      cards.fresh();
    } else if (name === "fill" && DU.TYPES.some((t) => t.id === sub)) {
      $("fill-types").querySelectorAll("input").forEach((x) => (x.checked = x.value === sub));
      fillin.fresh();
    }
  }

  function initTabs() {
    for (const t of TABS) {
      const tab = $("tab-" + t);
      tab.addEventListener("click", () => showTab(t));
      tab.addEventListener("keydown", (e) => {
        const i = TABS.indexOf(t);
        let next = null;
        if (e.key === "ArrowRight") next = TABS[(i + 1) % TABS.length];
        else if (e.key === "ArrowLeft") next = TABS[(i + TABS.length - 1) % TABS.length];
        else if (e.key === "Home") next = TABS[0];
        else if (e.key === "End") next = TABS[TABS.length - 1];
        if (next) {
          e.preventDefault();
          showTab(next, true);
        }
      });
    }
    showTab(location.hash.slice(1));
    window.addEventListener("hashchange", () => showTab(location.hash.slice(1)));
  }

  /* ---------- shared bits ---------- */
  const typing = (e) => /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey;

  function progress(i, n, right, wrong) {
    return el("p", { class: "du-progress" },
      el("span", { text: `${Math.min(i + 1, n)} / ${n}` }),
      el("span", { class: "du-right", text: `✓ ${right}` }),
      el("span", { class: "du-wrong", text: `✗ ${wrong}` }),
    );
  }

  function ruleBox(noun) {
    const rule = DU.ruleFor(noun);
    if (!rule) return el("p", { class: "du-rulebox" }, "No simple rule for this one: learn it together with its article. ", rich(`(When in doubt, guess **de**: about two out of three nouns are de-words.)`));
    return el("p", { class: "du-rulebox" + (rule.exception ? " is-exception" : "") },
      rule.exception ? el("strong", { text: "Exception. " }) : el("strong", { text: "Rule. " }),
      rich(rule.text),
    );
  }

  function summary(right, total, mistakes, again, fresh, describe) {
    const box = el("div", { class: "du-summary" },
      el("h2", { text: right === total ? "All right!" : `${right} of ${total} right` }),
    );
    if (mistakes.length) {
      box.append(el("p", { text: "To look at again:" }), el("ul", { class: "du-mistakes" }, mistakes.map((m) => el("li", null, describe(m)))));
      box.append(el("div", { class: "du-actions" }, button("Practise these again", () => again(mistakes)), button("New set", fresh, "btn-outline")));
    } else {
      box.append(el("div", { class: "du-actions" }, button("New set", fresh)));
    }
    return box;
  }

  /* ---------- flash cards ---------- */
  const cards = {
    deck: [], i: 0, right: 0, wrong: 0, answer: null, mistakes: [],

    fresh() {
      const kind = $("cards-kind").value;
      const kinds = kind === "time" ? ["time", "past"] : kind ? [kind] : null;
      const pool = DU.nouns.filter((n) => !kinds || kinds.includes(n.kind));
      const size = Number($("cards-size").value);
      const weight = $("cards-focus").checked ? (n) => DU.stats.weight("card:" + n.word) : null;
      this.start(DU.sample(pool, size, weight));
    },
    start(deck) {
      Object.assign(this, { deck: DU.shuffle(deck), i: 0, right: 0, wrong: 0, answer: null, mistakes: [] });
      this.render();
    },
    choose(art) {
      const n = this.deck[this.i];
      if (!n || this.answer) return;
      this.answer = art;
      const ok = art === n.art;
      ok ? this.right++ : (this.wrong++, this.mistakes.push(n));
      DU.stats.add("card:" + n.word, ok);
      const key = "card-" + ++answered; // every answer is one item in the progress record
      if (art === "?") DU.record.helped(DU.cardSkill(n), { item: key });
      DU.record.attempt(DU.cardSkill(n), ok, { item: key });
      this.render();
    },
    next() {
      if (!this.answer) return;
      this.i++;
      this.answer = null;
      this.render(true);
    },
    render(moveFocus) {
      const view = $("cards-view");
      const n = this.deck[this.i];
      if (!n) {
        fill(view, summary(this.right, this.deck.length, this.mistakes, (m) => this.start(m), () => this.fresh(),
          (m) => el("span", { lang: "nl" }, el("strong", { text: `${m.art} ${m.word}` }), ` · ${m.gloss}`)));
        if (moveFocus) view.querySelector("button")?.focus();
        return;
      }
      const card = el("div", { class: "du-card" + (this.answer ? (this.answer === n.art ? " is-right" : " is-wrong") : "") });
      if (!this.answer) {
        DU.append(card, [
          el("p", { class: "du-word", lang: "nl", text: n.word }),
          el("p", { class: "du-gloss", text: n.gloss }),
          el("div", { class: "du-choices du-choices-2" },
            button("de", () => this.choose("de"), "du-choice"),
            button("het", () => this.choose("het"), "du-choice"),
          ),
          el("button", { type: "button", class: "du-skip", text: "I don't know", on: { click: () => this.choose("?") } }),
        ]);
      } else {
        const ok = this.answer === n.art;
        DU.append(card, [
          el("p", { class: "du-verdict", text: ok ? "Right!" : this.answer === "?" ? "This one is:" : "Not quite. It is:" }),
          el("p", { class: "du-word", lang: "nl" }, el("span", { class: "du-art", text: n.art }), " " + n.word),
          el("p", { class: "du-gloss", text: n.gloss }),
          ruleBox(n),
          el("table", { class: "du-forms", lang: "nl" },
            el("tbody", null, DU.forms(n).map(([en, nl]) => el("tr", null, el("th", { lang: "en", text: en }), el("td", { text: nl })))),
          ),
          el("div", { class: "du-actions" }, button(this.i + 1 < this.deck.length ? "Next card" : "See result", () => this.next())),
        ]);
      }
      fill(view, progress(this.i, this.deck.length, this.right, this.wrong), card);
      if (moveFocus || this.answer) view.querySelector(this.answer ? ".du-actions button" : ".du-choice")?.focus();
    },
    key(e) {
      const k = e.key.toLowerCase();
      if (!this.answer && (k === "d" || k === "h")) this.choose(k === "d" ? "de" : "het");
      else if (this.answer && k === "enter" && e.target.tagName !== "BUTTON") this.next();
      else return;
      e.preventDefault();
    },
  };

  /* ---------- fill in ---------- */
  const fillin = {
    items: [], i: 0, right: 0, wrong: 0, answer: null, mistakes: [],

    initTypes() {
      const box = $("fill-types");
      for (const t of DU.TYPES) {
        box.append(el("label", { class: "du-check" },
          el("input", { type: "checkbox", value: t.id, checked: true, on: { change: (e) => this.keepOne(e.target) } }),
          " " + t.label,
        ));
      }
    },
    keepOne(input) {
      if (![...$("fill-types").querySelectorAll("input")].some((x) => x.checked)) input.checked = true;
    },
    fresh() {
      const on = new Set([...$("fill-types").querySelectorAll("input:checked")].map((x) => x.value));
      const types = DU.TYPES.filter((t) => on.has(t.id));
      const weight = $("fill-focus").checked ? (id) => DU.stats.weight(id) : null;
      const size = Number($("fill-size").value);
      const items = [];
      const seen = new Set();
      for (let tries = 0; items.length < size && tries < size * 20; tries++) {
        const type = DU.pick(types);
        const item = Object.assign(type.make(weight), { type: type.id });
        const key = item.before + "|" + item.after;
        if (seen.has(key)) continue;
        seen.add(key);
        items.push(item);
      }
      this.start(items);
    },
    start(items) {
      Object.assign(this, { items: DU.shuffle(items), i: 0, right: 0, wrong: 0, answer: null, mistakes: [] });
      this.render();
    },
    choose(word) {
      const item = this.items[this.i];
      if (!item || this.answer) return;
      this.answer = word;
      const ok = word === item.answer;
      ok ? this.right++ : (this.wrong++, this.mistakes.push(item));
      DU.stats.add(item.id, ok);
      DU.record.attempt(DU.fillSkill(item.type), ok, { item: "fill-" + ++answered });
      this.render();
    },
    next() {
      if (!this.answer) return;
      this.i++;
      this.answer = null;
      this.render(true);
    },
    sentence(item, shownWord, cls) {
      const word = item.capital ? DU.cap(shownWord) : shownWord;
      return el("p", { class: "du-sentence", lang: "nl" },
        item.before,
        el("span", { class: "du-blank " + (cls || ""), text: word || "____" }),
        item.after,
      );
    },
    render(moveFocus) {
      const view = $("fill-view");
      const item = this.items[this.i];
      if (!item) {
        fill(view, summary(this.right, this.items.length, this.mistakes, (m) => this.start(m), () => this.fresh(),
          (m) => this.sentence(m, m.answer, "is-right")));
        if (moveFocus) view.querySelector("button")?.focus();
        return;
      }
      const card = el("div", { class: "du-card du-fill" + (this.answer ? (this.answer === item.answer ? " is-right" : " is-wrong") : "") });
      if (!this.answer) {
        DU.append(card, [
          this.sentence(item, null, "is-open"),
          item.hint ? el("p", { class: "du-hint", text: "(" + item.hint + ")" }) : null,
          el("div", { class: "du-choices du-choices-6" },
            CHOICES.map((c, k) => el("button", {
              type: "button", class: "btn du-choice", lang: "nl", on: { click: () => this.choose(c) },
              attrs: { "aria-keyshortcuts": String(k + 1) },
            }, el("span", { class: "du-key", text: String(k + 1), attrs: { "aria-hidden": "true" } }), c)),
          ),
        ]);
      } else {
        const ok = this.answer === item.answer;
        DU.append(card, [
          el("p", { class: "du-verdict", text: ok ? "Right!" : `Not quite: you chose “${this.answer}”.` }),
          this.sentence(item, item.answer, ok ? "is-right" : "is-fixed"),
          item.hint ? el("p", { class: "du-hint", text: "(" + item.hint + ")" }) : null,
          el("p", { class: "du-why" }, rich(item.why)),
          item.noun && !item.plural && !ok ? ruleBox(item.noun) : null,
          el("div", { class: "du-actions" }, button(this.i + 1 < this.items.length ? "Next sentence" : "See result", () => this.next())),
        ]);
      }
      fill(view, progress(this.i, this.items.length, this.right, this.wrong), card);
      if (moveFocus || this.answer) view.querySelector(this.answer ? ".du-actions button" : ".du-choice")?.focus();
    },
    key(e) {
      const n = Number(e.key);
      if (!this.answer && n >= 1 && n <= 6) this.choose(CHOICES[n - 1]);
      else if (this.answer && e.key === "Enter" && e.target.tagName !== "BUTTON") this.next();
      else return;
      e.preventDefault();
    },
  };

  /* ---------- word list ---------- */
  const words = {
    sorted: null,
    render() {
      if (!this.sorted) {
        const unique = new Map();
        for (const n of DU.nouns) if (!unique.has(n.word + n.art)) unique.set(n.word + n.art, n);
        this.sorted = [...unique.values()].sort((a, b) => a.word.localeCompare(b.word, "nl"));
      }
      const q = $("words-search").value.trim().toLowerCase();
      const art = $("words-art").value;
      const hard = new Set(DU.stats.difficult());
      const rows = this.sorted.filter((n) =>
        (!art || (art === "hard" ? hard.has("card:" + n.word) || hard.has(n.id) : n.art === art)) &&
        (!q || n.word.toLowerCase().includes(q) || n.gloss.toLowerCase().includes(q) || (n.plural || "").toLowerCase().includes(q)),
      );
      $("words-count").textContent = `${rows.length} word${rows.length === 1 ? "" : "s"}`;
      fill($("words-body"), rows.map((n) => {
        const rule = DU.ruleFor(n);
        return el("tr", { class: n.art === "het" ? "is-het" : "is-de" },
          el("td", { lang: "nl" }, el("span", { class: "du-art", text: n.art }), " " + n.word),
          el("td", { text: n.gloss }),
          el("td", { lang: "nl", text: n.plural ? "de " + n.plural : "–" }),
          el("td", { class: "du-rule-cell" }, rule ? [rule.exception ? el("strong", { text: "Exception. " }) : null, rich(rule.text)] : "–"),
        );
      }));
    },
  };

  /* ---------- start ---------- */
  function init() {
    const de = DU.nouns.filter((n) => n.art === "de").length;
    $("du-pool").textContent =
      `The pool: ${DU.nouns.length} common nouns (${de} de-words, ${DU.nouns.length - de} het-words), ` +
      `${DU.patternCount()} sentence patterns and phrases. Every visit draws a new random set.`;

    initTabs();
    fillin.initTypes();
    $("cards-new").addEventListener("click", () => cards.fresh());
    $("fill-new").addEventListener("click", () => fillin.fresh());
    for (const id of ["cards-kind", "cards-size", "cards-focus"]) $(id).addEventListener("change", () => cards.fresh());
    for (const id of ["fill-size", "fill-focus"]) $(id).addEventListener("change", () => fillin.fresh());
    $("fill-types").addEventListener("change", () => fillin.fresh());
    $("words-search").addEventListener("input", () => words.render());
    $("words-art").addEventListener("change", () => words.render());
    $("du-progress").append(Progress.bar(DU.record, { feedbackHref: "#feedback", row: true, onLoad: () => {
      if (current === "feedback") DU.drawFeedback($("feedback-view"));
      if (shown.words) words.render();
    } }));

    document.addEventListener("keydown", (e) => {
      if (typing(e)) return;
      if (current === "cards") cards.key(e);
      else if (current === "fill") fillin.key(e);
    });

    cards.fresh();
    fillin.fresh();
  }

  init();
})();
