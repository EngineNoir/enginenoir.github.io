/* part2.js: lesson 4 of "Encryption": the Enigma. See the top of part1.js for the format. */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 4. Enigma */
Course.lessons.push({
  id: "enigma",
  part: "machine",
  title: "Enigma: a cipher that keeps changing",
  summary: "Rotors, reflector, plugboard and the double step, in a working machine.",
  intro: "The Enigma was patented in 1918 by Arthur Scherbius, and later used by the German army [@cmhist]. Press a key and a lamp shows the encrypted letter. Press the same key again and a different lamp lights up.",
  goals: ["follow the current through plugboard, rotors and reflector", "set up the machine and decrypt a real message", "explain the double step", "explain how a letter that never becomes itself helped the codebreakers"],
  ideas: ["Give a friend a ciphertext and all your settings, except the start position of the right rotor. How many tries do they need?", "Turn the reflector from B to C and nothing else. How many letters of the output change?"],
  blocks: [
    { t: "h", id: "path", text: "The path of the current" },
    { t: "olist", items: [
      "**Plugboard**: a cable swaps two letters. Letters without a cable stay the same.",
      "**Three rotors**, from right to left. Each has 26 contacts on both sides and a tangle of wires inside, so every letter comes out as another one.",
      "**Reflector**: sends the current back through a different wire.",
      "**Three rotors again**, now from left to right, and the plugboard once more. Then the lamp lights up.",
    ] },
    { t: "p", text: "A rotor is just one fixed substitution. The trick is that the rotors **turn**: with every key press the wires are in a new place, so every letter of the message has its own alphabet." },
    { t: "lab", id: "lab-enigma", lab: "enigma", title: "The Enigma I", text: "Type a message or press the keys. The yellow line is the current on its way in, the blue dashed line is the way back. The rotor wiring is that of the real machine [@cmwiring].", tryThis: ["Type `AAAAAA`. Which outputs do you get? Does A ever appear?", "Press *Use the output as the message*. Which settings did you have to change to decrypt?", "Load the message from the manual. It is German: X stands for a full stop, and Q for CH.", "Then change one single setting, and see what is left of the message."] },
    { t: "h", id: "settings", text: "The settings are the key" },
    { t: "table", head: ["Setting", "What it does"], rows: [
      ["Rotors and their order", "3 out of 5, in any order: 60 ways"],
      ["Ring setting", "turns the wiring inside a rotor against the letters on its ring"],
      ["Start position", "the letters in the windows before you start: 26 × 26 × 26 = 17,576"],
      ["Plugboard", "with 10 cables: 150,738,274,937,250 ways"],
    ] },
    { t: "p", text: "Rotor order, start position and plugboard together already give almost 159 quintillion settings (159 with 18 zeros). Sender and receiver used the same settings of the day, from a printed list. Because of the reflector, the machine works both ways: with the same settings, typing the ciphertext gives the message." },
    { t: "p", text: "The message from the manual is a real one. It comes from German instructions of 1930, and still decrypts without a single mistake [@cellar1930]." },
    { t: "h", id: "stepping", text: "How the rotors turn" },
    { t: "p", text: "On every key press the right rotor moves one place, **before** the current flows. Each rotor has a notch. When the right rotor passes its notch, the middle one moves too. When the middle rotor passes its notch, the left one moves." },
    { t: "p", text: "It is almost a mileage counter, but not quite. The pawl that turns the left rotor also pushes the middle rotor along. So the middle rotor sometimes moves on two key presses in a row: the **double step** [@hamer1997]." },
    { t: "table", head: ["Key press", "Left (III)", "Middle (II)", "Right (I)", "What happens"], rows: [
      ["start", "A", "D", "O", ""],
      ["1", "A", "D", "P", ""],
      ["2", "A", "D", "Q", "the right rotor is at its notch"],
      ["3", "A", "E", "R", "the middle rotor moves, and is now at its own notch"],
      ["4", "B", "F", "S", "the middle rotor moves again, together with the left one"],
      ["5", "B", "F", "T", ""],
    ] },
    { t: "p", text: "Press *Show a double step* in the lab to see it happen. The machine skips some positions this way, so the rotors come back to the same position after 26 × 25 × 26 = 16,900 key presses instead of 17,576." },
    { t: "h", id: "broken", text: "How it was broken" },
    { t: "p", text: "The number of settings was not the weak spot. The Polish mathematicians Marian Rejewski, Jerzy Różycki and Henryk Zygalski broke the military Enigma in the 1930s, and gave their knowledge to France and Britain just before the war [@cmhist]. The codebreakers at Bletchley Park, among them Alan Turing, built on it." },
    { t: "p", text: "One weak spot is the reflector. The current never goes back through the same wire, so **a letter never becomes itself** [@cmworking]. Suppose you expect the word WETTER (weather) in a message. Slide it along the ciphertext: wherever a letter meets itself, the word can't be there. That rules out many positions, and what is left can be tested by machine." },
    { t: "note", kind: "tip", text: "Human habits helped at least as much: fixed phrases, predictable reports and lazy start positions. A cipher is only as strong as the way people use it." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-enigma", questions: [
      { q: "You press A three times. Why do three different lamps light up?", options: ["The plugboard changes after each letter", "The right rotor turns before each letter, so the current takes another path", "The machine picks a random letter"], answer: 1, tag: "stepping", explain: "Nothing in the machine is random. The rotors move in a fixed way, and that is why the receiver can follow." , why: { 2: "Then the receiver could never decrypt the message." } },
      { q: "In a ciphertext you see `Q` at position 5. What do you know about letter 5 of the message?", options: ["Nothing", "It is not a Q", "It is connected to Q with a cable"], answer: 1, explain: "Because of the reflector, a letter never becomes itself. A small leak, but it occurs at every position." },
      { q: "The windows show A E R, with rotor II (notch E) in the middle and rotor I (notch Q) on the right. What do they show after the next key press?", options: ["A E S", "A F S", "B F S", "B E S"], answer: 2, tag: "stepping", explain: "The middle rotor is at its notch, so the left rotor moves, and the middle one is pushed along: the double step. The right rotor always moves." },
    ] },
    { t: "exercise", id: "ex-crib", lang: "text", title: "Where can the word be?", task: ["You intercepted `QWETRZTU` and expect the word `WETTER` in it. The word has 6 letters, so it can start at position 1, 2 or 3.", "At which positions is it impossible?"], hints: ["Write the word under the ciphertext, three times, each time one place further.", "A position is impossible as soon as one letter stands under itself."], solution: `ciphertext  Q W E T R Z T U
start at 1  W E T T E R        4th place: T under T, impossible
start at 2    W E T T E R      2nd place: W under W, impossible
start at 3      W E T T E R    no letter under itself: possible

Only position 3 is left.`, explainSolution: "With a longer word and a longer message, this rules out most of the positions without any calculation." },
    { t: "exercise", id: "ex-step", lang: "text", title: "Predict the rotors", task: ["Left rotor I, middle rotor II (notch E), right rotor III (notch V). The windows show `ADU`.", "Which letters do they show after each of the next four key presses? Write them down first, then set up the lab and check."], hints: ["The right rotor moves on every key press.", "When the right window shows V, the next key press moves the middle rotor too."], solution: `start  A D U
1      A D V    the right rotor is now at its notch
2      A E W    the middle rotor moves, and is now at its notch
3      B F X    double step: left and middle move
4      B F Y`, explainSolution: "Do you see the middle rotor move twice in a row, from D to E to F?" },
  ],
});
