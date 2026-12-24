/*
 * part1.js: lessons 1–3 of "Encryption": Caesar, Vigenère and Vernam.
 *
 * The format of a lesson and of its blocks is explained at the top of js/pydeep/content/part1.js.
 * What this course adds or does differently:
 *   { t: "lab", id, lab, title, text, tryThis? }   an interactive lab from js/encryption/labs.js
 *   exercise: no tests; lang: "text" for a solution in words
 * There are no programs with recorded output. After a change: node tools/encryption-check.js
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 1. Caesar */
Course.lessons.push({
  id: "caesar",
  part: "classic",
  title: "Caesar: shift the alphabet",
  summary: "The simplest cipher, the words you need, and why 26 keys are not enough.",
  intro: "Julius Caesar wrote confidential letters with a shifted alphabet: D stood for A, and so on [@suetonius]. It is a weak cipher, and a good place to learn the words.",
  goals: ["use the words plaintext, ciphertext, key, encrypt and decrypt", "encrypt and decrypt with a shift", "break a Caesar cipher in two ways", "explain why the key must be secret and the method need not be"],
  ideas: ["Encrypt a short message for a friend with a shift that you don't tell. How long does it take them?", "Count the letters in a page of a book. Which five are used most? Try it in another language too."],
  blocks: [
    { t: "h", id: "words", text: "The words" },
    { t: "table", head: ["Word", "Meaning"], rows: [
      ["plaintext", "the readable message"],
      ["ciphertext", "the unreadable result"],
      ["key", "the secret that turns one into the other"],
      ["encrypt, decrypt", "from plaintext to ciphertext, and back"],
      ["cipher", "the method"],
    ] },
    { t: "p", text: "In a Caesar cipher the key is a number: how many places each letter moves. With key 3, A becomes D and B becomes E. After Z you start again at A, so X becomes A." },
    { t: "lab", id: "lab-caesar", lab: "caesar", title: "The shifted alphabet", text: "Type a message and move the slider. The top row is the message, the blue row is the result.", tryThis: ["Encrypt with shift 13, and then encrypt the result with shift 13 again. What do you get, and why?", "Decrypt `KHOOR` with shift 3."] },
    { t: "p", text: "Number the letters from A = 0 to Z = 25, and the cipher is a small sum: ciphertext = (plaintext + key) mod 26. \"Mod 26\" is the remainder after dividing by 26. It is what brings you from Z back to A. You will see mod again in lesson 5." },
    { t: "h", id: "break", text: "Breaking it" },
    { t: "p", text: "There are only 26 shifts, and one of them does nothing. So an attacker tries them all and reads the one that makes sense. Trying every key is called **brute force**." },
    { t: "lab", id: "lab-brute", lab: "brute", title: "Try every key", text: "This message was intercepted. Which key was used?", tryThis: ["Find the message by reading the list.", "Now sort the list. How does the page know, without understanding the language?", "Paste a ciphertext that you made in the first lab."] },
    { t: "p", text: "The second way is **counting letters**. In English, E is the most common letter, at about 12% [@frequencies]. A shift moves the letters but doesn't change how often they occur. If the ciphertext is full of H, then H is probably E, and the key is 3." },
    { t: "note", kind: "deeper", title: "The enemy knows the system", text: "Never count on nobody knowing your method. Methods leak, get stolen, or are worked out. Designers assume that the enemy knows the system and lacks only the key [@shannon1949]. That is why modern ciphers are public, and still safe." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-caesar", questions: [
      { q: "You encrypt the letter Y with key 4. What do you get?", options: ["U", "B", "C", "D"], answer: 2, explain: "Y, Z, A, B, C: four steps on from Y is C. In numbers: (24 + 4) mod 26 = 2, and 2 is C.", why: { 0: "That is four steps back: you decrypted." } },
      { q: "Why is the Caesar cipher unsafe?", options: ["The ciphertext is as long as the message", "There are so few keys that you can try them all", "Everyone knows the method", "It only works for capitals"], answer: 1, tag: "few-keys", explain: "With 25 useful keys, trying them all takes a minute by hand. That everyone knows the method is no problem for a good cipher.", why: { 2: "A good cipher stays safe when everyone knows the method. Something else is wrong here." } },
      { q: "A friend invents a cipher and says: \"It's safe, because nobody knows how it works.\" What is wrong with that?", options: ["Nothing, as long as they tell no one", "Only computers can make safe ciphers", "If the method leaks, every message is readable, and you can't simply replace a method"], answer: 2, tag: "secret-method", explain: "A key is easy to replace, a method is not. So the safety has to come from the key alone." },
    ] },
    { t: "exercise", id: "ex-caesar", lang: "text", title: "By hand", task: ["Encrypt `ZEBRA` with key 5, on paper, with the formula: ciphertext = (plaintext + key) mod 26.", "Then write down the formula for decrypting."], hints: ["A = 0, B = 1, … Z = 25. So Z is 25.", "25 + 5 = 30. What is left when you divide 30 by 26?"], solution: `Z = 25   (25 + 5) mod 26 =  4   E
E =  4   ( 4 + 5) mod 26 =  9   J
B =  1   ( 1 + 5) mod 26 =  6   G
R = 17   (17 + 5) mod 26 = 22   W
A =  0   ( 0 + 5) mod 26 =  5   F

ZEBRA becomes EJGWF

plaintext = (ciphertext - key) mod 26`, explainSolution: "Check it with the first lab. In Python, `(4 - 5) % 26` gives 25. In many other languages you get -1, so there you add 26 first." },
  ],
});

/* ================================================================ 2. Vigenère */
Course.lessons.push({
  id: "vigenere",
  part: "classic",
  title: "Vigenère: a word as the key",
  summary: "A different shift for every letter, with the table that shows which one.",
  intro: "Caesar fails because every letter gets the same shift. The Vigenère cipher uses a key word, so the shift changes with every letter.",
  goals: ["encrypt and decrypt with the Vigenère table", "explain why counting letters no longer works directly", "explain how the repeating key gives the cipher away"],
  ideas: ["Encrypt the same sentence with the key words `A`, `AB` and `ABCDEFGH`. What changes?", "Encrypt a text with a key as long as the text, taken from a book. What is better about that, and what is still weak?"],
  blocks: [
    { t: "h", id: "table", text: "The table" },
    { t: "p", text: "Write the key word above the message, again and again until the end. Each key letter says how far to shift: A is 0, B is 1, and so on. The table does the sum for you: the row is the key letter, the column is the letter of the message, and where they meet is the result." },
    { t: "lab", id: "lab-vigenere", lab: "vigenere", title: "The Vigenère table, live", text: "Type in the message or the key and watch the table: it shows the letter you just typed. Or step through the message with the buttons or the arrow keys.", tryThis: ["The message has several letters A. Do they all get the same result?", "Press *Use the result as the message*. How do you read the table when you decrypt?", "Use the key `B`. Which cipher is this now? And with the key `A`?"] },
    { t: "p", text: "Spaces and punctuation are not encrypted here, and don't use up a key letter. That is easy to read, but it shows an attacker where the words are. In practice people left them out." },
    { t: "note", kind: "tip", title: "The wrong name", text: "Giovan Battista Bellaso described this kind of cipher in 1553, more than thirty years before the book by Blaise de Vigenère. The name stuck to the wrong person [@mtuvig]." },
    { t: "h", id: "break", text: "How it was broken" },
    { t: "p", text: "Counting letters no longer works directly: E becomes a different letter each time. The cipher held for about three centuries, until Friedrich Kasiski published an attack in 1863. Charles Babbage had found one earlier, but didn't publish it [@mtuvig]." },
    { t: "p", text: "The weak spot is that the key **repeats**. With a key of 5 letters, letters 1, 6, 11, 16 … all have the same shift. So:" },
    { t: "olist", items: ["Look for groups of letters that occur more than once in the ciphertext. Often it is the same word, encrypted with the same part of the key.", "The distance between them is then a multiple of the key length. Distances of 15 and 20 suggest a key of 5 letters.", "Split the ciphertext into 5 piles. Each pile is a plain Caesar cipher, and you can break those by counting letters."] },
    { t: "p", text: "A longer key makes the piles smaller and the counting harder. What if the key is as long as the message, and never repeats? That is lesson 3." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-vigenere", questions: [
      { q: "You encrypt with the Vigenère table. The key letter is C and the letter of the message is B. What is the result?", options: ["D", "C", "A", "E"], answer: 0, explain: "C is a shift of 2, and two steps on from B is D. In the table: row C, column B." },
      { q: "The key is `KEY` and the message has 30 letters. How many letters are encrypted with the K?", options: ["1", "3", "10", "30"], answer: 2, tag: "repeat", explain: "The key repeats every 3 letters, so each key letter is used 30 / 3 = 10 times. Those ten letters together are one Caesar cipher." },
      { q: "In a ciphertext, `XQF` occurs at positions 4, 22 and 34. Which key length fits?", options: ["4", "6", "7", "9"], answer: 1, tag: "repeat", explain: "The distances are 18 and 12. Of these numbers, only 6 divides both. (2 and 3 would fit as well.)", why: { 3: "9 divides 18, but not 12." } },
    ] },
    { t: "exercise", id: "ex-vigenere", lang: "text", title: "Decrypt with the table", task: ["You receive `RIJVS`. The key word is `KEY`. Decrypt it with the table above, without using the decrypt setting."], hints: ["Write the key under the ciphertext: K E Y K E.", "Go to row K, look for R in that row, and read the letter at the top of the column."], solution: `ciphertext  R I J V S
key         K E Y K E
row K, find R: column H
row E, find I: column E
row Y, find J: column L
row K, find V: column L
row E, find S: column O

HELLO`, explainSolution: "Notice that the two letters L became J and V. That is the point of the key word." },
  ],
});

/* ================================================================ 3. Vernam */
Course.lessons.push({
  id: "vernam",
  part: "classic",
  title: "Vernam: the one-time pad",
  summary: "XOR with a random key: the cipher that can't be broken, unless you use a key twice.",
  intro: "In 1918 Gilbert Vernam applied for a patent on a machine that combined each character of a message with a character of a key tape [@vernam1919]. With a random key that is used only once, it is the one cipher that is proven to be unbreakable.",
  goals: ["encrypt and decrypt with XOR", "name the four rules of the one-time pad", "explain why no computer can break it", "show what goes wrong when a key is used twice"],
  ideas: ["Make a one-time pad with a friend: roll dice for 50 numbers from 0 to 25 and each keep a copy. Use it with the formula from lesson 1.", "How many USB sticks of 1 TB would you need for a one-time pad for all the video you watch in a year? Estimate it."],
  blocks: [
    { t: "h", id: "xor", text: "XOR: the same or different" },
    { t: "p", text: "A computer stores a letter as bits. XOR compares two bits: if they are the same the result is 0, if they are different it is 1. Doing it twice with the same key bit brings back the original, so encrypting and decrypting are the same step." },
    { t: "table", head: ["Message", "Key", "Message XOR key"], rows: [["0", "0", "0"], ["0", "1", "1"], ["1", "0", "1"], ["1", "1", "0"]] },
    { t: "lab", id: "lab-vernam", lab: "vernam", title: "Bit by bit", text: "Every letter gets its own random key byte. Choose a letter to see its 8 bits, and click a key bit to flip it.", tryThis: ["Flip one key bit. Which bits of the ciphertext change?", "Type `AAAA`. Do equal letters get equal results?"] },
    { t: "h", id: "rules", text: "Four rules" },
    { t: "p", text: "Claude Shannon proved that this gives **perfect secrecy**: the ciphertext tells an attacker nothing about the message, not even with unlimited computers [@shannon1949]. But only if the key is:" },
    { t: "list", items: ["really **random**, so not a sentence from a book;", "at least **as long** as the message;", "**secret**, known only to the sender and the receiver;", "used **once**, and then destroyed."] },
    { t: "p", text: "Why can't you try every key? Because then you also find every other message:" },
    { t: "lab", id: "lab-anykey", lab: "anykey", title: "Every message is possible", text: "This ciphertext was intercepted. Type what you think it says: the page finds a key that proves you right.", tryThis: ["Try `ATTACK AT DAWN` and `RETREAT AT TEN`. Can you tell which one was sent?"] },
    { t: "p", text: "So why don't we use it for everything? Because you first have to bring a key as long as all your messages safely to the other side. If you can do that, you could almost have brought the messages." },
    { t: "h", id: "reuse", text: "Never use a key twice" },
    { t: "p", text: "Encrypt two messages with the same key, and an attacker can XOR the two ciphertexts. The key cancels out, and what is left is message 1 XOR message 2. No key needed." },
    { t: "lab", id: "lab-reuse", lab: "reuse", title: "Two pictures, one key", text: "Two drawings, encrypted with random noise. Black and yellow are 0 and 1." },
    { t: "p", text: "With text it works too. Guess a word that is probably in one message, such as THE with a space on both sides. XOR it with every position: where the guess is right, a readable piece of the *other* message appears. Such a guess is called a **crib**." },
    { t: "lab", id: "lab-crib", lab: "crib", title: "Guess your way in", text: "Two messages of 32 characters were encrypted with the same key. All you have is the XOR of the two ciphertexts. Can you find both messages?", tryThis: ["Start with the word that is already there, and look for pieces that could be English.", "Use a piece you found as the next guess, and make it longer."] },
    { t: "p", text: "This really happened. During the Second World War, a Soviet factory made about 35,000 pages of one-time pad twice. American codebreakers noticed, and read part of the secret messages in the project called VENONA [@venona]." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-vernam", questions: [
      { q: "Message `1011`, key `0110`. What is the ciphertext?", options: ["`1111`", "`0010`", "`1101`", "`0001`"], answer: 2, explain: "Compare bit by bit: 1 and 0 differ (1), 0 and 1 differ (1), 1 and 1 are the same (0), 1 and 0 differ (1)." },
      { q: "A company XORs every file with the same secret 16-letter password. Is this a one-time pad?", options: ["Yes, XOR can't be broken", "Yes, as long as the password is secret", "No: the key is not random, too short, and used again and again"], answer: 2, tag: "otp", explain: "XOR by itself protects nothing. The safety comes from the four rules, and this breaks three of them. It is really a Vigenère cipher with bits." },
      { q: "Why does a faster computer not help against a real one-time pad?", options: ["There are too many keys to try in time", "Trying every key gives every possible message, with nothing to show which one is real", "The ciphertext can only be read once"], answer: 1, tag: "otp", explain: "It is not a matter of time. Even with all the keys tried, you know no more than before.", why: { 0: "That is true for modern ciphers such as AES. The one-time pad is stronger still: think of the lab where every message was possible." } },
    ] },
    { t: "exercise", id: "ex-vernam", lang: "text", title: "Reused key", task: ["Two ciphertext bytes were made with the **same** key byte: `2B` and `29` (hexadecimal). You know that the first letter was a C, which is `43`.", "What was the second letter? And what was the key byte?"], hints: ["You have C1 = M1 XOR K and C2 = M2 XOR K. What is C1 XOR C2?", "Write the numbers in bits: 2B is 0010 1011 and 29 is 0010 1001.", "In Python: `hex(0x2B ^ 0x29)`."], solution: `C1 XOR C2 = 2B XOR 29 = 02       this is M1 XOR M2
M2 = M1 XOR 02 = 43 XOR 02 = 41  the letter A
K  = C1 XOR M1 = 2B XOR 43 = 68`, explainSolution: "You found the second letter before you knew the key. One known message gives away every other message with that key." },
  ],
});
