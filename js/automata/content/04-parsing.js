/*
 * js/automata/content/04-parsing.js: chapter 4, context-free grammars, stacks and parsing.
 */
AU.CHAPTERS.push({
  id: "parsing",
  title: { en: "Parsing", nl: "Parsen (ontleden)" },
  summary: { en: "Context-free grammars and the stack; lexers and parsers; parse trees, recursive descent, precedence and ambiguity.", nl: "Contextvrije grammatica's en de stapel; lexers en parsers; ontleedbomen, recursive descent, voorrang en dubbelzinnigheid." },
  lead: {
    en: "Checking that input is right is only half the work. To *understand* `2+3*4` a program must find its structure: which parts belong together. That is **parsing**.",
    nl: "Controleren of invoer klopt is maar de helft van het werk. Om `2+3*4` te *begrijpen* moet een programma de opbouw vinden: welke delen bij elkaar horen. Dat is **parsen** (ontleden).",
  },
  blocks: [
    { h: { en: "From text to tree", nl: "Van tekst naar boom" }, id: "pipeline" },
    {
      p: {
        en: "Every compiler and interpreter (Python, your browser reading HTML and JavaScript, a database reading SQL) starts the same way:",
        nl: "Elke compiler en interpreter (Python, je browser die HTML en JavaScript leest, een database die SQL leest) begint op dezelfde manier:",
      },
    },
    {
      list: {
        ordered: true,
        en: [
          "The **lexer** cuts the text into **tokens**: numbers, names, symbols [@aho2006]. Spaces disappear. Tokens are regular, so the lexer is a finite automaton.",
          "The **parser** checks the tokens against a grammar and builds a **tree** that shows the structure.",
          "The rest of the program works with the tree: it computes, checks types or produces machine code.",
        ],
        nl: [
          "De **lexer** knipt de tekst in **tokens**: getallen, namen, symbolen [@aho2006]. Spaties verdwijnen. Tokens zijn regulier, dus de lexer is een eindige automaat.",
          "De **parser** controleert de tokens met een grammatica en bouwt een **boom** die de opbouw laat zien.",
          "De rest van het programma werkt met de boom: het rekent, controleert types of maakt machinecode.",
        ],
      },
    },
    { h: { en: "Context-free grammars and the stack", nl: "Contextvrije grammatica's en de stapel" }, id: "stack" },
    {
      p: {
        en: "Programming languages are full of **nesting**: brackets in brackets, loops in functions in classes. Chapter 2 showed that a finite automaton cannot check nesting, because it cannot count. A **context-free grammar** (one name on the left of each rule, anything on the right) can describe it: `b := \"(\" b \")\" b | ε`.",
        nl: "Programmeertalen zitten vol **nesting**: haakjes in haakjes, lussen in functies in klassen. Hoofdstuk 2 liet zien dat een eindige automaat nesting niet kan controleren, omdat hij niet kan tellen. Een **contextvrije grammatica** (één naam links van elke regel, rechts van alles) kan het wel beschrijven: `b := \"(\" b \")\" b | ε`.",
      },
    },
    {
      p: {
        en: "The machine that belongs to it is a **pushdown automaton**: a finite automaton with a **stack**, a pile on which you can only put something on top (*push*) and take the top off (*pop*). Context-free grammars and pushdown automata describe exactly the same languages [@sipser2012]. Watch a stack check brackets:",
        nl: "De machine die erbij hoort is een **stapelautomaat** (pushdown automaton): een eindige automaat met een **stapel**, waar je alleen iets bovenop kunt leggen (*push*) en het bovenste weg kunt pakken (*pop*). Contextvrije grammatica's en stapelautomaten beschrijven precies dezelfde talen [@sipser2012]. Kijk hoe een stapel haakjes controleert:",
      },
    },
    { widget: "stack", input: "([]())" },
    { h: { en: "Parse trees and syntax trees", nl: "Ontleedbomen en syntaxbomen" }, id: "trees" },
    {
      p: {
        en: "A **parse tree** shows how the grammar made the string. The root is the start symbol; every rule that was used is a node with its parts as children; the leaves, read from left to right, are the input. A **syntax tree** (AST, *abstract syntax tree*) keeps only what matters for the meaning: in `2+3*4` that is a `+` with `2` and a `*` below it. To compute the value you work from the bottom up.",
        nl: "Een **ontleedboom** (parse tree) laat zien hoe de grammatica de string maakte. De wortel is het startsymbool; elke gebruikte regel is een knoop met zijn delen als kinderen; de bladeren, van links naar rechts gelezen, zijn de invoer. Een **syntaxboom** (AST, *abstract syntax tree*) houdt alleen over wat voor de betekenis telt: in `2+3*4` is dat een `+` met `2` en een `*` eronder. Om de waarde uit te rekenen werk je van onder naar boven.",
      },
    },
    { widget: "expr", input: "2+3*4" },
    {
      note: {
        en: "Try `(2+3)*4`, `8/2/2`, `2+` and `2*(3`. The error messages show what the parser expected at that position.",
        nl: "Probeer `(2+3)*4`, `8/2/2`, `2+` en `2*(3`. De foutmeldingen laten zien wat de parser op die plek verwachtte.",
      },
      kind: "tip",
    },
    { h: { en: "Recursive descent", nl: "Recursive descent" }, id: "descent" },
    {
      p: {
        en: "The parser in the widget is a **recursive descent** parser, the kind you can write by hand [@aho2006]. Every rule of the grammar becomes a function; a name in a rule becomes a call to that function; `|` becomes an `if` that looks at the next token; `*` becomes a `while` loop. Because `factor` can contain an `expr` again (between brackets), the functions call each other recursively:",
        nl: "De parser in de widget is een **recursive descent**-parser (recursief afdalend), het soort dat je met de hand kunt schrijven [@aho2006]. Elke regel van de grammatica wordt een functie; een naam in een regel wordt een aanroep van die functie; `|` wordt een `if` die naar het volgende token kijkt; `*` wordt een `while`-lus. Omdat `factor` weer een `expr` kan bevatten (tussen haakjes), roepen de functies elkaar recursief aan:",
      },
    },
    {
      lines: {
        en: [
          "def expr():                      # expr := term ((\"+\" | \"-\") term)*",
          "    value = term()",
          "    while next_token() in (\"+\", \"-\"):",
          "        op = take_token()",
          "        right = term()",
          "        value = value + right if op == \"+\" else value - right",
          "    return value",
          "",
          "def factor():                    # factor := number | \"(\" expr \")\"",
          "    if next_token() == \"(\":",
          "        take_token()",
          "        value = expr()            # recursion: an expr inside a factor",
          "        expect(\")\")",
          "        return value",
          "    return int(take_number())",
        ],
        nl: [
          "def expr():                      # expr := term ((\"+\" | \"-\") term)*",
          "    waarde = term()",
          "    while volgend_token() in (\"+\", \"-\"):",
          "        op = neem_token()",
          "        rechts = term()",
          "        waarde = waarde + rechts if op == \"+\" else waarde - rechts",
          "    return waarde",
          "",
          "def factor():                    # factor := number | \"(\" expr \")\"",
          "    if volgend_token() == \"(\":",
          "        neem_token()",
          "        waarde = expr()           # recursie: een expr binnen een factor",
          "        verwacht(\")\")",
          "        return waarde",
          "    return int(neem_getal())",
        ],
      },
      caption: { en: "Part of the parser as Python (term works like expr, with * and /).", nl: "Een deel van de parser in Python (term werkt zoals expr, met * en /)." },
    },
    { h: { en: "Precedence: why `*` comes before `+`", nl: "Voorrang: waarom `*` voor `+` gaat" }, id: "precedence" },
    {
      p: {
        en: "The grammar has three levels: an `expr` is made of `term`s joined by `+`, a `term` of `factor`s joined by `*`. So `3*4` is built *inside* one term before the `+` ever sees it: multiplication binds more strongly. Brackets go back to the top level, which is why `(2+3)*4` is 20. The loop also makes `8/2/2` work from left to right: (8/2)/2 = 2.",
        nl: "De grammatica heeft drie niveaus: een `expr` bestaat uit `term`s met `+` ertussen, een `term` uit `factor`s met `*` ertussen. Dus `3*4` wordt *binnen* één term gebouwd voordat de `+` het ziet: vermenigvuldigen bindt sterker. Haakjes gaan terug naar het bovenste niveau, daarom is `(2+3)*4` gelijk aan 20. De lus zorgt er ook voor dat `8/2/2` van links naar rechts werkt: (8/2)/2 = 2.",
      },
    },
    { h: { en: "Ambiguity", nl: "Dubbelzinnigheid" }, id: "ambiguity" },
    {
      p: {
        en: "Why not the shorter grammar `E := E \"+\" E | E \"*\" E | number`? It accepts exactly the same sums, but it is **ambiguous**: some strings have more than one parse tree. For `2+3*4` there are two, and they give different answers:",
        nl: "Waarom niet de kortere grammatica `E := E \"+\" E | E \"*\" E | number`? Die accepteert precies dezelfde sommen, maar is **dubbelzinnig** (ambigu): sommige strings hebben meer dan één ontleedboom. Voor `2+3*4` zijn er twee, en ze geven verschillende antwoorden:",
      },
    },
    { widget: "ambiguity", title: { en: "Two trees, one string", nl: "Twee bomen, één string" } },
    {
      p: {
        en: "For checking whether a string is right, ambiguity does not matter. For meaning it does. Language designers avoid it with levels (as above) or with extra rules like \"`*` before `+`\". A famous case is the *dangling else*: in `if a then if b then x else y`, which `if` does the `else` belong to [@aho2006]?",
        nl: "Voor controleren of een string klopt, maakt dubbelzinnigheid niet uit. Voor de betekenis wel. Taalontwerpers voorkomen het met niveaus (zoals hierboven) of met extra regels zoals \"`*` voor `+`\". Een beroemd geval is de *dangling else*: in `if a then if b then x else y`, bij welke `if` hoort de `else` [@aho2006]?",
      },
    },
    {
      note: {
        en: "Whether a context-free grammar is ambiguous cannot be decided by any program in general (chapter 6) [@cantor1962; @hopcroft2006]. Neither can the question whether two context-free grammars describe the same language. That is why the practice page checks your grammar by **testing** many strings, not by a proof.",
        nl: "Of een contextvrije grammatica dubbelzinnig is, kan in het algemeen door geen enkel programma beslist worden (hoofdstuk 6) [@cantor1962; @hopcroft2006]. De vraag of twee contextvrije grammatica's dezelfde taal beschrijven ook niet. Daarom controleert de oefenpagina je grammatica door veel strings te **testen**, niet met een bewijs.",
      },
      kind: "deeper",
    },
    { h: { en: "How fast is parsing?", nl: "Hoe snel is parsen?" }, id: "speed" },
    {
      p: {
        en: "For *any* context-free grammar, algorithms like CYK and Earley's algorithm (1970) check a string of length *n* in at most about *n³* steps [@earley1970]. This page uses Earley's algorithm, so it can test whatever grammar you type. Programming languages are designed so that a faster parser works: **LL** parsers (like recursive descent) and **LR** parsers read the input once, in about *n* steps [@knuth1965; @aho2006].",
        nl: "Voor *elke* contextvrije grammatica controleren algoritmen zoals CYK en het algoritme van Earley (1970) een string met lengte *n* in hoogstens ongeveer *n³* stappen [@earley1970]. Deze pagina gebruikt het algoritme van Earley, zodat hij elke grammatica kan testen die je typt. Programmeertalen worden zo ontworpen dat een snellere parser werkt: **LL**-parsers (zoals recursive descent) en **LR**-parsers lezen de invoer één keer, in ongeveer *n* stappen [@knuth1965; @aho2006].",
      },
    },
  ],
});
