/* projects.js: project ideas for "Encryption". See js/pydeep/content/projects.js for the format. */
window.Course = window.Course || {};

Course.projects = [
  { id: "cracker", title: "A Caesar breaker", summary: "A program that decrypts any Caesar message without knowing the key.", needs: ["caesar"],
    steps: ["Write `shift(text, key)`. Leave spaces and punctuation alone.", "Print all 26 possibilities.", "Count the letters of each possibility, and compare them with how often they occur in your language.", "Print the best one. From how many letters does it nearly always work?"],
    stretch: ["Let it recognise by itself whether a text is English or Dutch.", "Break a cipher in which every letter is replaced by a random other letter."] },
  { id: "kasiski", title: "Break a Vigenère cipher", summary: "Do what Kasiski did, and let the computer do the counting.", needs: ["caesar", "vigenere"],
    steps: ["Write functions to encrypt and decrypt. Test with `ATTACKATDAWN` and the key `LEMON`: the result is `LXFOPVEFRNHR`.", "Find groups of three letters that occur more than once, and the distances between them.", "Estimate the length of the key from the distances.", "Split the text into piles and break each pile as a Caesar cipher.", "Put the key word together."],
    stretch: ["How long does the text have to be for a key of 5 letters? And of 10?"] },
  { id: "simulator", title: "Your own Enigma", summary: "A simulator that can read a real message from 1930.", needs: ["enigma"],
    steps: ["Write one rotor as a string of 26 letters, with a function for each direction.", "Add the position of the rotor, and then the ring setting.", "Add the reflector and the plugboard. Check that decrypting gives the message back.", "Write the stepping, with the double step. Test: rotors III, II, I from `ADO` give `ADP`, `ADQ`, `AER`, `BFS`.", "Decrypt the message from the manual with the settings in the lab."],
    stretch: ["Leave out the start position and find it by trying all 17,576, with a word that you expect in the message."] },
  { id: "login", title: "A safe login", summary: "Register and log in, with passwords stored the way they should be.", needs: ["hashing", "salting"],
    steps: ["Store users in a file. For each user, make a salt with `secrets.token_bytes(16)`.", "Hash the password with `hashlib.scrypt`. Store the name, the salt, the settings and the hash.", "At login, calculate the hash again and compare it with `hmac.compare_digest`.", "Give two users the same password and look at the file. Do you see that they are equal?", "Measure how long one login takes."],
    stretch: ["Refuse passwords that are in a list of common passwords.", "Make the cost higher, and update the hash of old users when they log in."] },
];
