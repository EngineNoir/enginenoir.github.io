/*
 * js/sql/content/guide.js: the SQL guide (#/guide, #/guide/<id>).
 * The examples use a small school database that is not part of the cases:
 *   students (student_id, first_name, last_name, class, city, birth_date)  / leerlingen (…)
 *   grades   (grade_id, student_id, subject, grade)                       / cijfers (…)
 * The results shown are the real results of the queries on that data.
 */
window.SQ = window.SQ || {};
SQ.PAGES = SQ.PAGES || {};

(function () {
  const S = {
    en: { head: ["student_id", "first_name", "last_name", "class", "city", "birth_date"] },
    nl: { head: ["leerling_id", "voornaam", "achternaam", "klas", "woonplaats", "geboortedatum"] },
  };
  const STUDENTS = [
    ["101", "Sanne", "Bos", "4A", "Havenburg", "2009-03-14"],
    ["102", "Milan", "Yilmaz", "4A", "Zandmeer", "2008-11-02"],
    ["103", "Noor", "de Vries", "4B", "Havenburg", "2009-07-21"],
    ["104", "Thijs", "Jansen", "4B", "Molenstein", "2008-12-30"],
    ["105", "Lotte", "van Dijk", "5A", "Havenburg", "2008-01-09"],
    ["106", "Adam", "Haddou", "5A", "Zandmeer", "2007-10-17"],
  ];
  const SUBJ = { maths: { en: "maths", nl: "wiskunde" }, english: { en: "English", nl: "Engels" }, history: { en: "history", nl: "geschiedenis" } };
  const GRADES = [[1, 101, "maths", "7.5"], [2, 101, "english", "8.0"], [3, 102, "maths", "5.5"], [4, 103, "maths", "9.0"], [5, 103, "history", "6.5"], [6, 104, "english", "4.5"], [7, 105, "maths", "6.0"], [8, 106, "history", "7.0"], [9, 102, "english", "6.5"]];
  const G = (lang) => GRADES.map(([a, b, s, g]) => [String(a), String(b), SUBJ[s][lang], g]);
  const both = (en, nl) => ({ en, nl });
  const rows = (ids, cols) => STUDENTS.filter((s) => ids.includes(+s[0])).map((s) => cols.map((c) => s[c]));
  const res = (headEn, headNl, r, note) => ({ head: both(headEn, headNl), rows: both(r, r), note });

  SQ.PAGES.guide = {
    label: both("SQL murder mysteries", "SQL-moordmysteries"),
    title: both("SQL guide", "SQL-uitleg"),
    lead: both(
      "Everything you need for the two cases. The examples use a small school database with two tables: `students` and `grades`. Read a section when a step asks for it, or read it all from top to bottom.",
      "Alles wat je nodig hebt voor de twee zaken. De voorbeelden gebruiken een kleine schooldatabase met twee tabellen: `leerlingen` en `cijfers`. Lees een onderdeel als een stap erom vraagt, of lees alles van boven naar beneden.",
    ),
    toc: true,
    blocks: [
      { h: both("The example tables", "De voorbeeldtabellen"), id: "tables" },
      { p: both("`students`: one row per student. `student_id` is the primary key.", "`leerlingen`: één rij per leerling. `leerling_id` is de primaire sleutel.") },
      { table: { head: both(S.en.head, S.nl.head), rows: both(STUDENTS, STUDENTS) } },
      { p: both("`grades`: one row per grade. `student_id` is a foreign key: it refers to `students.student_id`.", "`cijfers`: één rij per cijfer. `leerling_id` is een vreemde sleutel: die verwijst naar `leerlingen.leerling_id`.") },
      { table: { head: both(["grade_id", "student_id", "subject", "grade"], ["cijfer_id", "leerling_id", "vak", "cijfer"]), rows: both(G("en"), G("nl")) } },

      { h: both("SELECT … FROM: show columns", "SELECT … FROM: kolommen tonen"), id: "select" },
      { p: both("Every query starts with `SELECT` (which columns) and `FROM` (which table). `*` means *all columns* [@sqliteselect]. `LIMIT 3` shows only the first three rows: handy to see what a big table looks like.", "Elke query begint met `SELECT` (welke kolommen) en `FROM` (welke tabel). `*` betekent *alle kolommen* [@sqliteselect]. `LIMIT 3` toont alleen de eerste drie rijen: handig om te zien hoe een grote tabel eruitziet.") },
      { sql: both("SELECT * FROM students LIMIT 3;", "SELECT * FROM leerlingen LIMIT 3;"), result: { head: both(S.en.head, S.nl.head), rows: both(STUDENTS.slice(0, 3), STUDENTS.slice(0, 3)) } },
      { sql: both("SELECT first_name, last_name, city FROM students;", "SELECT voornaam, achternaam, woonplaats FROM leerlingen;"), result: res(["first_name", "last_name", "city"], ["voornaam", "achternaam", "woonplaats"], rows([101, 102, 103, 104, 105, 106], [1, 2, 4])) },
      { note: both("SQL does not care about capitals or line breaks in the *keywords*: `select`, `SELECT` and `Select` are the same, and you may spread a query over several lines [@sqlitekeywords]. A query ends with `;`.", "SQL maakt geen onderscheid tussen hoofdletters en kleine letters in de *sleutelwoorden*: `select`, `SELECT` en `Select` zijn hetzelfde, en je mag een query over meerdere regels verdelen [@sqlitekeywords]. Een query eindigt met `;`."), kind: "tip" },

      { h: both("WHERE: choose rows", "WHERE: rijen kiezen"), id: "where" },
      { p: both("`WHERE` keeps only the rows that meet a condition [@sqliteexpr]. Text goes between **single quotes**; numbers don't need them.", "`WHERE` houdt alleen de rijen over die aan een voorwaarde voldoen [@sqliteexpr]. Tekst zet je tussen **enkele aanhalingstekens**; getallen hebben die niet nodig.") },
      { sql: both("SELECT first_name, last_name\nFROM students\nWHERE city = 'Havenburg';", "SELECT voornaam, achternaam\nFROM leerlingen\nWHERE woonplaats = 'Havenburg';"), result: res(["first_name", "last_name"], ["voornaam", "achternaam"], rows([101, 103, 105], [1, 2])) },
      { table: { head: both(["Operator", "Meaning", "Example"], ["Operator", "Betekenis", "Voorbeeld"]), rows: both([
        ["`=`", "equal to", "`class = '4A'`"], ["`<>` or `!=`", "not equal to", "`city <> 'Zandmeer'`"], ["`<`, `>`", "smaller, larger", "`birth_date < '2009-01-01'`"], ["`<=`, `>=`", "smaller or equal, larger or equal", "`grade_id >= 5`"],
      ], [
        ["`=`", "gelijk aan", "`klas = '4A'`"], ["`<>` of `!=`", "niet gelijk aan", "`woonplaats <> 'Zandmeer'`"], ["`<`, `>`", "kleiner, groter", "`geboortedatum < '2009-01-01'`"], ["`<=`, `>=`", "kleiner of gelijk, groter of gelijk", "`cijfer_id >= 5`"],
      ]) } },
      { note: both("With `=` the text must match **exactly**, capitals included: `'havenburg'` finds nothing, `'Havenburg'` does. Copy values from the data when in doubt.", "Met `=` moet de tekst **precies** kloppen, hoofdletters ook: `'havenburg'` vindt niets, `'Havenburg'` wel. Kopieer twijfelgevallen uit de gegevens."), kind: "careful" },

      { h: both("AND, OR, NOT: several conditions", "AND, OR, NOT: meerdere voorwaarden"), id: "and" },
      { p: both("With `AND` **all** conditions must hold, with `OR` **at least one**. `NOT` turns a condition around. Use brackets when you mix `AND` and `OR` [@sqliteexpr].", "Met `AND` moeten **alle** voorwaarden kloppen, met `OR` **minstens één**. `NOT` draait een voorwaarde om. Gebruik haakjes als je `AND` en `OR` combineert [@sqliteexpr].") },
      { sql: both("SELECT first_name, last_name\nFROM students\nWHERE city = 'Havenburg' AND class = '4B';", "SELECT voornaam, achternaam\nFROM leerlingen\nWHERE woonplaats = 'Havenburg' AND klas = '4B';"), result: res(["first_name", "last_name"], ["voornaam", "achternaam"], rows([103], [1, 2])) },
      { sql: both("SELECT first_name, class\nFROM students\nWHERE class = '4A' OR class = '5A';", "SELECT voornaam, klas\nFROM leerlingen\nWHERE klas = '4A' OR klas = '5A';"), result: res(["first_name", "class"], ["voornaam", "klas"], rows([101, 102, 105, 106], [1, 3])) },
      { sql: both("SELECT first_name, city\nFROM students\nWHERE (class = '4A' OR class = '4B') AND NOT city = 'Havenburg';", "SELECT voornaam, woonplaats\nFROM leerlingen\nWHERE (klas = '4A' OR klas = '4B') AND NOT woonplaats = 'Havenburg';"), result: res(["first_name", "city"], ["voornaam", "woonplaats"], rows([102, 104], [1, 4])) },

      { h: both("ORDER BY and LIMIT: sort and cut off", "ORDER BY en LIMIT: sorteren en afkappen"), id: "order" },
      { p: both("`ORDER BY column` sorts the result: `ASC` from small to large (the default), `DESC` from large to small [@sqliteselect]. Together with `LIMIT` you find *the highest*, *the latest* or *the first*.", "`ORDER BY kolom` sorteert het resultaat: `ASC` van klein naar groot (de standaard), `DESC` van groot naar klein [@sqliteselect]. Samen met `LIMIT` vind je *de hoogste*, *de laatste* of *de eerste*.") },
      { sql: both("-- the two youngest students\nSELECT first_name, birth_date\nFROM students\nORDER BY birth_date DESC\nLIMIT 2;", "-- de twee jongste leerlingen\nSELECT voornaam, geboortedatum\nFROM leerlingen\nORDER BY geboortedatum DESC\nLIMIT 2;"), result: res(["first_name", "birth_date"], ["voornaam", "geboortedatum"], [["Noor", "2009-07-21"], ["Sanne", "2009-03-14"]]) },
      { p: both("Lines that start with `--` are **comments**: SQL skips them [@sqlitecomment]. You can also sort on several columns: `ORDER BY class, last_name`.", "Regels die beginnen met `--` zijn **commentaar**: SQL slaat ze over [@sqlitecomment]. Je kunt ook op meerdere kolommen sorteren: `ORDER BY klas, achternaam`.") },

      { h: both("LIKE: search with patterns", "LIKE: zoeken met patronen"), id: "like" },
      { p: both("`LIKE` compares text with a **pattern**. `%` stands for *any number of characters (also none)*, `_` for *exactly one character*. In SQLite `LIKE` ignores the difference between capitals and small letters [@sqliteexpr].", "`LIKE` vergelijkt tekst met een **patroon**. `%` staat voor *willekeurig veel tekens (ook nul)*, `_` voor *precies één teken*. In SQLite maakt `LIKE` geen onderscheid tussen hoofdletters en kleine letters [@sqliteexpr].") },
      { table: { head: both(["Pattern", "Matches", "Example"], ["Patroon", "Past bij", "Voorbeeld"]), rows: both([
        ["`'van%'`", "starts with *van*", "van Dijk"], ["`'%straat'`", "ends with *straat*", "Kerkstraat"], ["`'%ee%'`", "contains *ee*", "Zeemeeuw, Eemstede"], ["`'_o%'`", "second letter is *o*", "Noor, Lotte"], ["`'2008%'`", "starts with 2008", "2008-11-02"],
      ], [
        ["`'van%'`", "begint met *van*", "van Dijk"], ["`'%straat'`", "eindigt op *straat*", "Kerkstraat"], ["`'%ee%'`", "bevat *ee*", "Zeemeeuw, Eemstede"], ["`'_o%'`", "tweede letter is *o*", "Noor, Lotte"], ["`'2008%'`", "begint met 2008", "2008-11-02"],
      ]) } },
      { sql: both("SELECT first_name, birth_date\nFROM students\nWHERE birth_date LIKE '2008%';", "SELECT voornaam, geboortedatum\nFROM leerlingen\nWHERE geboortedatum LIKE '2008%';"), result: res(["first_name", "birth_date"], ["voornaam", "geboortedatum"], rows([102, 104, 105], [1, 5])) },
      { sql: both("SELECT first_name FROM students WHERE first_name LIKE '%a%';", "SELECT voornaam FROM leerlingen WHERE voornaam LIKE '%a%';"), result: res(["first_name"], ["voornaam"], [["Sanne"], ["Milan"], ["Adam"]], both("*Adam* matches too, although its first *A* is a capital.", "Ook *Adam* past, hoewel de eerste *A* een hoofdletter is.")) },
      { note: both("Without `%`, `LIKE` works almost like `=`. `LIKE 'gracht'` only finds the text *gracht* itself; `LIKE '%gracht'` finds every text that ends with it.", "Zonder `%` werkt `LIKE` bijna als `=`. `LIKE 'gracht'` vindt alleen de tekst *gracht* zelf; `LIKE '%gracht'` vindt elke tekst die erop eindigt."), kind: "careful" },

      { h: both("IN and BETWEEN: lists and ranges", "IN en BETWEEN: lijsten en bereiken"), id: "in" },
      { p: both("`IN (…)` is a short way to write several `OR`s. `BETWEEN a AND b` means *from a up to and including b* [@sqliteexpr]. It works for numbers and, thanks to their order, for dates and times written as text.", "`IN (…)` is een korte manier om meerdere `OR`'s te schrijven. `BETWEEN a AND b` betekent *van a tot en met b* [@sqliteexpr]. Het werkt voor getallen en, dankzij de volgorde, voor datums en tijden die als tekst geschreven zijn.") },
      { sql: both("SELECT first_name, class FROM students WHERE student_id IN (102, 104, 106);", "SELECT voornaam, klas FROM leerlingen WHERE leerling_id IN (102, 104, 106);"), result: res(["first_name", "class"], ["voornaam", "klas"], rows([102, 104, 106], [1, 3])) },
      { sql: both("SELECT first_name, birth_date\nFROM students\nWHERE birth_date BETWEEN '2008-06-01' AND '2008-12-31';", "SELECT voornaam, geboortedatum\nFROM leerlingen\nWHERE geboortedatum BETWEEN '2008-06-01' AND '2008-12-31';"), result: res(["first_name", "birth_date"], ["voornaam", "geboortedatum"], rows([102, 104], [1, 5])) },
      { p: both("Times work the same way: `time_out BETWEEN '22:00' AND '22:15'`, or with date and time together: `BETWEEN '2025-02-14 23:00' AND '2025-02-14 23:45'`.", "Tijden werken net zo: `tijd_uit BETWEEN '22:00' AND '22:15'`, of met datum en tijd samen: `BETWEEN '2025-02-14 23:00' AND '2025-02-14 23:45'`.") },

      { h: both("COUNT, SUM, AVG, MIN, MAX: calculate", "COUNT, SUM, AVG, MIN, MAX: rekenen"), id: "count" },
      { p: both("These **aggregate functions** turn many rows into one answer [@sqliteagg]. `COUNT(*)` counts rows, `SUM` adds up, `AVG` gives the average, `MIN` and `MAX` the smallest and largest value. With `AS` you give the result column a name.", "Deze **aggregatiefuncties** maken van veel rijen één antwoord [@sqliteagg]. `COUNT(*)` telt rijen, `SUM` telt op, `AVG` geeft het gemiddelde, `MIN` en `MAX` de kleinste en grootste waarde. Met `AS` geef je de resultaatkolom een naam.") },
      { sql: both("SELECT COUNT(*) AS number FROM students WHERE city = 'Havenburg';", "SELECT COUNT(*) AS aantal FROM leerlingen WHERE woonplaats = 'Havenburg';"), result: res(["number"], ["aantal"], [["3"]]) },
      { sql: both("SELECT AVG(grade) AS average, MAX(grade) AS highest\nFROM grades\nWHERE subject = 'maths';", "SELECT AVG(cijfer) AS gemiddelde, MAX(cijfer) AS hoogste\nFROM cijfers\nWHERE vak = 'wiskunde';"), result: res(["average", "highest"], ["gemiddelde", "hoogste"], [["7.0", "9.0"]]) },
      { sql: both("SELECT SUM(grade) FROM grades WHERE student_id = 103;", "SELECT SUM(cijfer) FROM cijfers WHERE leerling_id = 103;"), result: res(["SUM(grade)"], ["SUM(cijfer)"], [["15.5"]]) },

      { h: both("Text and numbers", "Tekst en getallen"), id: "types" },
      { p: both("If your tool imported every column as text, numbers are compared **letter by letter**, like words in a dictionary [@sqlitetypes]. Then `'9'` comes after `'10'`, because the first character `9` is larger than `1`. `COUNT` and `SUM` still work fine.", "Als je programma elke kolom als tekst heeft geïmporteerd, worden getallen **teken voor teken** vergeleken, zoals woorden in een woordenboek [@sqlitetypes]. Dan komt `'9'` na `'10'`, omdat het eerste teken `9` groter is dan `1`. `COUNT` en `SUM` werken gewoon.") },
      { p: both("To compare or sort as numbers, turn the text into a number with `CAST`: `AS INTEGER` for whole numbers, `AS REAL` for numbers with decimals [@sqliteexpr].", "Om als getallen te vergelijken of te sorteren, maak je van de tekst een getal met `CAST`: `AS INTEGER` voor hele getallen, `AS REAL` voor getallen met decimalen [@sqliteexpr].") },
      { sql: both("SELECT student_id, grade\nFROM grades\nORDER BY CAST(grade AS REAL) DESC\nLIMIT 3;", "SELECT leerling_id, cijfer\nFROM cijfers\nORDER BY CAST(cijfer AS REAL) DESC\nLIMIT 3;"), result: res(["student_id", "grade"], ["leerling_id", "cijfer"], [["103", "9.0"], ["101", "8.0"], ["101", "7.5"]]) },
      { note: both("Dates and times in these cases are always written as year-month-day and hours:minutes with leading zeros (`2024-11-08`, `09:05`). Text order is then the same as time order, so you never need `CAST` for them [@iso8601; @sqlitedate].", "Datums en tijden staan in deze zaken altijd als jaar-maand-dag en uren:minuten met voorloopnullen (`2024-11-08`, `09:05`). De tekstvolgorde is dan gelijk aan de tijdsvolgorde, dus daarvoor heb je nooit `CAST` nodig [@iso8601; @sqlitedate]."), kind: "tip" },

      { h: both("Keys: from one table to another", "Sleutels: van de ene tabel naar de andere"), id: "keys" },
      { p: both("The grades table doesn't contain names, only `student_id`. To find Noor's grades you take two steps: first look up her id, then use it in the other table.", "In de tabel met cijfers staan geen namen, alleen `leerling_id`. Om de cijfers van Noor te vinden zet je twee stappen: eerst zoek je haar id op, daarna gebruik je die in de andere tabel.") },
      { sql: both("SELECT student_id FROM students WHERE first_name = 'Noor';", "SELECT leerling_id FROM leerlingen WHERE voornaam = 'Noor';"), result: res(["student_id"], ["leerling_id"], [["103"]]) },
      { sql: both("SELECT subject, grade FROM grades WHERE student_id = 103;", "SELECT vak, cijfer FROM cijfers WHERE leerling_id = 103;"), result: { head: both(["subject", "grade"], ["vak", "cijfer"]), rows: both([["maths", "9.0"], ["history", "6.5"]], [["wiskunde", "9.0"], ["geschiedenis", "6.5"]]) } },
      { p: both("This is how a relational database works: every fact is stored once, and keys connect the tables [@codd1970]. In case 1 you do this by hand, step by step. `JOIN` (next section) does both steps in one query.", "Zo werkt een relationele database: elk feit staat er één keer in, en sleutels verbinden de tabellen [@codd1970]. In zaak 1 doe je dit met de hand, stap voor stap. `JOIN` (volgende onderdeel) doet beide stappen in één query.") },

      { h: both("JOIN: combine tables", "JOIN: tabellen combineren"), id: "join" },
      { p: both("`JOIN … ON …` glues the rows of two tables together wherever the condition after `ON` holds, usually *foreign key = primary key* [@sqliteselect; @silberschatz2019]. Give each table a short **alias** (`g`, `s`) and write `alias.column`, so SQL knows which table each column comes from.", "`JOIN … ON …` plakt de rijen van twee tabellen aan elkaar waar de voorwaarde na `ON` klopt, meestal *vreemde sleutel = primaire sleutel* [@sqliteselect; @silberschatz2019]. Geef elke tabel een korte **alias** (`c`, `l`) en schrijf `alias.kolom`, zodat SQL weet uit welke tabel elke kolom komt.") },
      { sql: both("SELECT s.first_name, g.subject, g.grade\nFROM grades g\nJOIN students s ON s.student_id = g.student_id\nWHERE g.subject = 'maths';", "SELECT l.voornaam, c.vak, c.cijfer\nFROM cijfers c\nJOIN leerlingen l ON l.leerling_id = c.leerling_id\nWHERE c.vak = 'wiskunde';"), result: { head: both(["first_name", "subject", "grade"], ["voornaam", "vak", "cijfer"]), rows: both([["Sanne", "maths", "7.5"], ["Milan", "maths", "5.5"], ["Noor", "maths", "9.0"], ["Lotte", "maths", "6.0"]], [["Sanne", "wiskunde", "7.5"], ["Milan", "wiskunde", "5.5"], ["Noor", "wiskunde", "9.0"], ["Lotte", "wiskunde", "6.0"]]) } },
      { p: both("You can chain several joins. Each `JOIN` adds one table and needs its own `ON`:", "Je kunt meerdere joins achter elkaar zetten. Elke `JOIN` voegt één tabel toe en heeft een eigen `ON` nodig:") },
      { sql: both("SELECT …\nFROM table_a a\nJOIN table_b b ON b.a_id = a.a_id\nJOIN table_c c ON c.c_id = b.c_id\nWHERE …;", "SELECT …\nFROM tabel_a a\nJOIN tabel_b b ON b.a_id = a.a_id\nJOIN tabel_c c ON c.c_id = b.c_id\nWHERE …;") },
      { p: both("The `ON` condition doesn't have to use an id. Any two columns with the same kind of value will do, for example a phone number: `ON calls.caller = p.phone`. You can even join the same table twice with two different aliases (one for the caller, one for the receiver).", "De `ON`-voorwaarde hoeft geen id te gebruiken. Elke twee kolommen met dezelfde soort waarde zijn goed, bijvoorbeeld een telefoonnummer: `ON g.beller = p.telefoon`. Je kunt zelfs dezelfde tabel twee keer koppelen met twee verschillende aliassen (één voor de beller, één voor de ontvanger).") },
      { note: both("Forgot the `ON`, or used the wrong columns? Then every row is combined with every other row, and you suddenly get millions of results [@sqliteselect]. Check the `ON` first when a join gives a strange number of rows.", "`ON` vergeten, of de verkeerde kolommen gebruikt? Dan wordt elke rij met elke andere rij gecombineerd en krijg je opeens miljoenen resultaten [@sqliteselect]. Controleer eerst de `ON` als een join een vreemd aantal rijen geeft."), kind: "careful" },

      { h: both("GROUP BY: calculate per group", "GROUP BY: per groep rekenen"), id: "group" },
      { p: both("`GROUP BY` puts rows with the same value together and calculates **one row per group**. In the `SELECT` you then use the grouping column and aggregate functions.", "`GROUP BY` zet rijen met dezelfde waarde bij elkaar en berekent **één rij per groep**. In de `SELECT` gebruik je dan de kolom waarop je groepeert en aggregatiefuncties.") },
      { sql: both("SELECT subject, COUNT(*) AS number, AVG(grade) AS average\nFROM grades\nGROUP BY subject;", "SELECT vak, COUNT(*) AS aantal, AVG(cijfer) AS gemiddelde\nFROM cijfers\nGROUP BY vak;"), result: { head: both(["subject", "number", "average"], ["vak", "aantal", "gemiddelde"]), rows: both([["English", "3", "6.33…"], ["history", "2", "6.75"], ["maths", "4", "7.0"]], [["Engels", "3", "6.33…"], ["geschiedenis", "2", "6.75"], ["wiskunde", "4", "7.0"]]) } },
      { p: both("Combined with `JOIN` and `ORDER BY` you can answer questions like *who has the most grades?*:", "Samen met `JOIN` en `ORDER BY` beantwoord je vragen als *wie heeft de meeste cijfers?*:") },
      { sql: both("SELECT s.first_name, s.last_name, COUNT(*) AS number\nFROM grades g\nJOIN students s ON s.student_id = g.student_id\nGROUP BY s.student_id\nORDER BY number DESC;", "SELECT l.voornaam, l.achternaam, COUNT(*) AS aantal\nFROM cijfers c\nJOIN leerlingen l ON l.leerling_id = c.leerling_id\nGROUP BY l.leerling_id\nORDER BY aantal DESC;"), result: res(["first_name", "last_name", "number"], ["voornaam", "achternaam", "aantal"], [["Sanne", "Bos", "2"], ["Milan", "Yilmaz", "2"], ["Noor", "de Vries", "2"], ["Thijs", "Jansen", "1"], ["Lotte", "van Dijk", "1"], ["Adam", "Haddou", "1"]], both("Rows with the same count may come out in another order in your tool.", "Rijen met hetzelfde aantal kunnen in jouw programma in een andere volgorde staan.")) },
      { p: both("Group on the **id**, not on the name: two different people can have the same name. `WHERE` filters rows *before* grouping; `HAVING` filters groups *after* it, for example `HAVING COUNT(*) >= 2` [@sqliteselect].", "Groepeer op het **id**, niet op de naam: twee verschillende mensen kunnen dezelfde naam hebben. `WHERE` filtert rijen *vóór* het groeperen; `HAVING` filtert groepen *erna*, bijvoorbeeld `HAVING COUNT(*) >= 2` [@sqliteselect].") },

      { h: both("When it doesn't work", "Als het niet werkt"), id: "mistakes" },
      { list: both([
        "**No results?** Check spelling and capitals with `=` (`'Havenburg'`, not `'havenburg'`), or try `LIKE` to search more loosely.",
        "**Error *no such column*?** Look at the column names with `SELECT * FROM table LIMIT 1;`. In a join, put the alias in front: `p.person_id`.",
        "**Error *no such table*?** Is the table imported, and with exactly the name of the file?",
        "**Text needs single quotes**: `'yellow'`. Double quotes `\"…\"` mean a column name in SQL [@sqlitekeywords].",
        "**Too many results?** Add a condition with `AND`. Too few? Maybe one condition is too strict.",
        "**Build big queries step by step**: first `SELECT *` with one condition, look at the result, then add the next condition or table.",
      ], [
        "**Geen resultaten?** Controleer spelling en hoofdletters bij `=` (`'Havenburg'`, niet `'havenburg'`), of probeer `LIKE` om ruimer te zoeken.",
        "**Foutmelding *no such column*?** Bekijk de kolomnamen met `SELECT * FROM tabel LIMIT 1;`. Zet in een join de alias ervoor: `p.persoon_id`.",
        "**Foutmelding *no such table*?** Is de tabel geïmporteerd, en precies met de naam van het bestand?",
        "**Tekst heeft enkele aanhalingstekens nodig**: `'geel'`. Dubbele aanhalingstekens `\"…\"` betekenen in SQL een kolomnaam [@sqlitekeywords].",
        "**Te veel resultaten?** Voeg een voorwaarde toe met `AND`. Te weinig? Misschien is één voorwaarde te streng.",
        "**Bouw grote query's stap voor stap op**: eerst `SELECT *` met één voorwaarde, bekijk het resultaat, voeg dan de volgende voorwaarde of tabel toe.",
      ]) },
    ],
  };
})();
