/*
 * teacher/load.js: read students' progress files into a class, in memory only.
 *
 *   PY.teacher.addFiles(files) → Promise    File objects (from a file input or a drop)
 *   PY.teacher.filesFromDrop(dataTransfer) → Promise<File[]>   also walks dropped folders
 *   PY.teacher.clear()
 *   PY.teacher.students   [{ id, name, key, files: [names], saved, data, view, summary }]
 *   PY.teacher.problems   [{ file, message }]   files that could not be read
 *   PY.teacher.fileCount  number of files read
 *   PY.teacher.onChange(fn)
 *
 * A student's name comes from the progress code (the name they typed), or else from the file
 * name (python-progress-<name>-<date>.txt). Files with the same name (ignoring capitals, accents
 * and spaces) are combined with the same rules as loading on the student page: the newest work wins.
 */
window.PY = window.PY || {};

(function () {
  const MAX_SIZE = 2e6;
  const listeners = new Set();
  // "Zoë  Kramer" and "zoe kramer" are the same student: ignore capitals, accents and extra spaces.
  const keyOf = (name) =>
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[\s_-]+/g, " ")
      .trim();

  const teacher = {
    students: [],
    problems: [],
    fileCount: 0,
    seen: new Set(), // progress codes already read (the same file twice counts once)

    onChange(fn) {
      listeners.add(fn);
    },

    clear() {
      teacher.students = [];
      teacher.problems = [];
      teacher.fileCount = 0;
      teacher.seen = new Set();
      listeners.forEach((fn) => fn());
    },

    async addFiles(files) {
      for (const file of files) {
        if (!/\.txt$/i.test(file.name) && file.type !== "text/plain") continue;
        const path = file.webkitRelativePath || file.relativePath || file.name;
        if (file.size > MAX_SIZE) {
          teacher.problems.push({ file: path, message: PY.t("pfNoCode") });
          continue;
        }
        const text = await file.text();
        const result = await PY.progressData.decode(text);
        if (result.error) {
          teacher.problems.push({ file: path, message: PY.t(result.error) });
          continue;
        }
        // the same file twice (or a copy) counts once; the code is a Learn Python one or the one of all courses
        const code = /PYP1[ZJ]-[A-Za-z0-9_-]+-[0-9a-f]{8}|ENP2[ZJ]-[a-z0-9]+-[A-Za-z0-9_-]+-[0-9a-f]{64}/.exec(text.replace(/\s+/g, ""))[0];
        if (teacher.seen.has(code)) continue;
        teacher.seen.add(code);
        teacher.fileCount += 1;
        add(result.payload, file);
      }
      for (const s of teacher.students) {
        s.view = PY.progressData.view(s.data);
        s.summary = s.view.summary();
      }
      listeners.forEach((fn) => fn());
    },

    /* The files in a drop, including everything inside dropped folders. */
    async filesFromDrop(dataTransfer) {
      const entries = [...dataTransfer.items].map((item) => (item.webkitGetAsEntry ? item.webkitGetAsEntry() : null)).filter(Boolean);
      if (!entries.length) return [...dataTransfer.files];
      const files = [];
      async function walk(entry, path) {
        if (entry.isFile) {
          const file = await new Promise((resolve, reject) => entry.file(resolve, reject));
          file.relativePath = path + file.name;
          files.push(file);
        } else if (entry.isDirectory) {
          const reader = entry.createReader();
          // readEntries gives the entries in batches: keep reading until it gives none.
          for (;;) {
            const batch = await new Promise((resolve, reject) => reader.readEntries(resolve, reject));
            if (!batch.length) break;
            for (const child of batch) await walk(child, path + entry.name + "/");
          }
        }
      }
      for (const entry of entries) await walk(entry, "");
      return files;
    },
  };

  function add(payload, file) {
    const name = payload.name || PY.progressData.nameFromFileName(file.name) || file.name.replace(/\.txt$/i, "");
    const key = keyOf(name);
    const saved = payload.saved || file.lastModified || 0;
    let student = teacher.students.find((s) => s.key === key);
    if (!student) {
      student = { id: teacher.students.length + 1, name, key, files: [], saved: 0, data: PY.progressData.empty() };
      teacher.students.push(student);
    }
    PY.progressData.merge(student.data, payload.data);
    student.files.push(file.webkitRelativePath || file.relativePath || file.name);
    if (saved > student.saved) {
      student.saved = saved;
      student.name = name; // the spelling from the newest file
    }
  }

  PY.teacher = teacher;
})();
