/*
 * js/sql/content/case2.js: case 2, "The Gala" (lesson 2: JOIN, GROUP BY, COUNT, SUM).
 * The answers are NOT in this file: they are checked against hashes in js/sql/answers.js.
 * Step format: see case1.js.
 */
window.SQ = window.SQ || {};
SQ.CASES = SQ.CASES || {};

(function () {
  const both = (en, nl) => ({ en, nl });
  const G = (id, en, nl) => [id, SQ.lang === "nl" ? nl || en : en];
  const NAME = both("First and last name", "Voor- en achternaam");
  const NUMBER = both("A number", "Een getal");

  SQ.CASES.case2 = {
    label: both("Case 2 · lesson 2", "Zaak 2 · les 2"),
    title: both("The Gala", "Het Gala"),
    lead: both(
      "Friday 14 February 2025. Grand Hotel Lindevoort hosts a charity gala. Shortly after midnight a woman is found dead in the parking garage next door. This time the police files are bigger: eleven tables, tens of thousands of rows. You'll need `JOIN` and `GROUP BY` to get through them.",
      "Vrijdag 14 februari 2025. In Grand Hotel Lindevoort is een benefietgala. Kort na middernacht wordt in de parkeergarage ernaast een vrouw dood gevonden. Deze keer zijn de politiedossiers groter: elf tabellen, tienduizenden rijen. Je hebt `JOIN` en `GROUP BY` nodig om erdoorheen te komen.",
    ),
    blocks: [
      { note: both("New here? Do [case 1](#/case1) first: it teaches the basics this case builds on. Read [JOIN](#/guide/join) and [GROUP BY](#/guide/group) in the guide before you start.", "Nieuw hier? Doe eerst [zaak 1](#/case1): daar leer je de basis waar deze zaak op voortbouwt. Lees [JOIN](#/guide/join) en [GROUP BY](#/guide/group) in de uitleg voordat je begint."), kind: "tip" },
      { h: both("The files", "De dossiers"), id: "files" },
      { p: both("Download all eleven files and import each one as a table with the same name. These are new files: the people of Lindevoort are not the people of Havenburg.", "Download alle elf bestanden en importeer ze elk als tabel met dezelfde naam. Het zijn nieuwe bestanden: de mensen van Lindevoort zijn niet de mensen van Havenburg.") },
      {
        downloads: "case2",
        about: {
          people: "Everyone in Lindevoort and the towns around it, with phone number and email address.",
          reports: "Police reports.",
          interviews: "Statements of witnesses, linked to a report and a person.",
          companies: "Companies, with their sector and owner (`owner_id`).",
          jobs: "Who works for which company, in which department, and for what salary.",
          vehicles: "Registered cars and their owners.",
          parking: "Every car that drove into a parking garage in February: plate, entry and exit time (date and time together), cost in cents.",
          phone_calls: "Phone calls in February: the numbers of `caller` and `receiver`, start time and duration.",
          expenses: "Expense claims of employees in 2024: amount in whole euros, category and description.",
          memberships: "Memberships of the clubs in Lindevoort, with level and year of joining.",
          gala_guests: "The guest list of the gala on 14 February.",
          personen: "Iedereen in Lindevoort en de plaatsen eromheen, met telefoonnummer en e-mailadres.",
          meldingen: "Politiemeldingen.",
          verhoren: "Verklaringen van getuigen, gekoppeld aan een melding en een persoon.",
          bedrijven: "Bedrijven, met hun sector en eigenaar (`eigenaar_id`).",
          banen: "Wie bij welk bedrijf werkt, op welke afdeling en voor welk salaris.",
          voertuigen: "Geregistreerde auto's en hun eigenaren.",
          parkeren: "Elke auto die in februari een parkeergarage in reed: kenteken, tijd van in- en uitrijden (datum en tijd samen), kosten in centen.",
          telefoongesprekken: "Telefoongesprekken in februari: de nummers van `beller` en `ontvanger`, starttijd en duur.",
          declaraties: "Declaraties van medewerkers in 2024: bedrag in hele euro's, categorie en omschrijving.",
          lidmaatschappen: "Lidmaatschappen van de clubs in Lindevoort, met niveau en het jaar waarin iemand lid werd.",
          gastenlijst: "De gastenlijst van het gala op 14 februari.",
        },
      },
      { h: both("How the tables are connected", "Hoe de tabellen verbonden zijn"), id: "relations" },
      {
        relations: both(
          [["interviews.report_id", "reports.report_id"], ["interviews.person_id", "people.person_id"], ["jobs.person_id", "people.person_id"], ["jobs.company_id", "companies.company_id"], ["companies.owner_id", "people.person_id"], ["vehicles.owner_id", "people.person_id"], ["parking.plate", "vehicles.plate"], ["phone_calls.caller", "people.phone"], ["phone_calls.receiver", "people.phone"], ["expenses.person_id", "people.person_id"], ["expenses.company_id", "companies.company_id"], ["memberships.person_id", "people.person_id"], ["gala_guests.person_id", "people.person_id"]],
          [["verhoren.melding_id", "meldingen.melding_id"], ["verhoren.persoon_id", "personen.persoon_id"], ["banen.persoon_id", "personen.persoon_id"], ["banen.bedrijf_id", "bedrijven.bedrijf_id"], ["bedrijven.eigenaar_id", "personen.persoon_id"], ["voertuigen.eigenaar_id", "personen.persoon_id"], ["parkeren.kenteken", "voertuigen.kenteken"], ["telefoongesprekken.beller", "personen.telefoon"], ["telefoongesprekken.ontvanger", "personen.telefoon"], ["declaraties.persoon_id", "personen.persoon_id"], ["declaraties.bedrijf_id", "bedrijven.bedrijf_id"], ["lidmaatschappen.persoon_id", "personen.persoon_id"], ["gastenlijst.persoon_id", "personen.persoon_id"]],
        ),
      },
      { p: both("Note that `people` is in the middle of almost everything. Phone calls are connected through the phone number, and parking through the number plate: keys don't have to be ids.", "Merk op dat `personen` in het midden van bijna alles staat. Telefoongesprekken zijn verbonden via het telefoonnummer, en parkeren via het kenteken: sleutels hoeven geen id's te zijn.") },
      { h: both("The investigation", "Het onderzoek"), id: "steps" },
      { steps: "case2" },
    ],

    steps: [
      {
        title: both("The night after the gala", "De nacht na het gala"),
        sql: [G("where", "WHERE"), G("like", "LIKE")],
        text: both("The body was found shortly after midnight, so the report is dated the day after the gala.", "Het lichaam werd kort na middernacht gevonden, dus de melding is gedateerd op de dag na het gala."),
        task: both("**Find the report about the woman in the parking garage. Who is the victim?**", "**Zoek de melding over de vrouw in de parkeergarage. Wie is het slachtoffer?**"),
        format: NAME,
        hints: [
          both("Search on the date `'2025-02-15'` and look for the word *garage* in the description with `LIKE`.", "Zoek op de datum `'2025-02-15'` en zoek met `LIKE` naar het woord *garage* in de beschrijving."),
          both(["", "SQL: SELECT * FROM reports\nWHERE date = '2025-02-15' AND description LIKE '%garage%';"], ["", "SQL: SELECT * FROM meldingen\nWHERE datum = '2025-02-15' AND beschrijving LIKE '%garage%';"]),
          both("More than one report that night mentions a garage. Add a condition on the town or the category.", "Die nacht noemen meerdere meldingen een garage. Voeg een voorwaarde toe op de plaats of de categorie."),
        ],
        after: both("Now you know who she is. Who was she, and why would anyone want her dead?", "Nu weet je wie ze is. Maar wie was ze, en waarom zou iemand haar dood willen?"),
      },
      {
        title: both("Her work", "Haar werk"),
        sql: [G("join", "JOIN")],
        text: both(
          "`jobs` connects people to companies: `jobs.person_id` refers to `people`, `jobs.company_id` to `companies`. In case 1 you would need three queries. With two `JOIN`s it is one.",
          "`banen` verbindt personen met bedrijven: `banen.persoon_id` verwijst naar `personen`, `banen.bedrijf_id` naar `bedrijven`. In zaak 1 had je drie query's nodig. Met twee keer `JOIN` is het er één.",
        ),
        task: both("**For which company did the victim work?**", "**Bij welk bedrijf werkte het slachtoffer?**"),
        format: both("Company name", "Naam van het bedrijf"),
        hints: [
          both("Start `FROM people p`, join `jobs j` on the person id, then join `companies c` on the company id. Filter on her first and last name.", "Begin met `FROM personen p`, koppel `banen b` op het persoon-id, en daarna `bedrijven c` op het bedrijf-id. Filter op haar voor- en achternaam."),
          both(["", "SQL: SELECT p.first_name, p.last_name, j.job_title, c.name\nFROM people p\nJOIN jobs j ON j.person_id = p.person_id\nJOIN companies c ON c.company_id = j.company_id\nWHERE p.first_name = '…' AND p.last_name = '…';"], ["", "SQL: SELECT p.voornaam, p.achternaam, b.functie, c.naam\nFROM personen p\nJOIN banen b ON b.persoon_id = p.persoon_id\nJOIN bedrijven c ON c.bedrijf_id = b.bedrijf_id\nWHERE p.voornaam = '…' AND p.achternaam = '…';"]),
        ],
        after: both("Look at her job title too: she was the one who kept an eye on the money.", "Kijk ook naar haar functie: zij hield het geld in de gaten."),
      },
      {
        title: both("The last phone call", "Het laatste telefoontje"),
        sql: [G("join", "JOIN"), G("order", "ORDER BY"), G("order", "LIMIT")],
        text: both(
          "One of the guests said she left her table at about eleven *to make a phone call*. `phone_calls` only stores numbers. Her own number is in `people`.",
          "Een van de gasten zei dat ze rond elf uur van tafel ging *om te bellen*. In `telefoongesprekken` staan alleen nummers. Haar eigen nummer staat in `personen`.",
        ),
        task: both("**Who did the victim call last?**", "**Wie belde het slachtoffer als laatste?**"),
        format: NAME,
        hints: [
          both("Find her phone number. Then look for calls where she is the `caller`, newest first, and keep one. Who has the `receiver` number?", "Zoek haar telefoonnummer op. Zoek dan gesprekken waarin zij de `beller` is, de nieuwste eerst, en houd er één over. Van wie is het nummer van de `ontvanger`?"),
          both(["Or in one query, joining `people` on the phone number of the receiver:", "SQL: SELECT k.start_time, p.first_name, p.last_name\nFROM phone_calls k\nJOIN people p ON p.phone = k.receiver\nWHERE k.caller = '…'\nORDER BY k.start_time DESC\nLIMIT 1;"], ["Of in één query, door `personen` te koppelen op het nummer van de ontvanger:", "SQL: SELECT g.starttijd, p.voornaam, p.achternaam\nFROM telefoongesprekken g\nJOIN personen p ON p.telefoon = g.ontvanger\nWHERE g.beller = '…'\nORDER BY g.starttijd DESC\nLIMIT 1;"]),
          both("Careful: calls *to* her (where she is the receiver) don't count. You want the last call she *made*.", "Let op: gesprekken *naar* haar (waarin zij de ontvanger is) tellen niet. Je zoekt het laatste gesprek dat zij *voerde*."),
        ],
        after: both(
          "The police questioned this person too. Read **all** statements about the murder at once: `SELECT * FROM interviews WHERE report_id = …;`",
          "De politie heeft ook deze persoon verhoord. Lees **alle** verklaringen over de moord in één keer: `SELECT * FROM verhoren WHERE melding_id = …;`",
        ),
      },
      {
        title: both("A firm on paper", "Een bureau op papier"),
        sql: [G("where", "WHERE"), G("like", "LIKE")],
        text: both("The victim told the person she called about a company. Only part of its name was mentioned.", "Het slachtoffer vertelde degene die ze belde over een bedrijf. Er werd maar een deel van de naam genoemd."),
        task: both("**What is the full name of that company?**", "**Wat is de volledige naam van dat bedrijf?**"),
        format: both("Company name", "Naam van het bedrijf"),
        hints: [
          both("*Starts with X and ends with Y* is the pattern `'X%Y'`.", "*Begint met X en eindigt op Y* is het patroon `'X%Y'`."),
          both(["", "SQL: SELECT * FROM companies WHERE name LIKE '…%…';"], ["", "SQL: SELECT * FROM bedrijven WHERE naam LIKE '…%…';"]),
          both("Several results? A `%` at the front too would also find names that only *contain* the first word. Use exactly *starts with … and ends with …*.", "Meerdere resultaten? Een `%` ook vooraan vindt ook namen waar het eerste woord alleen *in* staat. Gebruik precies *begint met … en eindigt op …*."),
        ],
        after: both("Note the town and the year it was founded. Who at the victim's company paid this firm?", "Let op de plaats en het jaar van oprichting. Wie bij het bedrijf van het slachtoffer betaalde dit bureau?"),
      },
      {
        title: both("Follow the money", "Volg het geld"),
        sql: [G("like", "LIKE"), G("group", "GROUP BY"), G("count", "COUNT"), G("join", "JOIN")],
        text: both(
          "Employees claim costs back through `expenses`: train tickets, lunches, and invoices of advisers. The description says what a claim was for.",
          "Medewerkers krijgen kosten terug via `declaraties`: treinkaartjes, lunches en facturen van adviseurs. In de omschrijving staat waar een declaratie voor was.",
        ),
        task: both("**Which employee submitted the most expense claims that mention this company?**", "**Welke medewerker diende de meeste declaraties in waarin dit bedrijf genoemd wordt?**"),
        format: NAME,
        hints: [
          both("Keep the claims whose description contains the company name (`LIKE '%…%'`). Then count them per person with `GROUP BY`.", "Houd de declaraties over waarvan de omschrijving de bedrijfsnaam bevat (`LIKE '%…%'`). Tel ze daarna per persoon met `GROUP BY`."),
          both(["", "SQL: SELECT person_id, COUNT(*) AS number\nFROM expenses\nWHERE description LIKE '%…%'\nGROUP BY person_id\nORDER BY number DESC;"], ["", "SQL: SELECT persoon_id, COUNT(*) AS aantal\nFROM declaraties\nWHERE omschrijving LIKE '%…%'\nGROUP BY persoon_id\nORDER BY aantal DESC;"]),
          both(["Add a `JOIN` with `people` to see names straight away:", "SQL: SELECT p.first_name, p.last_name, COUNT(*) AS number\nFROM expenses e\nJOIN people p ON p.person_id = e.person_id\nWHERE e.description LIKE '%…%'\nGROUP BY p.person_id\nORDER BY number DESC;"], ["Voeg een `JOIN` met `personen` toe om meteen namen te zien:", "SQL: SELECT p.voornaam, p.achternaam, COUNT(*) AS aantal\nFROM declaraties d\nJOIN personen p ON p.persoon_id = d.persoon_id\nWHERE d.omschrijving LIKE '%…%'\nGROUP BY p.persoon_id\nORDER BY aantal DESC;"]),
        ],
        after: both("A few colleagues claimed one or two invoices of this firm. One person did it again and again.", "Een paar collega's declareerden één of twee facturen van dit bureau. Eén persoon deed het keer op keer."),
      },
      {
        title: both("How much?", "Hoeveel?"),
        sql: [G("count", "SUM"), G("where", "WHERE")],
        text: both("The victim told the journalist an amount. Check whether it adds up.", "Het slachtoffer noemde de journalist een bedrag. Controleer of het klopt."),
        task: both("**How many euros did that person claim in total for this company?**", "**Hoeveel euro declareerde die persoon in totaal voor dit bedrijf?**"),
        format: both("A number, whole euros", "Een getal, hele euro's"),
        hints: [
          both("Use `SUM` on the amount, with two conditions: the person and the company in the description.", "Gebruik `SUM` op het bedrag, met twee voorwaarden: de persoon en het bedrijf in de omschrijving."),
          both(["", "SQL: SELECT SUM(amount_eur) FROM expenses\nWHERE person_id = … AND description LIKE '%…%';"], ["", "SQL: SELECT SUM(bedrag_eur) FROM declaraties\nWHERE persoon_id = … AND omschrijving LIKE '%…%';"]),
          both("Too high? Then you also counted this person's other claims (train tickets…), or the claims of the colleagues.", "Te hoog? Dan heb je ook de andere declaraties van deze persoon meegeteld (treinkaartjes…), of die van de collega's."),
        ],
        after: both("A motive. But this person isn't on the guest list of the gala. Was the killer in the garage at the right time?", "Een motief. Maar deze persoon staat niet op de gastenlijst van het gala. Was de dader op het juiste moment in de garage?"),
      },
      {
        title: both("Leaving the garage", "De garage uit"),
        sql: [G("where", "WHERE"), G("in", "BETWEEN"), G("count", "COUNT")],
        text: both(
          "According to the coroner the victim died between 23:00 and 23:45. The killer probably left the garage soon after. `parking` stores date and time together, like `2025-02-14 23:05`.",
          "Volgens de schouwarts overleed het slachtoffer tussen 23:00 en 23:45. De dader is waarschijnlijk kort daarna de garage uit gereden. `parkeren` slaat datum en tijd samen op, zoals `2025-02-14 23:05`.",
        ),
        task: both("**How many cars left garage Stationsplein on 14 February 2025 between 23:00 and 23:45?**", "**Hoeveel auto's reden op 14 februari 2025 tussen 23:00 en 23:45 garage Stationsplein uit?**"),
        format: NUMBER,
        hints: [
          both("Two conditions: the garage, and the exit time with `BETWEEN`. Write the times including the date.", "Twee voorwaarden: de garage, en de uitrijtijd met `BETWEEN`. Schrijf de tijden inclusief de datum."),
          both(["", "SQL: SELECT COUNT(*) FROM parking\nWHERE garage = '…'\n  AND exit_time BETWEEN '2025-02-14 23:00' AND '2025-02-14 23:45';"], ["", "SQL: SELECT COUNT(*) FROM parkeren\nWHERE garage = '…'\n  AND uitrijtijd BETWEEN '2025-02-14 23:00' AND '2025-02-14 23:45';"]),
        ],
        after: both("A handful of cars. Whose are they?", "Een handvol auto's. Van wie zijn ze?"),
      },
      {
        title: both("A familiar car", "Een bekende auto"),
        sql: [G("join", "JOIN")],
        text: both("Connect `parking` to `vehicles` through the plate, and `vehicles` to `people` through the owner.", "Koppel `parkeren` aan `voertuigen` via het kenteken, en `voertuigen` aan `personen` via de eigenaar."),
        task: both("**One of these cars belongs to the person from step 5. What is its number plate?**", "**Eén van deze auto's is van de persoon uit stap 5. Wat is het kenteken?**"),
        format: both("Number plate", "Kenteken"),
        hints: [
          both("Take your query from step 7, replace `COUNT(*)` by the columns you want to see, and add two `JOIN`s.", "Neem je query uit stap 7, vervang `COUNT(*)` door de kolommen die je wilt zien, en voeg twee keer `JOIN` toe."),
          both(["", "SQL: SELECT k.plate, k.exit_time, v.colour, p.first_name, p.last_name\nFROM parking k\nJOIN vehicles v ON v.plate = k.plate\nJOIN people p ON p.person_id = v.owner_id\nWHERE k.garage = '…'\n  AND k.exit_time BETWEEN '2025-02-14 23:00' AND '2025-02-14 23:45';"], ["", "SQL: SELECT k.kenteken, k.uitrijtijd, v.kleur, p.voornaam, p.achternaam\nFROM parkeren k\nJOIN voertuigen v ON v.kenteken = k.kenteken\nJOIN personen p ON p.persoon_id = v.eigenaar_id\nWHERE k.garage = '…'\n  AND k.uitrijtijd BETWEEN '2025-02-14 23:00' AND '2025-02-14 23:45';"]),
        ],
        after: both(
          "The car was there, leaving at the right moment. But read the statements again: the garage attendant describes the driver, and the car's owner says something about that evening too.",
          "De auto was er, en reed op het juiste moment weg. Maar lees de verklaringen nog eens: de garagebeheerder beschrijft wie er reed, en de eigenaar van de auto zegt ook iets over die avond.",
        ),
      },
      {
        title: both("The gold card", "De gouden pas"),
        sql: [G("join", "JOIN"), G("count", "COUNT")],
        text: both("The attendant saw a membership card. Who on the guest list has such a card?", "De garagebeheerder zag een ledenpas. Wie op de gastenlijst heeft zo'n pas?"),
        task: both("**How many guests of the gala are gold members of Tennisclub Lindevoort?**", "**Hoeveel gasten van het gala zijn gouden lid van Tennisclub Lindevoort?**"),
        format: NUMBER,
        hints: [
          both("Join `gala_guests` and `memberships` on the person id, filter on the club and the level, and count.", "Koppel `gastenlijst` en `lidmaatschappen` op het persoon-id, filter op club en niveau, en tel."),
          both(["", "SQL: SELECT COUNT(*)\nFROM gala_guests g\nJOIN memberships m ON m.person_id = g.person_id\nWHERE m.club = '…' AND m.level = '…';"], ["", "SQL: SELECT COUNT(*)\nFROM gastenlijst g\nJOIN lidmaatschappen m ON m.persoon_id = g.persoon_id\nWHERE m.club = '…' AND m.niveau = '…';"]),
        ],
        after: both("A short list. Only one of them could have taken that particular car.", "Een kort lijstje. Maar één van hen kan die ene auto genomen hebben."),
      },
      {
        title: both("Who did it?", "Wie heeft het gedaan?"),
        sql: [G("join", "JOIN"), G("and", "AND")],
        text: both("Put everything together: the car, its owner's statement, the guest list and the gold card.", "Zet alles bij elkaar: de auto, de verklaring van de eigenaar, de gastenlijst en de gouden pas."),
        task: both("**Who killed the victim?**", "**Wie heeft het slachtoffer vermoord?**"),
        format: NAME,
        hints: [
          both("The car's owner wasn't at the gala, but said who was. Who lives at the same address as the owner?", "De eigenaar van de auto was niet op het gala, maar zei wel wie er wel was. Wie woont er op hetzelfde adres als de eigenaar?"),
          both(["Extend your query from step 9 with `people`, and filter on the owner's street and house number:", "SQL: SELECT p.first_name, p.last_name, p.street, p.house_number\nFROM gala_guests g\nJOIN people p ON p.person_id = g.person_id\nJOIN memberships m ON m.person_id = p.person_id\nWHERE m.club = '…' AND m.level = '…'\n  AND p.street = '…' AND p.house_number = …;"], ["Breid je query uit stap 9 uit met `personen`, en filter op de straat en het huisnummer van de eigenaar:", "SQL: SELECT p.voornaam, p.achternaam, p.straat, p.huisnummer\nFROM gastenlijst g\nJOIN personen p ON p.persoon_id = g.persoon_id\nJOIN lidmaatschappen m ON m.persoon_id = p.persoon_id\nWHERE m.club = '…' AND m.niveau = '…'\n  AND p.straat = '…' AND p.huisnummer = …;"]),
          both("The phone records confirm it: look at the calls between the car's owner and the people at that address on 14 February.", "De telefoongegevens bevestigen het: bekijk de gesprekken tussen de eigenaar van de auto en de mensen op dat adres op 14 februari."),
        ],
      },
    ],

    epilogue: [
      both(
        "Case closed! The fraud had been a family business: the head of procurement approved the fake invoices, and the money ended up with a relative who ran the firm on paper. When the financial director called that afternoon with questions, the couple panicked. The partner went to the gala to talk her out of it, followed her to the garage when she went to her car, and the conversation got out of hand. The getaway car was the only car the household owned.",
        "Zaak gesloten! De fraude was een familiezaak: het hoofd inkoop keurde de nepfacturen goed, en het geld kwam terecht bij een familielid dat het bureau op papier leidde. Toen de financieel directeur die middag met vragen belde, raakte het stel in paniek. De partner ging naar het gala om haar om te praten, volgde haar naar de garage toen ze naar haar auto ging, en het gesprek liep uit de hand. De vluchtauto was de enige auto van het huishouden.",
      ),
      both(
        "**Looking back.** With `JOIN` you followed keys through up to four tables in a single query, and `GROUP BY` showed in one result who paid the firm how often. That is how real databases are questioned: by banks, hospitals, web shops, and yes, by the police.",
        "**Terugblik.** Met `JOIN` volgde je sleutels door tot vier tabellen in één query, en `GROUP BY` liet in één resultaat zien wie het bureau hoe vaak betaalde. Zo worden echte databases bevraagd: door banken, ziekenhuizen, webwinkels en ja, door de politie.",
      ),
    ],
  };
})();
