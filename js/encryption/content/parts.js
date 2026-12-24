/* parts.js: the parts of "Encryption" and the misconceptions (tags) that wrong answers point to. See js/pydeep/content/parts.js for the format. */
window.Course = window.Course || {};

Course.parts = [
  { id: "classic", title: "Letters and bits", text: "Three ciphers by hand: one that anyone can break, one that held for centuries, and one that can't be broken." },
  { id: "machine", title: "A machine", text: "The Enigma, wire by wire." },
  { id: "modern", title: "Modern cryptography", text: "Keys you may publish, and hashes that protect passwords." },
];

(function () {
  const tag = (title, text, href) => ({ title, text, href: "#/lesson/" + href });
  Course.tags = {
    "few-keys": tag("Few keys means no security", "If an attacker can try every key, it does not matter how strange the ciphertext looks.", "caesar/break"),
    "secret-method": tag("The key must be secret, not the method", "Assume that the attacker knows how the cipher works. Only the key protects you.", "caesar/break"),
    repeat: tag("A repeating key leaves a pattern", "With a key word of 5 letters, every fifth letter has the same shift: that is five Caesar ciphers.", "vigenere/break"),
    otp: tag("What a one-time pad needs", "The key is random, as long as the message, secret, and used once. Miss one of these and the proof is gone.", "vernam/rules"),
    stepping: tag("The rotors move first", "Every key press turns the right rotor before the current flows, so the same letter gets a different result each time.", "enigma/stepping"),
    "key-direction": tag("Which key does what", "Encrypt with the receiver's public key. Sign with your own private key.", "keys/sign"),
    "sign-secret": tag("A signature hides nothing", "A signature proves who signed and that nothing changed. Anyone can still read the message.", "keys/sign"),
    "hash-key": tag("A hash has no key and no way back", "Encryption can be undone with the key. A hash can't be undone, only guessed.", "hashing/compare"),
    "salt-public": tag("A salt is not a secret", "The salt is stored next to the hash. It makes every hash unique, so that work can't be shared between users.", "salting/salt"),
    "fast-hash": tag("Fast is bad for passwords", "SHA-256 is made to be fast, also for an attacker. A password hash is slow on purpose.", "salting/slow"),
  };
})();
