/* part3.js: lessons 5–7 of "Encryption": public keys, hashing and salting. See the top of part1.js for the format. */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 5. private and public keys */
Course.lessons.push({
  id: "keys",
  part: "modern",
  title: "Private and public keys",
  summary: "Agree on a secret in public, encrypt with a key everyone knows, and sign.",
  intro: "All ciphers so far need the same key on both sides. But how do you agree on a key with a shop on the other side of the world, while everyone is listening? In 1976 Whitfield Diffie and Martin Hellman published an answer [@dh1976].",
  goals: ["tell symmetric and asymmetric encryption apart", "agree on a shared secret with Diffie-Hellman", "encrypt and decrypt with a small RSA key", "choose the right key for encrypting and for signing"],
  ideas: ["Open the padlock or site information in your browser on a few websites, and find who signed the certificate.", "Take p = 29 and q = 31 and make a key pair by hand with e = 11. Check it in the lab."],
  blocks: [
    { t: "h", id: "two", text: "One key or two" },
    { t: "table", head: ["", "Symmetric", "Asymmetric"], rows: [
      ["Keys", "one secret key, the same on both sides", "a pair: a public key and a private key"],
      ["Examples", "Caesar, Vernam, Enigma, AES", "RSA, Diffie-Hellman, elliptic curves"],
      ["Strong point", "fast", "no secret to exchange in advance"],
      ["Weak point", "how do you get the key to the other side?", "slow, so only used for small things"],
    ] },
    { t: "p", text: "You give your **public key** to everyone. Your **private key** never leaves you. What one key does, only the other can undo, and you can't work out the private key from the public one in any reasonable time." },
    { t: "note", kind: "warn", title: "Toy numbers", text: "The numbers in these labs are tiny, so that you can follow the calculation. A phone breaks them at once. Real keys are enormous: at least 2048 bits for RSA, a number of 617 digits [@sp80057]. For real use, take a well-known library and never write this yourself." },
    { t: "h", id: "dh", text: "Agree on a secret in public" },
    { t: "p", text: "Alice and Bob both choose a secret number. Each calculates a power, keeps only the remainder (mod p), and sends that. Then each uses their own secret on what the other sent. They end up with the same number, which was never sent." },
    { t: "lab", id: "lab-dh", lab: "dh", title: "Diffie-Hellman", text: "Move the sliders. The red boxes are secret, the green box is what an eavesdropper sees.", tryThis: ["Swap the values of a and b. What happens to the shared secret?", "Choose the largest p and move a far to the right. How many tries does the eavesdropper need now?"] },
    { t: "p", text: "Going forward is easy: 5⁴ mod 23 is a quick sum. Going back is hard: which power of 5 leaves 4? For large numbers nobody knows a fast way on an ordinary computer." },
    { t: "note", kind: "warn", title: "Who is on the other side?", text: "Diffie-Hellman alone doesn't tell you *who* you agreed on a secret with. Someone in the middle could do it with both of you. That is why the messages are also signed, which is the last part of this lesson." },
    { t: "h", id: "rsa", text: "Encrypt with a public key" },
    { t: "p", text: "RSA, from 1978, makes a key pair out of two prime numbers [@rsa1978]. Multiplying them is easy. Finding them again from the product is very hard, if they are large." },
    { t: "olist", items: ["Choose two primes p and q. Their product is n.", "Choose e, with no factor in common with (p − 1) × (q − 1).", "Find d, so that e × d mod ((p − 1) × (q − 1)) = 1.", "The public key is (n, e). The private key is d. Throw p and q away, or keep them secret."] },
    { t: "p", text: "Encrypt a number m with c = mᵉ mod n. Decrypt with m = cᵈ mod n." },
    { t: "lab", id: "lab-rsa", lab: "rsa", title: "A small RSA key", text: "Alice makes the keys. Bob uses her public key to send her a message, one letter at a time.", tryThis: ["Which numbers may Bob know? And which must Alice keep to herself?", "Look at the two letters L in HELLO. Why is this unsafe?", "Choose p = 61, q = 53 and e = 3. What goes wrong?"] },
    { t: "note", kind: "deeper", title: "What real programs do differently", text: "They never encrypt letter by letter. They add random padding, so that the same message looks different every time, and they encrypt only a short symmetric key with it. The message itself goes through a fast cipher such as AES." },
    { t: "h", id: "sign", text: "Signing is something else" },
    { t: "p", text: "With a key pair you can also prove that a message is yours. You use your **private** key to make a signature, and anyone can check it with your **public** key." },
    { t: "table", head: ["", "Encrypting", "Signing"], rows: [
      ["Goal", "nobody else can read it", "everyone can check who it is from, and that nothing changed"],
      ["The sender uses", "the **receiver's public** key", "their **own private** key"],
      ["The receiver uses", "their **own private** key", "the **sender's public** key"],
      ["Is the message secret?", "yes", "no"],
    ] },
    { t: "lab", id: "lab-sign", lab: "sign", title: "Sign and check", text: "Alice signs a hash of her message (a short fingerprint, see lesson 6). Bob checks it. The hash is cut down to a small number here.", tryThis: ["Change the message Bob receives. How much do you have to change?", "Could Bob sign another message in Alice's name? Which number does he lack?"] },
    { t: "p", text: "You may read that signing is \"encrypting with the private key\". With RSA the sum looks alike, but the goal is different, and other signature methods don't encrypt anything [@fips186]." },
    { t: "p", text: "Do you want both? Then sign the message and encrypt it. Your browser combines everything on this page: it agrees on a secret with the server through Diffie-Hellman, checks the server's signature, and encrypts the rest with a fast symmetric cipher [@rfc8446]." },
    { t: "note", kind: "deeper", title: "Quantum computers", text: "A large quantum computer would break RSA and Diffie-Hellman. It doesn't exist yet, but messages stored today could be read later. That is why there are new methods, such as ML-KEM, a standard since 2024 [@fips203]." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-keys", questions: [
      { q: "Bob wants to send Alice a message that only she can read. Which key does he use?", options: ["his own private key", "his own public key", "Alice's public key", "Alice's private key"], answer: 2, tag: "key-direction", explain: "What is encrypted with Alice's public key can only be decrypted with her private key, and only she has it.", why: { 0: "Then everyone with his public key could undo it.", 3: "Bob doesn't have that key. Nobody has it except Alice." } },
      { q: "A company publishes an update with a signature. What does the signature prove?", options: ["that nobody else can read the update", "that the update comes from the owner of the private key and was not changed", "that the update has no bugs"], answer: 1, tag: "sign-secret", explain: "A signature is about origin and changes. The update itself is readable for everyone." },
      { q: "Alice and Bob use Diffie-Hellman. Which number is **never** sent?", options: ["p", "g", "A", "the shared secret"], answer: 3, explain: "Only p, g, A and B are visible. Both calculate the shared secret themselves, each with their own secret number." },
      { q: "Why do programs use RSA only for a short key, and not for the whole message?", options: ["RSA is slow, and a symmetric cipher is fast", "RSA can only encrypt digits", "RSA is not secret"], answer: 0, explain: "So you get the best of both: the public key solves the exchange, the symmetric cipher does the heavy work." },
    ] },
    { t: "exercise", id: "ex-rsa", lang: "text", title: "RSA with a calculator", task: ["Take p = 5, q = 11 and e = 3.", "Calculate n and d. Encrypt the number 7. Then sign the number 7, and check the signature."], hints: ["(p − 1) × (q − 1) = 40. Which d makes 3 × d one more than a multiple of 40?", "81 = 2 × 40 + 1.", "In Python, `pow(7, 27, 55)` calculates 7²⁷ mod 55."], solution: `n = 5 × 11 = 55
(p - 1) × (q - 1) = 4 × 10 = 40
3 × 27 = 81 = 2 × 40 + 1, so d = 27

encrypt with the public key    7^3  mod 55 = 343 mod 55 = 13
decrypt with the private key   13^27 mod 55 = 7

sign with the private key      7^27 mod 55 = 28
check with the public key      28^3 mod 55 = 7   equal, so it is valid`, explainSolution: "The two results, 13 and 28, come from the same number and the same key pair. Only the key that you start with is different." },
  ],
});

/* ================================================================ 6. hashing */
Course.lessons.push({
  id: "hashing",
  part: "modern",
  title: "Hashing: a fingerprint of data",
  summary: "Any text in, 64 characters out, and no way back.",
  intro: "A hash function turns any data, from one letter to a whole film, into a short code of fixed length. The best known one is SHA-256: always 256 bits, written as 64 hexadecimal digits [@fips180].",
  goals: ["name the properties of a good hash function", "explain the difference between hashing and encryption", "check a file with a hash", "explain why the hash of something short can be guessed"],
  ideas: ["Find a download page that shows a SHA-256 value, and check the file.", "Calculate the hash of a photo, change one pixel, and calculate it again."],
  blocks: [
    { t: "h", id: "avalanche", text: "One letter changes everything" },
    { t: "lab", id: "lab-avalanche", lab: "avalanche", title: "Two texts, two hashes", text: "The texts differ in one character. Digits that differ are yellow.", tryThis: ["Make the texts exactly the same.", "Change one letter to a capital. How many bits change now?", "Make one text very long, or empty. How long is the hash?"] },
    { t: "p", text: "A good hash function has these properties:" },
    { t: "list", items: ["The same data always gives the same hash.", "A tiny change gives a completely different hash. About half of the bits flip.", "You can't calculate back from the hash to the data.", "Nobody can find two different pieces of data with the same hash (a **collision**)."] },
    { t: "p", text: "Collisions must exist: there are endlessly many texts and \"only\" 2²⁵⁶ hashes. But for SHA-256 nobody has ever found one. For the older SHA-1 it was done in 2017, with two different PDF files [@sha1collision]. So don't use SHA-1 or the even older MD5 for security any more." },
    { t: "h", id: "compare", text: "Hashing is not encryption" },
    { t: "table", head: ["", "Encryption", "Hashing"], rows: [
      ["Key", "yes", "no"],
      ["Way back", "yes, with the key", "no"],
      ["Length of the result", "grows with the message", "always the same"],
      ["Used for", "keeping something secret that you want to read later", "checking whether something is the same"],
    ] },
    { t: "p", text: "You meet hashes in downloads (is this file complete and unchanged?), in signatures (lesson 5 signs the hash, not the whole message), and in the storage of passwords (lesson 7)." },
    { t: "h", id: "guess", text: "No way back, but you can guess" },
    { t: "p", text: "A hash hides its input only if there are too many possible inputs to try. A PIN has 10,000:" },
    { t: "lab", id: "lab-pin", lab: "pin", title: "Find the PIN", text: "The hash of a PIN is as long and as strange as any other hash. Does that help?", tryThis: ["Try `0001` and `9999`. What is the difference?"] },
    { t: "p", text: "The same goes for phone numbers, dates of birth, and most passwords." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-hashing", questions: [
      { q: "A website says: \"We encrypt your password with SHA-256.\" What is wrong with this sentence?", options: ["SHA-256 is not encryption: there is no key and no way back", "SHA-256 has been broken", "Nothing"], answer: 0, tag: "hash-key", explain: "It is hashing. That is also better here: a website never needs to read your password back. But plain SHA-256 is not enough for passwords, as lesson 7 shows." },
      { q: "You change one letter in a book of 500 pages. What happens to its SHA-256 hash?", options: ["one digit changes", "the hash gets a little longer", "about half of the bits change", "nothing, the change is too small"], answer: 2, explain: "Every bit of the hash depends on all of the input. The length stays 256 bits." },
      { q: "Someone has the SHA-256 hash of a four-digit PIN. What can they do?", options: ["Nothing, a hash has no way back", "Hash all 10,000 PINs and compare", "Decrypt it with the public key"], answer: 1, tag: "hash-key", explain: "You don't need a way back if you can try every input.", why: { 0: "There is no way back, but there is a way round it." } },
    ] },
    { t: "exercise", id: "ex-hash", lang: "python", title: "Hash a file", task: ["Write a Python program that calculates the SHA-256 hash of a file. Test it first on the text `abc`: the hash has to start with `ba7816bf`.", "Then hash a file, change one character in it, and hash it again."], hints: ["The module `hashlib` has a function `sha256`. It wants bytes, not text.", "Open the file with `\"rb\"`: read, as bytes.", "Does your hash of `abc` start with something else? Then there may be a line break at the end of your text."], solution: `import hashlib

print(hashlib.sha256(b"abc").hexdigest())

with open("letter.txt", "rb") as file:
    print(hashlib.sha256(file.read()).hexdigest())`, explainSolution: "On Linux, `sha256sum letter.txt` does the same. A file that ends with a line break has a different hash from the same text without one." },
  ],
});

/* ================================================================ 7. salting */
Course.lessons.push({
  id: "salting",
  part: "modern",
  title: "Salting: storing passwords safely",
  summary: "Why equal passwords must not look equal, and why a password hash should be slow.",
  intro: "Databases get stolen. So a website should store your password in such a way that a thief can do as little as possible with it. Hashing is a start. It needs two more things: a salt, and time.",
  goals: ["explain what goes wrong with a plain hash", "explain what a salt does and what it does not do", "explain why a password hash is slow on purpose", "judge how a program stores passwords"],
  ideas: ["Read how the web framework or language you use stores passwords. Which method, and how many rounds?", "Look up what a *pepper* is, and how it differs from a salt."],
  blocks: [
    { t: "h", id: "plain", text: "Only a hash is not enough" },
    { t: "p", text: "At login, a website hashes what you type and compares it with the stored hash. It doesn't need to know the password itself. But the same password always gives the same hash, and that helps a thief in two ways:" },
    { t: "list", items: ["Users with the same password are easy to spot.", "The thief can hash millions of common passwords **once, in advance**, and look up every stolen hash in that list."] },
    { t: "h", id: "salt", text: "A pinch of salt" },
    { t: "p", text: "A **salt** is a random piece of data, different for every user, that is hashed together with the password. It is stored next to the hash, because the website needs it again at the next login." },
    { t: "lab", id: "lab-salt", lab: "salt", title: "The stolen database", text: "Three users, and a thief with a list of ten common passwords. Don't type a password that you really use.", tryThis: ["Switch the salt on. What changes for the thief?", "Give all three users the same password.", "The thief can read the salts. Why do they help anyway?"] },
    { t: "p", text: "A salt is **not a secret**. Its job is that every hash is unique. A list made in advance is useless, and the thief has to attack each user separately [@owasp]." },
    { t: "p", text: "The salt doesn't make a weak password strong. For one user, with a known salt, the thief can still try the ten thousand most common passwords. With a fast hash that takes no time at all." },
    { t: "h", id: "slow", text: "Slow on purpose" },
    { t: "p", text: "SHA-256 is made to be fast. That is good for files and bad for passwords, because guessing is fast too. A **password hash** repeats the work many times, or needs a lot of memory. You wait a fraction of a second at login. The thief waits that long for every guess." },
    { t: "lab", id: "lab-slow", lab: "slow", title: "What does a guess cost?", text: "PBKDF2 repeats a hash as often as you choose. This runs for real, in your browser.", tryThis: ["Measure 1,000 rounds and 600,000 rounds. How much longer does it take to try 10,000 passwords?"] },
    { t: "table", head: ["Method", "What OWASP advises"], rows: [
      ["Argon2id", "the first choice: at least 19 MiB of memory and 2 rounds"],
      ["scrypt", "if Argon2id is not available"],
      ["bcrypt", "for older systems: work factor 10 or higher"],
      ["PBKDF2", "if the rules require it: 600,000 rounds or more, with SHA-256"],
    ] },
    { t: "p", text: "These numbers go up as computers get faster [@owasp]. The American standards institute NIST also requires that passwords are salted and hashed with a method made for passwords [@sp80063b]. These methods create the salt for you, or ask for it, and store it together with the hash." },
    { t: "note", kind: "tip", title: "For you as a user", text: "You can't see how a website stores your password. So use a different long password everywhere, with a password manager, and switch on two-step login." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-salting", questions: [
      { q: "A thief steals a database with hashes **and** salts. Was the salt useless?", options: ["Yes, a salt only works if it is secret", "No: the thief can't use a list made in advance and has to attack each user separately", "No: without the private key the salt can't be read"], answer: 1, tag: "salt-public", explain: "A salt may be known. It takes away the advantage of doing the work once for everybody." },
      { q: "A programmer uses the same salt for all users. What goes wrong?", options: ["Users can no longer log in", "Nothing, a salt is a salt", "Equal passwords have equal hashes again, and one list works for all users"], answer: 2, tag: "salt-public", explain: "The salt has to be random and different for every user. Otherwise the thief makes one new list, with that salt." },
      { q: "Why is SHA-256 with a salt still not good enough for passwords?", options: ["SHA-256 is too fast, so a thief can try huge numbers of guesses", "SHA-256 has a way back", "The hash is too short"], answer: 0, tag: "fast-hash", explain: "The salt stops lists made in advance, not guessing. Only a slow method makes every guess expensive." },
    ] },
    { t: "exercise", id: "ex-salting", lang: "text", title: "Judge the design", task: ["A programmer stores passwords like this: `md5(\"Shop2026!\" + password)`. The text `Shop2026!` is the same for everyone and is in the source code.", "Name three problems, and describe a better solution."], hints: ["What do two users with the same password see in the database?", "How long does one MD5 calculation take?", "Which methods are in the table above?"], solution: `1. The salt is the same for everyone: equal passwords have equal
   hashes, and one list works for the whole database.
2. MD5 is fast, so a thief can try an enormous number of guesses.
3. MD5 is broken and should not be used for security at all.

Better: Argon2id from a well-known library, with a random salt for
every user, stored next to the hash.`, explainSolution: "Also good: raise the cost over time, and hash again when a user logs in." },
  ],
});
