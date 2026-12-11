/*
 * js/shared/review.js: the feedback page and the progress bar of every course (needs progress.js).
 *
 *   Progress.assess(P, skills)        → [{ ...skill, items, first, help, recent, status, score, why }]
 *   Progress.reviewPage(P, opts)      → the feedback page (an element)
 *   Progress.bar(P, opts)             → a small bar: status, Save, Load, link to the feedback page
 *                                       opts: { feedbackHref, onLoad, row: true for one line }
 *
 * skills: [{ id, title, group, read: [{ label, href }], practise: { label, href }, min, stats }]
 *   title, labels: text or { en, nl }; markup `code`, **bold**
 *   min:   how many items are needed before a skill can count as "going well" (default 3)
 *   stats: give the numbers yourself instead of taking them from P ({ items, first, help, recent })
 *
 * opts of reviewPage:
 *   intro      a text under the title
 *   sections   [{ title, body: element | text, after: true }]  extra parts of a course (before the
 *              skill table, or after it with after: true)
 *   onLoad     called after a progress file was loaded (redraw the page)
 *   sums       [[number, label], …] in place of the totals at the top (answered, first time, help)
 *
 * Status of a skill, from the first attempt at every item (help counts as not right the first time):
 *   new       nothing tried yet
 *   strong    at least `min` items, ≥ 80 % right the first time, also lately, help in ≤ 25 %
 *   practise  < 50 % right the first time, or lately mostly wrong, or help in more than half
 *   almost    everything in between (also: good so far, but too few items to be sure)
 */
(function (root) {
  const Progress = root.Progress;
  const doc = root.document;
  const { L } = Progress;

  Object.assign(Progress.TEXT, {
    pageTitle: { en: "Feedback and review", nl: "Feedback en herhaling" },
    pageLead: {
      en: "What you have done, what is going well, and what to practise next: from what you did in this browser and the progress files you loaded.",
      nl: "Wat je hebt gedaan, wat goed gaat, en wat je nu het best kunt oefenen: uit wat je in deze browser hebt gedaan en de voortgangsbestanden die je laadde.",
    },
    storageNote: {
      en: "**Your progress is kept in this browser** while you use the site; nothing is sent to the website. School computers often wipe the browser, so **save your progress file** at the end: one file for all courses. Load it next time to go on, or hand it in to your teacher.",
      nl: "**Je voortgang wordt in deze browser bewaard** terwijl je de site gebruikt; er wordt niets naar de website gestuurd. Schoolcomputers wissen de browser vaak, dus **sla aan het eind je voortgangsbestand op**: één bestand voor alle cursussen. Laad het de volgende keer om verder te gaan, of lever het in bij je docent.",
    },
    sumItems: { en: "exercises answered", nl: "opgaven beantwoord" },
    sumFirst: { en: "right the first time", nl: "in één keer goed" },
    sumHelp: { en: "with a hint or solution", nl: "met een hint of uitwerking" },
    sumStrong: { en: "topics going well", nl: "onderwerpen gaan goed" },
    hStrong: { en: "Going well", nl: "Gaat goed" },
    hPractise: { en: "Needs more practice", nl: "Hier moet je nog op oefenen" },
    hAlmost: { en: "Almost there", nl: "Bijna" },
    hNext: { en: "What to work on next", nl: "Waar je nu aan kunt werken" },
    hNew: { en: "Not tried yet", nl: "Nog niet geprobeerd" },
    hAll: { en: "All topics", nl: "Alle onderwerpen" },
    hSave: { en: "Your progress file", nl: "Je voortgangsbestand" },
    noneStrong: { en: "Nothing yet: answer some exercises and come back.", nl: "Nog niets: maak wat opgaven en kom dan terug." },
    nonePractise: { en: "Nothing here: nothing you tried went badly.", nl: "Niets: wat je hebt geprobeerd, ging niet slecht." },
    emptyAll: { en: "You haven't answered any exercises yet. Start with the first topic below, or load a progress file.", nl: "Je hebt nog geen opgaven beantwoord. Begin met het eerste onderwerp hieronder, of laad een voortgangsbestand." },
    nextPractise: { en: "Practise **{title}**: {why}", nl: "Oefen **{title}**: {why}" },
    nextAlmost: { en: "Do a few more of **{title}** to make it stick.", nl: "Doe nog een paar opgaven van **{title}** zodat het blijft hangen." },
    nextNew: { en: "Start with **{title}**.", nl: "Begin met **{title}**." },
    nextDone: { en: "Everything you tried is going well. Try something harder, or a topic you haven't done yet.", nl: "Alles wat je hebt geprobeerd gaat goed. Probeer iets moeilijkers, of een onderwerp dat je nog niet hebt gedaan." },
    whyNew: { en: "not tried yet", nl: "nog niet geprobeerd" },
    whyStrong: { en: "{first} of {items} right the first time", nl: "{first} van {items} in één keer goed" },
    whyFew: { en: "{first} of {items} right so far; do a few more to be sure", nl: "{first} van {items} goed tot nu toe; doe er nog een paar om het zeker te weten" },
    whyLow: { en: "only {first} of {items} right the first time", nl: "maar {first} van {items} in één keer goed" },
    whyRecent: { en: "lately {bad} of your last {n} were not right the first time", nl: "de laatste tijd waren {bad} van je laatste {n} niet in één keer goed" },
    whyHelp: { en: "you needed a hint or the solution for {help} of {items}", nl: "je had een hint of de uitwerking nodig bij {help} van {items}" },
    st_new: { en: "not tried", nl: "niet geprobeerd" },
    st_strong: { en: "going well", nl: "gaat goed" },
    st_almost: { en: "almost", nl: "bijna" },
    st_practise: { en: "practise", nl: "oefenen" },
    colTopic: { en: "Topic", nl: "Onderwerp" },
    colStatus: { en: "Status", nl: "Status" },
    colFirst: { en: "Right the first time", nl: "In één keer goed" },
    colHelp: { en: "Help used", nl: "Hulp gebruikt" },
    readAgain: { en: "Read again", nl: "Lees opnieuw" },
    practiseLink: { en: "Practise", nl: "Oefen" },
  });
  const t = Progress.t;

  /* ---------- small DOM helpers (no HTML is ever parsed) ---------- */
  function el(tag, props, ...kids) {
    const n = doc.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k === "on") for (const [type, fn] of Object.entries(v)) n.addEventListener(type, fn);
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) n.append(kid instanceof Node ? kid : doc.createTextNode(String(kid)));
    return n;
  }
  function rich(text) {
    const frag = doc.createDocumentFragment();
    const s = L(text);
    const re = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*/g;
    let last = 0;
    let m;
    while ((m = re.exec(s))) {
      if (m.index > last) frag.append(s.slice(last, m.index));
      if (m[1] != null) frag.append(el("code", { text: m[1] }));
      else if (m[2] != null) frag.append(el("strong", null, rich(m[2])));
      else frag.append(el("em", { text: m[3] }));
      last = re.lastIndex;
    }
    if (last < s.length) frag.append(s.slice(last));
    return frag;
  }
  const plain = (text) => L(text).replace(/[`*]/g, "");

  /* ---------- assessing ---------- */
  Progress.assess = function (P, skills) {
    return skills.map((sk, order) => {
      const s = sk.stats || P.skill(sk.id) || { items: 0, first: 0, help: 0, recent: "" };
      const items = s.items || 0;
      const first = s.first || 0;
      const help = s.help || 0;
      const recent = String(s.recent || "").slice(-6);
      const min = sk.min || 3;
      const rate = items ? first / items : 0;
      const recentRate = recent.length ? recent.split("").filter((c) => c === "1").length / recent.length : rate;
      const recentBad = recent.split("").filter((c) => c === "0").length;
      const helpRate = items ? help / items : 0;
      let status;
      let why;
      if (!items) {
        status = "new";
        why = t("whyNew");
      } else if (rate < 0.5 || (recent.length >= 4 && recentRate < 0.5) || helpRate > 0.5) {
        status = "practise";
        why = rate < 0.5 ? t("whyLow", { first, items }) : recent.length >= 4 && recentRate < 0.5 ? t("whyRecent", { bad: recentBad, n: recent.length }) : t("whyHelp", { help, items });
      } else if (items >= min && rate >= 0.8 && recentRate >= 0.8 && helpRate <= 0.25) {
        status = "strong";
        why = t("whyStrong", { first, items });
      } else {
        status = "almost";
        why = items < min && rate >= 0.8 ? t("whyFew", { first, items }) : helpRate > 0.25 ? t("whyHelp", { help, items }) : t("whyStrong", { first, items });
      }
      // lower score = more urgent; topics later in the course come after earlier ones
      const score = items ? 0.6 * rate + 0.4 * recentRate - 0.3 * helpRate : 2;
      return Object.assign({}, sk, { items, first, help, rate, recent, status, why, score, order });
    });
  };

  function links(sk) {
    return el("span", { class: "pg-links" },
      (sk.read || []).map((r) => el("a", { href: r.href }, `${t("readAgain")}: `, rich(r.label))),
      sk.practise ? el("a", { class: "pg-practise", href: sk.practise.href }, rich(sk.practise.label || t("practiseLink")), " →") : null);
  }

  /* ---------- the feedback page ---------- */
  Progress.reviewPage = function (P, opts) {
    opts = opts || {};
    const stats = Progress.assess(P, opts.skills || []);
    const by = (status) => stats.filter((s) => s.status === status);
    const tot = P.totals();
    const strong = by("strong");
    const practise = by("practise").sort((a, b) => a.score - b.score);
    const almost = by("almost").sort((a, b) => a.score - b.score);
    const fresh = by("new");

    const card = (n, label) => el("div", { class: "pg-sum" }, el("span", { class: "pg-sum-n", text: String(n) }), el("span", { class: "pg-sum-label", text: label }));
    const pct = tot.items ? Math.round((tot.first / tot.items) * 100) + "%" : "–";

    // next steps: the weakest topics, then the "almost" ones, then new topics in course order
    const next = [];
    for (const s of practise) next.push(el("li", null, rich(t("nextPractise", { title: plain(s.title), why: s.why })), " ", links(s)));
    for (const s of almost) if (next.length < 4) next.push(el("li", null, rich(t("nextAlmost", { title: plain(s.title) })), " ", links(s)));
    for (const s of fresh) if (next.length < 4) next.push(el("li", null, rich(t("nextNew", { title: plain(s.title) })), " ", links(s)));
    if (!next.length) next.push(el("li", null, t("nextDone")));

    const list = (arr, cls, none) => (arr.length
      ? el("ul", { class: "pg-list " + cls }, arr.map((s) => el("li", null, el("span", { class: "pg-topic" }, rich(s.title)), s.status === "new" ? null : el("span", { class: "pg-why", text: s.why }), links(s))))
      : el("p", { class: "pg-none", text: none }));

    const meter = (s) => {
      const bar = el("span", { class: "pg-meter-fill pg-" + s.status });
      bar.style.width = `${Math.round(s.rate * 100)}%`; // a style property, not a style attribute: allowed by the CSP
      return el("span", { class: "pg-meter", role: "img", "aria-label": `${Math.round(s.rate * 100)}%` }, bar);
    };
    const table = el("div", { class: "pg-table-wrap" }, el("table", { class: "pg-table" },
      el("thead", null, el("tr", null, ["colTopic", "colStatus", "colFirst", "colHelp"].map((k) => el("th", { scope: "col", text: t(k) })))),
      el("tbody", null, stats.map((s) => el("tr", null,
        el("th", { scope: "row" }, s.read && s.read[0] ? el("a", { href: s.read[0].href }, rich(s.title)) : rich(s.title)),
        el("td", null, el("span", { class: "pg-chip pg-" + s.status, text: t("st_" + s.status) })),
        el("td", null, s.items ? [meter(s), ` ${s.first} / ${s.items}`] : "–"),
        el("td", { text: s.items ? String(s.help) : "–" }))))));

    const sections = (after) => (opts.sections || []).filter((x) => !!x.after === after).map((x) =>
      el("section", { class: "pg-section" }, el("h2", { class: "pg-h2" }, rich(x.title)), x.body instanceof Node ? x.body : el("p", null, rich(x.body))));

    return el("div", { class: "pg-review" },
      el("header", { class: "pg-head" }, el("h1", { tabindex: "-1" }, t("pageTitle")), el("p", { class: "pg-lead" }, rich(opts.intro || t("pageLead")))),
      el("div", { class: "pg-sums" },
        (opts.sums || [[tot.items, t("sumItems")], [pct, t("sumFirst")], [tot.help, t("sumHelp")]]).map(([n, label]) => card(n, L(label))),
        card(strong.length + " / " + stats.length, t("sumStrong"))),
      Progress.saveBox(P, opts),
      tot.items || (opts.sections || []).length ? null : el("p", { class: "pg-none", text: t("emptyAll") }),
      el("section", { class: "pg-section" }, el("h2", { class: "pg-h2", text: t("hNext") }), el("ol", { class: "pg-next" }, next)),
      el("section", { class: "pg-section" }, el("h2", { class: "pg-h2", text: t("hPractise") }), list(practise, "is-practise", t("nonePractise"))),
      almost.length ? el("section", { class: "pg-section" }, el("h2", { class: "pg-h2", text: t("hAlmost") }), list(almost, "is-almost", "")) : null,
      el("section", { class: "pg-section" }, el("h2", { class: "pg-h2", text: t("hStrong") }), list(strong, "is-strong", t("noneStrong"))),
      sections(false),
      el("section", { class: "pg-section" }, el("h2", { class: "pg-h2", text: t("hAll") }), table),
      fresh.length && fresh.length < stats.length ? el("section", { class: "pg-section" }, el("h2", { class: "pg-h2", text: t("hNew") }), list(fresh, "is-new", "")) : null,
      sections(true));
  };

  /* ---------- saving and loading: the box on the feedback page ---------- */
  Progress.saveBox = function (P, opts) {
    opts = opts || {};
    const id = "pg-name-" + Math.random().toString(36).slice(2, 8);
    const name = el("input", { type: "text", id, class: "pg-name", maxlength: "60", autocomplete: "name", spellcheck: "false" });
    name.value = P.name();
    name.addEventListener("input", () => P.setName(name.value));
    const status = el("p", { class: "pg-status", role: "status" });
    const update = () => showStatus(status, P);
    update();
    const box = el("section", { class: "pg-box" },
      el("h2", { class: "pg-h2", text: t("hSave") }),
      el("p", { class: "pg-note" }, rich(t("storageNote"))),
      el("label", { for: id, class: "pg-label", text: t("nameLabel") }), name,
      el("div", { class: "pg-actions" },
        el("button", { type: "button", class: "btn btn-small", text: t("save"), on: { click: () => P.save() } }),
        el("button", { type: "button", class: "btn btn-small btn-outline", text: t("load"), on: { click: () => loadInto(P, status, opts.onLoad) } }),
        el("button", { type: "button", class: "btn btn-small btn-outline", text: t("reset"), on: { click: () => {
          if (root.confirm(t("resetConfirm"))) {
            P.reset();
            opts.onLoad && opts.onLoad();
          }
        } } })),
      status);
    live(P, box, update);
    return box;
  };

  /* call fn on every change while node is in the page; stop for good once it was removed (redrawn) */
  function live(P, node, fn) {
    let shown = false;
    const off = P.onChange(() => {
      if (node.isConnected) shown = true;
      else if (shown) return off();
      fn();
    });
  }

  function showStatus(node, P) {
    node.textContent = statusText(P);
    node.classList.remove("is-ok", "is-bad");
  }

  function statusText(P) {
    if (P.dirty()) return t("unsaved");
    if (P.savedAt()) return t("savedAt", { time: new Date(P.savedAt()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) });
    return P.isEmpty() ? t("nothing") : "";
  }

  async function loadInto(P, status, onLoad) {
    const r = await P.pick();
    if (!r) return;
    if (r.ok && onLoad) onLoad();
    // after a redraw the old status line may be gone: show the message in the new one too
    const target = status.isConnected ? status : doc.querySelector(".pg-status") || status;
    target.textContent = r.message;
    target.classList.toggle("is-ok", r.ok);
    target.classList.toggle("is-bad", !r.ok);
  }

  /* ---------- the small bar in a course menu ---------- */
  Progress.bar = function (P, opts) {
    opts = opts || {};
    const status = el("span", { class: "pg-bar-status", role: "status" });
    const update = () => {
      showStatus(status, P);
      bar.classList.toggle("is-dirty", P.dirty());
    };
    const bar = el("div", { class: "pg-bar" + (opts.row ? " is-row" : "") },
      el("span", { class: "pg-bar-title", text: t("barTitle") }),
      status,
      el("span", { class: "pg-bar-actions" },
        el("button", { type: "button", class: "pg-bar-btn", text: t("save"), on: { click: () => P.save() } }),
        el("button", { type: "button", class: "pg-bar-btn", text: t("load"), on: { click: () => loadInto(P, status, opts.onLoad) } }),
        opts.feedbackHref ? el("a", { class: "pg-bar-btn pg-bar-link", href: opts.feedbackHref, text: t("feedback") }) : null));
    live(P, bar, update);
    update();
    return bar;
  };

  /* a list of things done / half done / not done, for a course's own part of the feedback page:
     items [{ label, href, state: "done" | "half" | "", note }] */
  Progress.checklist = function (items) {
    return el("ul", { class: "pg-checklist" }, items.map((x) =>
      el("li", { class: x.state ? "is-" + x.state : null },
        el("span", null, x.href ? el("a", { href: x.href }, rich(x.label)) : rich(x.label), x.note ? el("span", { class: "pg-why" }, " · ", rich(x.note)) : null))));
  };

  Progress.el = el;
  Progress.rich = rich;
})(typeof window !== "undefined" ? window : globalThis);
