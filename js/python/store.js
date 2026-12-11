/*
 * store.js: the student's progress, kept in this browser's localStorage (the "python" part of the
 * store that all courses share: js/shared/progress.js) and in the student's progress file.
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
  const COURSE = "python"; // this course's part of the shared store (js/shared/progress.js)
  const OLD_KEY = "py-learn-v1"; // the store before all courses shared one (read once, then removed)
  const WAIT_DAYS = [0, 0, 1, 3, 7, 16]; // index = box (1..5)
  const today = () => Math.floor(Date.now() / 86400000);
  const S = Progress.storage;

  const empty = PY.progressData.empty;
  const read = () => PY.progressData.view(data);

  let data = empty();
  const slot = S.slot(COURSE);
  if (slot && slot.data && typeof slot.data === "object") data = Object.assign(empty(), slot.data);
  else {
    try {
      const old = JSON.parse(S.takeOld(OLD_KEY) || "null");
      if (old && typeof old === "object") data = Object.assign(empty(), old);
      const oldMeta = JSON.parse(S.takeOld(OLD_KEY + "-meta") || "null");
      if (oldMeta && oldMeta.name && !S.name()) S.setName(oldMeta.name);
    } catch (e) {
      data = empty();
    }
  }
  // parts of progress files that were loaded in another course while this one was closed
  S.takePending(COURSE).forEach((inc) => PY.progressData.merge(data, inc));

  let timer = null;
  function writeNow() {
    clearTimeout(timer);
    timer = null;
    const summary = PY.progressData.view(data).summary();
    S.update((st) => {
      st.courses[COURSE] = { title: { en: "Learn Python", nl: "Python leren" }, line: PY.t("pfFileSummary", summary), data, at: Date.now() };
    });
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
  const notify = () => listeners.forEach((fn) => fn());
  function changed() {
    S.update((st) => (st.dirty = true));
    save();
    notify();
  }
  // the file of all courses: it takes this course's data from here, and gives a loaded file's part
  Progress.register(COURSE, {
    flush: writeNow,
    absorb(incoming) {
      PY.progressData.merge(data, incoming);
      writeNow();
      notify();
    },
  });
  Progress.onChange(notify); // a file was saved or loaded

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

    /* progress in this browser that is not in a saved file yet (any course: it is one file) */
    dirty() {
      return S.dirty() && (!this.isEmpty() || Object.keys(S.read().courses).length > 0);
    },

    savedAt() {
      return S.savedAt();
    },

    name() {
      return S.name();
    },

    setName(name) {
      S.setName(name);
    },

    markSaved() {
      S.markSaved();
      notify();
    },

    flush: writeNow,

    reset() {
      clearTimeout(timer);
      timer = null;
      data = empty();
      S.removeSlot(COURSE);
      notify();
    },
  };
})();
