/*
 * store.js: the student's progress, saved in localStorage on this device only.
 *
 *   PY.store.activity(key)               → { done, attempts, help, ... } for an exercise, Parsons puzzle or prediction
 *   PY.store.setActivity(key, patch)
 *   PY.store.answer(qid, correct, confidence)   a quiz answer: moves the question between review boxes
 *   PY.store.question(qid)               → { box, due, right, wrong, last, confidence }
 *   PY.store.isDue(qid)                  should this question come back in "Review"?
 *   PY.store.noteMisconception(tag) / PY.store.clearMisconception(tag)
 *   PY.store.draft(key) / PY.store.setDraft(key, code)     code typed in editors
 *   PY.store.mastery(lesson)             → { score 0..1, level, done, total }
 *   PY.store.snapshot() / PY.store.merge(data) / PY.store.isEmpty() / PY.store.reset()
 *   PY.store.dirty() / PY.store.savedAt() / PY.store.markSaved()   unsaved changes since the last progress file
 *   (progressfile.js turns a snapshot into a progress file and back)
 *
 * Review boxes (Leitner system): a question answered wrong goes back to box 1 and returns
 * the next day; each right answer moves it up one box and doubles the wait.
 */
window.PY = window.PY || {};

(function () {
  const KEY = "py-learn-v1";
  const WAIT_DAYS = [0, 0, 1, 3, 7, 16]; // index = box (1..5)
  const today = () => Math.floor(Date.now() / 86400000);

  function empty() {
    return { activities: {}, questions: {}, misconceptions: {}, drafts: {}, projects: {}, visited: {} };
  }

  let data = empty();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && typeof saved === "object") data = Object.assign(empty(), saved);
  } catch (e) {
    data = empty();
  }

  /* "meta": whether there are changes that aren't in a progress file yet (kept separately). */
  const META = KEY + "-meta";
  let meta = { dirty: false, savedAt: 0 };
  try {
    meta = Object.assign(meta, JSON.parse(localStorage.getItem(META) || "null"));
  } catch (e) {
    /* no meta yet */
  }
  function writeMeta() {
    try {
      localStorage.setItem(META, JSON.stringify(meta));
    } catch (e) {
      /* storage blocked */
    }
  }

  let timer = null;
  function writeNow() {
    clearTimeout(timer);
    timer = null;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      /* storage full or blocked: progress just isn't kept */
    }
  }
  function save() {
    clearTimeout(timer);
    timer = setTimeout(writeNow, 150);
  }
  // Write what is still waiting when the page is closed, reloaded or hidden.
  const flush = () => {
    if (timer) writeNow();
  };
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });

  const listeners = new Set();
  function changed() {
    if (!meta.dirty) {
      meta.dirty = true;
      writeMeta();
    }
    save();
    listeners.forEach((fn) => fn());
  }

  PY.store = {
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    activity(key) {
      return data.activities[key] || { done: false, attempts: 0 };
    },

    setActivity(key, patch) {
      data.activities[key] = Object.assign({ done: false, attempts: 0 }, data.activities[key], patch, { at: Date.now() });
      changed();
    },

    question(qid) {
      return data.questions[qid] || null;
    },

    answer(qid, correct, confidence) {
      const q = data.questions[qid] || { box: 1, right: 0, wrong: 0 };
      if (correct) {
        q.right += 1;
        // A lucky guess doesn't move a question up: it should come back soon.
        if (confidence !== "guess") q.box = Math.min(5, q.box + 1);
      } else {
        q.wrong += 1;
        q.box = 1;
      }
      q.last = correct ? "right" : "wrong";
      q.confidence = confidence || null;
      q.due = today() + WAIT_DAYS[q.box];
      q.at = Date.now();
      data.questions[qid] = q;
      changed();
      return q;
    },

    isDue(qid) {
      const q = data.questions[qid];
      return Boolean(q) && q.due <= today() && !(q.box === 5 && q.last === "right");
    },

    noteMisconception(tag) {
      if (!tag) return;
      const m = data.misconceptions[tag] || { count: 0, cleared: 0 };
      m.count += 1;
      m.at = Date.now();
      data.misconceptions[tag] = m;
      changed();
    },

    clearMisconception(tag) {
      const m = data.misconceptions[tag];
      if (!m) return;
      m.cleared = (m.cleared || 0) + 1;
      changed();
    },

    /* Misconceptions that still need attention, worst first: [{ tag, count, cleared }] */
    misconceptions() {
      return Object.entries(data.misconceptions)
        .map(([tag, m]) => ({ tag, count: m.count, cleared: m.cleared || 0, at: m.at }))
        .filter((m) => m.count > m.cleared)
        .sort((a, b) => b.count - b.cleared - (a.count - a.cleared) || b.at - a.at);
    },

    draft(key) {
      return data.drafts[key];
    },

    setDraft(key, code) {
      if (code == null) delete data.drafts[key];
      else data.drafts[key] = code;
      save();
    },

    project(id) {
      return data.projects[id] || {};
    },

    setProject(id, step, done) {
      data.projects[id] = Object.assign({}, data.projects[id], { [step]: done });
      changed();
    },

    visit(lessonId) {
      data.visited[lessonId] = Date.now();
      save();
    },

    visited(lessonId) {
      return data.visited[lessonId] || 0;
    },

    lastVisited() {
      const entries = Object.entries(data.visited).sort((a, b) => b[1] - a[1]);
      return entries.length ? entries[0][0] : null;
    },

    /* How well a lesson is mastered, from its exercises, puzzles, predictions and quiz answers. */
    mastery(lesson) {
      let total = 0;
      let earned = 0;
      let done = 0;
      let parts = 0;
      for (const block of lesson.blocks) {
        if (block.t === "exercise" || block.t === "parsons" || block.t === "predict") {
          const weight = block.t === "exercise" ? 3 : block.t === "parsons" ? 2 : 1;
          const a = this.activity(`${lesson.id}/${block.id}`);
          total += weight;
          parts += 1;
          if (a.done) {
            done += 1;
            earned += a.help ? weight * 0.6 : weight;
          }
        } else if (block.t === "quiz") {
          for (const q of block.questions) {
            const state = this.question(q.id);
            total += 1;
            parts += 1;
            if (state && state.last === "right") {
              done += 1;
              earned += state.confidence === "guess" ? 0.5 : 1;
            }
          }
        }
      }
      const score = total ? earned / total : 0;
      const level = score >= 0.8 ? 3 : score >= 0.4 ? 2 : score > 0 || this.visited(lesson.id) ? 1 : 0;
      return { score, level, done, total: parts };
    },

    /* A copy of all progress, for a progress file. */
    snapshot() {
      return JSON.parse(JSON.stringify(data));
    },

    isEmpty() {
      return !Object.keys(data.activities).length && !Object.keys(data.questions).length && !Object.keys(data.projects).length;
    },

    /*
     * Add progress from a file to the progress on this page. For every exercise, question and
     * misconception the most recent version wins, so loading an older file loses nothing.
     */
    merge(incoming) {
      const newer = (a, b) => (!a ? b : !b ? a : (b.at || 0) > (a.at || 0) ? b : a);
      for (const part of ["activities", "questions", "misconceptions"]) {
        const into = data[part];
        for (const [k, v] of Object.entries(incoming[part] || {})) if (v && typeof v === "object") into[k] = newer(into[k], v);
      }
      for (const [k, v] of Object.entries(incoming.visited || {})) if (typeof v === "number") data.visited[k] = Math.max(data.visited[k] || 0, v);
      for (const [k, v] of Object.entries(incoming.projects || {})) if (v && typeof v === "object") data.projects[k] = Object.assign({}, data.projects[k], v);
      for (const [k, v] of Object.entries(incoming.drafts || {})) if (typeof v === "string" && !(k in data.drafts)) data.drafts[k] = v;
      changed();
    },

    dirty() {
      return meta.dirty && !this.isEmpty();
    },

    savedAt() {
      return meta.savedAt;
    },

    markSaved() {
      meta = { dirty: false, savedAt: Date.now() };
      writeMeta();
      listeners.forEach((fn) => fn());
    },

    reset() {
      data = empty();
      meta = { dirty: false, savedAt: 0 };
      writeMeta();
      changed();
      meta.dirty = false;
      writeMeta();
    },
  };
})();
