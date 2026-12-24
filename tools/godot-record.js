#!/usr/bin/env node
/*
 * godot-record.js: runs the scripts of "Godot in depth" in the real engine, records what they print,
 * plays the finished level, and checks the content.
 *
 *   GODOT=/path/to/godot node tools/godot-record.js     (or have `godot` 4.8 in your PATH)
 *
 *   1. Runs every example and prediction for `frames` frames, without a window. An error from Godot is
 *      a problem, except with fails: true. run: false: only checks that Godot accepts the script.
 *   2. "Find the bug": the script is accepted (kind: "error": refused), and accepted once repaired.
 *      run: true: both are run, and the repaired one must print something else, without errors.
 *   3. Builds the level of lesson 3 from the scripts with a `file`, and plays it (godot-tests/play.gd).
 *   4. Runs the tests in tools/godot-tests/<lesson>.<block>.gd on the scripts and solutions of the lessons.
 *      Every test also has to fail on the broken versions in its "# breaks:" lines (see kit.gd).
 *   5. Compares the labs with the engine: the jump in play.gd, the rest in godot-tests/labs.gd.
 *   6. Writes js/godot/content/recorded.js, and checks ids, options, tags, links, figures, labs, sources.
 *
 * Shaders and tests with "# render" need a screen: they run on an invisible one (Xvfb, Linux). Without
 * it they are skipped, and the last line says so.
 *
 * What it can't check: steps in the editor, and whether something looks or feels good.
 * Problems are listed at the end and make it exit with code 1.
 */
"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const { spawn, spawnSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const COURSE = path.join(ROOT, "js", "godot");
const CONTENT = path.join(COURSE, "content");
const TESTS = path.join(__dirname, "godot-tests");
const GODOT = process.env.GODOT || "godot";
const VERSION = "4.8.";
const XVFB = spawnSync("sh", ["-c", "command -v Xvfb"]).status === 0;

const problems = [];
const say = (where, message) => problems.push(`${where}: ${message}`);

/* the same functions as Course.recordKey and Course.normalize in js/course/core.js */
function recordKey(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return hash.toString(36) + "-" + text.length.toString(36);
}
const normalize = (text) => String(text ?? "").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").replace(/^\n+|\n+$/g, "");

const context = { Course: { lessons: [] }, sources: {} };
context.window = context;
context.Cite = { add: (s) => Object.assign(context.sources, s), wrap: (f) => f };
vm.createContext(context);
const PARTS = fs.readdirSync(CONTENT).filter((f) => /^part\d+\.js$/.test(f)).sort();
for (const file of ["content/parts.js", ...PARTS.map((f) => "content/" + f), "content/projects.js", "sources.js", "labs.js"]) vm.runInContext(fs.readFileSync(path.join(COURSE, file), "utf8"), context, { filename: file });
const { Course, sources, GDLab } = context;

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "godot-record-"));

/* one invisible screen for the whole run; Xvfb writes the number it has chosen to file descriptor 3 */
let screen = null;
function display() {
  screen ??= new Promise((resolve, reject) => {
    const child = spawn("Xvfb", ["-displayfd", "3", "-screen", "0", "1280x1024x24", "-nolisten", "tcp"], { stdio: ["ignore", "ignore", "ignore", "pipe"] });
    process.on("exit", () => child.kill());
    let number = "";
    child.stdio[3].on("data", (d) => { number += d; if (number.endsWith("\n")) resolve(":" + number.trim()); });
    child.on("error", reject);
    child.on("close", () => reject(new Error("Xvfb stopped")));
  });
  return screen;
}

/* starts Godot without a window; HOME points to the temporary folder, so your own settings stay untouched */
async function godot(args, render) {
  const DISPLAY = render ? await display() : "";
  return new Promise((resolve) => {
    const env = { ...process.env, HOME: TMP, XDG_DATA_HOME: TMP, XDG_CONFIG_HOME: TMP, XDG_CACHE_HOME: TMP };
    // XDG_RUNTIME_DIR stays: the graphics driver needs it
    const child = render
      ? spawn(GODOT, ["--no-header", "--display-driver", "x11", "--rendering-method", "gl_compatibility", "--audio-driver", "Dummy", ...args], { env: { ...env, DISPLAY } })
      : spawn(GODOT, ["--headless", "--no-header", ...args], { env });
    let out = "";
    let err = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    const timer = setTimeout(() => { err += "stopped after 30 seconds"; child.kill("SIGKILL"); }, 30000);
    child.on("error", (e) => { clearTimeout(timer); resolve({ out, err: String(e), status: -1 }); });
    child.on("close", (status) => { clearTimeout(timer); resolve({ out, err: err.replace(/^WARNING: Could not set V-Sync[^\n]*\n[^\n]*\n/m, ""), status }); });
  });
}

/* a few at a time: running everything at once would make the computer slow */
const LIMIT = Math.max(2, Math.min(12, os.cpus().length - 4));
let busy = 0;
const waiting = [];
async function limited(job) {
  if (busy >= LIMIT) await new Promise((r) => waiting.push(r));
  busy++;
  try { return await job(); } finally { busy--; if (waiting.length) waiting.shift()(); }
}

const ACTIONS = ["move_left", "move_right", "move_up", "move_down", "move_forward", "move_back", "jump", "pause"].map((a) => `${a}={"deadzone": 0.2, "events": []}`).join("\n");
let projects = 0;
function project(files) {
  const dir = path.join(TMP, "p" + ++projects);
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, "project.godot"), `config_version=5\n[application]\nconfig/name="p${projects}"\nrun/main_scene="res://main.tscn"\n[autoload]\n${files["game.gd"] ? 'Game="*res://game.gd"' : ""}\n[input]\n${ACTIONS}\n[layer_names]\n2d_physics/layer_1="world"\n`);
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), text);
  return dir;
}

/* Godot finds the scripts with a class_name while importing a project. That takes long, and the result only depends
   on which file has which class, so it is done once for each combination and then copied. */
const classLists = new Map();
async function classes(dir) {
  const list = fs.readdirSync(dir).filter((f) => f.endsWith(".gd")).sort().map((f) => {
    const code = fs.readFileSync(path.join(dir, f), "utf8");
    return [f, classOf(code), extendsOf(code)];
  }).filter((c) => c[1]);
  const key = JSON.stringify(list);
  const cache = ".godot/global_script_class_cache.cfg";
  if (!list.length) return;
  if (!classLists.has(key)) classLists.set(key, (async () => {
    await godot(["--path", dir, "--import"]);
    return fs.readFileSync(path.join(dir, cache));
  })());
  const found = await classLists.get(key);
  fs.mkdirSync(path.join(dir, ".godot"), { recursive: true });
  fs.writeFileSync(path.join(dir, cache), found);
}

const extendsOf = (code) => (/^extends (\w+)/m.exec(code) || [])[1] || "Node";
/* a scene with the script on every node of `tree` ("Level/Player") */
function scene(tree, type, script) {
  const nodes = tree.map((p) => {
    const parts = p.split("/");
    const parent = parts.length === 1 ? "" : ` parent="${parts.slice(1, -1).join("/") || "."}"`;
    return `[node name="${parts[parts.length - 1]}" type="${type}"${parent}]\nscript = ExtResource("1")\n`;
  });
  return `[gd_scene format=3]\n[ext_resource type="Script" path="res://${script}" id="1"]\n${nodes.join("")}`;
}
/* extra children of the main node: ["Timer:Timer", "HUD:CanvasLayer", "HUD/Score:Label", "%Continue:Button" (a unique name)] */
const children = (list) => (list || []).map((c) => {
  const [p, type] = c.replace("%", "").split(":");
  const parts = p.split("/");
  return `[node name="${parts[parts.length - 1]}" type="${type}" parent="${parts.slice(0, -1).join("/") || "."}"]\n${c.includes("%") ? "unique_name_in_owner = true\n" : ""}`;
}).join("");

/* the files a script of this lesson can use: the newest version, up to this lesson, of every script with a `file`,
   and a small scene for each (coin.gd → coin.tscn, with the children of `with`) */
const classOf = (code) => (/^class_name (\w+)/m.exec(code) || [])[1];
function filesUpTo(lessonId, own) {
  const files = {};
  for (const l of Course.lessons) {
    for (const b of l.blocks) if (b.t === "code" && b.file) {
      files[b.file] = b.code + "\n";
      if (b.file.endsWith(".gd")) files[b.file.replace(/\.gd$/, ".tscn")] = scene(["Root"], extendsOf(b.code), b.file) + children(b.with);
    }
    if (l.id === lessonId) break;
  }
  // a class can only have one script: leave out the file that `own` is a new version of
  const name = own && classOf(own);
  if (name) for (const f of Object.keys(files)) if (f.endsWith(".gd") && classOf(files[f]) === name) { delete files[f]; delete files[f.replace(/\.gd$/, ".tscn")]; }
  return files;
}
/* does this code use other scripts of the course? */
const needsFiles = (code, files) => /res:\/\//.test(code) || /\bGame\./.test(code) || Object.entries(files).some(([f, c]) => f.endsWith(".gd") && classOf(c) && new RegExp(`\\b${classOf(c)}\\b`).test(code));

async function prepare(code, lessonId, extra) {
  const others = filesUpTo(lessonId, code);
  const uses = needsFiles(code, others);
  const dir = project({ ...(uses ? others : {}), "script.gd": code + "\n", ...extra });
  await classes(dir);
  return dir;
}

/* the message of a runtime error, as the Debugger shows it, with the line in the script */
const shortError = (err) => [...err.matchAll(/^SCRIPT ERROR: (.*)\n\s+at: (\w+) \(res:\/\/script\.gd:(\d+)\)/gm)].map((m) => `${m[1]}\n    in ${m[2]}, line ${m[3]}`).join("\n");

async function run(where, b, lessonId, code = b.code, mayFail = b.fails) {
  const type = extendsOf(code);
  const dir = await prepare(code, lessonId, { "main.tscn": scene(b.tree || ["Main"], type, "script.gd") + children(b.with) });
  const r = await godot(["--path", dir, "--fixed-fps", String(b.fps || 60), "--quit-after", String(b.frames || 2)]);
  const err = mayFail ? shortError(r.err) : "";
  if (!mayFail && (r.err || r.status !== 0)) say(where, `Godot says (status ${r.status})\n${r.err.replace(/^/gm, "    ")}`);
  if (b.fails && mayFail && !err) say(where, `an error was expected, but Godot says\n${r.err || "nothing"}`);
  return { out: normalize(r.out), err };
}

async function accepts(code, lessonId, lang) {
  if (lang === "gdshader") {
    if (!XVFB) { skipped++; return { ok: null }; }
    const dir = project({ "script.gd": 'extends ColorRect\n\nfunc _ready() -> void:\n\tvar shader := Shader.new()\n\tshader.code = FileAccess.get_file_as_string("res://code.txt")\n\tmaterial = ShaderMaterial.new()\n\tmaterial.shader = shader\n', "code.txt": code, "main.tscn": scene(["Main"], "ColorRect", "script.gd") });
    const r = await godot(["--path", dir, "--quit-after", "4"], true);
    return { ok: r.status === 0 && !r.err, err: r.err };
  }
  // loaded from a running game, not with --check-only: that doesn't know autoloads such as Game
  const dir = await prepare(code, lessonId, { "main.tscn": scene(["Main"], "Node", "load.gd"), "load.gd": 'extends Node\n\nfunc _ready() -> void:\n\tvar script: Variant = load("res://script.gd")\n\tprint("loaded" if script and script.can_instantiate() else "refused")\n' });
  const r = await godot(["--path", dir, "--quit-after", "2"]);
  return { ok: r.status === 0 && !r.err && normalize(r.out) === "loaded", err: r.err };
}
let skipped = 0;

/* ------------------------------------------------------------ the finished level */
const block = (lesson, id) => Course.lessons.find((l) => l.id === lesson).blocks.find((b) => b.id === id);
const byFile = filesUpTo("signals");

function levelFiles(overrides, args) {
  const coins = [[250, 1], [330, 5], [410, 1]].map(([x, value], i) => `[node name="Coin${i}" parent="Coins" instance=ExtResource("3")]\nposition = Vector2(${x}, 84)\nvalue = ${value}\n`).join("");
  return {
    ...byFile, ...overrides,
    "play.gd": fs.readFileSync(path.join(TESTS, "play.gd"), "utf8"),
    "main.tscn": '[gd_scene format=3]\n[ext_resource type="Script" path="res://play.gd" id="1"]\n[node name="Test" type="Node"]\nscript = ExtResource("1")\n',
    "player.tscn": '[gd_scene format=3]\n[ext_resource type="Script" path="res://player.gd" id="1"]\n[sub_resource type="RectangleShape2D" id="s"]\nsize = Vector2(32, 32)\n[node name="Player" type="CharacterBody2D"]\nscript = ExtResource("1")\n[node name="Shape" type="CollisionShape2D" parent="."]\nshape = SubResource("s")\n',
    "coin.tscn": '[gd_scene format=3]\n[ext_resource type="Script" path="res://coin.gd" id="1"]\n[sub_resource type="CircleShape2D" id="s"]\nradius = 10.0\n[node name="Coin" type="Area2D"]\nscript = ExtResource("1")\n[node name="Shape" type="CollisionShape2D" parent="."]\nshape = SubResource("s")\n',
    "hud.tscn": '[gd_scene format=3]\n[ext_resource type="Script" path="res://hud.gd" id="1"]\n[node name="HUD" type="CanvasLayer"]\nscript = ExtResource("1")\n[node name="Score" type="Label" parent="."]\n',
    // the floor is 4000 wide from x = -200; its top is at y = 100
    "level.tscn": `[gd_scene format=3]\n[ext_resource type="Script" path="res://level.gd" id="1"]\n[ext_resource type="PackedScene" path="res://player.tscn" id="2"]\n[ext_resource type="PackedScene" path="res://coin.tscn" id="3"]\n[ext_resource type="PackedScene" path="res://hud.tscn" id="4"]\n[sub_resource type="RectangleShape2D" id="s"]\nsize = Vector2(4000, 40)\n[node name="Level" type="Node2D"]\nscript = ExtResource("1")\n[node name="Floor" type="StaticBody2D" parent="."]\nposition = Vector2(1800, 120)\n[node name="Shape" type="CollisionShape2D" parent="Floor"]\nshape = SubResource("s")\n[node name="Player" parent="." instance=ExtResource("2")]\nposition = Vector2(0, 60)\n${args || ""}[node name="Coins" type="Node2D" parent="."]\n${coins}[node name="HUD" parent="." instance=ExtResource("4")]\n[node name="Goal" type="Node2D" parent="."]\n`,
  };
}
async function play(where, test, overrides, args) {
  const dir = project(levelFiles(overrides, args));
  await classes(dir);
  const r = await godot(["--path", dir, "--fixed-fps", "60", "--quit-after", "1200", "--", test]);
  const lines = normalize(r.out).split("\n");
  if (r.err || lines[lines.length - 1] !== "OK") say(where, `${test}: ${lines.join(" | ")}\n${r.err.replace(/^/gm, "    ")}`);
  return lines;
}

/* ------------------------------------------------------------ main */
(async () => {
  const version = await godot(["--version"]);
  if (!version.out.startsWith(VERSION)) {
    console.log(`Godot ${VERSION}x is needed (set GODOT=/path/to/godot). Found: ${normalize(version.out) || version.err}`);
    process.exit(1);
  }

  const recorded = {};
  const jobs = [];
  const count = { run: 0, checked: 0, played: 0, broken: 0 };
  const tested = new Set(["nodes/ex-patrol", "movement/ex-coyote", "signals/ex-goal"]); // tested below, with play.gd and patrol.gd
  const job = (f) => jobs.push(limited(f));
  const partIds = new Set(Course.parts.map((p) => p.id));
  const labsText = fs.readFileSync(path.join(COURSE, "labs.js"), "utf8");
  const names = (start, end, re) => new Set([...labsText.slice(labsText.indexOf(start), labsText.indexOf(end)).matchAll(re)].map((m) => m[1]));
  const figures = names("const FIGURES", "const LABS", /^    (\w+): \(\) =>/gm);
  const labs = names("const LABS", "Course.widgets.figure", /^    (\w+)\(ui\) \{/gm);
  const used = { figures: new Set(), labs: new Set(), tags: new Set(), sources: new Set() };

  for (const lesson of Course.lessons) {
    if (!partIds.has(lesson.part)) say(lesson.id, `unknown part ${lesson.part}`);
    if (!lesson.blocks.some((b) => b.t === "h" && b.id === "practice")) say(lesson.id, 'no "practice" section');
    const ids = new Set();
    for (const b of lesson.blocks) {
      const where = `${lesson.id}/${b.id || b.t}`;
      if (b.id && ids.has(b.id)) say(where, "this id is used twice");
      if (b.id) ids.add(b.id);
      else if (["h", "code", "predict", "quiz", "bug", "order", "exercise", "lab"].includes(b.t)) say(where, "no id");
      for (const q of [b, ...(b.questions || [])]) if (q.tag) {
        used.tags.add(q.tag);
        if (!Course.tags[q.tag]) say(where, `unknown tag ${q.tag}`);
      }
      if (b.t === "figure") figures.has(b.fig) ? used.figures.add(b.fig) : say(where, `unknown figure ${b.fig}`);
      if (b.t === "lab") labs.has(b.lab) ? used.labs.add(b.lab) : say(where, `unknown lab ${b.lab}`);
      if (b.t === "quiz") b.questions.forEach((q, i) => { if (!q.options[q.answer] || !q.explain) say(where, `question ${i + 1} has no answer or explanation`); });

      if (b.t === "predict" || (b.t === "code" && b.run !== false)) job(async () => {
        const { out, err } = await run(where, b, lesson.id);
        count.run++;
        recorded[recordKey(b.code)] = err ? { out, err } : { out };
        if (b.options && b.options.filter((o) => normalize(o) === normalize([out, err].filter(Boolean).join("\n"))).length !== 1) say(where, `not exactly one option is the real output:\n${out}`);
      });
      const check = (code, what, wanted = true) => job(async () => {
        const r = await accepts(code, lesson.id, b.lang);
        if (r.ok === null) return;
        count.checked++;
        if (r.ok !== wanted) say(where, wanted ? `${what} is refused\n${r.err.replace(/^/gm, "    ")}` : `${what} should be refused, but Godot accepts it`);
      });
      if (b.t === "code" && b.run === false) check(b.code, "the script");
      if (b.t === "exercise") check(b.solution, "the solution");
      if (b.t === "order") check(b.code, "the script in the right order");
      if (b.t === "bug") {
        const lines = b.code.split("\n");
        if (!(lines[b.line - 1] || "").trim()) say(where, `line ${b.line} is empty`);
        check(b.code, "the script", b.kind !== "error");
        const repaired = [...lines.slice(0, b.line - 1), b.fixed, ...lines.slice(b.line)].join("\n");
        if (!b.fixed) say(where, "no fixed line");
        else check(repaired, "the repaired script");
        if (b.run) job(async () => {
          const bad = await run(where, b, lesson.id, b.code, true);
          const good = await run(where, b, lesson.id, repaired, false);
          count.run += 2;
          if (bad.out + bad.err === good.out) say(where, `the bug makes no difference: both print\n${good.out}`);
        });
      }
    }
  }

  const coyote = { "player.gd": block("movement", "ex-coyote").solution + "\n" };
  const goal = { "level.gd": block("signals", "ex-goal").solution + "\n" };
  const playing = (...a) => job(async () => { count.played++; return play(...a); });
  playing("level", "run");
  playing("level", "coins");
  playing("level", "no_coyote");
  playing("movement/ex-coyote", "coyote", coyote);
  playing("movement/ex-coyote", "run", coyote);
  playing("signals/ex-goal", "coins", goal);
  for (const fps of [20, 60, 144]) job(async () => {
    count.played++;
    const dir = project({ "solution.gd": block("nodes", "ex-patrol").solution + "\n", "test.gd": fs.readFileSync(path.join(TESTS, "patrol.gd"), "utf8"), "main.tscn": scene(["Test"], "Node", "test.gd") });
    const r = await godot(["--path", dir, "--fixed-fps", String(fps), "--quit-after", String(22 * fps)]);
    if (r.err || normalize(r.out) !== "OK") say("nodes/ex-patrol", `at ${fps} fps: ${normalize(r.out)}\n${r.err}`);
  });
  /* the jump lab against the engine: the numbers of the script, and three other jumps */
  for (const [height, time] of [[120, 0.4], [40, 0.2], [80, 0.35], [250, 0.7]]) job(async () => {
    count.played++;
    const j = GDLab.jump(height, time);
    const lines = await play("lab jump", "jump", {}, `jump_velocity = ${-j.speed}\ngravity = ${j.gravity}\n`);
    const [, top] = (lines.find((l) => l.startsWith("JUMP")) || "JUMP 0 0").split(" ").map(Number);
    const lab = Math.max(...GDLab.path(j.speed, j.gravity));
    if (Math.abs(top - lab) > 1) say("lab jump", `${height} px in ${time} s: the engine reaches ${top}, the lab says ${lab.toFixed(1)}`);
  });
  /* the tests of the other lessons, on the lesson's scripts or the solution of an exercise */
  const kit = fs.readFileSync(path.join(TESTS, "kit.gd"), "utf8");
  for (const file of fs.readdirSync(TESTS).filter((f) => /^[\w-]+\.[\w-]+\.gd$/.test(f))) {
    const [lessonId, id] = file.split(".");
    const test = fs.readFileSync(path.join(TESTS, file), "utf8");
    const b = Course.lessons.some((l) => l.id === lessonId) && block(lessonId, id);
    if (!b) { say(file, "there is no such block"); continue; }
    tested.add(`${lessonId}/${id}`);
    const render = /^# render/m.test(test);
    if (render && !XVFB) { skipped++; continue; }
    const name = b.file || (b.lang === "gdshader" ? "solution.gdshader" : "solution.gd");
    const code = (b.solution || b.code) + "\n";
    const playOnce = async (version) => {
      const dir = project({ ...filesUpTo(lessonId, version), [name]: version, "kit.gd": kit, "test.gd": test, "main.tscn": scene(["Test"], "Node", "test.gd") });
      await classes(dir);
      const r = await godot(["--path", dir, "--fixed-fps", "60", "--quit-after", "3000"], render);
      return { ok: !r.err && normalize(r.out).split("\n").pop() === "OK", text: `${normalize(r.out)}\n${r.err}` };
    };
    job(async () => {
      const r = await playOnce(code);
      count.played++;
      if (!r.ok) say(file, r.text);
    });
    const breaks = [...test.matchAll(/^# breaks: (.*) => (.*)$/gm)];
    if (!breaks.length) say(file, 'no "# breaks:" line, so nobody knows whether this test can fail');
    for (const [, from, to] of breaks) {
      if (code.split(from).length !== 2) { say(file, `"${from}" occurs ${code.split(from).length - 1} times in ${name}`); continue; }
      job(async () => {
        const r = await playOnce(code.replace(from, () => to));
        count.broken++;
        if (r.ok) say(file, `the test doesn't notice "${from}" → "${to}"`);
      });
    }
  }
  /* the calculations of the labs against the engine */
  job(async () => {
    const dir = project({ "test.gd": fs.readFileSync(path.join(TESTS, "labs.gd"), "utf8"), "kit.gd": kit, "cases.json": JSON.stringify(GDLab.checks()), "main.tscn": scene(["Test"], "Node", "test.gd") });
    if (!XVFB) skipped++; // the colors
    const r = await godot(["--path", dir, "--fixed-fps", "60", "--quit-after", "6000"], XVFB);
    count.played++;
    if (r.err || normalize(r.out).split("\n").pop() !== "OK") say("labs", `${normalize(r.out)}\n${r.err}`);
  });
  await Promise.all(jobs);
  for (const l of Course.lessons) for (const b of l.blocks) if (b.t === "exercise" && !tested.has(`${l.id}/${b.id}`)) say(`${l.id}/${b.id}`, "this exercise has no test");

  /* links, citations */
  const all = (v) => (typeof v === "string" ? v : v && typeof v === "object" ? Object.values(v).map(all).join("\n") : "");
  const text = all([Course.lessons, Course.tags, Course.projects, Course.parts]);
  for (const [, id, section] of text.matchAll(/#\/lesson\/([\w-]+)\/?([\w-]*)/g)) {
    const lesson = Course.lessons.find((l) => l.id === id);
    if (!lesson) say("links", `no lesson ${id}`);
    else if (section && !lesson.blocks.some((b) => b.t === "h" && b.id === section)) say("links", `no section ${id}/${section}`);
  }
  for (const [, list] of text.matchAll(/\[(@[^\]]+)\]/g)) for (const id of list.split(";").map((x) => x.trim().slice(1))) sources[id] ? used.sources.add(id) : say("sources", `unknown source ${id}`);
  for (const id of Object.keys(sources)) if (!used.sources.has(id)) say("sources", `${id} is never cited`);
  for (const id of Object.keys(Course.tags)) if (!used.tags.has(id)) say("tags", `${id} is never used`);
  for (const id of figures) if (!used.figures.has(id)) say("figures", `${id} is never shown`);
  for (const id of labs) if (!used.labs.has(id)) say("labs", `${id} is never shown`);
  for (const p of Course.projects) for (const id of p.needs) if (!Course.lessons.some((l) => l.id === id)) say(`project ${p.id}`, `no lesson ${id}`);

  fs.rmSync(TMP, { recursive: true, force: true });
  const sorted = Object.fromEntries(Object.entries(recorded).sort(([a], [b]) => (a < b ? -1 : 1)));
  fs.writeFileSync(path.join(CONTENT, "recorded.js"), `/* recorded.js: made by tools/godot-record.js with Godot ${normalize(version.out)}. Do not edit: run the tool again. */
window.Course = window.Course || {};
Course.recorded = ${JSON.stringify(sorted, null, 1)};
`);
  for (const p of problems) console.log(p);
  console.log(`${Course.lessons.length} lessons: ${count.run} scripts run, ${count.checked} checked, ${count.played} play tests, ${count.broken} broken versions noticed or listed above, ${problems.length} problem(s).${skipped ? ` SKIPPED ${skipped} checks of shaders and pictures: install Xvfb.` : ""}`);
  process.exit(problems.length ? 1 : 0);
})();
