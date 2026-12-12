/*
 * js/automata/content/01-languages.js: chapter 1, languages and grammars.
 */
AU.CHAPTERS.push({
  id: "languages",
  title: { en: "Languages and grammars", nl: "Talen en grammatica's" },
  summary: { en: "Alphabets, strings and languages; rules that describe a language; the Chomsky hierarchy.", nl: "Alfabetten, strings en talen; regels die een taal beschrijven; de Chomsky-hiërarchie." },
  lead: {
    en: "Before a computer can understand input, it needs an exact description of what correct input looks like. That description is a **grammar**.",
    nl: "Voordat een computer invoer kan begrijpen, heeft hij een precieze beschrijving nodig van hoe goede invoer eruitziet. Die beschrijving is een **grammatica**.",
  },
  blocks: [
    { h: { en: "Alphabets, strings and languages", nl: "Alfabetten, strings en talen" }, id: "basics" },
    {
      p: {
        en: "In this theory, words have a precise meaning that is a bit different from everyday language:",
        nl: "In deze theorie hebben woorden een precieze betekenis die een beetje anders is dan in het dagelijks leven:",
      },
    },
    {
      list: {
        en: [
          "An **alphabet** (Σ, sigma) is a finite set of symbols, for example Σ = {0, 1} or all letters and digits [@sipser2012].",
          "A **string** is a row of symbols from the alphabet, like `0110` or `1234AB`. Its **length** is the number of symbols. The **empty string**, with length 0, is written **ε** (epsilon).",
          "A **language** is a set of strings: the strings that are \"right\". It can be small (the two strings `yes` and `no`) or infinite (all even binary numbers, all Python programs).",
        ],
        nl: [
          "Een **alfabet** (Σ, sigma) is een eindige verzameling symbolen, bijvoorbeeld Σ = {0, 1} of alle letters en cijfers [@sipser2012].",
          "Een **string** (woord) is een rij symbolen uit het alfabet, zoals `0110` of `1234AB`. De **lengte** is het aantal symbolen. De **lege string**, met lengte 0, schrijf je als **ε** (epsilon).",
          "Een **taal** is een verzameling strings: de strings die \"goed\" zijn. Die kan klein zijn (de twee strings `ja` en `nee`) of oneindig (alle even binaire getallen, alle Python-programma's).",
        ],
      },
    },
    {
      note: {
        en: "A language in this sense has no meaning, only form. The language of Dutch postcodes contains `1234AB`; whether that postcode exists is a different question.",
        nl: "Een taal in deze betekenis heeft geen betekenis, alleen vorm. De taal van Nederlandse postcodes bevat `1234AB`; of die postcode echt bestaat, is een andere vraag.",
      },
    },
    { h: { en: "Rules: the notation of this course", nl: "Regels: de notatie van deze cursus" }, id: "rules" },
    {
      p: {
        en: "An infinite language cannot be written down string by string. A grammar describes it with a few **rules**. Each rule gives a **name** a definition. Here is a postcode:",
        nl: "Een oneindige taal kun je niet string voor string opschrijven. Een grammatica beschrijft hem met een paar **regels**. Elke regel geeft een **naam** een definitie. Hier is een postcode:",
      },
    },
    {
      grammar: {
        en: "postcode := number number number number letter letter\nletter   := [a-zA-Z]\nnumber   := [0-9]",
        nl: "postcode := cijfer cijfer cijfer cijfer letter letter\nletter   := [a-zA-Z]\ncijfer   := [0-9]",
      },
      caption: {
        en: "Read `:=` as \"is\": a postcode is four numbers followed by two letters. `[0-9]` means one character from 0 to 9.",
        nl: "Lees `:=` als \"is\": een postcode is vier cijfers gevolgd door twee letters. `[0-9]` betekent één teken van 0 tot en met 9.",
      },
    },
    {
      p: {
        en: "Things in quotes are **terminals**: characters that literally appear in the string. Names like `letter` are **nonterminals**: they stand for something that still has to be filled in. The first rule is the **start symbol**: the language of the grammar is everything `postcode` can become. All the notation:",
        nl: "Dingen tussen aanhalingstekens zijn **terminals** (eindsymbolen): tekens die letterlijk in de string staan. Namen zoals `letter` zijn **nonterminals** (hulpsymbolen): ze staan voor iets dat nog ingevuld moet worden. De eerste regel is het **startsymbool**: de taal van de grammatica is alles wat `postcode` kan worden. De hele notatie:",
      },
    },
    {
      table: {
        head: { en: ["Write", "Means", "Example"], nl: ["Schrijf", "Betekent", "Voorbeeld"] },
        rows: {
          en: [
            ["`a b`", "a, then b (a space between parts)", "`number letter`"],
            ["`a | b`", "a or b: two **alternatives**", "`\"+\" | \"-\"`"],
            ["`\"…\"`", "exactly this text", "`\"06\"`"],
            ["`[a-z]`", "one character from a class", "`[0-9a-f]`"],
            ["`( … )`", "group", "`(\",\" number)*`"],
            ["`x?`", "optional: zero or one time", "`\"-\"? number`"],
            ["`x*`", "zero or more times", "`number*`"],
            ["`x+`", "one or more times", "`number+`"],
            ["`x{4}` `x{2,3}`", "exactly 4 times · 2 or 3 times", "`number{4}`"],
            ["`ε`", "the empty string (nothing)", "`sign := \"-\" | ε`"],
          ],
          nl: [
            ["`a b`", "a, dan b (een spatie tussen delen)", "`cijfer letter`"],
            ["`a | b`", "a of b: twee **alternatieven**", "`\"+\" | \"-\"`"],
            ["`\"…\"`", "precies deze tekst", "`\"06\"`"],
            ["`[a-z]`", "één teken uit een klasse", "`[0-9a-f]`"],
            ["`( … )`", "groeperen", "`(\",\" cijfer)*`"],
            ["`x?`", "optioneel: nul of één keer", "`\"-\"? cijfer`"],
            ["`x*`", "nul of meer keer", "`cijfer*`"],
            ["`x+`", "één of meer keer", "`cijfer+`"],
            ["`x{4}` `x{2,3}`", "precies 4 keer · 2 of 3 keer", "`cijfer{4}`"],
            ["`ε`", "de lege string (niets)", "`teken := \"-\" | ε`"],
          ],
        },
      },
    },
    {
      note: {
        en: "This notation is a form of **EBNF** (Extended Backus–Naur Form). The original BNF was used in 1960 to describe the programming language ALGOL 60, and the same idea is still used for Python, JSON, SQL and internet standards [@naur1960; @pygrammar; @rfc5234]. Notations differ a little (`::=` or `=`, `{ }` for repetition), but the idea is always the same [@iso14977].",
        nl: "Deze notatie is een vorm van **EBNF** (Extended Backus–Naur Form). De oorspronkelijke BNF werd in 1960 gebruikt om de programmeertaal ALGOL 60 te beschrijven, en hetzelfde idee wordt nog steeds gebruikt voor Python, JSON, SQL en internetstandaarden [@naur1960; @pygrammar; @rfc5234]. Notaties verschillen een beetje (`::=` of `=`, `{ }` voor herhaling), maar het idee is altijd hetzelfde [@iso14977].",
      },
      kind: "deeper",
    },
    { widget: "tester", grammar: { en: "postcode := number number number number letter letter\nletter   := [a-zA-Z]\nnumber   := [0-9]", nl: "postcode := cijfer cijfer cijfer cijfer letter letter\nletter   := [a-zA-Z]\ncijfer   := [0-9]" }, inputs: ["1234AB", "1234 AB", "123AB", "9999zz", "AB1234"] },
    { h: { en: "Derivations: how a grammar makes strings", nl: "Afleidingen: hoe een grammatica strings maakt" }, id: "derivation" },
    {
      p: {
        en: "A grammar is also a recipe. Start with the start symbol and keep replacing one name by one of its alternatives, until only characters are left. Every string you can reach is in the language. This is called a **derivation** (⇒ means \"becomes in one step\"):",
        nl: "Een grammatica is ook een recept. Begin met het startsymbool en vervang steeds één naam door een van zijn alternatieven, tot er alleen tekens over zijn. Elke string die je zo kunt bereiken hoort bij de taal. Dit heet een **afleiding** (⇒ betekent \"wordt in één stap\"):",
      },
    },
    {
      lines: {
        en: ["postcode", "⇒ number number number number letter letter", "⇒ 1 number number number letter letter", "⇒ 12 number number letter letter", "⇒ 123 number letter letter", "⇒ 1234 letter letter", "⇒ 1234A letter", "⇒ 1234AB"],
        nl: ["postcode", "⇒ cijfer cijfer cijfer cijfer letter letter", "⇒ 1 cijfer cijfer cijfer letter letter", "⇒ 12 cijfer cijfer letter letter", "⇒ 123 cijfer letter letter", "⇒ 1234 letter letter", "⇒ 1234A letter", "⇒ 1234AB"],
      },
    },
    {
      p: {
        en: "Checking a string means doing this the other way around: finding a derivation that ends in exactly that string. If there is none, the string is not in the language. A program that does this is a **parser** or **recognizer** (chapter 4).",
        nl: "Een string controleren betekent dit omgekeerd doen: een afleiding vinden die precies op die string uitkomt. Als die er niet is, hoort de string niet bij de taal. Een programma dat dit doet heet een **parser** of **herkenner** (hoofdstuk 4).",
      },
    },
    { h: { en: "Recursion: infinite languages from a few rules", nl: "Recursie: oneindige talen uit een paar regels" }, id: "recursion" },
    {
      p: {
        en: "A rule may use its own name. That is **recursion**, and it is how a handful of rules can describe infinitely many strings:",
        nl: "Een regel mag zijn eigen naam gebruiken. Dat is **recursie**, en zo kan een handvol regels oneindig veel strings beschrijven:",
      },
    },
    {
      grammar: {
        en: 'digits   := digit | digit digits      # one digit, or a digit followed by more digits\nbrackets := "(" brackets ")" brackets | ε\ndigit    := [0-9]',
        nl: 'cijfers  := cijfer | cijfer cijfers    # één cijfer, of een cijfer gevolgd door meer cijfers\nhaakjes  := "(" haakjes ")" haakjes | ε\ncijfer   := [0-9]',
      },
    },
    {
      p: {
        en: "The first rule means the same as `digit+`: the operators `*` and `+` are a short way of writing recursion. The second rule describes balanced brackets like `(()())`. Every recursive rule needs a **way out** (an alternative without the name, here `digit` and `ε`), or it can never finish a string.",
        nl: "De eerste regel betekent hetzelfde als `cijfer+`: de operatoren `*` en `+` zijn een korte manier om recursie op te schrijven. De tweede regel beschrijft kloppende haakjes zoals `(()())`. Elke recursieve regel heeft een **uitweg** nodig (een alternatief zonder de naam, hier `cijfer` en `ε`), anders kan hij nooit een string afmaken.",
      },
    },
    {
      note: {
        en: "Try a grammar without a way out in the [grammar lab](#/lab), like `s := \"a\" s`. The lab tells you that the rule never ends.",
        nl: "Probeer een grammatica zonder uitweg in het [grammaticalab](#/lab), zoals `s := \"a\" s`. Het lab vertelt je dat de regel nooit ophoudt.",
      },
      kind: "tip",
    },
    { h: { en: "The Chomsky hierarchy", nl: "De Chomsky-hiërarchie" }, id: "chomsky" },
    {
      p: {
        en: "In 1956 the linguist Noam Chomsky sorted grammars into four types, by what the rules are allowed to look like [@chomsky1956]. Each type belongs to a kind of machine that can recognize exactly those languages. Each type contains all languages of the types below it [@hopcroft2006]. This table is the map of the rest of the course:",
        nl: "In 1956 deelde de taalkundige Noam Chomsky grammatica's in vier typen in, naar hoe de regels eruit mogen zien [@chomsky1956]. Bij elk type hoort een soort machine die precies die talen kan herkennen. Elk type bevat alle talen van de typen eronder [@hopcroft2006]. Deze tabel is de kaart van de rest van de cursus:",
      },
    },
    {
      table: {
        head: { en: ["Type", "Rules", "Machine", "Example"], nl: ["Type", "Regels", "Machine", "Voorbeeld"] },
        rows: {
          en: [
            ["3 · **regular**", "`A := \"a\" B`, `A := \"a\"`, `A := ε`", "finite automaton ([ch. 2](#/c/automata))", "postcodes, identifiers, even binary numbers"],
            ["2 · **context-free**", "one name on the left, anything on the right", "pushdown automaton ([ch. 4](#/c/parsing))", "balanced brackets, aⁿbⁿ, most of a programming language"],
            ["1 · context-sensitive", "the left side may have context around the name", "linear bounded automaton", "aⁿbⁿcⁿ"],
            ["0 · **unrestricted**", "anything on both sides", "Turing machine ([ch. 5](#/c/turing))", "everything that can be computed"],
          ],
          nl: [
            ["3 · **regulier**", "`A := \"a\" B`, `A := \"a\"`, `A := ε`", "eindige automaat ([h. 2](#/c/automata))", "postcodes, namen, even binaire getallen"],
            ["2 · **contextvrij**", "één naam links, rechts van alles", "stapelautomaat ([h. 4](#/c/parsing))", "kloppende haakjes, aⁿbⁿ, het grootste deel van een programmeertaal"],
            ["1 · contextgevoelig", "links mag context rond de naam staan", "lineair begrensde automaat", "aⁿbⁿcⁿ"],
            ["0 · **onbeperkt**", "van alles aan beide kanten", "Turingmachine ([h. 5](#/c/turing))", "alles wat berekend kan worden"],
          ],
        },
      },
    },
    {
      note: {
        en: "In this course's notation there is always exactly one name on the left of `:=`, so you can write grammars of type 3 and 2. The notation with `*`, `+` and `?` is only shorthand: it does not make the grammar more powerful.",
        nl: "In de notatie van deze cursus staat er altijd precies één naam links van `:=`, dus je kunt grammatica's van type 3 en 2 schrijven. De notatie met `*`, `+` en `?` is alleen een afkorting: de grammatica wordt er niet krachtiger van.",
      },
    },
  ],
});
