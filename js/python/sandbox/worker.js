/*
 * worker.js: the JavaScript half of the Python sandbox. Runs inside a Web Worker.
 *
 * runner.js starts this worker from a tiny blob: script, so the worker inherits the page's
 * Content-Security-Policy (it may only load scripts and data from this site and the
 * Pyodide CDN). A worker has no page, no cookies and no localStorage.
 *
 * Messages from the page:  { cmd: "run", id, code, request }
 *   request = { mode: "run" | "trace" | "test", stdin: [...], interactive, files: {...}, seed, tests }
 * Messages to the page:
 *   { type: "status", text }                       loading progress
 *   { type: "ready" } / { type: "fatal", message } Python is (not) available
 *   { type: "started", id }                        the program itself starts now (the page starts its timer)
 *   { type: "out", id, kind, text }                output while the program runs (kind: out, err, prompt, echo)
 *   { type: "img", id, data }                      a matplotlib figure as base64 PNG
 *   { type: "done", id, result }                   result: the JSON text from py_sandbox.run()
 */
"use strict";

const CONFIG = self.PY_CONFIG; // { base, pyodide } set by runner.js

/* Packages a program may import that are not in the standard library. Only these are
   downloaded (from the Pyodide CDN); there is no pip/micropip in the sandbox. */
const PACKAGES = { numpy: "numpy", matplotlib: "matplotlib", mpl_toolkits: "matplotlib" };

let currentId = null;
let sandbox = null;
let pyodide = null;

const post = (message) => self.postMessage(message);

const ready = (async () => {
  post({ type: "status", text: "download" });
  importScripts(CONFIG.pyodide + "pyodide.js");
  pyodide = await self.loadPyodide({ indexURL: CONFIG.pyodide, stdout: () => {}, stderr: () => {} });

  post({ type: "status", text: "start" });
  const response = await fetch(CONFIG.base + "py_sandbox.py");
  if (!response.ok) throw new Error("Could not load py_sandbox.py");
  pyodide.FS.mkdirTree("/home/pyodide/lib");
  pyodide.FS.writeFile("/home/pyodide/lib/py_sandbox.py", await response.text());
  pyodide.runPython("import sys\nsys.path.insert(0, '/home/pyodide/lib')");
  sandbox = pyodide.pyimport("py_sandbox");
  sandbox.setup((kind, text) => {
    if (kind === "img") post({ type: "img", id: currentId, data: String(text) });
    else post({ type: "out", id: currentId, kind: String(kind), text: String(text) });
  });
  post({ type: "ready" });
})().catch((error) => {
  post({ type: "fatal", message: String((error && error.message) || error) });
  throw error;
});

async function loadPackagesFor(code) {
  const imports = JSON.parse(sandbox.imports_of(code));
  const wanted = [...new Set(imports.map((name) => PACKAGES[name]).filter(Boolean))];
  if (wanted.length) {
    post({ type: "status", text: "packages" });
    await pyodide.loadPackage(wanted, { messageCallback: () => {}, errorCallback: () => {} });
    post({ type: "ready" });
  }
}

self.onmessage = async (event) => {
  const message = event.data || {};
  if (message.cmd !== "run") return;
  await ready;
  currentId = message.id;
  let result;
  try {
    await loadPackagesFor(String(message.code));
    post({ type: "started", id: message.id });
    result = sandbox.run(String(message.code), JSON.stringify(message.request || {}));
  } catch (error) {
    result = JSON.stringify({
      status: "error",
      error: { type: "SandboxError", message: String((error && error.message) || error), line: null, traceback: "" },
      files: {},
      segments: [],
    });
  }
  post({ type: "done", id: message.id, result: String(result) });
  currentId = null;
};
