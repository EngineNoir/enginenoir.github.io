/*
 * js/sql/content/case1.js: case 1, "The Maritime Museum" (lesson 1: the basics).
 * The answers are NOT in this file: they are checked against hashes in js/sql/answers.js.
 * Texts may mention clues that are in the data (street names, colours), never a solution.
 * Step: { title, sql: [[guide section id, label], …], text, task, format, hints: [text | ["text", "SQL: query"]], after }
 */
window.SQ = window.SQ || {};
SQ.CASES = SQ.CASES || {};

(function () {
  const both = (en, nl) => ({ en, nl });
  const G = (id, en, nl) => [id, SQ.lang === "nl" ? nl : en];
  const NAME = both("First and last name", "Voor- en achternaam");
  const NUMBER = both("A number", "Een getal");

  SQ.CASES.case1 = {
    label: both("Case 1 · lesson 1", "Zaak 1 · les 1"),
    title: both("The Maritime Museum", "Het Scheepvaartmuseum"),
    lead: both(
      "Friday evening, 8 November 2024. The Maritime Museum of Havenburg is open late. At 22:40 a guard finds the curator dead in the archive. The police have collected their files in six tables. Find the killer, one query at a time.",
      "Vrijdagavond 8 november 2024. Het Scheepvaartmuseum in Havenburg heeft een avondopenstelling. Om 22:40 vindt een bewaker de conservator dood in het archief. De politie heeft haar dossiers in zes tabellen gezet. Vind de dader, query voor query.",
    ),
    blocks: [
      { h: both("The files", "De dossiers"), id: "files" },
      { p: both("Download all six files and import each one as a table with the same name (see [Loading the data](#/)).", "Download alle zes bestanden en importeer ze elk als tabel met dezelfde naam (zie [De gegevens inladen](#/)).") },
      {
        downloads: "case1",
        about: {
          people: "Everyone who lives in Havenburg and the towns around it.",
          reports: "Police reports: date, time, town, category and a description.",
          interviews: "Statements of witnesses. `report_id` says which report a statement is about, `person_id` who gave it.",
          vehicles: "Registered cars and their owners (`owner_id`).",
          museum_visits: "Every visit to the Maritime Museum in November: entry and exit time of the ticket gates, and the kind of ticket.",
          jobs: "Who works where.",
          personen: "Iedereen die in Havenburg en de plaatsen eromheen woont.",
          meldingen: "Politiemeldingen: datum, tijd, plaats, categorie en een beschrijving.",
          verhoren: "Verklaringen van getuigen. `melding_id` zegt over welke melding een verklaring gaat, `persoon_id` wie hem aflegde.",
          voertuigen: "Geregistreerde auto's en hun eigenaren (`eigenaar_id`).",
          museumbezoeken: "Elk bezoek aan het Scheepvaartmuseum in november: tijd in en uit bij de poortjes, en de soort kaartje.",
          banen: "Wie waar werkt.",
        },
      },
      { h: both("How the tables are connected", "Hoe de tabellen verbonden zijn"), id: "relations" },
      {
        relations: both(
          [["interviews.report_id", "reports.report_id"], ["interviews.person_id", "people.person_id"], ["vehicles.owner_id", "people.person_id"], ["museum_visits.person_id", "people.person_id"], ["jobs.person_id", "people.person_id"]],
          [["verhoren.melding_id", "meldingen.melding_id"], ["verhoren.persoon_id", "personen.persoon_id"], ["voertuigen.eigenaar_id", "personen.persoon_id"], ["museumbezoeken.persoon_id", "personen.persoon_id"], ["banen.persoon_id", "personen.persoon_id"]],
        ),
      },
      { p: both("Each arrow is a foreign key pointing at a primary key. Not sure what that means? Read [What is a relational database?](#/) first.", "Elke pijl is een vreemde sleutel die naar een primaire sleutel wijst. Weet je niet precies wat dat betekent? Lees dan eerst [Wat is een relationele database?](#/).") },
      { h: both("The investigation", "Het onderzoek"), id: "steps" },
      { steps: "case1" },
    ],

    steps: [
      {
        title: both("Get to know the town", "Leer de stad kennen"),
        sql: [G("select", "SELECT", "SELECT"), G("where", "WHERE", "WHERE"), G("count", "COUNT", "COUNT")],
        text: both(
          "Before you hunt for a killer, look around. Show the first rows of every table, for example `SELECT * FROM people LIMIT 10;`. Which columns are there? How are towns, dates and times written?",
          "Voordat je op zoek gaat naar een moordenaar, kijk je eerst rond. Bekijk de eerste rijen van elke tabel, bijvoorbeeld `SELECT * FROM personen LIMIT 10;`. Welke kolommen zijn er? Hoe zijn plaatsen, datums en tijden geschreven?",
        ),
        task: both("**How many people in the table `people` live in Havenburg?**", "**Hoeveel mensen in de tabel `personen` wonen in Havenburg?**"),
        format: NUMBER,
        hints: [
          both("Let the database count for you with `COUNT(*)`, and choose the rows with `WHERE` on the column with the town.", "Laat de database tellen met `COUNT(*)`, en kies de rijen met `WHERE` op de kolom met de woonplaats."),
          both(["The query looks like this; fill in the dots:", "SQL: SELECT COUNT(*) FROM people WHERE … = '…';"], ["De query ziet er zo uit; vul de puntjes in:", "SQL: SELECT COUNT(*) FROM personen WHERE … = '…';"]),
          both(["Almost there:", "SQL: SELECT COUNT(*) FROM people WHERE city = '…';"], ["Bijna:", "SQL: SELECT COUNT(*) FROM personen WHERE woonplaats = '…';"]),
        ],
        after: both("A small town: a few thousand people. One of them is a murderer.", "Een kleine stad: een paar duizend mensen. Eén van hen is een moordenaar."),
      },
      {
        title: both("The police report", "De politiemelding"),
        sql: [G("where", "WHERE", "WHERE"), G("and", "AND", "AND")],
        text: both("Every crime ends up in `reports`, from stolen bikes to murder, in Havenburg and in the towns nearby.", "Elk misdrijf komt in `meldingen` terecht, van gestolen fietsen tot moord, in Havenburg en in de plaatsen in de buurt."),
        task: both("**Find the report of the murder in Havenburg on 8 November 2024. What is its `report_id`?**", "**Zoek de melding van de moord in Havenburg op 8 november 2024. Wat is de `melding_id`?**"),
        format: NUMBER,
        hints: [
          both("You need three conditions at the same time: the date, the town and the category. Dates look like `'2024-11-08'`. Check how the categories are written first.", "Je hebt drie voorwaarden tegelijk nodig: de datum, de plaats en de categorie. Datums zien eruit als `'2024-11-08'`. Kijk eerst hoe de categorieën geschreven zijn."),
          both(["Combine the conditions with `AND`:", "SQL: SELECT * FROM reports\nWHERE date = '…' AND city = '…' AND category = '…';"], ["Combineer de voorwaarden met `AND`:", "SQL: SELECT * FROM meldingen\nWHERE datum = '…' AND plaats = '…' AND categorie = '…';"]),
          both("Found more than one murder? Then one of your conditions is missing. That night there was also a murder in another town, and Havenburg had another murder in October.", "Meer dan één moord gevonden? Dan mis je een voorwaarde. Die nacht was er ook een moord in een andere plaats, en Havenburg had in oktober nog een moord."),
        ],
        after: both("Read the description of the report carefully. The police describe two witnesses, but they don't give their names. That is your next job.", "Lees de beschrijving van de melding goed. De politie beschrijft twee getuigen, maar noemt hun namen niet. Dat is je volgende klus."),
      },
      {
        title: both("The first witness", "De eerste getuige"),
        sql: [G("where", "WHERE", "WHERE"), G("order", "ORDER BY", "ORDER BY"), G("order", "LIMIT", "LIMIT")],
        text: both("The report says where the first witness lives, but not the exact house number.", "De melding zegt waar de eerste getuige woont, maar niet het precieze huisnummer."),
        task: both("**Who is the first witness?**", "**Wie is de eerste getuige?**"),
        format: NAME,
        hints: [
          both("Select the people on that street in that town, sort them by house number from high to low, and keep only the first row.", "Selecteer de mensen in die straat in die plaats, sorteer ze op huisnummer van hoog naar laag, en houd alleen de eerste rij over."),
          both(["", "SQL: SELECT * FROM people\nWHERE street = 'Lijnbaan' AND city = '…'\nORDER BY house_number DESC\nLIMIT 1;"], ["", "SQL: SELECT * FROM personen\nWHERE straat = 'Lijnbaan' AND woonplaats = '…'\nORDER BY huisnummer DESC\nLIMIT 1;"]),
          both("Got a house number above 100? Then you forgot the town: there is a Lijnbaan in another town as well.", "Kreeg je een huisnummer boven de 100? Dan ben je de plaats vergeten: er is ook een Lijnbaan in een andere plaats."),
        ],
        after: both("One witness found. Note down their `person_id`: you'll need it soon.", "Eén getuige gevonden. Schrijf de `persoon_id` op: die heb je straks nodig."),
      },
      {
        title: both("The second witness", "De tweede getuige"),
        sql: [G("like", "LIKE", "LIKE")],
        text: both("The second witness is called Fenna. There are several Fennas around, but only one fits the description in the report.", "De tweede getuige heet Fenna. Er wonen meerdere Fenna's in de buurt, maar er is er maar één die past bij de beschrijving in de melding."),
        task: both("**Who is the second witness?**", "**Wie is de tweede getuige?**"),
        format: NAME,
        hints: [
          both("*A street whose name ends in 'gracht'* is a pattern: use `LIKE` with `%`.", "*Een straat waarvan de naam eindigt op 'gracht'* is een patroon: gebruik `LIKE` met `%`."),
          both(["", "SQL: SELECT * FROM people\nWHERE first_name = 'Fenna' AND city = 'Havenburg' AND street LIKE '…';"], ["", "SQL: SELECT * FROM personen\nWHERE voornaam = 'Fenna' AND woonplaats = 'Havenburg' AND straat LIKE '…';"]),
          both("Two results? `'%gracht%'` also finds streets that only *contain* gracht somewhere. You need streets that *end* with it: put `%` only in front.", "Twee resultaten? `'%gracht%'` vindt ook straten waar gracht ergens *in* staat. Je zoekt straten die erop *eindigen*: zet `%` alleen vooraan."),
        ],
        after: both("Both witnesses found. Time to read what they told the police.", "Beide getuigen gevonden. Tijd om te lezen wat ze aan de politie vertelden."),
      },
      {
        title: both("What the witnesses saw", "Wat de getuigen zagen"),
        sql: [G("keys", "keys", "sleutels"), G("in", "IN", "IN"), G("like", "LIKE", "LIKE")],
        text: both(
          "Statements are in `interviews`. They don't contain names: only a `person_id` (who said it) and a `report_id` (which case it is about). Use the ids of the two witnesses.",
          "Verklaringen staan in `verhoren`. Daar staan geen namen in: alleen een `persoon_id` (wie het zei) en een `melding_id` (over welke zaak). Gebruik de id's van de twee getuigen.",
        ),
        task: both("**Read both statements. Then find the car the first witness saw. What is its number plate?**", "**Lees beide verklaringen. Zoek daarna de auto die de eerste getuige zag. Wat is het kenteken?**"),
        format: both("Number plate, for example AB-123-C", "Kenteken, bijvoorbeeld AB-123-C"),
        hints: [
          both(["Look up the `person_id` of both witnesses, then get both statements in one go with `IN`:", "SQL: SELECT * FROM interviews WHERE person_id IN (…, …);"], ["Zoek de `persoon_id` van beide getuigen op en haal dan beide verklaringen in één keer op met `IN`:", "SQL: SELECT * FROM verhoren WHERE persoon_id IN (…, …);"]),
          both("The witness only saw the start and the end of the plate. *Starts with HV and ends with K* is a `LIKE` pattern: `'HV%K'`. Combine it with the colour.", "De getuige zag alleen het begin en het eind van het kenteken. *Begint met HV en eindigt op K* is een `LIKE`-patroon: `'HV%K'`. Combineer het met de kleur."),
          both(["", "SQL: SELECT * FROM vehicles\nWHERE colour = '…' AND plate LIKE 'HV%K';"], ["", "SQL: SELECT * FROM voertuigen\nWHERE kleur = '…' AND kenteken LIKE 'HV%K';"]),
        ],
        after: both("That's the car. Keep the second statement in mind as well: the exit gate will matter later.", "Dat is de auto. Onthoud ook de tweede verklaring: het poortje bij de uitgang wordt later belangrijk."),
      },
      {
        title: both("The owner of the car", "De eigenaar van de auto"),
        sql: [G("keys", "keys", "sleutels"), G("where", "WHERE", "WHERE")],
        text: both("The vehicles table doesn't store names, only `owner_id`: the `person_id` of the owner.", "In de tabel met voertuigen staan geen namen, alleen `eigenaar_id`: de `persoon_id` van de eigenaar."),
        task: both("**Who owns the car?**", "**Van wie is de auto?**"),
        format: NAME,
        hints: [
          both("Two queries: first read the `owner_id` of the car, then look that id up in `people`.", "Twee query's: lees eerst de `eigenaar_id` van de auto, en zoek die id daarna op in `personen`."),
          both(["", "SQL: SELECT owner_id FROM vehicles WHERE plate = '…';", "SQL: SELECT * FROM people WHERE person_id = …;"], ["", "SQL: SELECT eigenaar_id FROM voertuigen WHERE kenteken = '…';", "SQL: SELECT * FROM personen WHERE persoon_id = …;"]),
        ],
        after: both(
          "Look at the birth date: is this really the person who ran out of the museum? The owner was questioned as well. Find the owner's statement in `interviews`, just like in step 5.",
          "Kijk naar de geboortedatum: is dit echt degene die het museum uit rende? De eigenaar is ook verhoord. Zoek de verklaring van de eigenaar op in `verhoren`, net als in stap 5.",
        ),
      },
      {
        title: both("At the exit gate", "Bij het poortje"),
        sql: [G("where", "WHERE", "WHERE"), G("in", "BETWEEN", "BETWEEN"), G("count", "COUNT", "COUNT")],
        text: both(
          "Back to the second witness. She waited at the exit gate behind someone with an annual pass. The gates log every visit in `museum_visits`, with the time each ticket was scanned on the way in and on the way out.",
          "Terug naar de tweede getuige. Zij wachtte bij het poortje van de uitgang achter iemand met een jaarkaart. De poortjes leggen elk bezoek vast in `museumbezoeken`, met de tijd waarop elk kaartje bij binnenkomst en bij vertrek gescand is.",
        ),
        task: both("**How many visitors with an annual pass left the museum on 8 November 2024 between 22:00 and 22:15?**", "**Hoeveel bezoekers met een jaarkaart verlieten het museum op 8 november 2024 tussen 22:00 en 22:15?**"),
        format: NUMBER,
        hints: [
          both("Three conditions: the date, the kind of ticket, and the exit time. Look up how the annual pass is written in `ticket_type`. For the time, use `BETWEEN`.", "Drie voorwaarden: de datum, de soort kaartje en de tijd van vertrek. Kijk hoe de jaarkaart in `kaartsoort` geschreven is. Gebruik voor de tijd `BETWEEN`."),
          both(["", "SQL: SELECT COUNT(*) FROM museum_visits\nWHERE date = '…' AND ticket_type = '…'\n  AND time_out BETWEEN '22:00' AND '22:15';"], ["", "SQL: SELECT COUNT(*) FROM museumbezoeken\nWHERE datum = '…' AND kaartsoort = '…'\n  AND tijd_uit BETWEEN '22:00' AND '22:15';"]),
        ],
        after: both(
          "More than one! The witness only noticed one of them. Replace `COUNT(*)` by `*` to see their `person_id`s, and find out who they are.",
          "Meer dan één! De getuige zag er maar één. Vervang `COUNT(*)` door `*` om hun `persoon_id`'s te zien, en zoek uit wie het zijn.",
        ),
      },
      {
        title: both("Who did it?", "Wie heeft het gedaan?"),
        sql: [G("in", "IN", "IN"), G("keys", "keys", "sleutels")],
        text: both(
          "You have a car, its owner, the owner's statement and a short list of visitors who hurried out at the right moment. Only one of those visitors fits everything.",
          "Je hebt een auto, de eigenaar, de verklaring van de eigenaar en een kort lijstje bezoekers die op het juiste moment haastig vertrokken. Maar één van die bezoekers past bij alles.",
        ),
        task: both("**Who killed the curator?**", "**Wie heeft de conservator vermoord?**"),
        format: NAME,
        hints: [
          both("Read the owner's statement again: who borrows the car on Friday evenings?", "Lees de verklaring van de eigenaar nog eens: wie leent de auto op vrijdagavond?"),
          both(["Look up the visitors from step 7 in one query:", "SQL: SELECT * FROM people WHERE person_id IN (…, …, …);"], ["Zoek de bezoekers uit stap 7 op in één query:", "SQL: SELECT * FROM personen WHERE persoon_id IN (…, …, …);"]),
          both("A grandson who is the son of the owner's son usually has the same last name as the owner. And the year of birth is in the statement.", "Een kleinzoon die de zoon van de zoon van de eigenaar is, heeft meestal dezelfde achternaam als de eigenaar. En het geboortejaar staat in de verklaring."),
        ],
      },
    ],

    epilogue: [
      both(
        "Case closed! Confronted with the gate log and his grandmother's yellow car, the killer confessed. For months he had been taking small objects from the museum archive and selling them online. That Friday the curator caught him in the archive. A struggle followed, and the curator fell.",
        "Zaak gesloten! Geconfronteerd met de gegevens van het poortje en de gele auto van zijn oma bekende de dader. Al maanden nam hij kleine voorwerpen mee uit het archief van het museum en verkocht ze online. Die vrijdag betrapte de conservator hem in het archief. Er volgde een worsteling, en de conservator viel.",
      ),
      both(
        "**Looking back.** You went from table to table by hand: report → people → interviews → vehicles → people → museum visits → people. Each time you copied an id from one result into the next query. In [case 2](#/case2) you'll learn `JOIN`, which follows those keys for you, so that several of these steps become one query.",
        "**Terugblik.** Je ging met de hand van tabel naar tabel: meldingen → personen → verhoren → voertuigen → personen → museumbezoeken → personen. Elke keer nam je een id over uit het ene resultaat in de volgende query. In [zaak 2](#/case2) leer je `JOIN`, dat die sleutels voor je volgt, zodat meerdere van deze stappen één query worden.",
      ),
    ],
  };
})();
