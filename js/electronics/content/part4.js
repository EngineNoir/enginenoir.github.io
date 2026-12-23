/* part4.js: lessons 13–16 of "Electronics in depth": timing, robust firmware, ESP32 and wireless, low power. See part1.js for the format. */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 13. timing */
Course.lessons.push({
  id: "timing",
  part: "design",
  title: "Doing several things: millis, state machines and interrupts",
  summary: "Leave `delay` behind, and write firmware that always responds.",
  intro: "`delay` is fine for blinking an LED. As soon as a device must do two things, waiting becomes the problem. This lesson has the three patterns that nearly all firmware is made of.",
  goals: ["do several tasks at different speeds without `delay`", "compare times in a way that survives the rollover", "describe behaviour as a state machine", "write a short, safe interrupt routine"],
  ideas: ["Blink three LEDs with periods of 300, 500 and 700 ms, in one sketch without `delay`.", "Draw the state machine of a microwave oven or a washing machine. Don't forget the door.", "Measure how long one pass of your `loop` takes, and print the longest time every second."],
  blocks: [
    { t: "h", id: "millis", text: "Look at the clock instead of waiting" },
    { t: "p", text: "During `delay(1000)` the program is deaf: buttons, sensors and network have to wait. The alternative is what you do in the kitchen: glance at the clock now and then, and act when it is time." },
    { t: "code", id: "ex-tasks", title: "Two tasks, two rhythms (the first 1.2 seconds)", stop: 1200, code: `uint32_t lastSensor = 0;
uint32_t lastReport = 0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  uint32_t now = millis();

  if (now - lastSensor >= 250) {
    lastSensor += 250;
    Serial.print("s ");
  }
  if (now - lastReport >= 1000) {
    lastReport += 1000;
    Serial.println("report");
  }
}`, after: "`last += 250` keeps the rhythm exact. With `last = now` every small delay would add up. Both tasks run independently, and you can add a third without touching the others." },
    { t: "h", id: "rollover", text: "The rollover" },
    { t: "p", text: "`millis()` counts in 32 bits and starts again at 0 after about 49.7 days [@millis]. Many devices crash on day 50. Yours doesn't, if you always **subtract** and use an unsigned type." },
    { t: "predict", id: "pr-rollover", title: "Just before and just after the rollover", task: "The clock was at 4 294 967 290 and has rolled over to 10 by now. The highest value is 4 294 967 295.", code: `void setup() {
  Serial.begin(9600);
  uint32_t start = 4294967290UL;
  uint32_t now = 10;
  Serial.println((uint32_t)(now - start));
  Serial.println(now > start + 5 ? "late" : "early");
}

void loop() {}`, options: ["16\nlate", "16\nearly", "4294967280\nlate", "4294967280\nearly"], tag: "rollover", explain: "The subtraction wraps around just like the clock and gives 16: exactly the milliseconds that passed. The comparison `now > start + 5` says *early* although it is 11 ms too late. So write `now - start >= interval`." },
    { t: "h", id: "states", text: "State machines" },
    { t: "p", text: "A device that does things one after another is always in one **state**, and an event brings it to another. Draw that first. The code then almost writes itself." },
    { t: "figure", fig: "states", caption: "A plant waterer. Arrows are the only ways from one state to another, so *pump on forever* can't happen." },
    { t: "code", id: "ex-fsm", title: "The plant waterer", run: false, code: `const uint8_t PUMP = 5, SOIL = A0;
const int DRY = 600;                        // calibrate for your sensor

enum class State { Idle, Watering, Soaking };
State state = State::Idle;
uint32_t enteredAt = 0;

void go(State next) {
  state = next;
  enteredAt = millis();
  digitalWrite(PUMP, state == State::Watering);   // one place controls the pump
}

void setup() {
  pinMode(PUMP, OUTPUT);
  go(State::Idle);
}

void loop() {
  uint32_t inState = millis() - enteredAt;
  switch (state) {
    case State::Idle:
      if (analogRead(SOIL) > DRY) go(State::Watering);
      break;
    case State::Watering:
      if (inState >= 5000) go(State::Soaking);
      break;
    case State::Soaking:
      if (inState >= 600000UL) go(State::Idle);
      break;
  }
}` },
    { t: "p", text: "Compare that with a pile of variables such as `isPumping`, `wasDry` and `waitingForSoak`. Three booleans give eight combinations, and five of them make no sense." },
    { t: "h", id: "interrupts", text: "Interrupts" },
    { t: "p", text: "An **interrupt** stops your program for a moment, runs a small function (the ISR), and then continues where it was. Use it for things that are too short to catch in `loop`: pulses of a flow meter, an encoder, waking from sleep. For a button you usually don't need it." },
    { t: "olist", items: ["**Keep it short:** set a flag or count something. No `delay`, no `Serial`, no I2C [@attachinterrupt].", "Mark variables you share with it as **`volatile`**, so the compiler reads them again every time [@volatile].", "Copy a shared value that is larger than the chip can read at once with **interrupts off**. An 8-bit chip needs four steps for a `uint32_t`, and an interrupt can fall in between."] },
    { t: "code", id: "ex-isr", title: "Counting pulses", run: false, code: `const uint8_t SENSOR = 2;
volatile uint32_t pulses = 0;

void onPulse() { pulses++; }              // ESP32: void IRAM_ATTR onPulse()

void setup() {
  Serial.begin(9600);
  pinMode(SENSOR, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(SENSOR), onPulse, FALLING);
}

void loop() {
  static uint32_t last = 0;
  if (millis() - last >= 1000) {
    last += 1000;
    noInterrupts();
    uint32_t count = pulses;
    pulses = 0;
    interrupts();
    Serial.println(count);
  }
}`, after: "On an ESP32, use `portENTER_CRITICAL(&mux)` and `portEXIT_CRITICAL(&mux)`, because it has two cores. `volatile` alone is not enough there." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "bug", id: "bug-delay", task: "The button should stop the motor at once, but often it reacts up to five seconds later. Which line is the cause?", code: `void loop() {
  if (digitalRead(STOP) == LOW) digitalWrite(MOTOR, LOW);
  readTemperature();
  sendReport();
  delay(5000);
}`, line: 5, tag: "blocking", explain: "During `delay(5000)` nobody looks at the button. Give the report its own interval with `millis()`. And a real emergency stop is a switch that cuts the power of the motor, not a line of code." , fixed: `  static uint32_t last = 0;
  if (millis() - last >= 5000) {
    last += 5000;
    readTemperature();
    sendReport();
  }` },
    { t: "order", id: "ord-isr", title: "Copy safely", task: "Copy a counter that is shared with an interrupt, set it to zero, and print the copy.", code: `noInterrupts();
uint32_t count = pulses;
pulses = 0;
interrupts();
Serial.println(count);`, tag: "isr", explain: "Interrupts stay off as briefly as possible: only while copying and clearing. Printing takes milliseconds, so it comes after." },
    { t: "quiz", id: "q-timing", questions: [
      { q: "Which comparison also works on day 50?", options: ["`if (millis() > last + 1000)`", "`if (millis() - last >= 1000)`", "`if (millis() == last + 1000)`"], answer: 1, tag: "rollover", explain: "Subtracting unsigned numbers gives the elapsed time, also across the rollover. And never test with `==`: you can miss that exact millisecond." },
      { q: "Why does this ISR variable need `volatile`?", code: `bool pressed = false;
void onPress() { pressed = true; }
void waitForPress() { while (!pressed) {} }`, options: ["To make it faster", "Otherwise the compiler may read it once and loop forever", "Because `bool` isn't allowed in an ISR"], answer: 1, tag: "isr", explain: "Seen from the loop, nothing changes `pressed`, so the compiler may keep it in a register. `volatile` forces a fresh read." },
      { q: "What may you do in an ISR?", options: ["Read a sensor over I2C", "Set a flag", "`Serial.println` for debugging"], answer: 1, tag: "isr", explain: "I2C and Serial need interrupts themselves and take long. Set a flag and do the work in `loop`." },
    ] },
    { t: "exercise", id: "ex-traffic", title: "A traffic light with a button", task: ["Build a traffic light for cars (red, yellow, green) and a button for pedestrians. Normally cars have green. After a press: yellow for 2 s, red for 6 s, back to green. But green always lasts at least 3 seconds, also when somebody presses right after red. A press at any moment must be remembered, except during red.", "Draw the state machine first. No `delay`."], hints: ["States: Green, Yellow, Red. And one variable: is there a request?", "The condition from Green to Yellow has two parts: a request, and enough time in this state."], solution: `const uint8_t RED = 5, YELLOW = 6, GREEN = 7, BUTTON = 4;

enum class Light { Green, Yellow, Red };
Light light;
uint32_t since = 0;
bool request = false;

void go(Light next) {
  light = next;
  since = millis();
  digitalWrite(GREEN, light == Light::Green);
  digitalWrite(YELLOW, light == Light::Yellow);
  digitalWrite(RED, light == Light::Red);
}

void setup() {
  pinMode(RED, OUTPUT);
  pinMode(YELLOW, OUTPUT);
  pinMode(GREEN, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  go(Light::Green);
}

void loop() {
  uint32_t t = millis() - since;
  if (digitalRead(BUTTON) == LOW && light != Light::Red) request = true;

  switch (light) {
    case Light::Green:
      if (request && t >= 3000) go(Light::Yellow);
      break;
    case Light::Yellow:
      if (t >= 2000) go(Light::Red);
      break;
    case Light::Red:
      request = false;
      if (t >= 6000) go(Light::Green);
      break;
  }
}`, explainSolution: "The button needs no debouncing: a request that is set five times is still one request. Good states make problems disappear.", ideas: ["Add a pedestrian light that flashes during the last two seconds.", "Add a night mode with a flashing yellow light."] },
  ],
});

/* ================================================================ 14. robust firmware */
Course.lessons.push({
  id: "robust",
  part: "design",
  title: "Memory, numbers and firmware that keeps running",
  summary: "Flash and RAM, overflow, buffers, watchdogs, and planning for failure.",
  intro: "A program on your laptop can crash and you start it again. A device in the attic has to solve that itself. This lesson is about firmware that still works after a year.",
  goals: ["say what lives in flash, RAM and non-volatile storage", "choose number types that don't overflow", "avoid buffer overruns and heap fragmentation", "use a watchdog in the right way"],
  ideas: ["Print the free memory of your board every minute for an hour. Does it go down?", "Write down for a device of your own what happens at each failure: sensor gone, Wi-Fi gone, power blinks, button stuck.", "Test a sketch of yours by pulling out wires while it runs. What surprises you?"],
  blocks: [
    { t: "h", id: "memory", text: "Kinds of memory" },
    { t: "table", head: ["Memory", "Contains", "Without power", "UNO R3"], rows: [["Flash", "your program and constants", "stays", "32 KB"], ["SRAM", "variables, stack, heap", "lost", "2 KB"], ["EEPROM / NVS", "settings, counters", "stays, but wears out", "1 KB"]] },
    { t: "p", text: "2 KB is little: a single display buffer of 128 × 64 pixels takes half of it. When stack and heap run into each other there is no error message, just strange behaviour [@memoryguide]. On an UNO, keep texts in flash with `F()`: `Serial.println(F(\"Hello\"))`." },
    { t: "p", text: "An EEPROM cell of the ATmega328P is good for 100 000 writes [@atmega328p]. Write once per second, and it can be worn out in little more than a day. Only write when something has changed, and not more often than needed." },
    { t: "h", id: "numbers", text: "Numbers with a limit" },
    { t: "p", text: "An `int` has 16 bits on an UNO (up to 32 767) and 32 bits on an ESP32 or Pico [@arduinoint]. The same sketch can therefore work on one and fail on the other. Use types that say what they are: `uint8_t`, `int16_t`, `uint32_t`." },
    { t: "predict", id: "pr-overflow", title: "A small counter", code: `void setup() {
  Serial.begin(9600);
  uint8_t level = 250;
  for (int i = 0; i < 4; i++) level += 2;
  Serial.println(level);

  uint8_t low = 5;
  low -= 10;
  Serial.println(low);
}

void loop() {}`, options: ["258\n-5", "2\n251", "255\n0", "2\n-5"], tag: "overflow", explain: "A `uint8_t` goes from 0 to 255 and then starts again: 258 − 256 = 2, and 5 − 10 + 256 = 251. Nobody warns you. To stop at the limits, calculate in a larger type and use `constrain`." },
    { t: "note", kind: "warn", text: "A classic on the UNO: `uint32_t t = 60 * 1000;`. Both numbers are 16-bit `int`s, so the product overflows **before** it is put into the large variable. Write `60 * 1000UL`." },
    { t: "h", id: "buffers", text: "Fixed buffers" },
    { t: "p", text: "In a small memory it is best to reserve everything in advance. Creating and deleting many objects of different sizes (`String`, `new`) leaves holes in the heap, until one day there is no piece large enough. Use arrays of a fixed size, and functions that know that size:" },
    { t: "code", id: "ex-snprintf", title: "Building text safely", code: `void setup() {
  Serial.begin(9600);
  char line[24];
  int written = snprintf(line, sizeof line, "t=%d.%d h=%d", 21, 5, 48);
  Serial.println(line);

  char tiny[8];
  written = snprintf(tiny, sizeof tiny, "t=%d.%d h=%d", 21, 5, 48);
  Serial.println(tiny);
  Serial.println(written >= (int)sizeof tiny ? "cut off" : "fits");
}

void loop() {}`, after: "`snprintf` never writes past the end and returns how long the text should have been, so you can notice that it was cut off." },
    { t: "bug", id: "bug-buffer", task: "This function collects characters until the end of the line. It works, until somebody sends a long line, and then the device behaves strangely. Which line is dangerous?", code: `char buffer[16];
uint8_t length = 0;

void receive(char c) {
  if (c == '\\n') {
    buffer[length] = 0;
    handleLine(buffer);
    length = 0;
  } else {
    buffer[length++] = c;
  }
}`, line: 10, tag: "buffer", explain: "Nothing checks whether there is room. Character 17 overwrites whatever comes after the buffer in memory. Keep one place for the closing 0.", fixed: `  } else if (length < sizeof buffer - 1) {
    buffer[length++] = c;
  }` },
    { t: "h", id: "failures", text: "Plan for failure" },
    { t: "list", items: ["**Check every answer.** `begin()` returned `false`? The sensor says 85 °C or `NaN`? Decide what happens then.", "**Nothing waits forever.** Every wait has a time limit.", "**Start in a safe state.** Pumps, heaters and motors are off until the program has decided otherwise, also during a reset (that is what the pull-down on the gate is for).", "**Limit in hardware** what may never happen: a fuse, a thermal cut-out, an end switch. Software fails."] },
    { t: "h", id: "watchdog", text: "The watchdog" },
    { t: "p", text: "A **watchdog** is a timer in the chip that resets it, unless your program regularly says *I'm still alive*. If the program hangs, the device restarts by itself. The ESP32 has several of them [@espwdt]." },
    { t: "code", id: "ex-wdt", title: "A watchdog on the UNO R3", run: false, code: `#include <avr/wdt.h>

void setup() {
  wdt_enable(WDTO_4S);          // reset after 4 seconds of silence
}

void loop() {
  bool sensorsOk = true;        // = readSensors() in a real program
  bool outputsOk = true;        // = updateOutputs()
  if (sensorsOk && outputsOk) wdt_reset();   // only when all is well
}`, after: "Reset it in **one** place in the main loop, never in a timer interrupt: that keeps running happily while your program hangs. And find the cause as well: a watchdog is an airbag, not a brake." },
    { t: "p", text: "The **brownout detector** is its sibling: it holds the chip in reset while the supply voltage is too low, because a processor at 2 V does unpredictable things. Leave it on. Messages about it point to your power supply." },
    { t: "h", id: "structure", text: "Code you can still read next year" },
    { t: "list", items: ["Give every pin and limit a name at the top. No loose numbers in the code.", "Separate **reading**, **deciding** and **acting**. You can test the deciding part on your laptop, without hardware.", "Put it in Git from the first day, with the schematic and the versions of your libraries.", "Switch on all compiler warnings, and solve them."] },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-robust", questions: [
      { q: "On an UNO R3, `int seconds = 40000;` gives …", options: ["40000", "a negative number", "a compile error"], answer: 1, tag: "overflow", explain: "It doesn't fit in 16 bits: 40 000 − 65 536 = −25 536. The compiler gives at most a warning. Use `uint32_t`." },
      { q: "Where do you reset the watchdog?", options: ["In a timer interrupt, so you never forget it", "At one place in the main loop, after checking that everything works", "In every function"], answer: 1, tag: "watchdog", explain: "It has to prove that the program as a whole is still running." },
      { q: "A setting should survive a power cut. How do you store it?", options: ["In a global variable", "In EEPROM or NVS, only when it changes", "In EEPROM, each time `loop` runs"], answer: 1, tag: "eeprom", explain: "`loop` runs thousands of times per second: a write takes about 3 ms, so you'd reach 100 000 writes within minutes." },
      { q: "A heater is controlled by a temperature sensor. The sensor fails and gives `NaN`. What should happen?", options: ["Keep the last state", "Heater off, and report the fault", "Heater on, to be safe"], answer: 1, tag: "failsafe", explain: "Fail-safe for a heater is off. And there should be a thermal fuse as well, that works without any software." },
    ] },
    { t: "exercise", id: "ex-average", title: "A moving average", task: ["Write a class `Average` that keeps the last 8 readings in a fixed array and returns their average. Before there are 8 readings, it takes the average of what it has. No `new`, no loops over old data in `add`."], starter: `class Average {
 public:
  void add(int16_t value) {
    // your code
  }
  int16_t get() const {
    // your code
    return 0;
  }
};`, hints: ["A **ring buffer**: an array with an index that goes back to 0 at the end.", "Keep the sum. When a new value replaces an old one, subtract the old one and add the new one.", "Which type can hold the sum of eight `int16_t` values?"], solution: `class Average {
 public:
  void add(int16_t value) {
    sum += value - values[index];       // the old value leaves, the new one enters
    values[index] = value;
    index = (index + 1) % SIZE;
    if (count < SIZE) count++;
  }
  int16_t get() const { return count ? sum / count : 0; }

 private:
  static const uint8_t SIZE = 8;
  int16_t values[SIZE] = {};            // starts with zeros
  int32_t sum = 0;
  uint8_t index = 0;
  uint8_t count = 0;
};

void setup() {
  Serial.begin(9600);
  Average a;
  a.add(10);
  a.add(20);
  Serial.println(a.get());              // 15
  for (int i = 0; i < 8; i++) a.add(100);
  Serial.println(a.get());              // 100
}

void loop() {}`, explainSolution: "A ring buffer has a fixed size, never moves data and can't fragment. You will meet it everywhere: in serial ports, logs and sound." },
  ],
});

/* ================================================================ 15. ESP32 and wireless */
Course.lessons.push({
  id: "esp32",
  part: "design",
  title: "ESP32: pins, Wi-Fi, tasks and security",
  summary: "The pins that bite, connections that repair themselves, FreeRTOS, MQTT, and not leaving the door open.",
  intro: "The ESP32 is a remarkable chip for its price, with a few traps that everybody walks into once. After this lesson you can walk around them.",
  goals: ["choose safe pins on an ESP32", "connect to Wi-Fi without blocking, and reconnect", "divide work over FreeRTOS tasks with a queue", "secure a connected device at a basic level"],
  ideas: ["Make a pin plan for a project: each function, its pin, and why that pin is safe.", "Switch off your router while your device runs. How long until it is back after you switch it on again?", "Read the thirteen headings of ETSI EN 303 645 and check a smart device at home against them."],
  blocks: [
    { t: "h", id: "pins", text: "Which pins are safe?" },
    { t: "p", text: "This table is for the **classic ESP32** (WROOM-32 module). An S3, C3 or C6 has other pins and other exceptions: always look up your own type [@espgpio]." },
    { t: "table", head: ["GPIO", "Use", "Why"], rows: [["4, 13, 14, 16–19, 21–23, 25–27, 32, 33", "**good choices**", "14 gives a short signal at the start; 16 and 17 are taken on modules with PSRAM; 13 and 14 are also JTAG"], ["34, 35, 36, 39", "input only", "no output, no internal pull-ups"], ["0, 2, 5, 12, 15", "with care", "**strapping pins**: their level at the start decides how the chip boots"], ["1, 3", "avoid", "the serial connection to your computer"], ["6–11", "**never**", "connected to the flash memory"]] },
    { t: "note", kind: "warn", text: "GPIO 12 is the nastiest. If it is HIGH at the start, the chip chooses 1.8 V for its flash memory, and most boards then won't boot. Works on the desk, doesn't start with your sensor connected? Think of the strapping pins." },
    { t: "h", id: "wifi", text: "Wi-Fi that repairs itself" },
    { t: "p", text: "Most examples wait in `setup` until there is a connection. If the router is off, the device does nothing at all. Treat the network as something that comes and goes:" },
    { t: "code", id: "ex-wifi", title: "Connect in the background", run: false, code: `#include <WiFi.h>
#include "secrets.h"            // WIFI_NAME and WIFI_PASSWORD; not in Git!

uint32_t lastTry = 0;

void keepWifi() {
  if (WiFi.status() == WL_CONNECTED) return;
  if (lastTry != 0 && millis() - lastTry < 15000) return;   // give it time
  lastTry = millis();
  Serial.println("Wi-Fi: connecting");
  WiFi.disconnect();
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);          // be a client, not an access point
}

void loop() {
  keepWifi();
  // measuring and controlling go on, with or without a network
  if (WiFi.status() == WL_CONNECTED) {
    // send what has been collected
  }
  delay(10);
}`, after: "Put `secrets.h` in `.gitignore`. A password that has been in a public repository once is no longer a secret, also after you delete it." },
    { t: "h", id: "rtos", text: "Tasks and queues" },
    { t: "p", text: "The ESP32 runs **FreeRTOS**, a small operating system that switches between tasks; your `loop` is one of them. The classic ESP32 and S3 have two cores [@espfreertos]. Use tasks when jobs have a different urgency: control every 10 ms, network whenever it suits." },
    { t: "code", id: "ex-rtos", title: "One task measures, another one sends", run: false, code: `QueueHandle_t readings;

void measureTask(void *) {
  for (;;) {
    int mv = analogReadMilliVolts(34);
    xQueueSend(readings, &mv, 0);            // full? then drop this one
    vTaskDelay(pdMS_TO_TICKS(100));          // sleeps; others can run
  }
}

void sendTask(void *) {
  int mv;
  for (;;) {
    if (xQueueReceive(readings, &mv, portMAX_DELAY)) {   // sleeps until there is work
      Serial.println(mv);                    // here you would use the network
    }
  }
}

void setup() {
  Serial.begin(115200);
  readings = xQueueCreate(20, sizeof(int));
  xTaskCreate(measureTask, "measure", 4096, nullptr, 2, nullptr);
  xTaskCreate(sendTask, "send", 4096, nullptr, 1, nullptr);
}

void loop() { vTaskDelay(portMAX_DELAY); }`, after: "The numbers are the stack size in bytes and the priority. The queue passes copies, so the tasks share no variables and can't get in each other's way." },
    { t: "note", kind: "tip", text: "Don't start with tasks. `millis()` and a state machine are easier to understand and to debug. Take a task when a library blocks, or when timing really matters. If two tasks use the same I2C bus, protect it with a mutex." },
    { t: "h", id: "protocols", text: "How do you send it?" },
    { t: "table", head: ["Technique", "Good for"], rows: [["HTTP request", "sending a value to a web service now and then"], ["**MQTT**", "home automation: devices publish to *topics*, others subscribe, a broker passes it on [@mqtt]"], ["Web server on the ESP32", "a settings page in your own network"], ["ESP-NOW", "ESP32 to ESP32 without a router; short awake time"], ["Bluetooth LE", "to a phone nearby, on a battery"], ["Zigbee / Thread (C6, H2)", "existing smart home networks"], ["LoRa (separate module)", "kilometres of range, a few bytes at a time"]] },
    { t: "p", text: "MQTT has a feature worth using: the **last will**. The broker announces *offline* when your device disappears without saying goodbye." },
    { t: "h", id: "security", text: "Security" },
    { t: "p", text: "A connected device is a computer in somebody's network. The European standard for consumer devices starts with three things [@etsi303645]:" },
    { t: "olist", items: ["**No universal default passwords.** Each device its own, or let the user choose.", "**A way to receive reports of vulnerabilities.** For a hobby project: a contact in the README.", "**Keep the software up to date.** So build in updates over the air (OTA), protected with a password or signature."] },
    { t: "list", items: ["Use **TLS** (`https`, `mqtts`) and check the certificate. `setInsecure()` in an example means: anyone can pretend to be the server.", "Never open a port on your router to an ESP32. Let it make the connection outwards, or use a VPN.", "Whoever holds the device can read its flash, including your Wi-Fi password. For products there are *secure boot* and *flash encryption* [@espsecurity]. At home, a separate guest network for your gadgets helps a lot.", "Treat everything that comes in as untrusted: check length and range before you use it."] },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-esp32", questions: [
      { q: "Your ESP32 only starts when the sensor on GPIO 12 is disconnected. Why?", options: ["GPIO 12 is input-only", "GPIO 12 is a strapping pin, and the sensor makes it HIGH at the start", "The sensor uses too much current"], answer: 1, tag: "strapping", explain: "At the start the chip reads the pin to choose the voltage of its flash. Move the sensor to, for example, GPIO 27." },
      { q: "What should a thermostat do when Wi-Fi is gone?", options: ["Wait in a loop until it's back", "Go on controlling, and try to connect again now and then", "Restart"], answer: 1, tag: "network-optional", explain: "The main function must not depend on the network." },
      { q: "Two tasks write to the same I2C bus. What do you need?", options: ["Nothing, there are two cores", "A mutex, or one task that owns the bus", "`volatile`"], answer: 1, tag: "shared", explain: "Otherwise messages can get mixed up. The cleanest design has one task that owns the bus and shares the results through a queue." },
      { q: "Is it a problem that your Wi-Fi password is in a sketch on GitHub?", options: ["Only if the repository is popular", "Yes: change the password and keep secrets out of Git", "No, you need to be nearby to use it"], answer: 1, tag: "secrets", explain: "Bots search public repositories for secrets all day. Deleting isn't enough, because the history keeps it." },
    ] },
    { t: "exercise", id: "ex-offline", title: "Never lose a measurement", task: ["Write a small store for measurements that couldn't be sent: `push(value)` adds one, `pop(value)` takes out the oldest. It holds 5 values. When it is full, the oldest is overwritten: recent data matter most.", "Test it without a network, with the serial monitor."], starter: `class Backlog {
 public:
  void push(float value) {
    // your code
  }
  bool pop(float &value) {      // false when empty
    // your code
    return false;
  }
};`, hints: ["It is a ring buffer again (lesson 14), now with a start and a count.", "The place for a new value is `(start + count) % SIZE`.", "When it is full, the start moves on by one."], solution: `class Backlog {
 public:
  void push(float value) {
    values[(start + count) % SIZE] = value;
    if (count < SIZE) count++;
    else start = (start + 1) % SIZE;    // full: the oldest is gone
  }
  bool pop(float &value) {
    if (count == 0) return false;
    value = values[start];
    start = (start + 1) % SIZE;
    count--;
    return true;
  }

 private:
  static const uint8_t SIZE = 5;
  float values[SIZE];
  uint8_t start = 0;
  uint8_t count = 0;
};

void setup() {
  Serial.begin(115200);
  Backlog b;
  for (int i = 1; i <= 7; i++) b.push(i);
  float v;
  while (b.pop(v)) Serial.println(v, 0);   // 3 4 5 6 7
}

void loop() {}`, explainSolution: "In a real device you also store the **time** of each measurement (from NTP), because the receiver can't know how old it is.", ideas: ["Only remove a value after the server has confirmed it: first `peek`, then `drop`."] },
  ],
});

/* ================================================================ 16. low power */
Course.lessons.push({
  id: "lowpower",
  part: "design",
  title: "Low power: running for months on a battery",
  summary: "Average current, deep sleep, and finding the parts that never sleep.",
  intro: "An ESP32 that is always on empties a good battery in a day. The same chip can run for a year on that battery. The difference is how much of the time it sleeps.",
  goals: ["calculate the average current and the battery life", "use deep sleep on an ESP32", "find the hidden consumers on a board", "shorten the time awake"],
  ideas: ["Measure how long your board is awake: set a pin HIGH at the start and LOW just before sleeping, and look at it with a logic analyser.", "Find out what your development board takes in deep sleep, and which part is responsible.", "Design a doorbell button that takes no current at all until somebody presses it."],
  blocks: [
    { t: "h", id: "average", text: "It is the average that counts" },
    { t: "p", text: "Average current = (current awake × time awake + current asleep × time asleep) / total time. The battery life is the capacity divided by that." },
    { t: "lab", id: "lab-battery", lab: "battery", title: "How long will it last?", text: "The lab counts on 80% of the capacity.", tryThis: ["Start with the default values. Now halve the time awake.", "Set the sleep current to 10 mA, as on a board with a power LED and an old regulator. What remains?", "Then set it to 10 µA."] },
    { t: "h", id: "sleep", text: "Deep sleep" },
    { t: "table", head: ["ESP32 state", "Current (chip only)", "Memory"], rows: [["Wi-Fi transmitting", "peaks of several hundred mA", "kept"], ["Working, radio off", "20 to 70 mA", "kept"], ["Light sleep", "about 0.8 mA", "kept"], ["Deep sleep with timer", "about 10 µA", "only RTC memory"]] },
    { t: "p", text: "The values come from the datasheet of the classic ESP32 [@esp32ds]. After **deep sleep** the program starts again from `setup`. Only variables in RTC memory survive [@espsleep]." },
    { t: "code", id: "ex-sleep", title: "Measure, send, sleep for ten minutes", run: false, code: `#include "esp_sleep.h"

RTC_DATA_ATTR uint32_t wakeups = 0;       // survives deep sleep
const uint64_t SLEEP_S = 600;

void setup() {
  Serial.begin(115200);
  wakeups++;
  int mv = analogReadMilliVolts(34);
  Serial.printf("wake-up %lu: %d mV\\n", (unsigned long)wakeups, mv);

  // send it here, with a time limit of a few seconds

  esp_sleep_enable_timer_wakeup(SLEEP_S * 1000000ULL);   // microseconds
  Serial.flush();                         // let the last text go out
  esp_deep_sleep_start();                 // nothing after this line runs
}

void loop() {}` },
    { t: "note", kind: "warn", text: "`SLEEP_S` has 64 bits for a reason. 3600 × 1 000 000 microseconds fits in 32 unsigned bits, but two hours doesn't, and your device wakes up much too early." },
    { t: "h", id: "hidden", text: "The parts that never sleep" },
    { t: "p", text: "The chip sleeps at 10 µA, your meter shows 8 mA. The rest of the board is still awake:" },
    { t: "list", items: ["The **power LED**: 1 to 5 mA, day and night.", "The **regulator**: an AMS1117 takes about 5 mA by itself. Look for a low *quiescent current* (Iq), a few µA.", "The **USB-to-serial chip**, if the battery feeds it as well.", "**Sensors** that keep measuring: use their sleep mode, or switch their supply with a MOSFET.", "**Pull-ups and dividers**: 10 kΩ to a pin that stays LOW costs 0.33 mA at 3.3 V."] },
    { t: "p", text: "For a battery project, choose a board that is made for it and that mentions its deep-sleep current, or design your own (lesson 18)." },
    { t: "h", id: "awake", text: "Less time awake" },
    { t: "list", items: ["Measure **first**, switch Wi-Fi on **afterwards**.", "Collect ten measurements in RTC memory and send them together.", "Connecting takes seconds, mostly for finding the network and getting an address. A fixed IP address and a stored channel make it much faster, and ESP-NOW doesn't connect at all.", "Give up after a time limit. A dead router must not empty your battery."] },
    { t: "h", id: "practice", text: "Practice" },
    { t: "predict", id: "pr-average", title: "Average current", task: "Awake for 4 seconds at 90 mA, asleep for the rest of 10 minutes at 0.02 mA.", code: `void setup() {
  Serial.begin(9600);
  float awake = 90.0 * 4 / 600;
  float asleep = 0.02 * 596 / 600;
  float average = awake + asleep;
  Serial.println(average, 2);
  Serial.println(2000 * 0.8 / average / 24, 0);   // days on 2000 mAh
}

void loop() {}`, options: ["0.62\n108", "0.60\n8", "45.01\n1", "6.02\n11"], tag: "average", explain: "The 4 seconds awake give an average of 0.6 mA, all the sleeping only 0.02 mA. So for a longer life, you make the time awake shorter." },
    { t: "quiz", id: "q-power2", questions: [
      { q: "A variable must keep its value during deep sleep on an ESP32. What do you do?", options: ["Make it `static`", "Declare it with `RTC_DATA_ATTR`", "Make it `volatile`"], answer: 1, tag: "deepsleep", explain: "Ordinary RAM is off during deep sleep. RTC memory stays on. (After a power cut that is lost too; then you need NVS.)" },
      { q: "Your node takes 6 mA in deep sleep. The chip should take 10 µA. What do you check first?", options: ["The code", "The power LED and the regulator of the board", "The capacity of the battery"], answer: 1, tag: "quiescent", explain: "Milliamperes in sleep nearly always come from the parts around the chip." },
      { q: "Awake costs an average of 0.6 mA and sleeping 0.01 mA. What gives you the most battery life?", options: ["A regulator with a lower quiescent current", "Waking up half as often", "Another battery brand"], answer: 1, tag: "average", explain: "Work on the largest part first. Here that is the time awake." },
    ] },
    { t: "exercise", id: "ex-node", lang: "text", title: "A year on two cells", task: ["You're designing a temperature node with an ESP32-C3 on two AA alkaline cells in series (2500 mAh) with an efficient 3.3 V boost converter. It must run for a year.", "What may the average current be? With a sleep current of 40 µA for the whole circuit and 80 mA for 3 seconds per measurement, how often may it send? Take 80% of the capacity, and remember that the converter raises the voltage from 2.4 V (average) to 3.3 V at 85% efficiency."], hints: ["A year has 8760 hours.", "Power in = power out / efficiency. So how much current leaves the battery for each mA at 3.3 V?"], solution: `Allowed average from the battery
  2500 × 0.8 / 8760 h = 0.228 mA

Converter: 1 mA at 3.3 V takes 3.3 / (2.4 × 0.85) = 1.62 mA from the cells
  allowed at 3.3 V = 0.228 / 1.62 = 0.141 mA

Sleeping takes 0.040 mA, so 0.101 mA is left for being awake
  80 mA × 3 s = 240 mA·s per measurement
  240 / 0.101 = 2380 s → about once per 40 minutes

Choose once per hour: 240 / 3600 = 0.067 mA
  total 0.107 mA at 3.3 V → 0.173 mA from the cells → about 1.3 years`, explainSolution: "Round towards the safe side: batteries deliver less in the cold, and Wi-Fi sometimes needs a second try. To send more often, shorten the 3 seconds." },
  ],
});
