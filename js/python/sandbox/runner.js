/*
 * runner.js: the page's side of the Python sandbox (see worker.js and py_sandbox.py).
 *
 *   PY.runner.run(code, request, handlers) → Promise<result>
 *     request:  { mode: "run" | "trace" | "test", stdin: [...], interactive, files: {...}, seed, tests }
 *     handlers: { onOutput(kind, text), onImage(base64png), timeout (ms) }
 *     result:   { status: "ok" | "error" | "need_input" | "limit" | "timeout" | "stopped" | "unavailable", ... }
 *   PY.runner.stop()          stop the program that is running (ends the worker, starts a fresh one)
 *   PY.runner.onStatus(fn)    fn(state) with state "idle" | "loading" | "ready" | "busy" | "error"
 *   PY.runner.preload()       start downloading Python before the first run
 *
 * Programs run one after another (a queue). A program that runs longer than its timeout is
 * stopped the only way an endless loop can be stopped: the worker is thrown away.
 *
 * To host Pyodide yourself instead of using the CDN: copy the "full" Pyodide release folder
 * into this site, point PYODIDE_URL at it and change the Content-Security-Policy in
 * python/learn(_nl).html to match.
 */
window.PY = window.PY || {};

(function () {
  const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
  const DEFAULT_TIMEOUT = 10000;
  const MAX_SHOWN_OUTPUT = 200000;
  const BASE64 = /^[A-Za-z0-9+/=]+$/;

  let worker = null;
  let state = "idle";
  let nextId = 1;
  let current = null; // { id, resolve, handlers, timer, shown }
  const queue = [];
  const listeners = new Set();

  function setState(next, detail) {
    state = next;
    listeners.forEach((fn) => fn(state, detail));
  }

  function sandboxBase() {
    const script = document.querySelector('script[src*="sandbox/runner.js"]');
    return new URL(".", script ? script.src : location.href).href;
  }

  function startWorker() {
    const config = JSON.stringify({ base: sandboxBase(), pyodide: PYODIDE_URL });
    // A blob: worker inherits this page's Content-Security-Policy; a worker loaded from a
    // normal URL would only get the (missing) CSP header of that file.
    const boot = `self.PY_CONFIG = ${config};\nimportScripts(self.PY_CONFIG.base + "worker.js");\n`;
    const url = URL.createObjectURL(new Blob([boot], { type: "text/javascript" }));
    worker = new Worker(url);
    // Free the blob URL once the worker is running (revoking it at once breaks some browsers).
    let revoked = false;
    const revoke = () => {
      if (!revoked) URL.revokeObjectURL(url);
      revoked = true;
    };
    worker.onmessage = (event) => {
      revoke();
      onMessage(event);
    };
    worker.onerror = (event) => {
      revoke();
      if (state === "loading") fail((event && event.message) || "the worker could not start");
    };
    setState("loading", "download");
  }

  function fail(reason) {
    // The page only says "Python cannot start"; the real reason is in the browser console.
    console.error("Python sandbox could not start:", reason || "unknown reason");
    setState("error");
    if (worker) worker.terminate();
    worker = null;
    while (queue.length) queue.shift().resolve({ status: "unavailable" });
    if (current) finish({ status: "unavailable" });
  }

  function onMessage(event) {
    const msg = event.data;
    if (!msg || typeof msg.type !== "string") return;
    switch (msg.type) {
      case "status":
        setState("loading", String(msg.text));
        break;
      case "ready":
        setState(current ? "busy" : "ready");
        if (!current) next();
        break;
      case "fatal":
        fail(String(msg.message));
        break;
      case "started":
        if (current && msg.id === current.id) {
          setState("busy");
          current.timer = setTimeout(() => restart("timeout"), current.handlers.timeout || DEFAULT_TIMEOUT);
        }
        break;
      case "out":
        if (current && msg.id === current.id && typeof msg.text === "string") {
          if (current.shown > MAX_SHOWN_OUTPUT) return;
          current.shown += msg.text.length;
          if (current.handlers.onOutput) current.handlers.onOutput(String(msg.kind), msg.text);
        }
        break;
      case "img":
        if (current && msg.id === current.id && typeof msg.data === "string" && msg.data.length < 4e6 && BASE64.test(msg.data)) {
          if (current.handlers.onImage) current.handlers.onImage(msg.data);
        }
        break;
      case "done":
        if (current && msg.id === current.id) {
          let result;
          try {
            result = JSON.parse(msg.result);
          } catch (e) {
            result = { status: "error", error: { type: "SandboxError", message: "bad result", line: null, traceback: "" } };
          }
          finish(result);
        }
        break;
    }
  }

  function finish(result) {
    const job = current;
    current = null;
    if (!job) return;
    clearTimeout(job.timer);
    job.resolve(result);
    if (worker && state !== "loading") setState("ready");
    next();
  }

  function next() {
    if (current || !queue.length || !worker || state === "loading" || state === "error") return;
    current = queue.shift();
    current.shown = 0;
    setState("busy");
    worker.postMessage({ cmd: "run", id: current.id, code: current.code, request: current.request });
  }

  /* End the worker (the only way to stop an endless loop) and start a fresh one. */
  function restart(reason) {
    if (worker) worker.terminate();
    worker = null;
    const job = current;
    current = null;
    if (job) {
      clearTimeout(job.timer);
      job.resolve({ status: reason });
    }
    startWorker();
  }

  PY.runner = {
    get state() {
      return state;
    },

    preload() {
      if (!worker && state !== "error") startWorker();
    },

    run(code, request = {}, handlers = {}) {
      if (state === "error") return Promise.resolve({ status: "unavailable" });
      this.preload();
      return new Promise((resolve) => {
        queue.push({ id: nextId++, code: String(code), request, handlers, resolve });
        next();
      });
    },

    stop() {
      if (current) restart("stopped");
    },

    get running() {
      return Boolean(current);
    },

    onStatus(fn) {
      listeners.add(fn);
      fn(state);
      return () => listeners.delete(fn);
    },
  };
})();
