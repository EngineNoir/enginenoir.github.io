/* parts.js (Dutch): the parts of "Encryption" and the misconceptions (tags) that wrong answers point to. The English original: ../parts.js. */
window.Course = window.Course || {};

Course.parts = [
  { id: "classic", title: "Letters en bits", text: "Drie geheimschriften met de hand: een die iedereen kan kraken, een die eeuwen standhield, en een die niet te kraken is." },
  { id: "machine", title: "Een machine", text: "De Enigma, draad voor draad." },
  { id: "modern", title: "Moderne cryptografie", text: "Sleutels die je mag publiceren, en hashes die wachtwoorden beschermen." },
];

(function () {
  const tag = (title, text, href) => ({ title, text, href: "#/lesson/" + href });
  Course.tags = {
    "few-keys": tag("Weinig sleutels is geen beveiliging", "Als een aanvaller elke sleutel kan proberen, maakt het niet uit hoe vreemd de cijfertekst eruitziet.", "caesar/break"),
    "secret-method": tag("De sleutel moet geheim zijn, niet de methode", "Ga ervan uit dat de aanvaller weet hoe het geheimschrift werkt. Alleen de sleutel beschermt je.", "caesar/break"),
    repeat: tag("Een sleutel die zich herhaalt, laat een patroon achter", "Met een sleutelwoord van 5 letters krijgt elke vijfde letter dezelfde verschuiving: dat zijn vijf Caesarcijfers.", "vigenere/break"),
    otp: tag("Wat een one-time pad nodig heeft", "De sleutel is willekeurig, even lang als het bericht, geheim, en wordt één keer gebruikt. Mist er één, dan geldt het bewijs niet meer.", "vernam/rules"),
    stepping: tag("Eerst draaien de rotors", "Bij elke toets draait de rechterrotor voordat de stroom gaat lopen. Daarom krijgt dezelfde letter steeds een ander resultaat.", "enigma/stepping"),
    "key-direction": tag("Welke sleutel doet wat", "Versleutel met de publieke sleutel van de ontvanger. Onderteken met je eigen privésleutel.", "keys/sign"),
    "sign-secret": tag("Een handtekening verbergt niets", "Een handtekening bewijst wie er ondertekende en dat er niets veranderd is. Iedereen kan het bericht gewoon lezen.", "keys/sign"),
    "hash-key": tag("Een hash heeft geen sleutel en geen weg terug", "Versleuteling draai je terug met de sleutel. Een hash kun je niet terugdraaien, alleen raden.", "hashing/compare"),
    "salt-public": tag("Een salt is geen geheim", "De salt staat naast de hash opgeslagen. Hij maakt elke hash uniek, zodat het werk niet voor alle gebruikers tegelijk kan.", "salting/salt"),
    "fast-hash": tag("Snel is slecht voor wachtwoorden", "SHA-256 is gemaakt om snel te zijn, ook voor een aanvaller. Een wachtwoordhash is met opzet traag.", "salting/slow"),
  };
})();
