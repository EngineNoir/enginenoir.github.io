/*
 * js/automata/content/06-computability.js: chapter 6, Turing completeness, recursion, decidability,
 * the halting problem and busy beavers.
 */
AU.CHAPTERS.push({
  id: "computability",
  title: { en: "Turing completeness and the limits of computing", nl: "Turingvolledigheid en de grenzen van berekenen" },
  summary: { en: "What a system needs to compute everything; recursion; the Church–Turing thesis; decidable languages; the halting problem.", nl: "Wat een systeem nodig heeft om alles te berekenen; recursie; de these van Church–Turing; beslisbare talen; het stopprobleem." },
  lead: {
    en: "A system is **Turing complete** when it can compute everything a Turing machine can. Surprisingly little is needed, and surprisingly many things qualify. And then there are questions that no Turing machine, and so no computer, can ever answer.",
    nl: "Een systeem is **Turingvolledig** (Turing complete) als het alles kan berekenen wat een Turingmachine kan. Daar is verrassend weinig voor nodig, en verrassend veel dingen voldoen eraan. En dan zijn er vragen die geen enkele Turingmachine, en dus geen enkele computer, ooit kan beantwoorden.",
  },
  blocks: [
    { h: { en: "What makes a system Turing complete?", nl: "Wat maakt een systeem Turingvolledig?" }, id: "complete" },
    {
      p: {
        en: "To show that a system is Turing complete, you show that it can **simulate any Turing machine** (or another system that is already known to be Turing complete). In practice a system needs three things:",
        nl: "Om te laten zien dat een systeem Turingvolledig is, laat je zien dat het **elke Turingmachine kan nadoen** (of een ander systeem waarvan al bekend is dat het Turingvolledig is). In de praktijk heeft een systeem drie dingen nodig:",
      },
    },
    {
      list: {
        en: [
          "**Memory that can grow without a fixed limit** (in theory): a tape, a list that can get longer, numbers without a maximum.",
          "**Choices**: do something different depending on the data (`if`).",
          "**Repetition without a fixed limit**: a `while` loop that runs until a condition holds, **or recursion**: a function that calls itself.",
        ],
        nl: [
          "**Geheugen dat (in theorie) zonder vaste grens kan groeien**: een tape, een lijst die langer kan worden, getallen zonder maximum.",
          "**Keuzes**: iets anders doen afhankelijk van de data (`if`).",
          "**Herhaling zonder vaste grens**: een `while`-lus die doorgaat tot een voorwaarde klopt, **of recursie**: een functie die zichzelf aanroept.",
        ],
      },
    },
    { h: { en: "Recursion is enough", nl: "Recursie is genoeg" }, id: "recursion" },
    {
      p: {
        en: "You do not need loops: recursion can do everything a loop can. A function that calls itself again as long as the work is not done *is* a loop. Some languages (like Haskell, or the lambda calculus below) have no loops at all and are still Turing complete.",
        nl: "Je hebt geen lussen nodig: recursie kan alles wat een lus kan. Een functie die zichzelf opnieuw aanroept zolang het werk niet af is, *is* een lus. Sommige talen (zoals Haskell, of de lambdacalculus hieronder) hebben helemaal geen lussen en zijn toch Turingvolledig.",
      },
    },
    {
      lines: {
        en: [
          "# with a loop                    # the same with recursion",
          "def count_down(n):               def count_down(n):",
          "    while n > 0:                     if n > 0:",
          "        print(n)                         print(n)",
          "        n = n - 1                        count_down(n - 1)",
        ],
        nl: [
          "# met een lus                    # hetzelfde met recursie",
          "def aftellen(n):                 def aftellen(n):",
          "    while n > 0:                     if n > 0:",
          "        print(n)                         print(n)",
          "        n = n - 1                        aftellen(n - 1)",
        ],
      },
    },
    {
      p: {
        en: "In 1936, the same year as Turing, Alonzo Church described the **lambda calculus**: a \"language\" with nothing but functions that take functions and return functions [@church1936]. No numbers, no loops, no variables that change. Still, numbers, `if` and repetition (by recursion) can all be built from functions, and it can compute exactly the same as a Turing machine.",
        nl: "In 1936, hetzelfde jaar als Turing, beschreef Alonzo Church de **lambdacalculus**: een \"taal\" met alleen functies die functies krijgen en functies teruggeven [@church1936]. Geen getallen, geen lussen, geen variabelen die veranderen. Toch kun je getallen, `if` en herhaling (met recursie) allemaal uit functies bouwen, en kan hij precies hetzelfde berekenen als een Turingmachine.",
      },
    },
    {
      note: {
        en: [
          "In the theory of computing the word *recursive* has a special history. Mathematicians (Gödel, Herbrand, Kleene) defined the **recursive functions**: functions on whole numbers built from zero, +1 and combining functions, with two kinds of recursion [@kleene1936]. **Primitive recursion** repeats a fixed number of times that is known beforehand, like `for i in range(n)`. The **μ-operator** searches *until* it finds an answer, like a `while` loop, and may search forever.",
          "With primitive recursion alone, every program stops, and you cannot compute everything: the **Ackermann function** is computable but grows too fast to be primitive recursive [@ackermann1928]. Add the μ-operator and you get exactly what a Turing machine can do. That is why \"recursive\" became a word for *computable*, and why a language with only `for` loops over fixed ranges is **not** Turing complete.",
        ],
        nl: [
          "In de theorie van het berekenen heeft het woord *recursief* een bijzondere geschiedenis. Wiskundigen (Gödel, Herbrand, Kleene) definieerden de **recursieve functies**: functies op gehele getallen, gebouwd uit nul, +1 en het combineren van functies, met twee soorten recursie [@kleene1936]. **Primitieve recursie** herhaalt een vast aantal keer dat vooraf bekend is, zoals `for i in range(n)`. De **μ-operator** zoekt *totdat* hij een antwoord vindt, zoals een `while`-lus, en kan eeuwig blijven zoeken.",
          "Met alleen primitieve recursie stopt elk programma, en kun je niet alles berekenen: de **Ackermannfunctie** is berekenbaar, maar groeit te snel om primitief recursief te zijn [@ackermann1928]. Voeg de μ-operator toe en je krijgt precies wat een Turingmachine kan. Daarom werd \"recursief\" een woord voor *berekenbaar*, en daarom is een taal met alleen `for`-lussen over vaste bereiken **niet** Turingvolledig.",
        ],
      },
      kind: "deeper",
      title: { en: "Recursive functions", nl: "Recursieve functies" },
    },
    { h: { en: "The Church–Turing thesis", nl: "De these van Church–Turing" }, id: "thesis" },
    {
      p: {
        en: "Turing machines, the lambda calculus, recursive functions, and every programming language with unbounded memory turned out to compute *exactly the same* functions. The **Church–Turing thesis** says: everything that can be computed by following precise instructions (an *algorithm*) can be computed by a Turing machine. It is called a thesis and not a theorem because \"following precise instructions\" is not a mathematical definition, but in about 90 years nobody has found a counterexample [@sep_ct].",
        nl: "Turingmachines, de lambdacalculus, recursieve functies en elke programmeertaal met onbeperkt geheugen bleken *precies dezelfde* functies te berekenen. De **these van Church–Turing** zegt: alles wat berekend kan worden door precieze instructies te volgen (een *algoritme*), kan berekend worden door een Turingmachine. Het heet een these en geen stelling, omdat \"precieze instructies volgen\" geen wiskundige definitie is, maar in zo'n 90 jaar heeft niemand een tegenvoorbeeld gevonden [@sep_ct].",
      },
    },
    { h: { en: "Surprisingly Turing complete", nl: "Verrassend Turingvolledig" }, id: "examples" },
    {
      table: {
        head: { en: ["System", "Turing complete?", "Why"], nl: ["Systeem", "Turingvolledig?", "Waarom"] },
        rows: {
          en: [
            ["Python, Java, C, JavaScript …", "yes", "memory, `if`, loops and recursion"],
            ["Conway's Game of Life", "yes", "patterns of cells can be built into logic gates and memory; complete Turing machines have been built in it [@winningways]"],
            ["Rule 110 (a row of cells with one simple rule)", "yes", "proved by Matthew Cook, published in 2004 [@cook2004]"],
            ["Minecraft redstone", "yes", "redstone forms logic gates and memory; people have built working computers in it"],
            ["Magic: The Gathering", "yes", "a combination of cards can simulate a Turing machine (Churchill, Biderman and Herrick, 2019) [@churchill2019]"],
            ["Excel formulas with `LAMBDA`", "yes", "with `LAMBDA` (announced in 2020), formulas can define functions that call themselves [@excellambda]"],
            ["SQL with `WITH RECURSIVE`", "yes", "recursive queries can repeat without a fixed limit [@pgrecursive]"],
            ["SQL without recursion (SELECT, JOIN, GROUP BY …)", "no", "every query finishes; it cannot repeat without limit"],
            ["Regular expressions (in the theory)", "no", "they are finite automata (chapter 2)"],
            ["HTML on its own", "no", "it describes a page; it has no choices or repetition"],
          ],
          nl: [
            ["Python, Java, C, JavaScript …", "ja", "geheugen, `if`, lussen en recursie"],
            ["Conways Game of Life", "ja", "patronen van cellen kun je bouwen tot logische poorten en geheugen; er zijn complete Turingmachines in gebouwd [@winningways]"],
            ["Regel 110 (een rij cellen met één eenvoudige regel)", "ja", "bewezen door Matthew Cook, gepubliceerd in 2004 [@cook2004]"],
            ["Minecraft-redstone", "ja", "redstone vormt logische poorten en geheugen; mensen hebben er werkende computers in gebouwd"],
            ["Magic: The Gathering", "ja", "een combinatie van kaarten kan een Turingmachine nadoen (Churchill, Biderman en Herrick, 2019) [@churchill2019]"],
            ["Excel-formules met `LAMBDA`", "ja", "met `LAMBDA` (aangekondigd in 2020) kunnen formules functies maken die zichzelf aanroepen [@excellambda]"],
            ["SQL met `WITH RECURSIVE`", "ja", "recursieve query's kunnen zonder vaste grens herhalen [@pgrecursive]"],
            ["SQL zonder recursie (SELECT, JOIN, GROUP BY …)", "nee", "elke query wordt afgemaakt; hij kan niet onbeperkt herhalen"],
            ["Reguliere expressies (in de theorie)", "nee", "het zijn eindige automaten (hoofdstuk 2)"],
            ["Alleen HTML", "nee", "het beschrijft een pagina; het heeft geen keuzes of herhaling"],
          ],
        },
      },
    },
    { h: { en: "Decidable and recognizable", nl: "Beslisbaar en herkenbaar" }, id: "decidable" },
    {
      p: {
        en: "A language is **decidable** (in older books: *recursive*) if there is a Turing machine that **always stops** with the right answer, yes or no. All regular and context-free languages are decidable: the checkers on this page always stop. A language is **recognizable** (*recursively enumerable*) if a machine stops with *yes* for every string in the language, but may run **forever** for strings that are not. Every decidable language is recognizable; the other way round is not true.",
        nl: "Een taal is **beslisbaar** (in oudere boeken: *recursief*) als er een Turingmachine is die **altijd stopt** met het goede antwoord, ja of nee. Alle reguliere en contextvrije talen zijn beslisbaar: de controleurs op deze pagina stoppen altijd. Een taal is **herkenbaar** (*recursief opsombaar*) als een machine stopt met *ja* voor elke string in de taal, maar **eeuwig** door kan lopen voor strings die er niet in zitten. Elke beslisbare taal is herkenbaar; andersom klopt niet.",
      },
    },
    { h: { en: "The halting problem", nl: "Het stopprobleem" }, id: "halting" },
    {
      p: {
        en: "Wouldn't it be useful to have a program `halts(p, x)` that tells you whether program `p` with input `x` ever stops? It would find every infinite loop. Turing proved in 1936 that **no such program can exist** [@turing1936]. The proof fits in a few lines. Suppose `halts` exists, and write this program:",
        nl: "Zou het niet handig zijn om een programma `stopt(p, x)` te hebben dat vertelt of programma `p` met invoer `x` ooit stopt? Het zou elke oneindige lus vinden. Turing bewees in 1936 dat **zo'n programma niet kan bestaan** [@turing1936]. Het bewijs past in een paar regels. Stel dat `stopt` bestaat, en schrijf dit programma:",
      },
    },
    {
      lines: {
        en: [
          "def trouble(p):",
          "    if halts(p, p):      # would p stop when it gets itself as input?",
          "        while True:      # then loop forever",
          "            pass",
          "    else:",
          "        return           # otherwise stop at once",
        ],
        nl: [
          "def dwars(p):",
          "    if stopt(p, p):      # zou p stoppen als het zichzelf als invoer krijgt?",
          "        while True:      # dan eeuwig doorlopen",
          "            pass",
          "    else:",
          "        return           # anders meteen stoppen",
        ],
      },
    },
    {
      p: {
        en: "Now ask: does `trouble(trouble)` stop? If it stops, then `halts(trouble, trouble)` was true, so it loops forever. If it loops forever, then `halts` said false, so it stops at once. Both are impossible, so the assumption was wrong: `halts` cannot exist. The **halting problem is undecidable**.",
        nl: "Vraag nu: stopt `dwars(dwars)`? Als hij stopt, dan was `stopt(dwars, dwars)` waar, dus loopt hij eeuwig door. Als hij eeuwig doorloopt, dan zei `stopt` onwaar, dus stopt hij meteen. Allebei onmogelijk, dus de aanname was fout: `stopt` kan niet bestaan. Het **stopprobleem is onbeslisbaar**.",
      },
    },
    {
      note: {
        en: "This does not mean you can never tell whether a program stops: for many programs it is easy. It means no single program can do it for **every** program. **Rice's theorem** goes further: every non-trivial question about *what a program computes* (\"does it ever print 42?\", \"is it a virus?\", \"do these two grammars describe the same language?\") is undecidable [@rice1953]. Tools that check programs therefore always miss some cases or give some false alarms.",
        nl: "Dit betekent niet dat je nooit kunt zien of een programma stopt: voor veel programma's is dat makkelijk. Het betekent dat geen enkel programma het voor **elk** programma kan. De **stelling van Rice** gaat verder: elke niet-triviale vraag over *wat een programma berekent* (\"print het ooit 42?\", \"is het een virus?\", \"beschrijven deze twee grammatica's dezelfde taal?\") is onbeslisbaar [@rice1953]. Gereedschap dat programma's controleert mist daarom altijd sommige gevallen of geeft soms vals alarm.",
      },
    },
    { h: { en: "Busy beavers", nl: "Busy beavers" }, id: "beaver" },
    {
      p: {
        en: "Among all Turing machines with *n* states that start on an empty tape and eventually stop, which one runs the longest? That number of steps is **BB(n)**, the *busy beaver* number [@rado1962]. BB(1) = 1, BB(2) = 6, BB(3) = 21, BB(4) = 107. In 2024 an online collaboration (bbchallenge) proved with a computer-checked proof that **BB(5) = 47,176,870** [@bbchallenge2025]. BB(6) is unknown and known to be astronomically large. No program can compute BB(n) for every *n*: if one could, it would solve the halting problem (run a machine for BB(n) steps; if it has not stopped by then, it never will).",
        nl: "Van alle Turingmachines met *n* toestanden die op een lege tape beginnen en ooit stoppen: welke loopt het langst? Dat aantal stappen is **BB(n)**, het *busy beaver*-getal [@rado1962]. BB(1) = 1, BB(2) = 6, BB(3) = 21, BB(4) = 107. In 2024 bewees een online samenwerking (bbchallenge) met een door de computer gecontroleerd bewijs dat **BB(5) = 47.176.870** [@bbchallenge2025]. BB(6) is onbekend en we weten dat het astronomisch groot is. Geen enkel programma kan BB(n) voor elke *n* uitrekenen: als dat kon, zou het het stopprobleem oplossen (laat een machine BB(n) stappen lopen; is hij dan niet gestopt, dan stopt hij nooit).",
      },
    },
    { widget: "turing", program: "beaver", title: { en: "A 3-state busy beaver", nl: "Een busy beaver met 3 toestanden" } },
    {
      note: {
        en: "This machine leaves the most `1`s of all 3-state machines that stop (6), in 14 steps. The longest-running 3-state machine is a different one, with 21 steps. Then choose *Never stops*: the widget gives up after 5000 steps, and in general nobody can know whether waiting longer would help.",
        nl: "Deze machine laat van alle machines met 3 toestanden die stoppen de meeste `1`'en achter (6), in 14 stappen. De machine met 3 toestanden die het langst loopt is een andere, met 21 stappen. Kies daarna *Stopt nooit*: de widget geeft het na 5000 stappen op, en in het algemeen kan niemand weten of langer wachten zou helpen.",
      },
    },
  ],
});
