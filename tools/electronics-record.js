#!/usr/bin/env node
/*
 * electronics-record.js: compiles the sketches of "Electronics in depth", records what they print,
 * and checks the content.
 *
 *   node tools/electronics-record.js      (needs Node.js and g++; run from the repository root)
 *
 * The sketches are compiled for this computer, against a small imitation of the Arduino core (below):
 * Serial prints to the screen, and millis() is a virtual clock that delay() and every pass of loop()
 * (1 ms) move forward. So the tool finds typing mistakes and records real output, but it can't check
 * wiring, timing on a real chip, or names the imitation gets wrong. On this computer an int has 32
 * bits, as on an ESP32 or Pico, not 16 as on an UNO: recorded sketches must not depend on that.
 *
 *   1. Compiles every example, prediction and C++ solution (check: false skips one, for a fragment).
 *   2. Runs examples (unless run: false) and predictions: setup(), then loop() until `stop` ms.
 *   3. Writes js/electronics/content/recorded.js, which the website reads.
 *   4. Checks: exactly one option of a prediction is the real output; every lesson has a "practice"
 *      section; ids are unique; quiz answers, bug lines, tags, links, figures, labs, project lessons
 *      and sources exist, and every source is cited.
 *
 * Problems are listed at the end and make it exit with code 1.
 */
"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const { spawnSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const COURSE = path.join(ROOT, "js", "electronics");
const CONTENT = path.join(COURSE, "content");
const FILES = ["parts.js", "part1.js", "part2.js", "part3.js", "part4.js", "part5.js", "projects.js"];

const CORE = String.raw`
#pragma once
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <cstdarg>
using std::isnan;
typedef uint8_t byte;
enum { LOW = 0, HIGH = 1, INPUT = 0, OUTPUT = 1, INPUT_PULLUP = 2, RISING = 3, FALLING = 4, CHANGE = 5, HEX = 16, DEC = 10, BIN = 2, A0 = 14, LED_BUILTIN = 13 };
#define F(text) (text)
#define IRAM_ATTR
#define RTC_DATA_ATTR
#define constrain(v, lo, hi) ((v) < (lo) ? (lo) : (v) > (hi) ? (hi) : (v))
inline uint32_t clock_ms = 0;
inline uint32_t millis() { return clock_ms; }
inline uint32_t micros() { return clock_ms * 1000; }
inline void delay(uint32_t ms) { clock_ms += ms; }
inline void pinMode(int, int) {}
inline void digitalWrite(int, int) {}
inline int digitalRead(int) { return HIGH; }
inline int analogRead(int) { return 512; }
inline int analogReadMilliVolts(int) { return 1650; }
inline void analogWrite(int, int) {}
inline bool ledcAttach(int, uint32_t, int) { return true; }
inline bool ledcWrite(int, uint32_t) { return true; }
inline long random(long lo, long) { return lo; }
inline void randomSeed(long) {}
inline int digitalPinToInterrupt(int pin) { return pin; }
inline void attachInterrupt(int, void (*)(), int) {}
inline void noInterrupts() {}
inline void interrupts() {}
struct Printer {
  void begin(long) {}
  void flush() {}
  void print(const char *s) { fputs(s, stdout); }
  void print(char c) { putchar(c); }
  void print(double v, int digits = 2) { ::printf("%.*f", digits, v); }
  void print(long long v, int base = 10) { ::printf(base == 16 ? "%llX" : "%lld", v); }
  void print(int v, int base = 10) { print((long long)v, base); }
  void print(unsigned v, int base = 10) { print((long long)v, base); }
  void print(long v, int base = 10) { print((long long)v, base); }
  void print(unsigned long v, int base = 10) { print((long long)v, base); }
  void println() { putchar('\n'); }
  template <class T> void println(T v) { print(v); println(); }
  template <class T> void println(T v, int x) { print(v, x); println(); }
  void printf(const char *f, ...) { va_list a; va_start(a, f); vprintf(f, a); va_end(a); }
};
inline Printer Serial;
typedef struct Queue *QueueHandle_t;
enum : uint32_t { portMAX_DELAY = 0xFFFFFFFF };
#define pdMS_TO_TICKS(ms) (ms)
inline QueueHandle_t xQueueCreate(int, int) { return nullptr; }
inline int xQueueSend(QueueHandle_t, const void *, uint32_t) { return 1; }
inline int xQueueReceive(QueueHandle_t, void *, uint32_t) { return 0; }
inline void vTaskDelay(uint32_t) {}
inline int xTaskCreate(void (*)(void *), const char *, uint32_t, void *, int, void *) { return 1; }
`;
const HEADERS = {
  "Arduino.h": CORE,
  "Wire.h": "#pragma once\nstruct TwoWire { void begin() {} void beginTransmission(int) {} int endTransmission() { return 0; } };\ninline TwoWire Wire;\n",
  "WiFi.h": "#pragma once\nenum { WL_CONNECTED = 3, WIFI_STA = 1 };\nstruct WiFiClass { int status() { return 0; } void disconnect() {} void begin(const char *, const char *) {} void mode(int) {} };\ninline WiFiClass WiFi;\n",
  "secrets.h": '#define WIFI_NAME ""\n#define WIFI_PASSWORD ""\n',
  "esp_sleep.h": "#pragma once\n#include <cstdint>\ninline void esp_sleep_enable_timer_wakeup(uint64_t) {}\ninline void esp_deep_sleep_start() {}\n",
  "Adafruit_BME280.h": "#pragma once\nstruct Adafruit_BME280 { bool begin(int) { return true; } float readTemperature() { return 20; } };\n",
  "avr/wdt.h": "#pragma once\nenum { WDTO_4S = 8 };\ninline void wdt_enable(int) {}\ninline void wdt_reset() {}\n",
};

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
for (const file of FILES) vm.runInContext(fs.readFileSync(path.join(CONTENT, file), "utf8"), context, { filename: file });
vm.runInContext(fs.readFileSync(path.join(COURSE, "sources.js"), "utf8"), context);
const { Course, sources } = context;

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "electronics-"));
fs.mkdirSync(path.join(dir, "avr"));
for (const [name, text] of Object.entries(HEADERS)) fs.writeFileSync(path.join(dir, name), text);

/* compiles a sketch; with `run` also runs it and returns what it printed, otherwise null */
function build(where, code, { run, stop = 0 }) {
  const main = "\nint main() {\n  setup();\n" + (stop ? `  while (millis() <= ${stop}) { loop(); clock_ms++; }\n` : "") + "}\n";
  const file = path.join(dir, "sketch.cpp");
  const bin = path.join(dir, "sketch");
  fs.writeFileSync(file, `#include "Arduino.h"\n#line 1 "sketch"\n${code}\n${/void setup\(/.test(code) ? main : "int main() {}\n"}`);
  const made = spawnSync("g++", ["-std=c++17", "-Wall", "-Wno-unused-parameter", "-Wno-format-truncation", "-I", dir, file, "-o", bin], { encoding: "utf8" });
  if (made.error) throw made.error;
  if (made.status !== 0 || made.stderr) say(where, "the compiler says\n" + made.stderr.replace(/^/gm, "    "));
  if (made.status !== 0 || !run) return null;
  const ran = spawnSync(bin, { encoding: "utf8", timeout: 10000 });
  if (ran.status !== 0) say(where, `stopped with ${ran.status ?? ran.signal}`);
  return ran.stdout;
}

/* ------------------------------------------------------------ the lessons */
const recorded = {};
let sketches = 0;
const partIds = new Set(Course.parts.map((p) => p.id));
const lessonIds = new Set(Course.lessons.map((l) => l.id));
const read = (file) => fs.readFileSync(path.join(COURSE, file), "utf8");
const names = (text, start) => new Set([...text.slice(text.indexOf(start)).matchAll(/^    (\w+)(?:: \(\) =>|\(ui\) \{)/gm)].map((m) => m[1]));
const figures = names(read("figures.js"), "const FIGURES");
const labs = names(read("labs.js"), "const LABS");
const used = { figures: new Set(), labs: new Set(), tags: new Set(), sources: new Set() };

for (const lesson of Course.lessons) {
  if (!partIds.has(lesson.part)) say(lesson.id, `unknown part ${lesson.part}`);
  if (!lesson.blocks.some((b) => b.t === "h" && b.id === "practice")) say(lesson.id, 'no "practice" section');
  const ids = new Set();
  for (const b of lesson.blocks) {
    const where = `${lesson.id}/${b.id || b.t}`;
    if (b.id) {
      if (ids.has(b.id)) say(where, "this id is used twice");
      ids.add(b.id);
    } else if (["h", "code", "predict", "quiz", "bug", "order", "exercise", "lab"].includes(b.t)) say(where, "no id");
    for (const q of [b, ...(b.questions || [])]) if (q.tag) {
      used.tags.add(q.tag);
      if (!Course.tags[q.tag]) say(where, `unknown tag ${q.tag}`);
    }
    if (b.t === "figure") figures.has(b.fig) ? used.figures.add(b.fig) : say(where, `unknown figure ${b.fig}`);
    if (b.t === "lab") labs.has(b.lab) ? used.labs.add(b.lab) : say(where, `unknown lab ${b.lab}`);
    if (b.t === "quiz") b.questions.forEach((q, i) => { if (!q.options[q.answer]) say(where, `question ${i + 1} has no answer`); if (!q.explain) say(where, `question ${i + 1} has no explanation`); });
    if (b.t === "bug") for (const line of [].concat(b.line)) if (!(b.code.split("\n")[line - 1] || "").trim()) say(where, `line ${line} doesn't exist or is empty`);
    if (b.t === "exercise" && (!b.solution || !b.hints)) say(where, "no solution or no hints");

    if ((b.t === "code" || b.t === "predict") && b.check !== false) {
      sketches++;
      const run = b.t === "predict" || b.run !== false;
      const out = build(where, b.code, { run, stop: b.stop });
      if (out != null) recorded[recordKey(b.code)] = { out: normalize(out) };
      if (b.t === "predict" && b.options && b.options.filter((o) => normalize(o) === normalize(out)).length !== 1) say(where, `not exactly one option is the real output:\n${normalize(out)}`);
    }
    if (b.t === "exercise" && b.lang !== "text") {
      sketches++;
      build(where + " (solution)", b.solution, { run: false });
    }
  }
}

/* ------------------------------------------------------------ links, citations, projects */
const links = (value) => typeof value === "string" ? value : value && typeof value === "object" ? Object.values(value).map(links).join("\n") : "";
const allText = links([Course.lessons, Course.tags, Course.projects, Course.parts]);
for (const [, id, section] of allText.matchAll(/#\/lesson\/([\w-]+)\/?([\w-]*)/g)) {
  const lesson = Course.lessons.find((l) => l.id === id);
  if (!lesson) say("links", `no lesson ${id}`);
  else if (section && !lesson.blocks.some((b) => b.t === "h" && b.id === section)) say("links", `no section ${id}/${section}`);
}
for (const [, list] of allText.matchAll(/\[(@[^\]]+)\]/g)) for (const id of list.split(";").map((x) => x.trim().slice(1))) sources[id] ? used.sources.add(id) : say("sources", `unknown source ${id}`);
for (const id of Object.keys(sources)) if (!used.sources.has(id)) say("sources", `${id} is never cited`);
for (const id of Object.keys(Course.tags)) if (!used.tags.has(id)) say("tags", `${id} is never used`);
for (const id of figures) if (!used.figures.has(id)) say("figures", `${id} is never shown`);
for (const id of labs) if (!used.labs.has(id)) say("labs", `${id} is never shown`);
for (const p of Course.projects) for (const id of p.needs) if (!lessonIds.has(id)) say(`project ${p.id}`, `no lesson ${id}`);

fs.rmSync(dir, { recursive: true, force: true });
fs.writeFileSync(path.join(CONTENT, "recorded.js"), `/* recorded.js: made by tools/electronics-record.js. Do not edit: run the tool again. */
window.Course = window.Course || {};
Course.recorded = ${JSON.stringify(recorded, null, 1)};
`);

for (const p of problems) console.log(p);
console.log(`${Course.lessons.length} lessons, ${sketches} sketches compiled, ${Object.keys(recorded).length} recorded, ${problems.length} problem(s).`);
process.exit(problems.length ? 1 : 0);
