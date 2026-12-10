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
 *   PY.store.name() / PY.store.setName(name)   the student's name, put in the progress file for the teacher
 *   (progressfile.js turns a snapshot into a progress file and back; the reading and merging
 *    rules are in progressdata.js, which the teacher dashboard uses too)
 *
 * Review boxes (Leitner system): a question answered wrong goes back to box 1 and returns
 * the next day; each right answer moves it up one box and doubles the wait.
 */
window.PY = window.PY || {};

(function () {
  const KEY = "py-learn-v1";
  const WAIT_DAYS = [0, 0, 1, 3, 7, 16]; // index = box (1..5)
  const today = () => Math.floor(Date.now() / 86400000);

  const empty = PY.progressData.empty;
  const read = () => PY.progressData.view(data);

  let data = empty();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && typeof saved === "object") data = Object.assign(empty(), saved);
  } catch (e) {
    data = empty();
  }

  /* "meta": the student's name, and whether there are changes that aren't in a progress file yet. */
  const META = KEY + "-meta";
  let meta = { dirty: false, savedAt: 0, name: "" };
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
      return read().activity(key);
    },

    setActivity(key, patch) {
      data.activities[key] = Object.assign({ done: false, attempts: 0 }, data.activities[key], patch, { at: Date.now() });
      changed();
    },

    question(qid) {
      return read().question(qid);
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
      return read().misconceptions();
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
      return read().project(id);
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
      return read().visited(lessonId);
    },

    lastVisited() {
      const entries = Object.entries(data.visited).sort((a, b) => b[1] - a[1]);
      return entries.length ? entries[0][0] : null;
    },

    /* How well a lesson is mastered: { score 0..1, level 0..3, done, total } (see progressdata.js). */
    mastery(lesson) {
      return read().mastery(lesson);
    },

    summary() {
      return read().summary();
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
      PY.progressData.merge(data, incoming);
      changed();
    },

    dirty() {
      return meta.dirty && !this.isEmpty();
    },

    savedAt() {
      return meta.savedAt;
    },

    name() {
      return meta.name || "";
    },

    setName(name) {
      meta.name = String(name || "").trim().slice(0, 60);
      writeMeta();
    },

    markSaved() {
      meta = { dirty: false, savedAt: Date.now(), name: meta.name };
      writeMeta();
      listeners.forEach((fn) => fn());
    },

    reset() {
      data = empty();
      meta = { dirty: false, savedAt: 0, name: "" };
      writeMeta();
      changed();
      meta.dirty = false;
      writeMeta();
    },
  };
})();
