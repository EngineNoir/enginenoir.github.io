/*
 * js/dutch/phrases.js: hand-written sentences for the cases the generator cannot make:
 * dat as a conjunction, dit/dat + zijn ("dit is mijn broer"), die/dat on their own,
 * time expressions and fixed phrases.
 *
 * One sentence per line:   sentence with ___ | answer | hint (may be empty) | why
 * The answer is lower case; the page adds a capital when the blank starts the sentence.
 */
window.DU = window.DU || {};

DU.PHRASES = (function () {
  const LINES = `
Ik denk ___ het morgen gaat regenen. | dat | I think that… | **dat** here is a conjunction (*that*) joining two sentences. It does not point to a noun, so it is always dat, never die.
Hij zegt ___ hij ziek is. | dat | he says that… | Conjunction after a verb of saying: always **dat**.
Ik hoop ___ je snel beter wordt. | dat | I hope that… | Conjunction after *hopen*: always **dat**.
Wist je ___ ze een nieuwe baan heeft? | dat | did you know that… | Conjunction after *weten*: always **dat**, even though *baan* is a de-word: the dat does not belong to baan.
Het is jammer ___ je niet kunt komen. | dat | it's a pity that… | Conjunction: **dat** starts a new clause (*je niet kunt komen*).
Ik weet zeker ___ ik de deur op slot heb gedaan. | dat | I'm sure that… | Conjunction: **dat**. The de-word *deur* comes after it and has nothing to do with it.
Ze vertelde ___ ze gaat verhuizen. | dat | she said that… | Conjunction after *vertellen*: **dat**.
Ik ben blij ___ je er bent. | dat | I'm glad that… | Conjunction after *blij*: **dat**.
Het lijkt erop ___ de trein vertraging heeft. | dat | it looks like… | Conjunction: **dat**. Test: you can't replace it with *which*, so it is not a relative pronoun.
Zorg ervoor ___ je op tijd bent. | dat | make sure that… | Conjunction: **dat**.
Ik vind ___ je gelijk hebt. | dat | I think that… | Conjunction after *vinden*: **dat**.
Het klopt ___ ik gisteren niet thuis was. | dat | it's true that… | Conjunction: **dat**.
Ik geloof niet ___ hij de waarheid spreekt. | dat | I don't believe that… | Conjunction: **dat**.
De vrouw ___ ik gisteren sprak, is mijn nieuwe buurvrouw. | die | the woman (whom)… | Relative pronoun after a de-word (*de vrouw*): **die**.
Het boek ___ je me gaf, is erg spannend. | dat | the book (that)… | Relative pronoun after a het-word (*het boek*): **dat**.
De mensen ___ hier wonen, zijn heel vriendelijk. | die | the people who… | Relative pronoun after a plural: always **die**.
De kinderen ___ buiten spelen, maken veel lawaai. | die | the children who… | *het kind* is a het-word, but *de kinderen* is plural, and after a plural the relative pronoun is **die**.
Het meisje ___ naast me zit, heet Sanne. | dat | the girl who… | *meisje* ends in -je, so it is a het-word, even though it is a girl: **dat**.
Het kind ___ daar speelt, is mijn neefje. | dat | the child who… | *het kind* is a het-word: **dat**, even for a person.
Het huis ___ we hebben gekocht, is vrij oud. | dat | the house (that)… | *het huis* → **dat**.
De sleutel ___ op tafel lag, is weg. | die | the key that… | *de sleutel* → **die**.
Het probleem ___ je noemt, is al opgelost. | dat | the problem (that)… | *het probleem* → **dat**.
De films ___ hij maakt, zijn altijd lang. | die | the films (that)… | Plural → **die**.
Ik heb het gevoel ___ er iets mis is. | dat | the feeling that… | Here **dat** is a conjunction: *the feeling that something is wrong*. A new clause (*er iets mis is*) follows.
De man ___ ik zag, droeg een rode jas. | die | the man (whom)… | *de man* → **die**.
Het restaurant ___ jij aanraadde, was gesloten. | dat | the restaurant (that)… | *het restaurant* → **dat**.
___ is mijn broer. | dit | introducing someone standing next to you | **dit/dat + zijn** introduces or points at something as a whole. Then you use dit (near) or dat (far) for every noun, also de-words like *broer* and plurals.
___ is mijn moeder, daar bij de deur. | dat | pointing at someone further away | **dat is…**: pointing at something further away. With *is/zijn* it is dat, even though *moeder* is a de-word.
___ zijn mijn ouders. | dit | introducing the people next to you | **dit zijn…**: with *zijn* you use dit/dat, even for plurals. *Deze zijn mijn ouders* is wrong.
___ zijn mijn kinderen, daar op het schoolplein. | dat | pointing at children further away | **dat zijn…**: far + *zijn* → dat, also with a plural.
Wat is ___? Ik zie iets daar in de verte. | dat | something far away | Asking about something far away: **wat is dat?**
Wat is ___? Ik heb het net in mijn hand. | dit | something in your own hand | Asking about something you're holding: **wat is dit?**
___ is de straat waar ik woon. | dit | while standing in it | **dit is…** (near, you're there) works with every noun, also de-words like *straat*.
Welke jas wil je? ___ hier of die daar? | deze | jas is a de-word, near | On its own, without a noun: de-word + near → **deze**.
Welk boek bedoel je? ___ hier of dat daar? | dit | boek is a het-word, near | On its own: het-word + near → **dit**.
Welke trui vind je mooier, deze of ___? | die | de trui, the other one further away | On its own: de-word + far → **die**.
Welk huis is van jullie, dit of ___? | dat | het huis, the other one further away | On its own: het-word + far → **dat**.
Ken je Peter? Ja, ___ ken ik goed. | die | Peter: a man (de man) | A pronoun for a person or de-word: **die**. *Die ken ik* = I know him.
Waar is de schaar? ___ ligt in de la. | die | de schaar | A pronoun for a de-word: **die** (*die ligt…* = it is lying…).
Heb je mijn sleutels gezien? Nee, ___ heb ik niet gezien. | die | plural | A pronoun for a plural: **die**.
Hij is ziek. ___ is jammer. | dat | refers to the whole situation | A pronoun for a whole situation or fact (not for one noun): always **dat**.
Ze heeft de prijs gewonnen. ___ is geweldig! | dat | refers to the news, not to de prijs | **dat** refers to the whole event (*that she won*), so it is dat, not die.
Ik heb geen tijd. — ___ begrijp ik. | dat | refers to what was just said | Referring to a fact: **dat**.
___ klopt. | dat | that's right | Fixed phrase: **dat klopt**.
___ maakt niet uit. | dat | it doesn't matter | Fixed phrase: **dat maakt niet uit**.
___ geeft niet. | dat | never mind | Fixed phrase: **dat geeft niet**.
___ weet ik niet. | dat | I don't know | Fixed phrase: **dat weet ik niet** (that = the fact you were asked about).
Hoe ___ zo? | dat | how come? | Fixed phrase: **hoe dat zo?**
___ is waar. | dat | that's true | Fixed phrase: **dat is waar**.
___ meen je niet! | dat | you don't say! | Fixed phrase: **dat meen je niet!**
___ is niet eerlijk. | dat | that's not fair | Fixed phrase: **dat is niet eerlijk**.
___ is het hem nou juist. | dat | that's exactly the point | Fixed phrase: **dat is het hem nou juist**.
___ is een goed idee. | dat | that's a good idea (reacting to a plan) | Reacting to something someone said: **dat**. *Dat is een goed idee* works with any noun.
Op ___ moment ben ik aan het werk. | dit | right now | **op dit moment** = at the moment, now (het moment, near).
Op ___ moment was ik niet thuis. | dat | at that moment, back then | **op dat moment** = at that moment (het moment, far).
In ___ tijd had niemand een telefoon. | die | back then | **in die tijd** = in those days (de tijd, far).
In ___ jaren woonde ik in Utrecht. | die | in those years | Plural + far: **die**.
___ jaar ga ik naar Spanje. | dit | this year | **dit jaar** (het jaar, now).
Wat doe je ___ weekend? | dit | this weekend | **dit weekend** (het weekend, now).
Ik ben ___ week erg moe. | deze | this week | **deze week** (de week, now).
Is ___ plaats nog vrij? | deze | the seat right next to you | **deze** (de plaats, near).
Is ___ stoel nog vrij? | deze | the chair next to you | **deze** (de stoel, near).
Hoeveel kost ___ fiets in de etalage? | die | the bike in the shop window, further away | **die** (de fiets, far).
Ik wil graag ___ taart daar, alstublieft. | die | the cake behind the glass | **die** (de taart, far).
Mag ik ___ brood hier? | dit | the bread in front of you | **dit** (het brood, near).
___ Nederlands is een mooie taal. | het | languages | Languages are **het**: het Nederlands.
Ik woon in ___ noorden van het land. | het | compass points | Points of the compass are **het**: het noorden.
___ meisje speelt buiten. | het | meisje | Diminutive (-je): always **het**.
___ zomer is mijn favoriete seizoen. | de | seasons | Seasons are **de**: de zomer.
___ voorjaar begint in maart. | het | voorjaar | Exception: **het voorjaar** (from het jaar).
___ goud is erg duur. | het | metals | Metals are **het**: het goud.
___ boeken liggen op tafel. | de | plural | Plurals always take **de**, also when the singular is a het-word (het boek → de boeken).
___ zwemmen is goed voor je. | het | a verb as a noun | A verb used as a noun is always **het**: het zwemmen.
___ ziekenhuis is om de hoek. | het | compound | Compound: the last part decides: het huis → **het** ziekenhuis.
___ voordeur is open. | de | compound | Compound: the last part decides: de deur → **de** voordeur.
___ regent al de hele dag. | het | it is raining | **het** is also the pronoun *it*: het regent, het is koud, het is laat.
___ is al laat. | het | it's late | **het** as *it*: het is laat. (*Dat is laat* means *that is late*, about something specific.)
___ vrijheid is belangrijk. | de | -heid | Words ending in -heid are **de**.
___ vergadering begint om negen uur. | de | -ing | Words ending in -ing are **de**.
___ informatie staat op de website. | de | -tie | Words ending in -tie are **de**.
___ document staat op mijn computer. | het | -ment | Words ending in -ment are **het**.
___ museum is op maandag gesloten. | het | -um | Words ending in -um are **het**.
___ gesprek duurde een uur. | het | ge- | Many nouns starting with ge- are **het**: het gesprek.
___ universiteit ligt in het centrum. | de | -teit | Words ending in -teit are **de**.
Alle mensen ___ ik ken, wonen hier. | die | plural | Relative pronoun after a plural: **die**.
Het weer ___ ze voorspellen, klopt nooit. | dat | het weer | Relative pronoun after het weer: **dat**.
Ik ken een meisje ___ vijf talen spreekt. | dat | een meisje | *een* hides the article; *het* meisje → relative pronoun **dat**.
Ik heb een fiets ___ heel snel is. | die | een fiets | *een* hides the article; *de* fiets → relative pronoun **die**.
Er staat een huis ___ al honderd jaar oud is. | dat | een huis | *een* hides the article; *het* huis → **dat**.
Hij heeft een idee ___ misschien werkt. | dat | een idee | *het* idee → **dat**.
Ik zoek een baan ___ dichtbij is. | die | een baan | *de* baan → **die**.
`;
  return LINES.split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line, i) => {
      const [sentence, answer, hint, why] = line.split("|").map((s) => s.trim());
      const [before, after] = sentence.split("___");
      if (after == null || !/^(de|het|die|dat|deze|dit)$/.test(answer)) throw new Error("phrases.js: bad line " + line);
      return { id: "phrase:" + i, before, after, answer, hint: hint || "", why, capital: before === "" };
    });
})();
