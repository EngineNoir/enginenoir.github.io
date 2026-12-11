/*
 * js/automata/bank.js: the material the question generator and the grammar lab draw from.
 *
 *   AU.BANK.grammars   formats with a reference grammar (written with English names; the Dutch
 *                      page renames them with AU.BANK.names.nl). Fields:
 *                        id, level 1–3, target (the asked name), given (rules that are given),
 *                        ref (the reference rules), desc { en, nl } (the format in words),
 *                        pos / neg (extra strings that must / must not match),
 *                        rename { nl: {...} } (names that differ from AU.BANK.names.nl for this item)
 *   AU.BANK.codes(rng) a random "code" format (letters, numbers, dashes), made up on the spot
 *   AU.BANK.machines   DFAs with a description; {a} and {b} in a description are the symbols
 *   AU.BANK.convert    small automata for the conversion questions and the conversion widget
 */
(function (root) {
  const AU = (root.AU = root.AU || {});

  const names = {
    nl: {
      number: "cijfer", digit: "cijfer", time: "tijd", plate: "kenteken", integer: "geheel", decimal: "kommagetal",
      identifier: "naam", even: "even", email: "email", colour: "kleur", list: "lijst", version: "versie",
      date: "datum", mobile: "mobiel", sum: "som", word: "woord", code: "code", ticket: "ticket", serial: "serienummer",
      badge: "pasnummer", voucher: "kortingscode",
    },
  };

  const grammars = [
    {
      id: "postcode", level: 1, target: "postcode",
      given: "letter := [a-zA-Z]\nnumber := [0-9]",
      ref: "postcode := number number number number letter letter",
      desc: { en: "A postcode: four numbers followed by two letters, without a space, like `1234AB`.", nl: "Een postcode: vier cijfers gevolgd door twee letters, zonder spatie, zoals `1234AB`." },
      pos: ["1234AB", "0000zz"], neg: ["1234 AB", "123AB", "1234A", "AB1234"],
    },
    {
      id: "time", level: 1, target: "time",
      given: "digit := [0-9]",
      ref: 'time := digit digit ":" digit digit',
      desc: { en: "A time like `09:45`: two digits, a colon, two digits. (You don't have to check that the hour is at most 23.)", nl: "Een tijd zoals `09:45`: twee cijfers, een dubbele punt, twee cijfers. (Je hoeft niet te controleren dat het uur hoogstens 23 is.)" },
      pos: ["09:45", "23:59"], neg: ["9:45", "0945", "09:4", "09.45"],
    },
    {
      id: "plate", level: 1, target: "plate",
      given: "letter := [A-Z]\ndigit := [0-9]",
      ref: 'plate := letter letter "-" digit digit digit "-" letter',
      desc: { en: "A number plate like `XK-123-B`: two capital letters, a dash, three digits, a dash and one capital letter.", nl: "Een kenteken zoals `XK-123-B`: twee hoofdletters, een streepje, drie cijfers, een streepje en één hoofdletter." },
      pos: ["XK-123-B"], neg: ["XK123B", "xk-123-b", "XK-12-B", "XKE-123-B"],
    },
    {
      id: "date", level: 1, target: "date",
      given: "digit := [0-9]",
      ref: 'date := digit digit "-" digit digit "-" digit digit digit digit',
      desc: { en: "A date like `31-12-2024`: two digits, a dash, two digits, a dash, four digits. (No need to check that the month exists.)", nl: "Een datum zoals `31-12-2024`: twee cijfers, een streepje, twee cijfers, een streepje, vier cijfers. (Je hoeft niet te controleren of de maand bestaat.)" },
      pos: ["31-12-2024"], neg: ["1-12-2024", "31-12-24", "31/12/2024"],
    },
    {
      id: "integer", level: 2, target: "integer",
      given: "digit := [0-9]",
      ref: 'integer := "-"? digit+',
      desc: { en: "A whole number: one or more digits, with or without a minus sign in front: `7`, `-42`, `007`.", nl: "Een geheel getal: één of meer cijfers, met of zonder minteken ervoor: `7`, `-42`, `007`." },
      pos: ["7", "-42", "007"], neg: ["", "-", "4-2", "--4", "+4"],
    },
    {
      id: "decimal", level: 2, target: "decimal",
      given: "digit := [0-9]",
      ref: 'decimal := "-"? digit+ ("." digit+)?',
      desc: { en: "A number with an optional minus sign and an optional part after a point: `3`, `-0.5`, `12.75`. After the point there is at least one digit.", nl: "Een getal met een minteken als dat nodig is en eventueel een deel na een punt (zoals in programmeertalen): `3`, `-0.5`, `12.75`. Na de punt komt minstens één cijfer." },
      pos: ["3", "-0.5", "12.75"], neg: ["3.", ".5", "-", "1.2.3", "1,5"],
    },
    {
      id: "identifier", level: 2, target: "identifier",
      given: "letter := [a-zA-Z]\ndigit := [0-9]",
      ref: 'identifier := (letter | "_") (letter | digit | "_")*',
      desc: { en: "A variable name as in Python: it starts with a letter or `_`, followed by any number of letters, digits and `_`.", nl: "Een variabelenaam zoals in Python: begint met een letter of `_`, gevolgd door een willekeurig aantal letters, cijfers en `_`." },
      pos: ["x", "_tmp", "score2", "A_b_9"], neg: ["", "2fast", "my-name", "a b"],
    },
    {
      id: "even", level: 2, target: "even",
      given: 'bit := "0" | "1"',
      ref: 'even := bit* "0"',
      desc: { en: "An even binary number: any bits, as long as the last bit is a `0`. (So `0` and `10` count, `1` and `11` do not.)", nl: "Een even binair getal: willekeurige bits, als het laatste bit maar een `0` is. (Dus `0` en `10` tellen mee, `1` en `11` niet.)" },
      pos: ["0", "10", "110", "1000"], neg: ["", "1", "11", "101"],
    },
    {
      id: "email", level: 2, target: "email",
      given: "letter := [a-z]",
      ref: 'email := letter+ "@" letter+ "." ("nl" | "com")',
      desc: { en: "A (very simple) e-mail address: one or more letters, `@`, one or more letters, a dot, and then `nl` or `com`.", nl: "Een (heel eenvoudig) e-mailadres: één of meer letters, `@`, één of meer letters, een punt en dan `nl` of `com`." },
      pos: ["ab@cd.nl", "x@y.com"], neg: ["@cd.nl", "ab@.nl", "ab@cd.org", "abcd.nl", "ab@cd.n"],
    },
    {
      id: "colour", level: 2, target: "colour",
      given: "hex := [0-9a-f]",
      ref: 'colour := "#" hex hex hex (hex hex hex)?',
      desc: { en: "A colour code: `#` followed by 3 or 6 hexadecimal digits, like `#fa0` or `#ffaa00`.", nl: "Een kleurcode: `#` gevolgd door 3 of 6 hexadecimale cijfers, zoals `#fa0` of `#ffaa00`." },
      pos: ["#fa0", "#ffaa00"], neg: ["fa0", "#fa00", "#ffaa0", "#ggg"],
    },
    {
      id: "mobile", level: 2, target: "mobile",
      given: "digit := [0-9]",
      ref: 'mobile := "06" "-"? digit digit digit digit digit digit digit digit',
      desc: { en: "A Dutch mobile number: `06`, optionally a dash, then 8 digits: `0612345678` or `06-12345678`.", nl: "Een Nederlands mobiel nummer: `06`, eventueel een streepje, dan 8 cijfers: `0612345678` of `06-12345678`." },
      pos: ["0612345678", "06-12345678"], neg: ["061234567", "06--12345678", "0712345678"],
    },
    {
      id: "version", rename: { nl: { number: "getal" } }, level: 2, target: "version",
      given: 'number := "0" | [1-9] [0-9]*',
      ref: 'version := number "." number "." number',
      desc: { en: "A version number like `2.10.0`: three numbers separated by dots.", nl: "Een versienummer zoals `2.10.0`: drie getallen gescheiden door punten." },
      pos: ["2.10.0", "0.0.1"], neg: ["2.10", "2..0", "02.1.0", "1.2.3.4"],
    },
    {
      id: "list", rename: { nl: { number: "getal" } }, level: 3, target: "list",
      given: "number := [0-9]+",
      ref: 'list := "[" (number ("," number)*)? "]"',
      desc: { en: "A list of numbers between square brackets, separated by commas, without spaces: `[]`, `[7]`, `[1,22,3]`.", nl: "Een lijst met getallen tussen vierkante haken, gescheiden door komma's, zonder spaties: `[]`, `[7]`, `[1,22,3]`." },
      pos: ["[]", "[7]", "[1,22,3]"], neg: ["[,]", "[1,]", "[,1]", "1,2", "[1,,2]"],
    },
    {
      id: "sum", rename: { nl: { number: "getal" } }, level: 3, target: "sum",
      given: "number := [0-9]+",
      ref: 'sum := number (("+" | "-") number)*',
      desc: { en: "A calculation with `+` and `-` only, without brackets or spaces: `5`, `12+3`, `7-2+10`.", nl: "Een som met alleen `+` en `-`, zonder haakjes of spaties: `5`, `12+3`, `7-2+10`." },
      pos: ["5", "12+3", "7-2+10"], neg: ["", "+5", "5+", "5++3", "5*3"],
    },
    {
      id: "brackets", level: 3, target: "b",
      given: "",
      ref: 'b := "(" b ")" b | ε',
      desc: { en: "Balanced brackets: every `(` is closed by a `)` later on, like `(()())`. The empty string counts too. Write a rule `b`.", nl: "Kloppende haakjes: elke `(` wordt verderop gesloten door een `)`, zoals `(()())`. De lege string telt ook mee. Schrijf een regel `b`." },
      pos: ["", "()", "(())", "()()", "(()())"], neg: ["(", ")(", "(()", "())("],
    },
    {
      id: "anbn", level: 3, target: "s",
      given: "",
      ref: 's := "a" s "b" | ε',
      desc: { en: "Some `a`s followed by exactly as many `b`s: ε, `ab`, `aabb`, `aaabbb` … Write a rule `s`.", nl: "Een aantal `a`'s gevolgd door precies even veel `b`'s: ε, `ab`, `aabb`, `aaabbb` … Schrijf een regel `s`." },
      pos: ["", "ab", "aabb", "aaabbb"], neg: ["a", "ba", "aab", "abb", "abab"],
    },
    {
      id: "palindrome", level: 3, target: "p",
      given: "",
      ref: 'p := "a" p "a" | "b" p "b" | "a" | "b" | ε',
      desc: { en: "A palindrome of `a`s and `b`s: it reads the same backwards, like `abba` or `aba` (ε counts too). Write a rule `p`.", nl: "Een palindroom van `a`'s en `b`'s: van achteren naar voren hetzelfde, zoals `abba` of `aba` (ε telt ook mee). Schrijf een regel `p`." },
      pos: ["", "a", "abba", "aba", "babab"], neg: ["ab", "abb", "aabb", "abab"],
    },
    {
      id: "evenas", level: 3, target: "s",
      given: "",
      ref: 's := "b"* ("a" "b"* "a" "b"*)*',
      desc: { en: "Strings of `a`s and `b`s with an even number of `a`s (0, 2, 4 …): ε, `bb`, `abba`, `aab`. Write a rule `s`.", nl: "Strings van `a`'s en `b`'s met een even aantal `a`'s (0, 2, 4 …): ε, `bb`, `abba`, `aab`. Schrijf een regel `s`." },
      pos: ["", "b", "aa", "abba", "aab", "baaaab"], neg: ["a", "ab", "aaa", "bab"],
    },
  ];

  /* ---------- a code format made up on the spot ---------- */
  const COUNT = {
    en: ["", "one", "two", "three", "four"],
    nl: ["", "één", "twee", "drie", "vier"],
  };
  const NOUN = {
    en: { code: "code", ticket: "ticket number", serial: "serial number", badge: "badge number", voucher: "voucher code" },
    nl: { code: "code", ticket: "ticketnummer", serial: "serienummer", badge: "pasnummer", voucher: "kortingscode" },
  };
  function codes(rng) {
    rng = rng || Math.random;
    const target = AU.pick(Object.keys(NOUN.en), rng);
    const groups = [];
    const n = AU.int(2, 4, rng);
    for (let i = 0; i < n; i++) {
      let kind = AU.pick(["letter", "number"], rng);
      if (i && groups[groups.length - 1].kind === kind) kind = kind === "letter" ? "number" : "letter";
      groups.push({ kind, count: AU.int(1, 4, rng), sep: i && rng() < 0.45 ? AU.pick(["-", "/", "."], rng) : "" });
    }
    const words = (lang) => groups.flatMap((g) => {
      const c = COUNT[lang][g.count];
      const what = g.kind === "letter" ? (g.count === 1 ? "letter" : "letters")
        : lang === "en" ? (g.count === 1 ? "number" : "numbers") : g.count === 1 ? "cijfer" : "cijfers";
      const sep = g.sep ? [lang === "en" ? `a \`${g.sep}\`` : `een \`${g.sep}\``] : [];
      return sep.concat(c + " " + what);
    });
    const join = (list, lang) => list.slice(0, -1).join(", ") + (lang === "en" ? " and " : " en ") + list[list.length - 1];
    const ref = target + " := " + groups.map((g) => (g.sep ? `"${g.sep}" ` : "") + Array(g.count).fill(g.kind).join(" ")).join(" ");
    const g = AU.Grammar.parse(ref, { extra: "letter := [A-Z]\nnumber := [0-9]" });
    const example = g.generate(rng);
    return {
      id: "code-" + groups.map((x) => x.sep + x.kind[0] + x.count).join(""),
      level: 1,
      target,
      given: "letter := [A-Z]\nnumber := [0-9]",
      ref,
      desc: {
        en: `A ${NOUN.en[target]} (rule \`${target}\`) is made of ${join(words("en"), "en")}, without spaces, like \`${example}\`. (Letters are capitals.)`,
        nl: `Een ${NOUN.nl[target]} (regel \`${names.nl[target] || target}\`) bestaat uit ${join(words("nl"), "nl")}, zonder spaties, zoals \`${example}\`. (Letters zijn hoofdletters.)`,
      },
      pos: [example],
      neg: [],
    };
  }

  /* ---------- DFAs ---------- */
  const E = (from, sym, to) => ({ from, sym, to });
  const machines = [
    {
      id: "even-a", swap: true,
      desc: { en: "strings with an even number of `{a}`s", nl: "strings met een even aantal `{a}`'s" },
      m: { states: ["E", "O"], start: "E", finals: ["E"], edges: [E("E", "a", "O"), E("O", "a", "E"), E("E", "b", "E"), E("O", "b", "O")] },
    },
    {
      id: "ends-ab", swap: true,
      desc: { en: "strings that end with `{a}{b}`", nl: "strings die eindigen op `{a}{b}`" },
      m: { states: ["q0", "q1", "q2"], start: "q0", finals: ["q2"], edges: [E("q0", "a", "q1"), E("q0", "b", "q0"), E("q1", "a", "q1"), E("q1", "b", "q2"), E("q2", "a", "q1"), E("q2", "b", "q0")] },
    },
    {
      id: "contains-bb", swap: true,
      desc: { en: "strings that contain `{b}{b}` somewhere", nl: "strings waar ergens `{b}{b}` in zit" },
      m: { states: ["q0", "q1", "q2"], start: "q0", finals: ["q2"], edges: [E("q0", "a", "q0"), E("q0", "b", "q1"), E("q1", "a", "q0"), E("q1", "b", "q2"), E("q2", "a", "q2"), E("q2", "b", "q2")] },
    },
    {
      id: "starts-a", swap: true,
      desc: { en: "strings that start with `{a}`", nl: "strings die beginnen met `{a}`" },
      m: { states: ["q0", "q1", "q2"], start: "q0", finals: ["q1"], edges: [E("q0", "a", "q1"), E("q0", "b", "q2"), E("q1", "a", "q1"), E("q1", "b", "q1"), E("q2", "a", "q2"), E("q2", "b", "q2")] },
    },
    {
      id: "no-aa", swap: true,
      desc: { en: "strings without two `{a}`s in a row", nl: "strings zonder twee `{a}`'s achter elkaar" },
      m: { states: ["q0", "q1", "q2"], start: "q0", finals: ["q0", "q1"], edges: [E("q0", "a", "q1"), E("q0", "b", "q0"), E("q1", "b", "q0"), E("q1", "a", "q2"), E("q2", "a", "q2"), E("q2", "b", "q2")] },
    },
    {
      id: "len3", swap: false,
      desc: { en: "strings whose length is a multiple of 3 (0, 3, 6 …)", nl: "strings waarvan de lengte een veelvoud van 3 is (0, 3, 6 …)" },
      m: { states: ["q0", "q1", "q2"], start: "q0", finals: ["q0"], edges: [E("q0", "a", "q1"), E("q0", "b", "q1"), E("q1", "a", "q2"), E("q1", "b", "q2"), E("q2", "a", "q0"), E("q2", "b", "q0")] },
    },
    {
      id: "two-b", swap: true,
      desc: { en: "strings with exactly two `{b}`s", nl: "strings met precies twee `{b}`'s" },
      m: { states: ["q0", "q1", "q2", "q3"], start: "q0", finals: ["q2"], edges: [E("q0", "a", "q0"), E("q0", "b", "q1"), E("q1", "a", "q1"), E("q1", "b", "q2"), E("q2", "a", "q2"), E("q2", "b", "q3"), E("q3", "a", "q3"), E("q3", "b", "q3")] },
    },
    {
      id: "odd", swap: false,
      desc: { en: "binary numbers that are odd (the last bit is `1`)", nl: "binaire getallen die oneven zijn (het laatste bit is `1`)" },
      m: { states: ["q0", "q1"], start: "q0", finals: ["q1"], edges: [E("q0", "0", "q0"), E("q0", "1", "q1"), E("q1", "0", "q0"), E("q1", "1", "q1")] },
    },
    {
      id: "div3", swap: false,
      desc: { en: "binary numbers that are divisible by 3 (the state is the remainder: r0, r1, r2)", nl: "binaire getallen die deelbaar zijn door 3 (de toestand is de rest: r0, r1, r2)" },
      m: { states: ["r0", "r1", "r2"], start: "r0", finals: ["r0"], edges: [E("r0", "0", "r0"), E("r0", "1", "r1"), E("r1", "0", "r2"), E("r1", "1", "r0"), E("r2", "0", "r1"), E("r2", "1", "r2")] },
    },
  ];

  /* swap the symbols a and b of a machine (and its description) */
  function variant(item, rng) {
    const swap = item.swap && rng() < 0.5;
    const sw = (c) => (swap ? (c === "a" ? "b" : c === "b" ? "a" : c) : c);
    const m = item.m;
    const desc = {};
    for (const lang of ["en", "nl"]) desc[lang] = item.desc[lang].replace(/\{a\}/g, sw("a")).replace(/\{b\}/g, sw("b"));
    return { id: item.id, desc, m: { states: m.states.slice(), start: m.start, finals: m.finals.slice(), edges: m.edges.map((e) => E(e.from, sw(e.sym), e.to)) } };
  }

  /* small automata for converting (all states can reach a final state) */
  const convert = [
    {
      id: "ab-star",
      grammar: 'S := "a" A | "b" S\nA := "b" S | "a" A | ε',
      desc: { en: "ends with `a`", nl: "eindigt op `a`" },
    },
    {
      id: "one-b",
      grammar: 'S := "a" S | "b" A\nA := "a" A | ε',
      desc: { en: "exactly one `b`", nl: "precies één `b`" },
    },
    {
      id: "abc",
      grammar: 'S := "a" A\nA := "b" B | "a" A\nB := "c" | "c" S',
      desc: { en: "blocks `a…abc`, one or more times", nl: "blokken `a…abc`, één of meer keer" },
    },
    {
      id: "binary-even",
      grammar: 'S := "0" S | "1" S | "0"',
      desc: { en: "even binary numbers (an NFA: from S, a `0` can go two ways)", nl: "even binaire getallen (een NFA: vanuit S kan een `0` twee kanten op)" },
    },
  ];

  AU.BANK = { grammars, codes, machines, variant, convert, names };
  if (typeof module !== "undefined") module.exports = AU;
})(typeof window !== "undefined" ? window : globalThis);
