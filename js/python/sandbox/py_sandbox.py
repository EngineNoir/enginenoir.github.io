"""
py_sandbox.py: the Python half of the Python sandbox.

worker.js loads this file once into Pyodide (CPython compiled to WebAssembly) inside
a Web Worker, then calls run() for every program a student runs. Nothing here runs
on a server: Python only exists inside the student's own browser tab.

(The name must not start with "_": GitHub Pages leaves such files out of the published site.)

What run() does for one program:
  1. Gives the program a fresh, empty working folder (plus the practice files the page sends).
  2. Replaces input() so it reads the lines typed on the page. When the lines run out
     in "interactive" mode it stops with NeedInput, the page asks for one more line and
     simply runs the program again from the start with that extra line.
  3. Sends print() output to the page in small batches, and stops a program that prints
     far too much.
  4. Optionally records every step (sys.settrace) for the step-by-step tracer, or runs
     a list of tests for an exercise.
  5. Returns one JSON text with the result: ok / error / need_input / limit, the friendly
     error data, the files in the folder, and the steps or test results.

Safety, in layers (the real walls are the browser's, this file only adds the last one):
  - WebAssembly cannot touch the computer: no files, programs or network outside the tab.
  - The worker has no page, no cookies and no localStorage, and it inherits the page's
    Content-Security-Policy, so it can only download from this site and the Pyodide CDN.
  - The page shows everything the worker sends as plain text (never as HTML).
  - While student code runs, the modules that bridge Python to JavaScript (js, pyodide, ...)
    can't be imported. This only keeps students from wandering out of plain Python by accident.
  - Endless loops are stopped by the page: it ends the whole worker and starts a new one.
"""

import ast
import base64
import builtins
import io
import json
import os
import random
import shutil
import sys
import time
import types

STUDENT_FILE = "<code>"           # the file name students see in error messages
WORKDIR = "/home/pyodide/work"    # the program's (virtual) folder, emptied before every run
MAX_OUTPUT = 100_000              # characters of output before a program is stopped
MAX_STEPS = 1500                  # steps the tracer records before it stops
MAX_FILE = 50_000                 # characters per file sent back to the page
REPR_LIMIT = 120                  # longest value shown in the tracer

# Bridges from Python to JavaScript. Blocked while student code runs.
BLOCKED_MODULES = {"js", "pyodide", "pyodide_js", "_pyodide", "_pyodide_core", "micropip", "pyodide_http", "py_sandbox"}


# ---------------------------------------------------------------- stop signals
# BaseException, not Exception: a student's `except Exception:` must not swallow them.
class SandboxStop(BaseException):
    pass


class NeedInput(SandboxStop):
    pass


class OutputLimit(SandboxStop):
    pass


class StepLimit(SandboxStop):
    pass


# ---------------------------------------------------------------- output
class _Run:
    """Everything about the program that is running right now."""

    def __init__(self, stdin, interactive, stream):
        self.stdin = list(stdin)
        self.interactive = interactive
        self.stream = stream          # send output to the page while running?
        self.segments = []            # [kind, text]: out, err, prompt, echo
        self.printed = []             # only what print() wrote (for tests)
        self.total = 0
        self.pending = []
        self.last_flush = time.monotonic()

    def write(self, kind, text):
        if not text:
            return
        self.total += len(text)
        if self.total > MAX_OUTPUT:
            raise OutputLimit()
        if self.segments and self.segments[-1][0] == kind:
            self.segments[-1][1] += text
        else:
            self.segments.append([kind, text])
        if kind == "out":
            self.printed.append(text)
        if self.stream:
            self.pending.append((kind, text))
            if len(self.pending) > 200 or time.monotonic() - self.last_flush > 0.05:
                self.flush()

    def flush(self):
        if self.stream and self.pending and _emit is not None:
            for kind, text in _merge(self.pending):
                _emit(kind, text)
        self.pending = []
        self.last_flush = time.monotonic()


def _merge(parts):
    merged = []
    for kind, text in parts:
        if merged and merged[-1][0] == kind:
            merged[-1][1] += text
        else:
            merged.append([kind, text])
    return merged


class _Stream(io.TextIOBase):
    def __init__(self, kind):
        self.kind = kind

    def writable(self):
        return True

    def write(self, text):
        text = str(text)
        if _current is not None:
            _current.write(self.kind, text)
        return len(text)


_emit = None        # a JavaScript function (kind, text), set by setup()
_current = None     # the _Run of the program that is running
_real_input = builtins.input


def _input(prompt=""):
    prompt = str(prompt)
    if prompt:
        _current.write("prompt", prompt)
    if _current.stdin:
        line = _current.stdin.pop(0)
        _current.write("echo", line + "\n")
        return line
    if _current.interactive:
        raise NeedInput()
    raise EOFError("input() wanted another line, but there is no more input")


# ---------------------------------------------------------------- import guard
class _ImportGuard:
    active = False

    def find_spec(self, name, path=None, target=None):
        if self.active and name.split(".")[0] in BLOCKED_MODULES:
            raise ModuleNotFoundError(f"No module named '{name}' (not available in this sandbox)", name=name)
        return None


_guard = _ImportGuard()


class _Guarded:
    """Hide the bridge modules while the block runs, put them back afterwards."""

    def __enter__(self):
        self.saved = {k: v for k, v in sys.modules.items() if k.split(".")[0] in BLOCKED_MODULES}
        for k in self.saved:
            del sys.modules[k]
        _guard.active = True

    def __exit__(self, *exc):
        _guard.active = False
        sys.modules.update(self.saved)
        return False


# ---------------------------------------------------------------- files
def _reset_folder(files):
    shutil.rmtree(WORKDIR, ignore_errors=True)
    os.makedirs(WORKDIR, exist_ok=True)
    os.chdir(WORKDIR)
    for name, text in files.items():
        safe = os.path.basename(str(name))
        if safe:
            with open(safe, "w", encoding="utf-8") as f:
                f.write(str(text))


def _read_folder():
    found = {}
    try:
        names = sorted(os.listdir(WORKDIR))[:20]
    except OSError:
        return found
    for name in names:
        path = os.path.join(WORKDIR, name)
        if os.path.isfile(path):
            try:
                with open(path, encoding="utf-8") as f:
                    found[name] = f.read(MAX_FILE)
            except (OSError, UnicodeDecodeError):
                found[name] = "(binary file)"
    return found


# ---------------------------------------------------------------- matplotlib
def _uses_matplotlib(code):
    return "matplotlib" in code


def _setup_matplotlib():
    os.environ["MPLBACKEND"] = "Agg"
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    plt.show = _show_figures
    plt.close("all")


def _show_figures(*args, **kwargs):
    import matplotlib.pyplot as plt

    for number in plt.get_fignums():
        buffer = io.BytesIO()
        plt.figure(number).savefig(buffer, format="png", dpi=90, bbox_inches="tight")
        if _emit is not None:
            _emit("img", base64.b64encode(buffer.getvalue()).decode("ascii"))
    plt.close("all")


# ---------------------------------------------------------------- error details
def _error_info(error, code):
    lines = code.splitlines()
    info = {"type": type(error).__name__, "message": str(error), "line": None, "traceback": ""}

    if isinstance(error, SyntaxError) and error.filename == STUDENT_FILE:
        info["message"] = error.msg
        info["line"] = error.lineno
        text = lines[error.lineno - 1] if error.lineno and 0 < error.lineno <= len(lines) else ""
        pointer = ""
        if error.offset and text:
            pointer = "\n    " + " " * max(0, error.offset - 1) + "^"
        info["traceback"] = f'  File "{STUDENT_FILE}", line {error.lineno}\n    {text.strip()}{pointer}\n{info["type"]}: {error.msg}'
        return info

    frames = []
    tb = error.__traceback__
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == STUDENT_FILE:
            frames.append((tb.tb_lineno, tb.tb_frame.f_code.co_name))
        tb = tb.tb_next
    parts = ["Traceback (most recent call last):"]
    for lineno, name in frames:
        where = "<module>" if name == "<module>" else name
        parts.append(f'  File "{STUDENT_FILE}", line {lineno}, in {where}')
        if 0 < lineno <= len(lines):
            parts.append("    " + lines[lineno - 1].strip())
    parts.append(f"{info['type']}: {info['message']}" if info["message"] else info["type"])
    info["traceback"] = "\n".join(parts)
    if frames:
        info["line"] = frames[-1][0]
    return info


# ---------------------------------------------------------------- tracer
_HIDDEN_NAMES = {"__builtins__", "__name__", "__doc__", "__package__", "__loader__", "__spec__", "__file__", "__cached__", "__annotations__"}


def _short(text):
    return text if len(text) <= REPR_LIMIT else text[: REPR_LIMIT - 1] + "…"


def _show_value(value):
    """(text, type name) for a value in the tracer's variable table."""
    if isinstance(value, types.FunctionType):
        params = ", ".join(value.__code__.co_varnames[: value.__code__.co_argcount])
        return f"function {value.__name__}({params})", "function"
    if isinstance(value, type):
        return f"class {value.__name__}", "class"
    if isinstance(value, types.ModuleType):
        return f"module {value.__name__}", "module"
    if isinstance(value, io.IOBase):
        return f"open file {getattr(value, 'name', '')!r}", "file"
    cls = type(value)
    if cls.__module__ == "__main__" and hasattr(value, "__dict__"):
        inner = ", ".join(f"{k}={_safe_repr(v)}" for k, v in vars(value).items())
        return _short(f"{cls.__name__}({inner})"), cls.__name__
    return _short(_safe_repr(value)), cls.__name__


def _safe_repr(value):
    try:
        return _short(repr(value))
    except Exception:
        return "?"


def _variables(frame, module_level):
    source = frame.f_globals if module_level else frame.f_locals
    result = []
    for name, value in list(source.items()):
        if name in _HIDDEN_NAMES or name.startswith("__"):
            continue
        if module_level and isinstance(value, types.ModuleType) and name in ("sys",):
            continue
        text, kind = _show_value(value)
        result.append([name, text, kind])
    return result


class _Tracer:
    def __init__(self, run):
        self.run = run
        self.steps = []

    def __call__(self, frame, event, arg):
        if frame.f_code.co_filename != STUDENT_FILE:
            return None
        if event == "exception" and issubclass(arg[0], SandboxStop):
            return self
        if event in ("line", "return", "exception") and frame.f_lineno:
            self.record(frame, event, arg)
        return self

    def record(self, frame, event, arg):
        if len(self.steps) >= MAX_STEPS:
            raise StepLimit()
        stack = []
        f = frame
        while f is not None and f.f_code.co_filename == STUDENT_FILE:
            module_level = f.f_code.co_name == "<module>"
            stack.append({
                "name": "<module>" if module_level else f.f_code.co_name,
                "line": f.f_lineno,
                "vars": _variables(f, module_level),
            })
            f = f.f_back
        stack.reverse()  # outermost first
        step = {"line": frame.f_lineno, "event": event, "stack": stack, "out": self.run.total}
        if event == "return" and frame.f_code.co_name != "<module>":
            step["value"] = _show_value(arg)[0]
        if event == "exception":
            step["error"] = f"{arg[0].__name__}: {arg[1]}"
        self.steps.append(step)


# ---------------------------------------------------------------- tests
def _norm_output(text):
    lines = [line.rstrip() for line in str(text).replace("\r\n", "\n").split("\n")]
    while lines and not lines[-1]:
        lines.pop()
    return "\n".join(lines)


def _exec_fresh(compiled, stdin, interactive=False):
    """Run the student's program in a fresh namespace. Returns (namespace, run, error)."""
    global _current
    run = _Run(stdin, interactive, stream=False)
    namespace = {"__name__": "__main__", "__builtins__": builtins}
    previous = _current
    _current = run
    error = None
    try:
        exec(compiled, namespace)
    except SystemExit:
        pass
    except SandboxStop as stop:
        error = stop
    except Exception as e:
        error = e
    finally:
        _current = previous
    return namespace, run, error


def _test_static(tree, test):
    """Checks on the code itself: which constructs it uses."""
    found = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.For):
            found.add("for")
        elif isinstance(node, ast.While):
            found.add("while")
        elif isinstance(node, ast.If):
            found.add("if")
        elif isinstance(node, ast.ListComp):
            found.add("listcomp")
        elif isinstance(node, ast.With):
            found.add("with")
        elif isinstance(node, ast.Try):
            found.add("try")
        elif isinstance(node, ast.JoinedStr):
            found.add("fstring")
        elif isinstance(node, ast.Return):
            found.add("return")
        elif isinstance(node, ast.Break):
            found.add("break")
        elif isinstance(node, ast.FunctionDef):
            found.add("def")
            found.add("def:" + node.name)
        elif isinstance(node, ast.ClassDef):
            found.add("class")
            found.add("class:" + node.name)
        elif isinstance(node, ast.Call):
            func = node.func
            if isinstance(func, ast.Name):
                found.add("call:" + func.id)
            elif isinstance(func, ast.Attribute):
                found.add("call:." + func.attr)
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            names = [a.name for a in node.names] if isinstance(node, ast.Import) else [node.module or ""]
            for n in names:
                found.add("import:" + n.split(".")[0])
    missing = [r for r in test.get("require", []) if r not in found]
    forbidden = [f for f in test.get("forbid", []) if f in found]
    return {"ok": not missing and not forbidden, "missing": missing, "forbidden": forbidden}


def _test_source(code, test):
    """Checks on the text of the code (regular expressions, one line at a time with ^ and $)."""
    import re

    missing = [p for p in test.get("must", []) if not re.search(p, code, re.M)]
    forbidden = [p for p in test.get("must_not", []) if re.search(p, code, re.M)]
    return {"ok": not missing and not forbidden}


def _run_test(code, compiled, tree, test):
    global _current
    kind = test.get("type")
    if kind == "static":
        return _test_static(tree, test)
    if kind == "source":
        return _test_source(code, test)

    namespace, run, error = _exec_fresh(compiled, test.get("stdin", []))
    result = {"ok": False, "output": "".join(text for _, text in run.segments)[-2000:]}
    if error is not None:
        if isinstance(error, OutputLimit):
            result["error"] = {"type": "OutputLimit", "message": "", "line": None, "traceback": ""}
        else:
            result["error"] = _error_info(error, code)
        return result

    if kind == "io":
        got = _norm_output("".join(run.printed))
        if "expect" in test:
            expected = _norm_output(test["expect"])
            result["ok"] = got == expected
            result["expected"] = expected
        else:
            needles = test.get("contains", [])
            haystack = got.lower() if test.get("ignore_case") else got
            missing = [n for n in needles if (n.lower() if test.get("ignore_case") else n) not in haystack]
            result["ok"] = not missing
            result["missing"] = missing
        result["got"] = got
        return result

    if kind == "call":
        call = test["call"]
        name = call.split("(")[0].strip()
        if not callable(namespace.get(name.split(".")[0])):
            result["missing_name"] = name.split(".")[0]
            return result
        call_run = _Run(test.get("call_stdin", []), False, stream=False)
        previous = _current
        _current = call_run
        try:
            value = eval(call, namespace)
        except SandboxStop as stop:
            result["error"] = {"type": type(stop).__name__, "message": "", "line": None, "traceback": ""}
            return result
        except Exception as e:
            result["error"] = _error_info(e, code)
            return result
        finally:
            _current = previous
        expected = eval(test["expect"], {})
        result["ok"] = value == expected and type(value) is type(expected) or (
            isinstance(expected, float) and isinstance(value, (int, float)) and abs(value - expected) < 1e-9
        )
        result["expected"] = repr(expected)
        result["got"] = repr(value)
        result["printed"] = _norm_output("".join(call_run.printed))[-500:]
        if value is None and result["printed"] and expected is not None:
            result["hint"] = "print-not-return"
        elif not result["ok"] and type(value) is not type(expected) and value is not None:
            result["hint"] = "wrong-type"
        return result

    if kind == "expr":
        try:
            value = eval(test["expr"], namespace)
        except Exception as e:
            result["error"] = {"type": type(e).__name__, "message": str(e), "line": None, "traceback": ""}
            return result
        result["ok"] = bool(value)
        if test.get("show"):
            try:
                result["got"] = repr(eval(test["show"], namespace))
            except Exception:
                result["got"] = "?"
        return result

    return {"ok": False, "error": {"type": "TestError", "message": f"unknown test type {kind!r}", "line": None, "traceback": ""}}


# ---------------------------------------------------------------- run
def setup(emit):
    """Called once by worker.js. emit(kind, text) sends output to the page."""
    global _emit
    _emit = emit
    sys.meta_path.insert(0, _guard)
    sys.stdout = _Stream("out")
    sys.stderr = _Stream("err")
    os.environ["MPLBACKEND"] = "Agg"
    os.makedirs(WORKDIR, exist_ok=True)


def imports_of(code):
    """The top-level module names a program imports (to load numpy/matplotlib on demand)."""
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return "[]"
    names = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            names.update(a.name.split(".")[0] for a in node.names)
        elif isinstance(node, ast.ImportFrom) and node.module and node.level == 0:
            names.add(node.module.split(".")[0])
    return json.dumps(sorted(names))


def run(code, request_json):
    """Run one program. request: mode (run/trace/test), stdin, files, seed, interactive, tests."""
    global _current
    request = json.loads(request_json)
    mode = request.get("mode", "run")
    result = {"status": "ok", "error": None, "files": {}, "segments": []}

    _reset_folder(request.get("files", {}))
    random.seed(request.get("seed", 0))
    builtins.input = _input

    if _uses_matplotlib(code):
        try:
            _setup_matplotlib()
        except Exception:
            pass

    last_line = None
    try:
        compiled = compile(code, STUDENT_FILE, "exec")
        tree = ast.parse(code)
        if mode == "run" and tree.body and isinstance(tree.body[-1], ast.Expr):
            # Like Jupyter: show the value of the last line when it is an expression.
            body = ast.Module(body=tree.body[:-1], type_ignores=[])
            compiled = compile(body, STUDENT_FILE, "exec")
            last_line = compile(ast.Expression(tree.body[-1].value), STUDENT_FILE, "eval")
    except SyntaxError as e:
        result["status"] = "error"
        result["error"] = _error_info(e, code)
        builtins.input = _real_input
        return json.dumps(result)

    if mode == "test":
        tests = []
        with _Guarded():
            for test in request.get("tests", []):
                try:
                    tests.append(_run_test(code, compiled, tree, test))
                except SandboxStop as stop:
                    tests.append({"ok": False, "error": {"type": type(stop).__name__, "message": "", "line": None, "traceback": ""}})
                _reset_folder(request.get("files", {}))
        builtins.input = _real_input
        result["tests"] = tests
        result["status"] = "ok"
        return json.dumps(result)

    run_state = _Run(request.get("stdin", []), request.get("interactive", False), stream=(mode == "run"))
    _current = run_state
    tracer = _Tracer(run_state) if mode == "trace" else None
    namespace = {"__name__": "__main__", "__builtins__": builtins}
    try:
        with _Guarded():
            if tracer:
                sys.settrace(tracer)
            try:
                exec(compiled, namespace)
                if last_line is not None:
                    value = eval(last_line, namespace)
                    if value is not None:
                        run_state.write("value", repr(value)[:MAX_FILE])
                        run_state.write("value", "\n")
            finally:
                sys.settrace(None)
            if _uses_matplotlib(code) and "matplotlib.pyplot" in sys.modules:
                _show_figures()
    except SystemExit:
        pass
    except NeedInput:
        result["status"] = "need_input"
    except OutputLimit:
        result["status"] = "limit"
        result["limit"] = "output"
    except StepLimit:
        result["status"] = "limit"
        result["limit"] = "steps"
    except BaseException as e:  # noqa: B036 - everything the student's code raised
        result["status"] = "error"
        result["error"] = _error_info(e, code)
    finally:
        run_state.flush()
        _current = None
        builtins.input = _real_input

    result["files"] = _read_folder()
    if mode != "run":
        result["segments"] = run_state.segments
    if tracer:
        result["steps"] = tracer.steps
    return json.dumps(result)
