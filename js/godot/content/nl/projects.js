/*
 * nl/projects.js: the Dutch version of ../projects.js (the project ideas). Only the texts people read are translated;
 * code, ids, answers and citations are the same. Check with: node tools/nl-check.js
 */
window.Course = window.Course || {};

Course.projects = [
  { id: "level", title: "Maak het level de moeite waard", summary: "Maak van het level uit de eerste lessen iets wat een vriend wil uitspelen.", needs: ["nodes", "movement", "signals"],
    steps: ["Geef de speler ruimte: tien platforms, met elk gat iets kleiner dan de afstand uit het spronglab.", "Leg munten zo neer dat ze de weg wijzen, niet alleen als beloning.", "Voeg stekels toe: een scene met een `Area2D` en een signaal `touched`. Het level zet de speler terug aan het begin.", "Voeg een finish toe die opengaat als alle munten zijn opgepakt (de opgave van les 3).", "Laat iemand spelen zonder te helpen. Schrijf op waar diegene valt, en verander alleen dat."],
    stretch: ["Een klok op het scherm, en de beste tijd van deze keer.", "Een platform dat beweegt. Gebruik een `AnimatableBody2D`, zodat het de speler meeneemt."] },
  { id: "pong", title: "Pong met een draai", summary: "Twee batjes, één bal, één avond. En dan één eigen idee waardoor het anders wordt.", needs: ["movement", "vectors", "signals"],
    steps: ["Twee batjes die met hun eigen acties bewegen en op het scherm blijven.", "Een bal als `CharacterBody2D`. Gebruik `move_and_collide` en `velocity.bounce(collision.get_normal())`.", "Doelen aan beide kanten: een `Area2D` met een signaal, en een score.", "Laat de plek waar de bal het batje raakt de hoek bepalen. Daardoor wordt het een spel.", "Jouw draai: twee ballen, een muur in het midden, een batje dat krimpt..."],
    stretch: ["Een tegenstander die de bal volgt, maar niet sneller dan `max_speed`.", "Een hit stop en een kleine schok bij een doelpunt."] },
  { id: "survivor", title: "Overleef één minuut", summary: "Van bovenaf gezien, steeds meer vijanden, en je schiet vanzelf. Klein om te maken, moeilijk om mee te stoppen.", needs: ["vectors", "time", "enemies", "performance"],
    steps: ["Een speler die in acht richtingen beweegt, en vijanden die naar je toe lopen.", "Een spawner net buiten het scherm die steeds sneller wordt.", "Schiet met een `Timer` op de dichtstbijzijnde vijand. Laat de kogels buiten het scherm verdwijnen.", "Verslagen vijanden laten iets vallen, met een buittabel. Na tien stuks kies je één van drie upgrades.", "Kijk in de profiler met 200 vijanden. Wat doe je minder vaak?"],
    stretch: ["Maak van elke upgrade een resource met een titel, een plaatje en een waarde.", "Toon een tabel met de beste tijden."] },
  { id: "platformer", title: "Een platformgame met drie levels", summary: "Alles uit de cursus samen: titel, levels, vijanden, opslaan, geluid. Af is beter dan groot.", needs: ["levels", "enemies", "animation", "sound", "ui", "scenes", "saving"],
    steps: ["Teken drie levels op papier. Elk level introduceert precies één nieuw ding.", "Bouw ze van tegels, met één tile set en een camera met grenzen.", "Verbind ze met `Game`, van het titelscherm tot het einde.", "Voeg opslaan toe, een pauzemenu, en een volumeschuif die na opnieuw starten nog goed staat.", "Geluid, animatie en een kleine schok, als laatste stap. Laat daarna drie mensen het spelen."],
    stretch: ["Een verborgen munt in elk level, en een lijst van wat je hebt gevonden.", "Een geest van je beste poging die met je meeloopt."] },
  { id: "cards", title: "Een memoryspel", summary: "Geen physics en geen vijanden: een game die alleen bestaat uit interface, tweens en goede timing.", needs: ["gdscript", "ui", "animation", "resources"],
    steps: ["Een `GridContainer` met twaalf kaarten, geschud in paren.", "Draai een kaart om met een tween: `scale.x` naar 0, verander het plaatje, en terug naar 1.", "Schrijf de toestanden op: kies de eerste, kies de tweede, vergelijk. Negeer klikken tijdens het vergelijken.", "Tel de beurten, en toon ze als alle paren gevonden zijn.", "Maak van een thema een resource: een naam en een array met plaatjes. Maak er daarna een tweede."],
    stretch: ["Speelbaar met een controller: een duidelijke focus op de gekozen kaart.", "Een computertegenstander die soms iets vergeet."] },
  { id: "walk", title: "Een kleine wandeling in 3D", summary: "Geen punten, geen vijanden: een plek met licht en geluid waar je prettig vijf minuten rondloopt.", needs: ["threed", "sound", "shaders"],
    steps: ["Bouw een plek van eenvoudige blokken met de juiste maten, en loop erdoorheen.", "Bepaal de sfeer met de zon, de lucht en wat mist in de `WorldEnvironment`.", "Voeg drie geluiden toe die een plek hebben, met een `AudioStreamPlayer3D`.", "Iets om te ontdekken: een deur, een lamp of een briefje dat je kunt bekijken. Gebruik een `RayCast3D` vanuit de camera.", "Eén kleine shader: water, een flakkerende lamp, of gras dat beweegt."],
    stretch: ["Laat de dag in vijf minuten voorbijgaan door de zon te draaien.", "Voetstappen die van de ondergrond afhangen."] },
  { id: "jam", title: "Een game in één weekend", summary: "Doe mee aan een game jam en publiceer op zondagavond wat je hebt, wat het ook is.", needs: ["scenes", "ui", "publish"],
    steps: ["Kies een jam op itch.io, of een eigen thema en deadline.", "Vrijdagavond: één idee, in één zin. Eén scherm, en als het kan één knop.", "Zaterdag: maak het eerst speelbaar met gekleurde blokken. Is het leuk? Voeg dan pas plaatjes toe.", "Zondagochtend: geluid, titel en een einde. Na twaalf uur geen nieuwe ideeën meer.", "Exporteer het voor het web, test het op een andere computer, en publiceer het."],
    stretch: ["Speel en beoordeel tien games van anderen.", "Schrijf op wat je de volgende keer anders zou doen."] },
];
