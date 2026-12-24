/* projects.js (Dutch): project ideas for "Encryption". The English original: ../projects.js. */
window.Course = window.Course || {};

Course.projects = [
  { id: "cracker", title: "Een Caesarkraker", summary: "Een programma dat elk Caesarbericht ontsleutelt zonder de sleutel te kennen.", needs: ["caesar"],
    steps: ["Schrijf `shift(text, key)`. Laat spaties en leestekens met rust.", "Print alle 26 mogelijkheden.", "Tel de letters van elke mogelijkheid, en vergelijk ze met hoe vaak ze in jouw taal voorkomen.", "Print de beste. Vanaf hoeveel letters werkt het bijna altijd?"],
    stretch: ["Laat het programma zelf herkennen of een tekst Engels of Nederlands is.", "Kraak een geheimschrift waarin elke letter door een willekeurige andere letter is vervangen."] },
  { id: "kasiski", title: "Kraak een Vigenèrecijfer", summary: "Doe wat Kasiski deed, en laat de computer tellen.", needs: ["caesar", "vigenere"],
    steps: ["Schrijf functies om te versleutelen en te ontsleutelen. Test met `ATTACKATDAWN` en de sleutel `LEMON`: het resultaat is `LXFOPVEFRNHR`.", "Zoek groepjes van drie letters die vaker dan één keer voorkomen, en de afstanden ertussen.", "Schat de lengte van de sleutel uit de afstanden.", "Verdeel de tekst in stapels en kraak elke stapel als een Caesarcijfer.", "Zet het sleutelwoord in elkaar."],
    stretch: ["Hoe lang moet de tekst zijn voor een sleutel van 5 letters? En van 10?"] },
  { id: "simulator", title: "Je eigen Enigma", summary: "Een simulator die een echt bericht uit 1930 kan lezen.", needs: ["enigma"],
    steps: ["Schrijf één rotor als een string van 26 letters, met een functie voor elke richting.", "Voeg de stand van de rotor toe, en daarna de ringstand.", "Voeg de reflector en het stekkerbord toe. Controleer dat ontsleutelen het bericht teruggeeft.", "Schrijf het draaien, met de dubbele stap. Test: rotors III, II, I vanaf `ADO` geven `ADP`, `ADQ`, `AER`, `BFS`.", "Ontsleutel het bericht uit de handleiding met de instellingen in het lab."],
    stretch: ["Laat de beginstand weg en vind hem door ze alle 17.576 te proberen, met een woord dat je in het bericht verwacht."] },
  { id: "login", title: "Een veilige login", summary: "Registreren en inloggen, met wachtwoorden die zijn opgeslagen zoals het hoort.", needs: ["hashing", "salting"],
    steps: ["Bewaar gebruikers in een bestand. Maak voor elke gebruiker een salt met `secrets.token_bytes(16)`.", "Hash het wachtwoord met `hashlib.scrypt`. Bewaar de naam, de salt, de instellingen en de hash.", "Bereken bij het inloggen de hash opnieuw en vergelijk met `hmac.compare_digest`.", "Geef twee gebruikers hetzelfde wachtwoord en bekijk het bestand. Zie je dat ze gelijk zijn?", "Meet hoelang één login duurt."],
    stretch: ["Weiger wachtwoorden die in een lijst van veelgebruikte wachtwoorden staan.", "Maak de kosten hoger, en vernieuw de hash van oude gebruikers als ze inloggen."] },
];
