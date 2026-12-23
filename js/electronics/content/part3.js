/* part3.js: lessons 8–12 of "Electronics in depth": boards, digital, analog, buses, sensors and actuators. See part1.js for the format. */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 8. boards */
Course.lessons.push({
  id: "boards",
  part: "mcu",
  title: "Choosing a board: Arduino, ESP32, Pico and more",
  summary: "What is on a development board, how the families differ, and what a pin can take.",
  intro: "A microcontroller is a complete small computer on one chip: processor, memory, and pins that touch the real world. A **development board** adds power, USB and headers around it.",
  goals: ["explain the difference between a microcontroller and a single-board computer", "choose a board for a project with reasons", "respect the voltage and current limits of the pins", "upload a first program"],
  ideas: ["Make a table of the boards you own: chip, voltage, memory, wireless, pins you can't use.", "Run the same blink program on two different boards. What did you have to change?", "Pick five gadgets at home and guess for each: 8-bit chip, ESP32 class, or Linux computer? Give reasons."],
  blocks: [
    { t: "h", id: "mcu", text: "Microcontroller or computer?" },
    { t: "p", text: "An Arduino, ESP32 or Pico runs **one program**, starts within a second, uses little power and controls its pins with precise timing. A Raspberry Pi 5 runs Linux: great for cameras, databases and web servers, but it uses far more power, must be shut down properly, and Linux can interrupt your program at any time. Many projects use both: microcontrollers for the pins, a Pi for the data." },
    { t: "h", id: "families", text: "The families" },
    { t: "table", head: ["Board", "Chip", "Pins at", "RAM", "Wireless", "Good for"], rows: [
      ["Arduino UNO R3", "ATmega328P, 8-bit, 16 MHz", "5 V", "2 KB", "–", "learning, robust, endless examples [@unor3]"],
      ["Arduino UNO R4 WiFi", "RA4M1, 32-bit, 48 MHz (plus an ESP32-S3)", "5 V", "32 KB", "Wi-Fi, BLE", "5 V shields with more power [@unor4]"],
      ["ESP32 (classic)", "2 × Xtensa, 240 MHz", "3.3 V", "520 KB", "Wi-Fi, Bluetooth classic and LE", "connected projects of all kinds [@esp32ds]"],
      ["ESP32-S3", "2 × Xtensa, 240 MHz", "3.3 V", "512 KB", "Wi-Fi, BLE", "displays, cameras, USB devices"],
      ["ESP32-C3 / C6", "RISC-V, 160 MHz", "3.3 V", "400 / 512 KB", "Wi-Fi, BLE; C6 also Zigbee and Thread", "small, cheap, battery nodes"],
      ["Raspberry Pi Pico 2 (W)", "RP2350, 2 cores, 150 MHz", "3.3 V", "520 KB", "W: Wi-Fi, Bluetooth classic and LE", "exact timing (PIO), MicroPython [@pico2]"],
      ["STM32 Nucleo", "Arm Cortex-M, many types", "3.3 V", "varies", "–", "learning professional tools, built-in debugger"],
      ["BBC micro:bit V2", "nRF52833, 64 MHz", "3.3 V", "128 KB", "BLE", "classrooms; sensors on board [@microbit]"],
    ] },
    { t: "p", text: "Espressif has many more ESP32 types, and the differences matter: the ESP32-S2 has no Bluetooth, the H2 no Wi-Fi, and of the Espressif chips in this table only the classic ESP32 has Bluetooth *classic*, which you need for ordinary Bluetooth audio [@espproducts]. The radio of the Pico W boards has it too [@picobt]. Check the exact type before you order." },
    { t: "note", kind: "tip", title: "Which one should I buy?", text: "To learn the basics: an **Arduino UNO** or a **Pico**. As soon as you want Wi-Fi: an **ESP32** board with USB-C from a known brand. Buy two: when something fails, swapping boards tells you quickly whether it's the board or your circuit." },
    { t: "h", id: "limits", text: "What a pin can take" },
    { t: "table", head: ["", "UNO R3", "UNO R4", "ESP32", "Pico"], rows: [["Logic level", "5 V", "5 V", "3.3 V", "3.3 V"], ["Sensible current per pin", "up to 20 mA", "**up to 8 mA**", "up to about 20 mA", "4 mA by default, 12 mA at most"], ["Remember", "200 mA for the whole chip", "far less than an R3", "5 V on a pin can destroy it", "5 V on a pin can destroy it (Pico 1)"]] },
    { t: "p", text: "Keep it simple: **5 mA or less per LED, and a transistor for everything else.** That works on every board. A pin is a signal, not a power supply." },
    { t: "note", kind: "warn", text: "Moving a 5 V project to a 3.3 V board takes more than changing the code. Check each connection: which side gives 5 V? Buttons to 5 V, 5 V sensors and I2C pull-ups to 5 V are the usual killers." },
    { t: "h", id: "tools", text: "Programming it" },
    { t: "table", head: ["Tool", "Language", "Choose it when"], rows: [["Arduino IDE", "C++", "you start, or want the most examples; it supports all boards above"], ["PlatformIO", "C++", "your project grows: libraries with fixed versions, several boards, tests"], ["MicroPython / CircuitPython", "Python", "you want to try things quickly on an ESP32 or Pico"], ["ESP-IDF, Pico SDK, STM32Cube", "C / C++", "you need everything the chip can do"]] },
    { t: "p", text: "This course uses Arduino C++, because it runs on all of these boards. Your first upload:" },
    { t: "olist", items: ["Install the Arduino IDE. For an ESP32 or Pico, add its board package in the *Boards Manager*.", "Connect the board with a data cable, and choose the board and port under *Tools*.", "Open *File → Examples → 01.Basics → Blink* and press *Upload*.", "ESP32 stuck at *Connecting…*? Hold the BOOT button until it starts."] },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-boards", questions: [
      { q: "You want a door sensor that sends a message over Wi-Fi and runs on a battery. Which board?", options: ["Raspberry Pi 5", "ESP32-C3", "Arduino UNO R3"], answer: 1, tag: "board-choice", explain: "It has Wi-Fi and can sleep on a few microamperes. The Pi uses watts, the UNO has no Wi-Fi." },
      { q: "You connect an LED with 100 Ω to a 5 V pin of an UNO R4. What is wrong?", options: ["Nothing", "About 30 mA is far more than the 8 mA per pin", "The LED needs 12 V"], answer: 1, tag: "pin-current", explain: "(5 − 2) / 100 = 30 mA. On an UNO R4 use 470 Ω or more; 1 kΩ is fine." },
      { q: "Why is a motor never connected directly to a pin?", options: ["The pin can't deliver the current, and the motor sends voltage spikes back", "A motor needs AC", "The code would be too slow"], answer: 0, tag: "pin-current", explain: "Even a tiny motor takes hundreds of milliamperes at the start. Use a transistor with a flyback diode, or a motor driver." },
      { q: "When is a Raspberry Pi with Linux the better choice?", options: ["For reading a button within a microsecond", "For recognising people in camera images and storing them in a database", "For a sensor on a coin cell"], answer: 1, tag: "board-choice", explain: "Much memory, storage and software: that is a job for Linux. Precise timing and low power are jobs for a microcontroller." },
    ] },
    { t: "exercise", id: "ex-choose", lang: "text", title: "Three projects, three boards", task: ["Choose a board for each project, and give two reasons: (a) a thermometer with a display for a beginners' workshop, (b) twenty soil sensors in a garden with Wi-Fi coverage, on batteries, (c) a keyboard of your own with 12 keys.", "For each: which voltage, and which limits will you run into first?"], hints: ["Think of power, wireless, USB and price.", "For (c), the chip must be able to behave as a USB device."], solution: `(a) Arduino UNO (R3 or R4)
    robust, 5 V, most examples; no Wi-Fi needed
    limit: 2 KB RAM on the R3 when the display library is large

(b) ESP32-C3 or C6
    Wi-Fi, deep sleep, cheap enough for twenty
    limit: the power that the *board* takes in sleep (lesson 16)

(c) Raspberry Pi Pico (or ESP32-S3)
    native USB, so it can be a keyboard; enough pins, cheap
    limit: none that matters; 12 keys fit without a matrix`, explainSolution: "There is seldom one right answer. What counts is that you check the hard requirements first (voltage, wireless, power, USB) and only then the price and convenience." },
  ],
});

/* ================================================================ 9. digital */
Course.lessons.push({
  id: "digital",
  part: "mcu",
  title: "Digital pins, buttons and bounce",
  summary: "Outputs, inputs, pull-ups, and why one press can count as five.",
  intro: "A digital pin knows two states. That sounds simple, until an input floats or a button bounces. After this lesson your buttons will just work.",
  goals: ["write a sketch with `setup` and `loop`", "explain what a floating input is, and prevent it", "react to a press instead of to a pressed state", "debounce a button in software"],
  ideas: ["Make a button that switches an LED on and off, and another that makes it brighter in four steps.", "Count how often your button bounces: print every change with `micros()`. Try three kinds of buttons.", "Tell a short press from a long one (over 800 ms) with a single button."],
  blocks: [
    { t: "h", id: "sketch", text: "The shape of a sketch" },
    { t: "code", id: "ex-blink", title: "Blink", run: false, code: `const uint8_t LED = 13;        // give every pin a name

void setup() {                  // runs once, after power-on or reset
  pinMode(LED, OUTPUT);
}

void loop() {                   // runs over and over, forever
  digitalWrite(LED, HIGH);      // the pin goes to 5 V (or 3.3 V)
  delay(500);                   // wait 500 ms
  digitalWrite(LED, LOW);       // the pin goes to 0 V
  delay(500);
}`, after: "On other boards the LED is on another pin: use the constant `LED_BUILTIN` if your board has one. There is no operating system and no end: `loop` keeps running until the power is gone." },
    { t: "p", text: "An output pin set to HIGH is connected to the supply inside the chip, set to LOW to ground. Never connect two outputs together: if one is HIGH and the other LOW, you have a short circuit through both chips." },
    { t: "h", id: "floating", text: "Floating inputs and pull-ups" },
    { t: "p", text: "An input pin draws almost no current. If nothing is connected, the voltage drifts with every bit of interference: the pin **floats** and reads random values [@digitalpins]. An open button is exactly that: nothing connected. So give the pin a default level with a resistor." },
    { t: "figure", fig: "button", caption: "Open: the pull-up brings the pin to HIGH. Pressed: the button connects it to ground, LOW. The resistor prevents a short circuit." },
    { t: "p", text: "Nearly every chip has these resistors built in. `pinMode(pin, INPUT_PULLUP)` switches one on [@pinmode], so a button only needs two wires: pin and GND. The logic is then inverted: **pressed is LOW**." },
    { t: "note", kind: "warn", text: "GPIO 34 to 39 of the classic ESP32 are input-only and have no internal pull-ups [@esp32ds]. Add an external 10 kΩ, or choose another pin. Also use an external pull-up (4.7 to 10 kΩ) for long wires: the internal one of about 45 kΩ is weak and picks up noise." },
    { t: "h", id: "edges", text: "The press, not the state" },
    { t: "p", text: "`loop` runs thousands of times per second. If you count while the button is LOW, one press counts thousands of times. What you want is the **edge**: the moment it changes from HIGH to LOW. So remember the previous state." },
    { t: "predict", id: "pr-edge", title: "What does this count?", task: "The array plays the role of the pin: these are the values that are read one after another (0 = pressed).", code: `const int readings[] = {1, 1, 0, 0, 0, 1, 1, 0, 0, 1};

void setup() {
  Serial.begin(9600);
  int previous = 1;
  int count = 0;
  for (int now : readings) {
    if (previous == 1 && now == 0) count++;
    previous = now;
  }
  Serial.println(count);
}

void loop() {}`, options: ["1", "2", "4", "5"], tag: "edge", explain: "It only counts the changes from 1 to 0, and there are two of them. Without `previous` it would count all five zeros." },
    { t: "h", id: "bounce", text: "Bounce" },
    { t: "figure", fig: "bounce", caption: "A sketch of what a pin sees. The metal contacts literally bounce for a while before they rest." },
    { t: "p", text: "Most switches settle within a few milliseconds, but some take 10 ms or longer [@ganssle]. For a microcontroller that is an eternity: it sees several presses. The remedy is **debouncing**: only accept a new state when it has been stable for a while, say 20 to 50 ms." },
    { t: "code", id: "ex-debounce", title: "A debounced button that toggles an LED", run: false, code: `const uint8_t BUTTON = 4;
const uint8_t LED = 13;
const uint32_t DEBOUNCE_MS = 30;

bool stable = HIGH;             // the state we believe
bool lastRaw = HIGH;            // the last raw reading
uint32_t changedAt = 0;         // when the raw reading last changed
bool ledOn = false;

/* true exactly once per press */
bool buttonPressed() {
  bool raw = digitalRead(BUTTON);
  if (raw != lastRaw) {         // it moved: start the clock again
    lastRaw = raw;
    changedAt = millis();
  }
  if (raw != stable && millis() - changedAt >= DEBOUNCE_MS) {
    stable = raw;               // steady for long enough: believe it
    return stable == LOW;       // LOW = pressed (pull-up)
  }
  return false;
}

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (buttonPressed()) {
    ledOn = !ledOn;
    digitalWrite(LED, ledOn);
  }
}`, after: "No `delay` here: the program keeps running while it waits. `millis()` is the number of milliseconds since the start; lesson 13 is about it." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "bug", id: "bug-pullup", task: "A button is connected between pin 4 and GND. The LED flickers at random, even when nobody touches the button. Which line is the cause?", code: `void setup() {
  pinMode(4, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  bool pressed = digitalRead(4) == LOW;
  digitalWrite(13, pressed ? HIGH : LOW);
}`, line: 2, tag: "floating", explain: "With the button open, nothing holds the pin at a level: it floats. The internal pull-up fixes that.", fixed: `  pinMode(4, INPUT_PULLUP);` },
    { t: "quiz", id: "q-digital", questions: [
      { q: "With `INPUT_PULLUP` and a button to GND, `digitalRead` returns … while you press.", options: ["HIGH", "LOW"], answer: 1, tag: "pullup-inverted", explain: "The button connects the pin to ground, and that is much stronger than the pull-up." },
      { q: "Why is there a resistor in the pull-up at all? Why not a wire to the supply?", options: ["To save current while the button is open", "Because pressing the button would then short the supply to ground", "To slow the signal down"], answer: 1, tag: "pullup-inverted", explain: "With 10 kΩ at 5 V only 0.5 mA flows while you press. With a wire it would be a short circuit." },
      { q: "A button sometimes counts double. What is the best fix?", options: ["`delay(1000)` after each press", "Debounce: accept a state only after it has been stable for about 30 ms", "A pull-up with a higher resistance"], answer: 1, tag: "bounce", explain: "Bounce lasts milliseconds, so 30 ms is enough and nobody notices it. A second of `delay` makes the device feel broken." },
    ] },
    { t: "order", id: "ord-edge", title: "Count presses", task: "This piece of `loop` counts each press once (with a small delay as a simple debounce). Put the lines in the right order.", code: `bool now = digitalRead(BUTTON);
if (now != previous) {
  delay(20);
  previous = now;
  if (now == LOW) count++;
}`, also: [`bool now = digitalRead(BUTTON);
if (now != previous) {
  previous = now;
  delay(20);
  if (now == LOW) count++;
}`, `bool now = digitalRead(BUTTON);
if (now != previous) {
  previous = now;
  if (now == LOW) count++;
  delay(20);
}`, `bool now = digitalRead(BUTTON);
if (now != previous) {
  if (now == LOW) count++;
  previous = now;
  delay(20);
}`, `bool now = digitalRead(BUTTON);
if (now != previous) {
  if (now == LOW) count++;
  delay(20);
  previous = now;
}`, `bool now = digitalRead(BUTTON);
if (now != previous) {
  delay(20);
  if (now == LOW) count++;
  previous = now;
}`], tag: "edge", explain: "First read, then compare with the previous state. Everything inside the `if` happens once per change; the order there doesn't matter." },
    { t: "exercise", id: "ex-reaction", title: "A reaction timer", task: ["Build a game with one LED (with resistor) and one button. After a random wait of 2 to 5 seconds the LED goes on. The player presses as fast as possible, and the serial monitor shows the reaction time in milliseconds. Pressing too early is a foul."], starter: `const uint8_t BUTTON = 4;
const uint8_t LED = 13;

void setup() {
  // your code
}

void loop() {
  // your code
}`, hints: ["`random(2000, 5000)` gives a wait. Call `randomSeed(analogRead(A0))` in `setup` with nothing connected to A0: here a floating pin is useful.", "Store `millis()` when the LED goes on, and subtract it when the button is pressed.", "To catch a foul, don't use one long `delay`: loop until the time is up and check the button inside."], solution: `const uint8_t BUTTON = 4;
const uint8_t LED = 13;

bool pressed() { return digitalRead(BUTTON) == LOW; }

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  randomSeed(analogRead(A0));
}

void loop() {
  Serial.println("Get ready...");
  uint32_t wait = random(2000, 5000);
  uint32_t start = millis();
  bool foul = false;
  while (millis() - start < wait) {
    if (pressed()) foul = true;
  }

  if (foul) {
    Serial.println("Too early!");
  } else {
    digitalWrite(LED, HIGH);
    uint32_t on = millis();
    while (!pressed()) {}
    Serial.print(millis() - on);
    Serial.println(" ms");
    digitalWrite(LED, LOW);
  }

  while (pressed()) {}          // wait until the button is released
  delay(1000);
}`, explainSolution: "Bounce doesn't matter here: the first contact is the moment you want. That is worth noticing. You only debounce when it is needed.", ideas: ["Two players with two buttons: who was first?", "Keep the best time and show it."] },
  ],
});

/* ================================================================ 10. analog */
Course.lessons.push({
  id: "analog",
  part: "mcu",
  title: "Analog input and PWM output",
  summary: "From a voltage to a number and back: ADC, resolution, noise and dimming.",
  intro: "The world isn't only on or off. An **ADC** turns a voltage into a number. With **PWM**, a digital pin can act as if it gives something in between.",
  goals: ["convert an ADC reading to volts, and back", "avoid the integer division trap", "read a sensor calmly by averaging", "dim an LED with PWM, and say what PWM is not"],
  ideas: ["Read a potentiometer and draw the value as a bar of `#` characters in the serial monitor.", "Make a night light: the darker it is, the brighter the LED. Which readings are *dark* and *light* in your room?", "Compare your ADC with a multimeter at ten voltages and put the errors in a table."],
  blocks: [
    { t: "h", id: "adc", text: "From voltage to number" },
    { t: "p", text: "An ADC with n bits divides the range from 0 V to its **reference voltage** into 2ⁿ steps. The UNO R3 has 10 bits, so 1024 steps of 5 V / 1024 = 4.9 mV. The ADCs of the ESP32 and the Pico have 12 bits. But look at what `analogRead` returns: an ESP32 gives 12 bits [@esp32adc], while an UNO R4 and a Pico start at 10 bits, to stay compatible, until you call `analogReadResolution(12)` [@analogread]." },
    { t: "lab", id: "lab-adc", lab: "adc", title: "An analog input", tryThis: ["Put 1.65 V on a 5 V input and on a 3.3 V input. Why do the readings differ?", "Go above the reference voltage."] },
    { t: "code", id: "ex-read", title: "Reading a potentiometer in volts", run: false, code: `const uint8_t POT = A0;
const float VREF = 5.0;         // measure your real supply voltage
const int STEPS = 1024;         // 4096 for 12 bits

void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(POT);
  float volts = raw * VREF / STEPS;
  Serial.print(raw);
  Serial.print("  ");
  Serial.println(volts, 3);
  delay(200);
}`, after: "Connect the outer legs of the potentiometer to the supply and ground, and the middle one to the pin. It is an adjustable voltage divider." },
    { t: "predict", id: "pr-intdiv", title: "Two ways to calculate volts", code: `void setup() {
  Serial.begin(9600);
  int raw = 512;
  float a = raw / 1024 * 5.0;
  float b = raw * 5.0 / 1024;
  Serial.println(a);
  Serial.println(b);
}

void loop() {}`, options: ["2.50\n2.50", "0.00\n2.50", "2.00\n2.50", "0.00\n0.00"], tag: "int-division", explain: "`raw / 1024` divides two integers, and the result is an integer: 0. Then 0 × 5.0 is 0. In the second line `raw * 5.0` is calculated first, and that is a `float`." },
    { t: "h", id: "noise", text: "Noise" },
    { t: "p", text: "The last digits of a reading always dance. Some habits that help:" },
    { t: "list", items: ["**Average** 8 to 64 readings; the noise drops with the square root of the number.", "Put **100 nF** from the pin to ground, close to the chip.", "Keep the source resistance low. The ATmega328P is made for sources of about 10 kΩ or less [@atmega328p]. A capacitor helps here too.", "Keep analog wires short, and away from motors and PWM signals.", "Don't demand accuracy the ADC doesn't have: for precise measurements use an external one such as the ADS1115, or a digital sensor."] },
    { t: "note", kind: "warn", title: "The ADC of the ESP32", text: ["It isn't linear, especially near 0 V and near 3.3 V. Use `analogReadMilliVolts(pin)`, which applies the factory calibration [@esp32adc], and stay between about 0.15 and 2.4 V.", "On the classic ESP32 the pins of **ADC2 don't work while Wi-Fi is on** [@espgpio]. Use GPIO 32 to 39 (ADC1)."] },
    { t: "h", id: "sensors", text: "Resistive sensors" },
    { t: "p", text: "An ADC measures voltage, but an LDR (light) or NTC (temperature) changes its *resistance*. Make a divider with a fixed resistor. Choose that resistor about equal to the sensor's resistance in the middle of the range you care about: there the voltage changes most." },
    { t: "h", id: "pwm", text: "PWM: dimming by switching" },
    { t: "p", text: "Most chips can't put out 2 V. Instead they switch a pin on and off quickly and vary the share of time it is on: the **duty cycle**. That is pulse-width modulation [@analogoutput]." },
    { t: "lab", id: "lab-pwm", lab: "pwm", title: "Pulse-width modulation", tryThis: ["Set 50%. What would a multimeter show? And what does the pin really do?"] },
    { t: "code", id: "ex-pwm", title: "A breathing LED", run: false, code: `const uint8_t LED = 9;          // UNO: a pin marked with ~

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int d = 0; d <= 255; d++) { analogWrite(LED, d); delay(4); }
  for (int d = 255; d >= 0; d--) { analogWrite(LED, d); delay(4); }
}` },
    { t: "p", text: "Our eyes are not linear: from 0 to 50 looks like a big step, from 200 to 250 like nothing. For a smooth fade, use the square: `d * d / 255`." },
    { t: "p", text: "The frequency matters too. About 500 Hz is fine for an LED, but a motor may whine at that; 20 kHz is above what we hear. On an ESP32 you choose it yourself [@ledc]:" },
    { t: "code", id: "ex-ledc", title: "ESP32: choose frequency and resolution", run: false, code: `const uint8_t MOTOR = 18;

void setup() {
  ledcAttach(MOTOR, 20000, 10);   // pin, 20 kHz, 10 bits: 0 to 1023
  ledcWrite(MOTOR, 512);          // 50%
}

void loop() {}`, after: "This is the function of ESP32 core 3. Older examples use `ledcSetup` and `ledcAttachPin`, which no longer exist." },
    { t: "note", kind: "deeper", text: "A real analog output is called a **DAC**. The classic ESP32 has two (GPIO 25 and 26, 8 bits), the UNO R4 one. PWM with an RC low-pass filter behind it is a simple alternative for signals that change slowly." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-analog", questions: [
      { q: "A 12-bit ADC with a 3.3 V reference reads 2048. What is the voltage?", options: ["0.8 V", "1.65 V", "2.5 V"], answer: 1, tag: "adc-ref", explain: "2048 / 4096 = one half; half of 3.3 V is 1.65 V." },
      { q: "`analogWrite(pin, 127)` on a 5 V pin. What does the input of another chip see?", options: ["A steady 2.5 V", "0 V and 5 V in turns", "Nothing"], answer: 1, tag: "pwm-analog", explain: "PWM is still a digital signal at full voltage. That is why PWM does not protect a 3.3 V input against 5 V." },
      { q: "Your ESP32 reads a sensor on GPIO 25 perfectly, until you switch on Wi-Fi. Why?", options: ["Wi-Fi uses too much memory", "GPIO 25 belongs to ADC2, which Wi-Fi needs", "The sensor is broken"], answer: 1, tag: "adc2", explain: "Move the sensor to an ADC1 pin: GPIO 32 to 39." },
    ] },
    { t: "exercise", id: "ex-smooth", title: "A calm sensor", task: ["Write a function `int readSmooth(uint8_t pin)` that takes 16 readings and returns the average, without risk of overflow. Then write a sketch that switches an LED on in the dark, **without flicker around the limit**: on under 300, off only above 350."], starter: `const uint8_t SENSOR = A0;
const uint8_t LED = 13;

int readSmooth(uint8_t pin) {
  // your code
  return 0;
}

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  // your code
}`, hints: ["16 × 1023 = 16 368 just fits in the 16-bit `int` of an UNO, but 16 × 4095 = 65 520 doesn't. Which type is safe?", "Two limits: remember in a variable whether the light is on, and only change it when the reading passes the *other* limit."], solution: `const uint8_t SENSOR = A0;
const uint8_t LED = 13;

int readSmooth(uint8_t pin) {
  uint32_t sum = 0;
  for (uint8_t i = 0; i < 16; i++) sum += analogRead(pin);
  return sum / 16;
}

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  static bool on = false;         // keeps its value between calls
  int light = readSmooth(SENSOR);
  if (light < 300) on = true;
  else if (light > 350) on = false;
  digitalWrite(LED, on);
  delay(50);
}`, explainSolution: "Two different limits for on and off are called **hysteresis**. Your thermostat does it too. Every time you compare a measurement with a limit, ask yourself whether you need it." },
  ],
});

/* ================================================================ 11. buses */
Course.lessons.push({
  id: "buses",
  part: "mcu",
  title: "Talking to chips: UART, I2C and SPI",
  summary: "Three ways to connect sensors and displays, and what to check when they stay silent.",
  intro: "Modern sensors do the measuring themselves and send you numbers. They nearly all speak one of three languages.",
  goals: ["choose between UART, I2C and SPI", "wire each of them correctly", "find the address of an I2C device", "put bytes together into a number"],
  ideas: ["Connect two boards by UART and let a button on one switch an LED on the other.", "Read the ID register of an I2C sensor without a library, using only its datasheet.", "Look at an I2C message with a logic analyser and find address, acknowledge bit and data."],
  blocks: [
    { t: "h", id: "compare", text: "The three at a glance" },
    { t: "table", head: ["", "UART (serial)", "I2C", "SPI"], rows: [["Wires", "2: TX, RX", "2: SDA, SCL", "4: SCK, MOSI, MISO, CS"], ["Devices", "2", "many, by address", "many, one CS wire each"], ["Clock", "none: agree on the speed", "from the controller", "from the controller"], ["Usual speed", "9600 to 921 600 bit/s", "100 or 400 kbit/s", "1 to 80 Mbit/s"], ["Typical use", "GPS, debugging, modules", "sensors, small displays", "SD cards, colour displays"]] },
    { t: "p", text: "All three need a **shared ground** and matching voltage levels." },
    { t: "h", id: "uart", text: "UART" },
    { t: "p", text: "Each side sends on TX and listens on RX, so **cross them**: TX to RX, RX to TX. There is no clock, so both sides must use the same speed (*baud rate*). Garbage characters nearly always mean different speeds [@sfserial]." },
    { t: "lab", id: "lab-uart", lab: "uart", title: "One character on the wire", tryThis: ["`U` gives a special pattern. Why would it be popular for testing the speed?", "Compare `A` and `a`: which bit differs?"] },
    { t: "h", id: "i2c", text: "I2C" },
    { t: "figure", fig: "i2c", caption: "Any number of devices on two wires. The controller calls an address, and the device with that address answers." },
    { t: "p", text: "Devices only ever pull the lines **low**; resistors pull them high again [@i2cspec]. Without pull-ups nothing works. 4.7 kΩ is a good start for 100 kbit/s. Long wires and many devices add capacitance, which makes the edges slow; then use 2.2 kΩ or a lower speed [@i2cpullup]. Most modules already have pull-ups. Check which voltage they pull to: a 5 V module on an ESP32 puts 5 V on its pins." },
    { t: "code", id: "ex-scan", title: "I2C scanner: who is there?", run: false, code: `#include <Wire.h>

void setup() {
  Serial.begin(115200);
  Wire.begin();                 // ESP32: Wire.begin(SDA, SCL) for other pins
  for (uint8_t address = 1; address < 127; address++) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) {   // 0 = somebody answered
      Serial.print("Found 0x");
      Serial.println(address, HEX);
    }
  }
  Serial.println("Done");
}

void loop() {}`, after: "Always run this first when you connect a new I2C device. Nothing found? Look at power, ground, swapped SDA and SCL, and pull-ups, in that order." },
    { t: "note", kind: "tip", text: "Two identical sensors have the same address and answer at the same time. Many have a pin to choose a second address. If not, use the second I2C bus of your chip or a multiplexer (TCA9548A)." },
    { t: "h", id: "spi", text: "SPI" },
    { t: "p", text: "SPI is fast and simple: on every clock pulse one bit goes out and one comes in. Each device has its own **chip select** (CS), which is LOW while you talk to it [@sfspi]. Set all CS pins HIGH before you start, or several devices answer at once. Datasheets mention one of four **modes** (clock polarity and phase); mode 0 is the most common." },
    { t: "h", id: "bytes", text: "From bytes to numbers" },
    { t: "p", text: "A bus carries bytes. A 16-bit measurement arrives in two parts that you put together with a shift and an OR. The datasheet says which byte comes first, and whether the number can be negative." },
    { t: "predict", id: "pr-bytes", title: "A temperature sensor sent two bytes", task: "The high byte comes first; one step is 1/256 °C.", code: `void setup() {
  Serial.begin(9600);
  uint8_t high = 0x19;
  uint8_t low = 0x80;
  int16_t raw = (high << 8) | low;
  Serial.println(raw);
  Serial.println(raw / 256.0, 2);
}

void loop() {}`, options: ["153\n0.60", "6528\n25.50", "32793\n128.10", "6528\n25.00"], tag: "byte-order", explain: "0x19 is 25, shifted by 8 bits that is 25 × 256 = 6400. Add 0x80 = 128 and you have 6528. Divided by 256: 25.5 °C." },
    { t: "p", text: "Use `int16_t`, not `int`, for a signed 16-bit value. On an ESP32 `int` has 32 bits, so −1 °C would appear as a large positive number." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-buses", questions: [
      { q: "You connect a GPS module by UART and receive nothing. Its TX goes to your TX. What's wrong?", options: ["Nothing, TX belongs to TX", "TX must go to RX", "UART needs pull-ups"], answer: 1, tag: "tx-rx", explain: "What one side sends, the other must receive. Two TX pins together are two outputs working against each other." },
      { q: "The I2C scanner finds nothing at all, though power and ground are right. What is missing most often on a bare chip?", options: ["A clock crystal", "The pull-up resistors on SDA and SCL", "A CS wire"], answer: 1, tag: "i2c-pullup", explain: "The lines can only be pulled low. Without a resistor they never become high." },
      { q: "You want to write images to a colour display quickly. Which bus?", options: ["I2C", "SPI", "UART at 9600"], answer: 1, tag: "bus-choice", explain: "A 240 × 240 image in 16-bit colour is 115 KB. Over I2C at 400 kbit/s that takes over two seconds, over SPI at 40 Mbit/s about 25 milliseconds." },
      { q: "The serial monitor shows `⸮⸮x⸮`. What do you check first?", options: ["The baud rate in the monitor and in the sketch", "The LED", "The I2C address"], answer: 0, tag: "baud", explain: "`Serial.begin(115200)` and a monitor at 9600: the bits are read at the wrong moments." },
    ] },
    { t: "bug", id: "bug-signed", title: "Freezing gives 255°", task: "This ESP32 sketch works in summer. At −1 °C it shows about 255 °C. Which line is the cause? (One step is 1/256 °C.)", code: `float toCelsius(uint8_t high, uint8_t low) {
  int raw = (high << 8) | low;
  float celsius = raw / 256.0;
  return celsius;
}`, line: 2, tag: "byte-order", explain: "−1 °C is sent as 0xFF00. In a 32-bit `int` that is +65 280, so 255 °C. In an `int16_t` the highest bit is the sign, and it is −256, so −1 °C.", fixed: `  int16_t raw = (high << 8) | low;` },
    { t: "exercise", id: "ex-weather", title: "Read a real sensor", task: ["Connect an I2C sensor you have (BME280, SHT31, AHT20 …). Find its address with the scanner. Install its library and print a measurement every two seconds.", "Then make it robust: what does your sketch do when the sensor isn't there at the start? And when you pull out a wire while it runs?"], hints: ["Most libraries have a `begin()` that returns `false` when the sensor doesn't answer.", "`isnan(value)` tells you whether a library returned *not a number*."], solution: `#include <Wire.h>
#include <Adafruit_BME280.h>

Adafruit_BME280 bme;
bool sensorOk = false;

void setup() {
  Serial.begin(115200);
  Wire.begin();
}

void loop() {
  if (!sensorOk) {
    sensorOk = bme.begin(0x76);
    if (!sensorOk) Serial.println("No BME280 at 0x76, trying again");
  } else {
    float t = bme.readTemperature();
    if (isnan(t) || t < -40 || t > 85) {
      Serial.println("Bad reading, starting the sensor again");
      sensorOk = false;
    } else {
      Serial.print(t, 1);
      Serial.println(" C");
    }
  }
  delay(2000);
}`, explainSolution: "Many examples end with `while (true);` when the sensor is missing. A device on a shelf then needs somebody to reset it. Trying again costs three lines." },
  ],
});

/* ================================================================ 12. actuators */
Course.lessons.push({
  id: "actuators",
  part: "mcu",
  title: "Sensors, motors, servos and LEDs",
  summary: "Making things move and light up, and choosing the sensor that fits.",
  intro: "Now your circuit starts to touch the world. This is also where the largest currents and the most electrical noise come from.",
  goals: ["choose a suitable sensor for a job", "tell DC motors, servos and steppers apart", "control a motor in both directions with an H-bridge", "connect addressable LEDs reliably"],
  ideas: ["Let a servo point at the temperature on a paper dial.", "Measure the stall current of a small motor: hold the axle for a second while you measure.", "Compare a cheap and a good temperature sensor over a day, and plot the difference."],
  blocks: [
    { t: "h", id: "choose", text: "Choosing a sensor" },
    { t: "table", head: ["You want to know", "Common choice", "Avoid / mind"], rows: [["Temperature, humidity", "SHT31, BME280, AHT20 (I2C)", "DHT11: coarse and slow. Keep the sensor away from warm chips"], ["Temperature in liquid", "DS18B20, waterproof (1-Wire)", "needs a 4.7 kΩ pull-up; many counterfeits"], ["Distance", "VL53L0X (laser, I2C), HC-SR04 (ultrasound)", "ultrasound: soft materials absorb it, and the output is 5 V"], ["Movement of people", "PIR HC-SR501, radar LD2410", "PIR needs up to a minute after switching on"], ["Soil moisture", "capacitive sensor", "resistive forks corrode within weeks"], ["Light", "BH1750 (I2C), LDR", "an LDR is cheap but not calibrated"], ["Position, movement", "MPU-6050 or newer IMU", "drift: the angle from a gyroscope alone slides away"]] },
    { t: "p", text: "A sensor has **resolution** (the smallest step), **accuracy** (how close to the truth) and **repeatability**. A display with 21.37 °C says nothing about accuracy: ±0.5 °C is normal. Compare with something you trust and correct the difference: calibrating." },
    { t: "h", id: "motors", text: "Three kinds of motor" },
    { t: "table", head: ["", "DC motor", "Servo", "Stepper"], rows: [["Moves", "turns on and on", "to an angle, usually 0–180°", "in exact steps, often 200 per turn"], ["Control", "PWM through a driver", "one signal wire", "a driver with STEP and DIR"], ["Knows its position", "no", "yes, inside", "as long as it misses no steps"], ["Use", "wheels, fans, pumps", "steering, arms, flaps", "3D printers, clocks"]] },
    { t: "p", text: "Every motor takes the most current when it stands still: the **stall current**, often five to ten times the normal current. Choose the supply and the driver for that." },
    { t: "h", id: "hbridge", text: "Forwards and backwards" },
    { t: "figure", fig: "hbridge", caption: "S1 and S4 closed: the current goes through the motor from left to right. S2 and S3 closed: the other way. S1 and S3 together: a short circuit." },
    { t: "p", text: "Don't build an H-bridge from loose transistors. A modern driver chip prevents the short circuit and has the flyback diodes built in. Good ones are the TB6612 and DRV8833. Both have a standby pin (STBY or SLEEP) that must be HIGH, or the motor never moves. The well-known L298N is old, needs external diodes (most modules have them) and loses about 2 V, so a 6 V motor only gets 4 V, and the chip gets hot." },
    { t: "code", id: "ex-motor", title: "One motor on a TB6612 or similar driver", run: false, code: `const uint8_t IN1 = 7, IN2 = 8, PWM_PIN = 9;

/* speed from -255 (full reverse) to 255 (full forward) */
void motor(int speed) {
  speed = constrain(speed, -255, 255);
  digitalWrite(IN1, speed > 0);
  digitalWrite(IN2, speed < 0);
  analogWrite(PWM_PIN, abs(speed));
}

void setup() {
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(PWM_PIN, OUTPUT);
}

void loop() {
  motor(180);  delay(2000);
  motor(0);    delay(500);        // stop before you reverse
  motor(-180); delay(2000);
  motor(0);    delay(500);
}` },
    { t: "h", id: "servo", text: "Servos and relays" },
    { t: "p", text: "A servo gets a pulse 50 times per second. The width sets the angle: about 1 ms for one end and 2 ms for the other, though many servos need a wider range for their full angle. The library does this for you. Feed a servo from the 5 V **supply**, with 470 µF next to it, and never from the 3.3 V pin." },
    { t: "p", text: "A relay is a switch moved by a coil: electrically separated from your circuit, but slow, audible and power-hungry. For low-voltage DC a MOSFET is nearly always better. For mains, see [the rules in lesson 3](#/lesson/safety/danger)." },
    { t: "h", id: "neopixel", text: "Addressable LEDs" },
    { t: "p", text: "In a WS2812B strip (*NeoPixel*) each LED has its own chip. One data wire controls hundreds of them. Four rules prevent most trouble [@neopixel]:" },
    { t: "list", items: ["Count on up to 60 mA per LED, and feed long strips at several points.", "A large capacitor (500 to 1000 µF) across the supply of the strip.", "A resistor of 300 to 500 Ω in the data line, close to the first LED.", "A 3.3 V board gives a data signal that is really too low at 5 V. It may work; a level shifter makes it reliable."] },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-actuators", questions: [
      { q: "Your robot restarts whenever the motors start. What helps?", options: ["A longer `delay` in `setup`", "A separate supply (or regulator) for the logic, large capacitors, and a shared ground", "Faster PWM"], answer: 1, tag: "brownout", explain: "The starting current makes the shared supply dip. Separate the two, but keep the grounds connected." },
      { q: "You need a curtain to stop at exactly the same place every day. Which motor is the simplest choice?", options: ["DC motor with a fixed time", "Stepper with an end switch", "Hobby servo"], answer: 1, tag: "motor-choice", explain: "A stepper counts steps and the end switch gives it a zero point after switching on. The speed of a DC motor depends on load and voltage." },
      { q: "A driver drops 2 V, and the motor takes 1 A from 6 V. How much heat is in the driver?", options: ["2 W", "4 W", "6 W"], answer: 0, tag: "power", explain: "P = 2 V × 1 A = 2 W: a third of the energy. A TB6612 has about 0.5 Ω of resistance, so it loses 0.5 W: a quarter of that." },
      { q: "A sensor shows 21.37 °C and has an accuracy of ±0.5 °C. What do you know?", options: ["It is 21.37 °C", "It is somewhere between about 20.9 and 21.9 °C", "Nothing"], answer: 1, tag: "accuracy", explain: "The decimals are resolution, not accuracy. They are useful for seeing small **changes**." },
    ] },
    { t: "exercise", id: "ex-fan", title: "A fan that knows the temperature", task: ["Design and build a fan (5 or 12 V, DC) that starts at 26 °C, runs at full speed at 32 °C and is proportional in between. It should stop only under 25 °C. Use a temperature sensor and a MOSFET.", "Write the function that turns a temperature into a PWM value first, and test it with made-up temperatures in the serial monitor."], starter: `/* temperature in °C → PWM value from 0 to 255 */
uint8_t fanSpeed(float celsius, bool running) {
  // your code
  return 0;
}`, hints: ["Most fans don't start at a low duty cycle. Let the range begin at about 80.", "Hysteresis: the limit depends on whether the fan is already running."], solution: `/* temperature in °C → PWM value from 0 to 255 */
uint8_t fanSpeed(float celsius, bool running) {
  if (isnan(celsius)) return 255;             // sensor broken: play safe
  float limit = running ? 25.0 : 26.0;        // hysteresis
  if (celsius < limit) return 0;
  if (celsius >= 32.0) return 255;
  if (celsius < 26.0) return 80;              // still running: lowest speed
  return 80 + (celsius - 26.0) / 6.0 * 175;   // 80 at 26 °C, 255 at 32 °C
}

void setup() {
  Serial.begin(9600);
  const float tests[] = {24, 25.5, 26, 29, 32, 40};
  for (float t : tests) {
    Serial.print(t, 1);
    Serial.print(": off ");
    Serial.print(fanSpeed(t, false));
    Serial.print(", running ");
    Serial.println(fanSpeed(t, true));
  }
}

void loop() {}`, explainSolution: "What happens when the sensor fails is a design decision. For cooling, full speed is safe. For a heater it would be **off**. This is called a **fail-safe** state." },
  ],
});
