/*
 * js/sql/content/home.js: the start page (#/): what this is, how to set up, what a relational
 * database is. Block types: see js/sql/app.js.
 */
window.SQ = window.SQ || {};
SQ.PAGES = SQ.PAGES || {};

SQ.PAGES.home = {
  label: { en: "SQL murder mysteries", nl: "SQL-moordmysteries" },
  title: { en: "Solve the case with SQL", nl: "Los de zaak op met SQL" },
  lead: {
    en: "Two murders, thousands of rows of data, and one language to search through it all: **SQL**. You download the police files as tables, load them into a database tool and write queries until you know who did it.",
    nl: "Twee moorden, duizenden rijen gegevens en één taal om erin te zoeken: **SQL**. Je downloadt de politiedossiers als tabellen, laadt ze in een databaseprogramma en schrijft query's tot je weet wie het gedaan heeft.",
  },
  blocks: [
    { h: { en: "How it works", nl: "Hoe het werkt" }, id: "how" },
    {
      list: {
        en: [
          "Each case has its own set of **CSV files** (tables). Download them on the page of the case.",
          "Open an online SQL tool and **import** every file as a table (see below).",
          "Read the case. Every **step** asks you to find one thing: a name, a number, a number plate. Write a query, read the result, and type your answer in the box. The page tells you whether you are right.",
          "Stuck? Every step has **hints**: first a nudge, then the outline of the query, finally almost the whole query.",
          "The [SQL guide](#/guide) explains everything you need, with examples. Every step says which parts of the guide it uses.",
        ],
        nl: [
          "Elke zaak heeft eigen **CSV-bestanden** (tabellen). Die download je op de pagina van de zaak.",
          "Open een online SQL-programma en **importeer** elk bestand als tabel (zie hieronder).",
          "Lees de zaak. Elke **stap** vraagt je één ding te vinden: een naam, een getal, een kenteken. Schrijf een query, lees het resultaat en typ je antwoord in het vak. De pagina vertelt of het klopt.",
          "Kom je vast te zitten? Elke stap heeft **hints**: eerst een duwtje, dan de opbouw van de query, en ten slotte bijna de hele query.",
          "De [SQL-uitleg](#/guide) legt alles uit wat je nodig hebt, met voorbeelden. Bij elke stap staat welke onderdelen je gebruikt.",
        ],
      },
      ordered: true,
    },
    { table: {
      head: { en: ["", "Case 1: The Maritime Museum", "Case 2: The Gala"], nl: ["", "Zaak 1: Het Scheepvaartmuseum", "Zaak 2: Het Gala"] },
      rows: {
        en: [
          ["**Lesson**", "1", "2"],
          ["**You learn**", "`SELECT`, `WHERE`, `AND`, `ORDER BY`, `LIMIT`, `LIKE`, `IN`, `BETWEEN`, `COUNT`, how tables refer to each other", "`JOIN`, `GROUP BY`, `COUNT`, `SUM`, combining three or four tables"],
          ["**Tables**", "6", "11"],
          ["", "[Open case 1](#/case1)", "[Open case 2](#/case2)"],
        ],
        nl: [
          ["**Les**", "1", "2"],
          ["**Je leert**", "`SELECT`, `WHERE`, `AND`, `ORDER BY`, `LIMIT`, `LIKE`, `IN`, `BETWEEN`, `COUNT`, hoe tabellen naar elkaar verwijzen", "`JOIN`, `GROUP BY`, `COUNT`, `SUM`, drie of vier tabellen combineren"],
          ["**Tabellen**", "6", "11"],
          ["", "[Open zaak 1](#/case1)", "[Open zaak 2](#/case2)"],
        ],
      },
    } },
    {
      note: {
        en: "All people, companies, number plates and phone numbers in these files are made up. Any resemblance to real people is a coincidence.",
        nl: "Alle personen, bedrijven, kentekens en telefoonnummers in deze bestanden zijn verzonnen. Elke gelijkenis met echte personen berust op toeval.",
      },
      kind: "tip",
    },

    { h: { en: "Loading the data", nl: "De gegevens inladen" }, id: "import" },
    {
      p: {
        en: "You need a program in which you can run SQL on your own tables. Any SQLite tool will do. Two that work well:",
        nl: "Je hebt een programma nodig waarin je SQL kunt uitvoeren op je eigen tabellen. Elk SQLite-programma is goed. Twee die prima werken:",
      },
    },
    {
      list: {
        en: [
          "[SQLite Online](https://sqliteonline.com): runs in the browser, nothing to install. Use its import function for CSV files.",
          "[DB Browser for SQLite](https://sqlitebrowser.org): a free program for Windows, macOS and Linux. Choose *File → Import → Table from CSV file*.",
        ],
        nl: [
          "[SQLite Online](https://sqliteonline.com): werkt in de browser, je hoeft niets te installeren. Gebruik de importfunctie voor CSV-bestanden.",
          "[DB Browser for SQLite](https://sqlitebrowser.org): een gratis programma voor Windows, macOS en Linux. Kies *Bestand → Importeren → Tabel van CSV-bestand*.",
        ],
      },
    },
    {
      p: { en: "Then, for **every** CSV file of the case:", nl: "Doe daarna voor **elk** CSV-bestand van de zaak:" },
    },
    {
      list: {
        en: [
          "Import the file as a **new table**.",
          "Give the table the **same name as the file**, without `.csv` (for example `people`). The steps and hints use these names.",
          "Tell the tool that the **first row holds the column names** (the option is often called *header* or *column names in first line*) [@rfc4180]. The separator is a comma.",
          "Check that it worked: `SELECT * FROM people LIMIT 5;` should show five people with the right column names.",
        ],
        nl: [
          "Importeer het bestand als **nieuwe tabel**.",
          "Geef de tabel **dezelfde naam als het bestand**, zonder `.csv` (bijvoorbeeld `personen`). De stappen en hints gebruiken die namen.",
          "Geef aan dat de **eerste rij de kolomnamen bevat** (de optie heet vaak *header* of *kolomnamen in eerste regel*) [@rfc4180]. Het scheidingsteken is een komma.",
          "Controleer of het gelukt is: `SELECT * FROM personen LIMIT 5;` moet vijf personen laten zien met de juiste kolomnamen.",
        ],
      },
      ordered: true,
    },
    {
      note: {
        en: [
          "Many tools store every imported column as **text**, also the numbers. For these cases that is fine: all steps can be solved that way. But keep in mind that text is compared letter by letter, so `'9' > '10'`. If you ever want to compare numbers yourself, use `CAST(column AS INTEGER)`; see [Text and numbers](#/guide/types).",
          "Dates and times are written as `2024-11-08` and `22:15` (or `2025-02-14 23:05`). Because of that order (year, month, day, hour, minute), sorting and comparing them as text works perfectly [@iso8601].",
        ],
        nl: [
          "Veel programma's slaan elke geïmporteerde kolom op als **tekst**, ook de getallen. Voor deze zaken is dat geen probleem: alle stappen zijn zo op te lossen. Maar onthoud dat tekst letter voor letter vergeleken wordt, dus `'9' > '10'`. Wil je zelf getallen vergelijken, gebruik dan `CAST(kolom AS INTEGER)`; zie [Tekst en getallen](#/guide/types).",
          "Datums en tijden staan in de vorm `2024-11-08` en `22:15` (of `2025-02-14 23:05`). Door die volgorde (jaar, maand, dag, uur, minuut) werkt sorteren en vergelijken als tekst precies goed [@iso8601].",
        ],
      },
      kind: "careful",
    },

    { h: { en: "What is a relational database?", nl: "Wat is een relationele database?" }, id: "relational" },
    {
      p: {
        en: "A **database** stores data in **tables**. A table looks like a spreadsheet: every **row** is one thing (a person, a car, a phone call) and every **column** is one property of it (a name, a colour, a time).",
        nl: "Een **database** bewaart gegevens in **tabellen**. Een tabel lijkt op een spreadsheet: elke **rij** is één ding (een persoon, een auto, een telefoongesprek) en elke **kolom** is één eigenschap daarvan (een naam, een kleur, een tijd).",
      },
    },
    {
      p: {
        en: "Every table has a **primary key**: a column whose value is different in every row, such as `person_id` in `people` [@silberschatz2019]. With it you can point at exactly one row, even when two people have the same name.",
        nl: "Elke tabel heeft een **primaire sleutel**: een kolom met in elke rij een andere waarde, zoals `persoon_id` in `personen` [@silberschatz2019]. Daarmee wijs je precies één rij aan, ook als twee mensen dezelfde naam hebben.",
      },
    },
    {
      p: {
        en: "Tables refer to each other with a **foreign key**: a column that holds the primary key of a row in *another* table. In the table of vehicles, `owner_id` holds the `person_id` of the owner. That is the *relation* in *relational database*: instead of copying the owner's name and address into every car, the car only stores a reference to the person [@codd1970].",
        nl: "Tabellen verwijzen naar elkaar met een **vreemde sleutel**: een kolom met de primaire sleutel van een rij in een *andere* tabel. In de tabel met voertuigen staat in `eigenaar_id` de `persoon_id` van de eigenaar. Dat is de *relatie* in *relationele database*: in plaats van naam en adres van de eigenaar bij elke auto over te nemen, bewaart de auto alleen een verwijzing naar de persoon [@codd1970].",
      },
    },
    {
      table: {
        head: { en: ["**vehicles**: plate", "owner_id", "colour", "", "**people**: person_id", "first_name", "last_name"], nl: ["**voertuigen**: kenteken", "eigenaar_id", "kleur", "", "**personen**: persoon_id", "voornaam", "achternaam"] },
        rows: {
          en: [["XB-201-T", "**52817**", "blue", "→", "**52817**", "Anna", "Visser"], ["17-LKN-4", "**30962**", "red", "→", "**30962**", "Omar", "Haddou"], ["PJ-88-SX", "**52817**", "grey", "→", "**52817**", "Anna", "Visser"]],
          nl: [["XB-201-T", "**52817**", "blauw", "→", "**52817**", "Anna", "Visser"], ["17-LKN-4", "**30962**", "rood", "→", "**30962**", "Omar", "Haddou"], ["PJ-88-SX", "**52817**", "grijs", "→", "**52817**", "Anna", "Visser"]],
        },
      },
    },
    {
      p: {
        en: "Anna Visser owns two cars, but her name is stored only once. To find the owner of a car you look up the `owner_id` in `people`: first with two separate queries (case 1), later in one query with `JOIN` (case 2).",
        nl: "Anna Visser heeft twee auto's, maar haar naam staat maar één keer opgeslagen. Om de eigenaar van een auto te vinden zoek je de `eigenaar_id` op in `personen`: eerst met twee losse query's (zaak 1), later in één query met `JOIN` (zaak 2).",
      },
    },
    {
      p: {
        en: "**SQL** (*Structured Query Language*) is the language to ask a database questions [@chamberlin1974]. Almost every app and website you use runs SQL queries behind the scenes [@sqlitedeployed]. Ready? Start with [case 1](#/case1), and keep the [SQL guide](#/guide) open next to it.",
        nl: "**SQL** (*Structured Query Language*) is de taal waarmee je een database vragen stelt [@chamberlin1974]. Bijna elke app en website die je gebruikt voert achter de schermen SQL-query's uit [@sqlitedeployed]. Klaar? Begin met [zaak 1](#/case1) en houd de [SQL-uitleg](#/guide) ernaast open.",
      },
    },
  ],
};
