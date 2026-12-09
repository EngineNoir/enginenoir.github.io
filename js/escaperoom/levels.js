/*
 * levels.js — the story, lessons, tools and answer checks of every layer of the escape room.
 *
 * Shared by the English and Dutch page. Texts are { en: "...", nl: "..." } and may contain HTML.
 * Links to files are relative to the escape room page (escaperoom/…).
 *
 * A level:
 *   id          unique, also used in the answer check (changing it breaks that level's answers)
 *   glyph       short label in the layer list
 *   category    kind of challenge (shown above the title)
 *   title, story (the message from HQ), learn (the lesson), task (what to do)
 *   tool        optional interactive tool from js/escaperoom/tools/: { name: "caesar", ...options }
 *   placeholder optional example of the answer format
 *   hints       a list, shown one by one; the last one nearly gives the answer away
 *   debrief     shown after cracking it: what was learned, and how it's used for real
 *   answers     made with tools/hash-escape.js; never put plain answers here
 *
 * Every layer unlocks one letter. Together they form the escape code of the final layer.
 * To change an answer: run  node tools/hash-escape.js <id> <letter> "<new answer>"  and
 * replace the level's answers with the printed lines.
 */

// Changing the salt invalidates every answer check AND everyone's saved progress.
ER.SALT = "enginenoir-escape-room-v1";

ER.LEVELS = [
  /* ------------------------------------------------------------------ 1 */
  {
    id: "boot",
    glyph: ">_",
    category: { en: "Getting started", nl: "Opstarten" },
    title: { en: "Wake up the terminal", nl: "Maak de terminal wakker" },
    story: {
      en: "Agent, are you there? The hacker group <strong>FrostByte</strong> has frozen the school network just before the holidays. Every system is behind 13 layers of security. You are our newest recruit at the Cyber Response Unit. Crack every layer, collect the 13 code letters, and type the escape code to unlock the network again.",
      nl: "Agent, ben je daar? De hackersgroep <strong>FrostByte</strong> heeft vlak voor de vakantie het schoolnetwerk bevroren. Elk systeem zit achter 13 beveiligingslagen. Jij bent de nieuwste rekruut van de Cyber Response Unit. Kraak elke laag, verzamel de 13 codeletters, en typ de ontsnappingscode om het netwerk weer te ontgrendelen.",
    },
    learn: {
      en: `<p>Hackers type commands into a <strong>terminal</strong>: a window where you talk to the computer with text instead of clicking. Below every layer you'll find a terminal like that. Type your answer there and press <kbd>Enter</kbd>. Capital letters and spaces don't matter.</p>
        <div class="callout"><p class="callout-title">The hacker code</p>
        <ul>
          <li><strong>Only hack what you're allowed to hack.</strong> Everything in this escape room is made for practising. Breaking into someone else's account or computer is a crime, even "just for fun".</li>
          <li><strong>Stuck? Use a hint.</strong> Real hackers search the internet all the time. Googling is allowed and smart!</li>
          <li><strong>Work together.</strong> Two brains see more than one.</li>
        </ul></div>`,
      nl: `<p>Hackers typen commando's in een <strong>terminal</strong>: een venster waarin je met tekst met de computer praat in plaats van te klikken. Onder elke laag vind je zo'n terminal. Typ daar je antwoord en druk op <kbd>Enter</kbd>. Hoofdletters en spaties maken niet uit.</p>
        <div class="callout"><p class="callout-title">De hackerscode</p>
        <ul>
          <li><strong>Hack alleen wat je mag hacken.</strong> Alles in deze escaperoom is gemaakt om mee te oefenen. Inbreken in andermans account of computer is strafbaar, ook als het "maar een grapje" is.</li>
          <li><strong>Vast? Gebruik een hint.</strong> Echte hackers zoeken de hele tijd dingen op internet. Googelen mag en is slim!</li>
          <li><strong>Werk samen.</strong> Twee breinen zien meer dan één.</li>
        </ul></div>`,
    },
    task: {
      en: "Type <code>mission start</code> in the terminal below to begin.",
      nl: "Typ <code>missie start</code> in de terminal hieronder om te beginnen.",
    },
    hints: [
      { en: "Click in the box below, type the two words exactly as shown, and press Enter.", nl: "Klik in het vak hieronder, typ de twee woorden precies zoals ze er staan, en druk op Enter." },
    ],
    debrief: {
      en: "The terminal is awake. Every cracked layer gives you a letter of the escape code: you can see them at the top of the page. Keep going!",
      nl: "De terminal is wakker. Elke gekraakte laag geeft je een letter van de ontsnappingscode: je ziet ze bovenaan de pagina. Ga zo door!",
    },
    answers: [
      { v: "f24ca964c55d2a8bc37d739ca4108856b51e463da8e325eb3a6182a7ec3c9987", f: "d7" },
      { v: "0e2024150cfe30fab3709384ef033756b863846551d4d3ae861c900ffb28ce70", f: "73" },
    ],
  },

  /* ------------------------------------------------------------------ 2 */
  {
    id: "geo-crane",
    glyph: "GEO",
    category: { en: "OSINT · geolocation", nl: "OSINT · geolocatie" },
    title: { en: "Where was this photo taken?", nl: "Waar is deze foto gemaakt?" },
    story: {
      en: "We intercepted a photo that FrostByte sent to a friend. We think it shows where their hideout is. Find out exactly where it is!",
      nl: "We hebben een foto onderschept die FrostByte naar een vriend stuurde. We denken dat hij laat zien waar hun schuilplaats is. Zoek uit waar het precies is!",
    },
    learn: {
      en: `<p><strong>OSINT</strong> means <em>Open Source Intelligence</em>: finding information that anyone could find, for example on the internet. Finding the place where a photo was taken is called <strong>geolocation</strong>. Investigators look for clues like these:</p>
        <ul>
          <li><strong>Special buildings</strong> or objects that only exist in one place (a landmark).</li>
          <li><strong>Text</strong> on signs, shops, cars and boats: which language is it?</li>
          <li><strong>Nature and surroundings</strong>: water, mountains, the kind of trees, the side of the road people drive on.</li>
        </ul>
        <p>A strong trick is <strong>reverse image search</strong>: instead of searching <em>with</em> words, you search with the picture itself. In Chrome, right-click the photo and choose <em>Search image with Google</em> (Google Lens). Then check your guess in Google Maps and Street View.</p>`,
      nl: `<p><strong>OSINT</strong> betekent <em>Open Source Intelligence</em>: informatie vinden die iedereen zou kunnen vinden, bijvoorbeeld op internet. De plek vinden waar een foto is gemaakt heet <strong>geolocatie</strong>. Onderzoekers letten op aanwijzingen zoals:</p>
        <ul>
          <li><strong>Bijzondere gebouwen</strong> of objecten die maar op één plek bestaan (een bezienswaardigheid).</li>
          <li><strong>Tekst</strong> op borden, winkels, auto's en boten: welke taal is het?</li>
          <li><strong>Natuur en omgeving</strong>: water, bergen, soorten bomen, aan welke kant van de weg mensen rijden.</li>
        </ul>
        <p>Een sterke truc is <strong>omgekeerd zoeken met een afbeelding</strong>: je zoekt niet <em>met</em> woorden, maar met de foto zelf. Klik in Chrome met de rechtermuisknop op de foto en kies <em>Afbeelding zoeken met Google</em> (Google Lens). Controleer je gok daarna in Google Maps en Street View.</p>`,
    },
    task: {
      en: "What is the <strong>postcode</strong> of the place in this photo? A Dutch postcode is 4 numbers and 2 letters, like <code>1234 AB</code>.",
      nl: "Wat is de <strong>postcode</strong> van de plek op deze foto? Een Nederlandse postcode bestaat uit 4 cijfers en 2 letters, zoals <code>1234 AB</code>.",
    },
    tool: { name: "image", src: "files/location.jpg", alt: { en: "A tall old harbour crane next to the water", nl: "Een hoge oude havenkraan naast het water" } },
    placeholder: "1234 AB",
    hints: [
      { en: "The big crane is the clue. It's an old harbour crane in the Netherlands that has been turned into a hotel.", nl: "De grote kraan is de aanwijzing. Het is een oude havenkraan in Nederland die verbouwd is tot hotel." },
      { en: "Search for <em>crane hotel Amsterdam</em>. The crane stands on the NDSM wharf in Amsterdam-Noord.", nl: "Zoek op <em>kraanhotel Amsterdam</em>. De kraan staat op de NDSM-werf in Amsterdam-Noord." },
      { en: "Look up <em>Faralda Crane Hotel</em> in Google Maps: the postcode is in its address. Type it as 4 numbers and 2 letters.", nl: "Zoek <em>Faralda Crane Hotel</em> op in Google Maps: de postcode staat in het adres. Typ hem als 4 cijfers en 2 letters." },
    ],
    debrief: {
      en: "Found it: the Faralda Crane Hotel at the NDSM wharf in Amsterdam. Journalists (for example at Bellingcat) use exactly these tricks to check where news photos and videos really come from. And remember it the other way around: a photo of your house, school or street can tell strangers where you live.",
      nl: "Gevonden: het Faralda Crane Hotel op de NDSM-werf in Amsterdam. Journalisten (bijvoorbeeld van Bellingcat) gebruiken precies deze trucs om te controleren waar nieuwsfoto's en -video's echt vandaan komen. En onthoud het ook andersom: een foto van je huis, school of straat kan vreemden vertellen waar je woont.",
    },
    answers: [
      { v: "3930c573a0c34aba09b7368a6e38117fc06347d3281fd0c8306a6c2653ad5f16", f: "ae" },
    ],
  },

  /* ------------------------------------------------------------------ 3 */
  {
    id: "hidden-notes",
    glyph: "</>",
    category: { en: "Web · source code", nl: "Web · broncode" },
    title: { en: "Nothing to see here…", nl: "Niks te zien hier…" },
    story: {
      en: "FrostByte's server admin has a habit of writing down passwords. We found one of his web pages, but it says there's nothing to see. We don't believe him.",
      nl: "De systeembeheerder van FrostByte schrijft graag wachtwoorden op. We vonden een van zijn webpagina's, maar daar staat dat er niks te zien is. Wij geloven hem niet.",
    },
    learn: {
      en: `<p>Every web page is made of <strong>HTML</strong>: text with instructions for the browser. The browser shows the result, but the HTML can contain much more than you see. Text can be hidden, for example by giving it the <strong>same colour as the background</strong>, or by putting it in a <strong>comment</strong> (<code>&lt;!-- like this --&gt;</code>).</p>
        <p>Three ways to see what's hidden:</p>
        <ol>
          <li>Select everything with <kbd>Ctrl</kbd> + <kbd>A</kbd> (Mac: <kbd>⌘</kbd> + <kbd>A</kbd>): hidden text lights up.</li>
          <li>Look at the source code with <kbd>Ctrl</kbd> + <kbd>U</kbd>, or by typing <code>view-source:</code> in front of the web address.</li>
          <li>Open the <strong>Inspector</strong> with <kbd>F12</kbd> or right-click → <em>Inspect</em>.</li>
        </ol>
        <p>Hackers often write words in <strong>leetspeak</strong>: letters replaced by numbers that look like them, like <code>3</code> for E, <code>4</code> for A and <code>0</code> for O.</p>`,
      nl: `<p>Elke webpagina is gemaakt van <strong>HTML</strong>: tekst met instructies voor de browser. De browser laat het resultaat zien, maar in de HTML kan veel meer staan dan je ziet. Tekst kan verstopt zijn, bijvoorbeeld door hem <strong>dezelfde kleur als de achtergrond</strong> te geven, of door hem in een <strong>commentaar</strong> te zetten (<code>&lt;!-- zoals dit --&gt;</code>).</p>
        <p>Drie manieren om te zien wat er verstopt is:</p>
        <ol>
          <li>Selecteer alles met <kbd>Ctrl</kbd> + <kbd>A</kbd> (Mac: <kbd>⌘</kbd> + <kbd>A</kbd>): verborgen tekst licht op.</li>
          <li>Bekijk de broncode met <kbd>Ctrl</kbd> + <kbd>U</kbd>, of door <code>view-source:</code> voor het webadres te typen.</li>
          <li>Open de <strong>Inspector</strong> met <kbd>F12</kbd> of rechtermuisknop → <em>Inspecteren</em>.</li>
        </ol>
        <p>Hackers schrijven woorden vaak in <strong>leetspeak</strong>: letters vervangen door cijfers die erop lijken, zoals <code>3</code> voor E, <code>4</code> voor A en <code>0</code> voor O.</p>`,
    },
    task: {
      en: 'The password is definitely NOT hidden on <a href="files/notes.html" target="_blank" rel="noopener">this page</a>. What is the password?',
      nl: 'Het wachtwoord is zeker NIET verstopt op <a href="files/notes_nl.html" target="_blank" rel="noopener">deze pagina</a>. Wat is het wachtwoord?',
    },
    hints: [
      { en: "Open the page and press Ctrl + A. Does something appear that you couldn't see before?", nl: "Open de pagina en druk op Ctrl + A. Verschijnt er iets dat je eerst niet zag?" },
      { en: "The password is written in white letters on a white background, at the bottom of the page.", nl: "Het wachtwoord staat in witte letters op een witte achtergrond, onderaan de pagina." },
      { en: "Press Ctrl + U on that page and read the last lines of the source code. Copy the password exactly, with numbers and underscores (_).", nl: "Druk op die pagina op Ctrl + U en lees de laatste regels van de broncode. Kopieer het wachtwoord precies, met cijfers en lage streepjes (_)." },
    ],
    debrief: {
      en: "Anything a website sends to your browser can be read by you, even if it's invisible on screen. That's why real passwords must never be in a web page. Developers who accidentally leave secrets in their code are one of the most common causes of real hacks.",
      nl: "Alles wat een website naar je browser stuurt kun jij lezen, ook als het onzichtbaar is op het scherm. Daarom mogen echte wachtwoorden nooit in een webpagina staan. Programmeurs die per ongeluk geheimen in hun code laten staan zijn een van de vaakste oorzaken van echte hacks.",
    },
    answers: [
      { v: "8f02d61353c7373b9b77f7863f77b617fa58763cc551ab77c61d20bfa56a3613", f: "d0" },
      { v: "bbf7f99ea8be5fd9ad6ef5e2e10bc95aff5194809821c816f8a273627abccd5d", f: "77" },
    ],
  },

  /* ------------------------------------------------------------------ 4 */
  {
    id: "caesar",
    glyph: "ABC",
    category: { en: "Cryptography", nl: "Cryptografie" },
    title: { en: "Emperor of Rome", nl: "Keizer van Rome" },
    story: {
      en: "FrostByte sends secret messages to each other. We caught this one, but it's scrambled. Rumour has it that their encryption is more than 2000 years old…",
      nl: "FrostByte stuurt elkaar geheime berichten. Deze hebben we onderschept, maar hij is versleuteld. Het gerucht gaat dat hun versleuteling meer dan 2000 jaar oud is…",
    },
    learn: {
      en: `<p><strong>Encryption</strong> turns a readable message into gibberish, so only someone with the <strong>key</strong> can read it. One of the oldest methods comes from the Roman emperor <strong>Julius Caesar</strong>: shift every letter a fixed number of places in the alphabet. With a shift of 3, <code>A</code> becomes <code>D</code>, <code>B</code> becomes <code>E</code>, and so on. At the end you start again at the beginning: <code>Z</code> becomes <code>C</code>.</p>
        <p>To decrypt, shift back. The key is the number of places. Use the decoder below: move the slider and watch the message change.</p>`,
      nl: `<p><strong>Versleuteling</strong> maakt van een leesbaar bericht onzin, zodat alleen iemand met de <strong>sleutel</strong> het kan lezen. Een van de oudste methodes komt van de Romeinse keizer <strong>Julius Caesar</strong>: schuif elke letter een vast aantal plaatsen op in het alfabet. Met een verschuiving van 3 wordt <code>A</code> een <code>D</code>, <code>B</code> een <code>E</code>, enzovoort. Aan het eind begin je weer vooraan: <code>Z</code> wordt <code>C</code>.</p>
        <p>Om te ontsleutelen schuif je terug. De sleutel is het aantal plaatsen. Gebruik de decoder hieronder: beweeg de schuifbalk en kijk hoe het bericht verandert.</p>`,
    },
    task: {
      en: "Decrypt the message. What does it say?",
      nl: "Ontsleutel het bericht. Wat staat er?",
    },
    tool: { name: "caesar", message: { en: "ZHDN HQFUBSWLRQ", nl: "VOHFKWH YHUVOHXWHOLQJ" } },
    hints: [
      { en: "Slide the decoder and look for a moment where the letters suddenly become real words.", nl: "Schuif met de decoder en let op het moment dat de letters ineens echte woorden worden." },
      { en: "Caesar himself always used the same shift. Which number is mentioned in the lesson?", nl: "Caesar gebruikte zelf altijd dezelfde verschuiving. Welk getal staat er in de uitleg?" },
      { en: "Set the slider to 3. The answer is two words.", nl: "Zet de schuifbalk op 3. Het antwoord is twee woorden." },
    ],
    debrief: {
      en: "The Caesar cipher has only 25 possible keys, so you can simply try them all. That's called <strong>brute force</strong>, and you'll use it again later. Modern encryption (like AES, which protects WhatsApp and online banking) has so many possible keys that all the computers in the world together couldn't try them all before the sun burns out.",
      nl: "Het Caesar-cijfer heeft maar 25 mogelijke sleutels, dus je kunt ze gewoon allemaal proberen. Dat heet <strong>brute force</strong>, en dat ga je later nog gebruiken. Moderne versleuteling (zoals AES, die WhatsApp en internetbankieren beschermt) heeft zó veel mogelijke sleutels dat alle computers ter wereld samen ze niet allemaal kunnen proberen voordat de zon opbrandt.",
    },
    answers: [
      { v: "fadc1c1d6e9ec4bb800eb33b0b5b4f770c6bd3324dc333a3614e0f5f132d4746", f: "93" },
      { v: "8cfa8de9313e32c09d2bc04241a26a1cdbfd71b66ba565830ac4eb2bd9864469", f: "a9" },
    ],
  },

  /* ------------------------------------------------------------------ 5 */
  {
    id: "base64",
    glyph: "==",
    category: { en: "Cryptography · encoding", nl: "Cryptografie · codering" },
    title: { en: "Scrambled user list", nl: "Gecodeerde gebruikerslijst" },
    story: {
      en: "We got hold of a list of accounts from FrostByte's server. Every account has a strange code behind it. One name is missing: that's the account of their leader!",
      nl: "We hebben een lijst met accounts van de server van FrostByte te pakken gekregen. Achter elk account staat een vreemde code. Eén naam ontbreekt: dat is het account van hun leider!",
    },
    learn: {
      en: `<p>Not every scrambled text is encrypted. <strong>Encoding</strong> changes how data is written down, so computers can send it easily, but there's no secret key: anyone who recognises the encoding can turn it back.</p>
        <p>A very common one is <strong>Base64</strong>. You can recognise it by:</p>
        <ul>
          <li>only letters (capital and small), numbers, <code>+</code> and <code>/</code>;</li>
          <li>often one or two <code>=</code> signs at the end.</li>
        </ul>
        <p>Hackers decode it with tools like <a href="https://gchq.github.io/CyberChef/" target="_blank" rel="noopener">CyberChef</a> (made by the British intelligence service!), or with the decoder below.</p>`,
      nl: `<p>Niet elke onleesbare tekst is versleuteld. <strong>Coderen</strong> verandert hoe data opgeschreven wordt, zodat computers het makkelijk kunnen versturen, maar er is geen geheime sleutel: iedereen die de codering herkent kan het terugdraaien.</p>
        <p>Een veelgebruikte is <strong>Base64</strong>. Je herkent het aan:</p>
        <ul>
          <li>alleen letters (hoofdletters en kleine letters), cijfers, <code>+</code> en <code>/</code>;</li>
          <li>vaak één of twee <code>=</code>-tekens aan het eind.</li>
        </ul>
        <p>Hackers decoderen het met tools zoals <a href="https://gchq.github.io/CyberChef/" target="_blank" rel="noopener">CyberChef</a> (gemaakt door de Britse inlichtingendienst!), of met de decoder hieronder.</p>`,
    },
    task: {
      en: `<pre class="er-listing">root      : cm9vdA==
admin     : YWRtaW4=
guest     : Z3Vlc3Q=
????????? : ZnJvc3RieXRl</pre>
        <p>Decode the first codes to discover the pattern. What is the missing account name?</p>`,
      nl: `<pre class="er-listing">root      : cm9vdA==
admin     : YWRtaW4=
guest     : Z3Vlc3Q=
????????? : ZnJvc3RieXRl</pre>
        <p>Decodeer eerst de andere codes om het patroon te ontdekken. Wat is de ontbrekende accountnaam?</p>`,
    },
    tool: { name: "base64" },
    hints: [
      { en: "Paste <code>cm9vdA==</code> into the decoder. What comes out? Compare it with the name in front of it.", nl: "Plak <code>cm9vdA==</code> in de decoder. Wat komt eruit? Vergelijk het met de naam ervoor." },
      { en: "Each code is simply the account name itself, written in Base64. So decode the last code.", nl: "Elke code is gewoon de accountnaam zelf, geschreven in Base64. Decodeer dus de laatste code." },
      { en: "Decode <code>ZnJvc3RieXRl</code>. You've seen that name before in this escape room.", nl: "Decodeer <code>ZnJvc3RieXRl</code>. Die naam ben je al eerder tegengekomen in deze escaperoom." },
    ],
    debrief: {
      en: "Encoding is not security! Base64 is everywhere: in e-mail attachments, images inside web pages and login tokens. Hackers recognise it at a glance. If someone \"protects\" a password with Base64, it's as safe as writing it down in plain sight.",
      nl: "Coderen is geen beveiliging! Base64 zit overal: in e-mailbijlagen, plaatjes in webpagina's en inlogtokens. Hackers herkennen het in één oogopslag. Als iemand een wachtwoord \"beveiligt\" met Base64, is het net zo veilig als het gewoon opschrijven.",
    },
    answers: [
      { v: "abe4e16d4a3f99505615ed477cf63d3476a66056e358c7575ca59f41fc4d45ab", f: "b5" },
    ],
  },

  /* ------------------------------------------------------------------ 6 */
  {
    id: "phishing",
    glyph: "@",
    category: { en: "Social engineering", nl: "Social engineering" },
    title: { en: "Something smells phishy", nl: "Hier klopt iets niet" },
    story: {
      en: "FrostByte is trying to steal teachers' passwords. One of the e-mails in this teacher's inbox is a trap. Find it, and find out where the trap really leads!",
      nl: "FrostByte probeert de wachtwoorden van docenten te stelen. Een van de e-mails in de inbox van deze docent is een val. Vind hem, en zoek uit waar de val echt naartoe leidt!",
    },
    learn: {
      en: `<p><strong>Phishing</strong> is a fake message that tries to make you click a link and type in your password (fishing for passwords). Many hacks start with one. Red flags:</p>
        <ul>
          <li><strong>Hurry or fear</strong>: "Your account will be deleted within 24 hours!"</li>
          <li>A <strong>strange sender</strong>: look closely at the address, letter by letter.</li>
          <li>A link that goes somewhere else than it says. <strong>Hover</strong> your mouse over a link (don't click!) and look at the bottom of the window to see where it really goes. On a phone: press and hold.</li>
        </ul>
        <p>Read a web address from right to left. The real website is the part just before the <code>.nl</code>, <code>.com</code> or other ending. <code>school.nl.free-prizes.com</code> belongs to <strong>free-prizes.com</strong>, not to school.nl!</p>`,
      nl: `<p><strong>Phishing</strong> is een nepbericht dat probeert je op een link te laten klikken en je wachtwoord te laten intypen (vissen naar wachtwoorden). Veel hacks beginnen hiermee. Alarmbellen:</p>
        <ul>
          <li><strong>Haast of angst</strong>: "Je account wordt binnen 24 uur verwijderd!"</li>
          <li>Een <strong>vreemde afzender</strong>: bekijk het adres goed, letter voor letter.</li>
          <li>Een link die ergens anders heen gaat dan er staat. <strong>Beweeg</strong> je muis over een link (niet klikken!) en kijk onderaan het venster waar hij echt heen gaat. Op een telefoon: lang ingedrukt houden.</li>
        </ul>
        <p>Lees een webadres van rechts naar links. De echte website is het stuk vlak voor de <code>.nl</code>, <code>.com</code> of andere uitgang. <code>school.nl.gratis-prijzen.com</code> is van <strong>gratis-prijzen.com</strong>, niet van school.nl!</p>`,
    },
    task: {
      en: "Find the phishing e-mail. Which <strong>website</strong> does its link really lead to? Give the real website name (like <code>example.com</code>).",
      nl: "Vind de phishingmail. Naar welke <strong>website</strong> leidt de link er echt? Geef de echte websitenaam (zoals <code>voorbeeld.nl</code>).",
    },
    tool: { name: "inbox" },
    placeholder: "example.com",
    hints: [
      { en: "Which e-mail tries to scare you into acting fast? Check its sender address letter by letter.", nl: "Welke mail probeert je bang te maken zodat je snel iets doet? Controleer het adres van de afzender letter voor letter." },
      { en: "Hover over (or tap) the blue button in that e-mail and read the address in the bar at the bottom.", nl: "Beweeg over de blauwe knop in die mail (of tik erop) en lees het adres in de balk onderaan." },
      { en: "The address starts with <code>zcc-school.</code> but that is not the real website. Read from right to left: what comes just before <code>.xyz</code>?", nl: "Het adres begint met <code>zcc-school.</code> maar dat is niet de echte website. Lees van rechts naar links: wat staat er vlak voor <code>.xyz</code>?" },
    ],
    debrief: {
      en: "Well spotted! The sender used a capital <code>I</code> instead of a small <code>l</code>, and the link went to a site that only <em>looked</em> like the school's. Phishing is the most common way people get hacked, and it works on adults just as well. Always check the real address, and when in doubt, go to the website yourself instead of clicking.",
      nl: "Goed gezien! De afzender gebruikte een hoofdletter <code>I</code> in plaats van een kleine <code>l</code>, en de link ging naar een site die alleen <em>leek</em> op die van school. Phishing is de meest voorkomende manier waarop mensen gehackt worden, en het werkt net zo goed bij volwassenen. Controleer altijd het echte adres, en ga bij twijfel zelf naar de website in plaats van te klikken.",
    },
    answers: [
      { v: "dc38ed1cca4151ccbdaf10a894385b7a0ba4732ad90353197b3779ab699bc66a", f: "f7" },
      { v: "66187599a80cb75b5ad7eb960eb3d8523da47ae2be13afbee6b5ed7ea712dfce", f: "f7" },
      { v: "6797c887c1ba5ae095e4e3176eb4ae2b1069fdbd6bfca44f53febbbff7eaf4b9", f: "6b" },
      { v: "61c090fe2fb4a3fd587361d56c639b03859a472e4b58aa67e667f263cafeb45a", f: "81" },
    ],
  },

  /* ------------------------------------------------------------------ 7 */
  {
    id: "username",
    glyph: "@?",
    category: { en: "OSINT · usernames", nl: "OSINT · gebruikersnamen" },
    title: { en: "Username hunt", nl: "Gebruikersnamenjacht" },
    story: {
      en: "FrostByte members use the same username everywhere. Before we go after them, train your skills on a famous username: <code>mojombo</code>.",
      nl: "Leden van FrostByte gebruiken overal dezelfde gebruikersnaam. Voordat we achter hen aan gaan, train je je vaardigheden op een bekende gebruikersnaam: <code>mojombo</code>.",
    },
    learn: {
      en: `<p>Most people use the same <strong>username</strong> on many websites. An investigator who knows one username can often find someone's other profiles, and piece together who they are, where they live and what they like. Tools like <a href="https://whatsmyname.app/" target="_blank" rel="noopener">WhatsMyName</a> check hundreds of websites at once.</p>
        <p>A quick trick: many sites put the username straight into the web address, like <code>website.com/username</code>.</p>`,
      nl: `<p>De meeste mensen gebruiken dezelfde <strong>gebruikersnaam</strong> op veel websites. Een onderzoeker die één gebruikersnaam kent, kan vaak iemands andere profielen vinden, en zo uitzoeken wie iemand is, waar hij woont en wat hij leuk vindt. Tools zoals <a href="https://whatsmyname.app/" target="_blank" rel="noopener">WhatsMyName</a> doorzoeken honderden websites tegelijk.</p>
        <p>Een snelle truc: veel sites zetten de gebruikersnaam gewoon in het webadres, zoals <code>website.nl/gebruikersnaam</code>.</p>`,
    },
    task: {
      en: "In which <strong>city</strong> does the person with the username <code>mojombo</code> live, according to their profile?",
      nl: "In welke <strong>stad</strong> woont de persoon met de gebruikersnaam <code>mojombo</code>, volgens zijn profiel?",
    },
    hints: [
      { en: "This person is famous among programmers. Try the username on the website where programmers share their code.", nl: "Deze persoon is beroemd onder programmeurs. Probeer de gebruikersnaam op de website waar programmeurs hun code delen." },
      { en: "Go to <code>github.com/mojombo</code>. The profile shows a location under the photo.", nl: "Ga naar <code>github.com/mojombo</code>. Op het profiel staat onder de foto een locatie." },
      { en: "mojombo is one of the founders of GitHub. His profile names a big city in California, famous for the Golden Gate Bridge.", nl: "mojombo is een van de oprichters van GitHub. Zijn profiel noemt een grote stad in Californië, bekend van de Golden Gate Bridge." },
    ],
    debrief: {
      en: "That was mojombo: Tom Preston-Werner, one of the founders of GitHub. Think about your own usernames: if you use the same one everywhere, someone can link your game account, social media and school projects together. Using different usernames for different things makes you harder to track.",
      nl: "Dat was mojombo: Tom Preston-Werner, een van de oprichters van GitHub. Denk eens aan je eigen gebruikersnamen: als je overal dezelfde gebruikt, kan iemand je game-account, social media en schoolprojecten aan elkaar koppelen. Verschillende gebruikersnamen voor verschillende dingen maken je moeilijker te volgen.",
    },
    answers: [
      { v: "81195af6344d1353c10985afc643865dd24fc4d0cea901376f60b40968460a43", f: "09" },
    ],
  },

  /* ------------------------------------------------------------------ 8 */
  {
    id: "game-geo",
    glyph: "▶",
    category: { en: "OSINT · image clues", nl: "OSINT · beeldaanwijzingen" },
    title: { en: "Video game geoguesser", nl: "Videogame-geoguesser" },
    story: {
      en: "FrostByte's profile picture is a screenshot of their favourite place. It doesn't exist in the real world though: it's in a video game. Which one?",
      nl: "De profielfoto van FrostByte is een screenshot van hun favoriete plek. Die bestaat alleen niet echt: hij zit in een videogame. Welke?",
    },
    learn: {
      en: `<p>Geolocation also works in virtual worlds. Look for things you can <strong>search for</strong>:</p>
        <ul>
          <li><strong>Names</strong> on signs, shops and adverts. Search them between quotes, like <code>"Some Shop"</code> + <code>game</code>.</li>
          <li><strong>Style</strong>: is it the past, today, or the future? Realistic or cartoonish?</li>
          <li>Reverse image search works on screenshots too!</li>
        </ul>
        <p>Click the image to zoom in on the details.</p>`,
      nl: `<p>Geolocatie werkt ook in virtuele werelden. Zoek naar dingen die je kunt <strong>opzoeken</strong>:</p>
        <ul>
          <li><strong>Namen</strong> op borden, winkels en reclames. Zoek ze tussen aanhalingstekens, zoals <code>"Een Winkel"</code> + <code>game</code>.</li>
          <li><strong>Stijl</strong>: is het vroeger, nu of de toekomst? Realistisch of tekenfilmachtig?</li>
          <li>Omgekeerd zoeken met een afbeelding werkt ook op screenshots!</li>
        </ul>
        <p>Klik op de afbeelding om in te zoomen op de details.</p>`,
    },
    task: {
      en: "Which video game is this screenshot from? Give the full title.",
      nl: "Uit welke videogame komt deze screenshot? Geef de volledige titel.",
    },
    tool: { name: "image", src: "files/screenshot.jpg", alt: { en: "A futuristic city with neon signs and tall buildings", nl: "Een futuristische stad met neonborden en hoge gebouwen" } },
    hints: [
      { en: "Zoom in on the signs. Can you read the name of the bar on the building in the middle?", nl: "Zoom in op de borden. Kun je de naam van de bar op het gebouw in het midden lezen?" },
      { en: "Search for <code>\"The Amber Fox\" game</code>. The game takes place in Night City.", nl: "Zoek op <code>\"The Amber Fox\" game</code>. De game speelt zich af in Night City." },
      { en: "It's a game with a year in its title: a dark digital future, starring Keanu Reeves.", nl: "Het is een game met een jaartal in de titel: een duistere digitale toekomst, met Keanu Reeves." },
    ],
    debrief: {
      en: "It's Cyberpunk 2077, set in Night City. The same skills help with real investigations: one readable word in the background of a photo can be enough to find a place.",
      nl: "Het is Cyberpunk 2077, dat zich afspeelt in Night City. Dezelfde vaardigheden helpen bij echt onderzoek: één leesbaar woord op de achtergrond van een foto kan genoeg zijn om een plek te vinden.",
    },
    answers: [
      { v: "5e95079fffa52f69b50220cee0a2372ba53d88df912bfe4b9c8d0e866ff1cf70", f: "0c" },
      { v: "a4f5218237cb7a44a5bc356264ffd084391183ff0b9601d3cdd05dfdaa319cee", f: "b6" },
    ],
  },

  /* ------------------------------------------------------------------ 9 */
  {
    id: "apt",
    glyph: "APT",
    category: { en: "Threat intelligence", nl: "Dreigingsinformatie" },
    title: { en: "Know your enemy", nl: "Ken je vijand" },
    story: {
      en: "FrostByte claims to be trained by a real, famous hacker group: <strong>Lazarus</strong>. Before we take them on, let's learn about the real thing.",
      nl: "FrostByte beweert getraind te zijn door een echte, beruchte hackersgroep: <strong>Lazarus</strong>. Voordat we de strijd aangaan, leren we eerst over het echte werk.",
    },
    learn: {
      en: `<p>An <strong>APT</strong> (<em>Advanced Persistent Threat</em>) is a group of hackers, often working for a country, that attacks the same targets for years. Security companies keep track of them in <strong>threat intelligence</strong> reports: who they are, which tools they use, and who first discovered them.</p>
        <p><strong>Lazarus</strong> is an APT connected to North Korea. They are blamed for the 2014 hack of Sony Pictures and for stealing billions in cryptocurrency. The website <a href="https://lazarus.day/" target="_blank" rel="noopener">lazarus.day</a> collects information about North Korean hacker groups.</p>
        <p>Tip: on a long page, use <kbd>Ctrl</kbd> + <kbd>F</kbd> to search for a word.</p>`,
      nl: `<p>Een <strong>APT</strong> (<em>Advanced Persistent Threat</em>) is een groep hackers, vaak werkend voor een land, die jarenlang dezelfde doelwitten aanvalt. Beveiligingsbedrijven houden ze bij in <strong>threat intelligence</strong>-rapporten: wie ze zijn, welke tools ze gebruiken, en wie ze als eerste ontdekte.</p>
        <p><strong>Lazarus</strong> is een APT die verbonden is aan Noord-Korea. Ze worden verantwoordelijk gehouden voor de hack van Sony Pictures in 2014 en het stelen van miljarden aan cryptogeld. De website <a href="https://lazarus.day/" target="_blank" rel="noopener">lazarus.day</a> verzamelt informatie over Noord-Koreaanse hackersgroepen.</p>
        <p>Tip: gebruik op een lange pagina <kbd>Ctrl</kbd> + <kbd>F</kbd> om een woord te zoeken.</p>`,
    },
    task: {
      en: `<p>Find the page about Lazarus and complete this sentence:</p>
        <blockquote>Novetta coined the name "Lazarus Group" as part of Operation <strong>_______</strong>, an industry coalition…</blockquote>`,
      nl: `<p>Zoek de pagina over Lazarus en vul deze zin aan (hij is in het Engels):</p>
        <blockquote>Novetta coined the name "Lazarus Group" as part of Operation <strong>_______</strong>, an industry coalition…</blockquote>`,
    },
    hints: [
      { en: "On lazarus.day, find the group called Lazarus and open its page.", nl: "Zoek op lazarus.day de groep die Lazarus heet en open de pagina." },
      { en: "Press Ctrl + F and search for <code>Novetta</code> or <code>coined</code>. The Wikipedia page about the Lazarus Group also mentions it.", nl: "Druk op Ctrl + F en zoek naar <code>Novetta</code> of <code>coined</code>. De Wikipedia-pagina over de Lazarus Group noemt het ook." },
      { en: "The operation's name is also a word for a hugely successful film.", nl: "De naam van de operatie is ook een woord voor een enorm succesvolle film." },
    ],
    debrief: {
      en: "It was Operation Blockbuster (2016), in which security companies worked together to map Lazarus's tools. Defenders share this kind of information so everyone can protect themselves better. Fun fact: many cybersecurity jobs are just this: reading, searching and connecting the dots.",
      nl: "Het was Operation Blockbuster (2016), waarin beveiligingsbedrijven samenwerkten om de tools van Lazarus in kaart te brengen. Verdedigers delen dit soort informatie zodat iedereen zich beter kan beschermen. Leuk weetje: veel banen in cybersecurity zijn precies dit: lezen, zoeken en verbanden leggen.",
    },
    answers: [
      { v: "97ac03f0302a3ef7f7a1a15663eedfd56158da3e8e3a3aad61ca16057931641e", f: "f4" },
      { v: "3fbd3af5e21f5997873e294166845264f12ed791e780a07d3d17113220aec864", f: "e3" },
      { v: "f0ef7bd8eca9fd2d8064f06571d325026481c7eb3a4dd27366786adaaa41ca3d", f: "5a" },
    ],
  },

  /* ------------------------------------------------------------------ 10 */
  {
    id: "server",
    glyph: "HTTP",
    category: { en: "Web · network", nl: "Web · netwerk" },
    title: { en: "Who's serving this page?", nl: "Wie serveert deze pagina?" },
    story: {
      en: "To plan our counterattack, we need to know what kind of server we're dealing with. Practise on this escape room itself: which server sent you this page?",
      nl: "Om onze tegenaanval te plannen moeten we weten met wat voor server we te maken hebben. Oefen op deze escaperoom zelf: welke server stuurde jou deze pagina?",
    },
    learn: {
      en: `<p>When you open a web page, your browser sends a <strong>request</strong> to a <strong>server</strong> (a computer somewhere on the internet). The server sends back a <strong>response</strong>: the page, plus extra information called <strong>headers</strong>. One of them is often called <code>server</code>, and it tells you which software or company is serving the website.</p>
        <p>You can see the headers yourself in the browser's <strong>DevTools</strong>:</p>
        <ol>
          <li>Press <kbd>F12</kbd> (or right-click → <em>Inspect</em>) and open the <strong>Network</strong> tab.</li>
          <li>Reload the page with <kbd>F5</kbd>. A list of everything the page loads appears.</li>
          <li>Click the first line (the page itself) and look under <strong>Headers → Response Headers</strong>.</li>
        </ol>
        <p>No DevTools on your computer? The website <a href="https://web-check.xyz/" target="_blank" rel="noopener">web-check.xyz</a> shows the headers of any website too.</p>`,
      nl: `<p>Als je een webpagina opent, stuurt je browser een <strong>verzoek</strong> (request) naar een <strong>server</strong> (een computer ergens op internet). De server stuurt een <strong>antwoord</strong> (response) terug: de pagina, plus extra informatie die <strong>headers</strong> heet. Een daarvan heet vaak <code>server</code>, en die vertelt welke software of welk bedrijf de website serveert.</p>
        <p>Je kunt de headers zelf bekijken in de <strong>DevTools</strong> van je browser:</p>
        <ol>
          <li>Druk op <kbd>F12</kbd> (of rechtermuisknop → <em>Inspecteren</em>) en open het tabblad <strong>Netwerk</strong> (Network).</li>
          <li>Laad de pagina opnieuw met <kbd>F5</kbd>. Er verschijnt een lijst met alles wat de pagina laadt.</li>
          <li>Klik op de eerste regel (de pagina zelf) en kijk onder <strong>Headers → Response Headers</strong>.</li>
        </ol>
        <p>Geen DevTools op je computer? De website <a href="https://web-check.xyz/" target="_blank" rel="noopener">web-check.xyz</a> laat ook de headers van elke website zien.</p>`,
    },
    task: {
      en: "What is the value of the <code>server</code> header of this escape room page?",
      nl: "Wat is de waarde van de <code>server</code>-header van deze escaperoompagina?",
    },
    hints: [
      { en: "Open DevTools (F12), go to Network and press F5. Click the very first line in the list.", nl: "Open DevTools (F12), ga naar Netwerk en druk op F5. Klik op de allereerste regel in de lijst." },
      { en: "Scroll through the Response Headers until you see <code>server:</code>. Or type <code>enginenoir.github.io</code> into web-check.xyz and look at the Headers box.", nl: "Scroll door de Response Headers tot je <code>server:</code> ziet. Of typ <code>enginenoir.github.io</code> in op web-check.xyz en kijk bij Headers." },
      { en: "This website is hosted for free by the same company where you found mojombo. The header is that company's website name.", nl: "Deze website wordt gratis gehost door hetzelfde bedrijf waar je mojombo vond. De header is de websitenaam van dat bedrijf." },
    ],
    debrief: {
      en: "This site runs on GitHub Pages. Attackers always start by finding out which software a server runs, because old versions can have known security holes. That's why good admins keep their software up to date and don't show version numbers in their headers.",
      nl: "Deze site draait op GitHub Pages. Aanvallers beginnen altijd met uitzoeken welke software een server draait, want oude versies kunnen bekende beveiligingslekken hebben. Daarom houden goede beheerders hun software up-to-date en laten ze geen versienummers zien in hun headers.",
    },
    answers: [
      { v: "795c10aecb8dab5a6880f168547f77e4226d8c3e76fbc4d146cedab858ce38c1", f: "de" },
      { v: "e10b6c720902809df7978c8349d2212420b5908b6779832d40a70135cfc5e390", f: "77" },
      { v: "44f9a957d2c0df0c1a494168bb87dfb49fcc1b0c70796752f1f4831184162ddb", f: "c0" },
    ],
  },

  /* ------------------------------------------------------------------ 11 */
  {
    id: "exif",
    glyph: "EXIF",
    category: { en: "Forensics · metadata", nl: "Forensisch · metadata" },
    title: { en: "The holiday photo", nl: "De vakantiefoto" },
    story: {
      en: "FrostByte's leader posted a holiday photo online. It's just a snowman… or is it? Photos remember more than you think, and FrostByte uses them to hide notes.",
      nl: "De leider van FrostByte heeft een vakantiefoto online gezet. Het is gewoon een sneeuwpop… of toch niet? Foto's onthouden meer dan je denkt, en FrostByte verstopt er briefjes in.",
    },
    learn: {
      en: `<p>A photo file contains more than the picture. It also holds <strong>metadata</strong> (data about the data), called <strong>EXIF</strong>: the camera or phone model, the date and time, who made it, a description and, if location was switched on, even the exact <strong>GPS coordinates</strong> where it was taken.</p>
        <p>How to read it:</p>
        <ul>
          <li><strong>Windows</strong>: right-click the file → <em>Properties</em> → <em>Details</em>.</li>
          <li><strong>Mac</strong>: open it in Preview → <em>Tools</em> → <em>Show Inspector</em> → ⓘ.</li>
          <li><strong>Online</strong>: an EXIF viewer such as <a href="https://jimpl.com/" target="_blank" rel="noopener">jimpl.com</a>.</li>
        </ul>
        <p>Download the real file first: a screenshot doesn't contain the metadata!</p>`,
      nl: `<p>Een fotobestand bevat meer dan alleen het plaatje. Er zit ook <strong>metadata</strong> in (data over de data), <strong>EXIF</strong> genoemd: het model camera of telefoon, de datum en tijd, wie hem gemaakt heeft, een beschrijving en, als locatie aanstond, zelfs de precieze <strong>GPS-coördinaten</strong> waar hij gemaakt is.</p>
        <p>Zo lees je het:</p>
        <ul>
          <li><strong>Windows</strong>: rechtermuisknop op het bestand → <em>Eigenschappen</em> → <em>Details</em>.</li>
          <li><strong>Mac</strong>: open het in Voorvertoning → <em>Extra</em> → <em>Toon infovenster</em> → ⓘ.</li>
          <li><strong>Online</strong>: een EXIF-viewer zoals <a href="https://jimpl.com/" target="_blank" rel="noopener">jimpl.com</a>.</li>
        </ul>
        <p>Download eerst het echte bestand: een screenshot bevat de metadata niet!</p>`,
    },
    task: {
      en: "FrostByte hid a <strong>backup password</strong> in this photo's metadata. What is it?",
      nl: "FrostByte heeft een <strong>reservewachtwoord</strong> verstopt in de metadata van deze foto. Wat is het?",
    },
    tool: { name: "image", src: "files/holiday.jpg", download: "frostbyte_holiday.jpg", alt: { en: "A snowman in the snow", nl: "Een sneeuwpop in de sneeuw" } },
    hints: [
      { en: "The snowman isn't the clue: the file is. Download it with the button and open its properties or an EXIF viewer.", nl: "De sneeuwpop is niet de aanwijzing: het bestand wel. Download het met de knop en open de eigenschappen of een EXIF-viewer." },
      { en: "Look for the <em>description</em> of the photo. Windows shows it as <em>Title</em> or <em>Subject</em>; EXIF viewers call it <em>ImageDescription</em>.", nl: "Zoek de <em>beschrijving</em> van de foto. Windows toont die als <em>Titel</em> of <em>Onderwerp</em>; EXIF-viewers noemen het <em>ImageDescription</em>." },
      { en: "The description ends with <code>backup password: …</code>. Type the word after it.", nl: "De beschrijving eindigt met <code>backup password: …</code>. Typ het woord daarna." },
    ],
    debrief: {
      en: "Found it! The photo also says who took it, with which camera and when. Real photos from a phone can even contain the exact GPS location of your home or school. Many social media apps remove this metadata when you upload a photo, but not all of them do, and sending a photo \"as a file\" usually keeps it. You can switch off location for your camera app in your phone's settings.",
      nl: "Gevonden! De foto vertelt ook wie hem maakte, met welke camera en wanneer. Echte foto's van een telefoon kunnen zelfs de precieze GPS-locatie van je huis of school bevatten. Veel sociale media halen deze metadata weg als je een foto uploadt, maar niet allemaal, en een foto \"als bestand\" versturen bewaart hem meestal wel. Je kunt locatie voor je camera-app uitzetten in de instellingen van je telefoon.",
    },
    answers: [
      { v: "b6635c3ff95157b5d13601dc2a7f713607b2f7df798ee33ba9537e5d794ca886", f: "86" },
    ],
  },

  /* ------------------------------------------------------------------ 12 */
  {
    id: "brute-force",
    glyph: "####",
    category: { en: "Brute force · programming", nl: "Brute force · programmeren" },
    title: { en: "The vault door", nl: "De kluisdeur" },
    story: {
      en: "We've reached FrostByte's digital vault. It's protected by a 4-digit PIN, and after 3 wrong tries it locks itself for 30 seconds. But our spies found a forgotten <em>maintenance port</em> that has no lock…",
      nl: "We hebben de digitale kluis van FrostByte bereikt. Hij is beveiligd met een pincode van 4 cijfers, en na 3 foute pogingen gaat hij 30 seconden op slot. Maar onze spionnen vonden een vergeten <em>onderhoudspoort</em> zonder slot…",
    },
    learn: {
      en: `<p><strong>Brute force</strong> means trying every possible option until one works. A 4-digit PIN has 10,000 options (0000 to 9999). By hand, with a 30-second wait after every 3 tries, that would take you more than a day. A computer program can do it in a second.</p>
        <p>The vault's maintenance port is a JavaScript function: <code>vault.tryPin("1234")</code>. It answers <code>true</code> when the PIN is right. A <strong>loop</strong> can try every PIN for you:</p>
        <pre class="er-code" data-copy>for (let i = 0; i &lt; 10000; i++) {
  const pin = String(i).padStart(4, "0");   // 7 → "0007"
  if (await vault.tryPin(pin)) {
    console.log("PIN found: " + pin);
    break;
  }
}</pre>
        <p>Run it in the <strong>Console</strong>: press <kbd>F12</kbd>, open the <em>Console</em> tab, paste the code and press <kbd>Enter</kbd>. (Chrome may first ask you to type <code>allow pasting</code>.) Can't open DevTools? Paste it in the <em>script runner</em> below the vault instead.</p>`,
      nl: `<p><strong>Brute force</strong> betekent elke mogelijke optie proberen tot er één werkt. Een pincode van 4 cijfers heeft 10.000 opties (0000 tot 9999). Met de hand, met 30 seconden wachten na elke 3 pogingen, ben je daar meer dan een dag mee bezig. Een computerprogramma doet het in een seconde.</p>
        <p>De onderhoudspoort van de kluis is een JavaScript-functie: <code>vault.tryPin("1234")</code>. Die antwoordt <code>true</code> als de pincode klopt. Een <strong>lus</strong> (loop) kan alle pincodes voor je proberen:</p>
        <pre class="er-code" data-copy>for (let i = 0; i &lt; 10000; i++) {
  const pin = String(i).padStart(4, "0");   // 7 → "0007"
  if (await vault.tryPin(pin)) {
    console.log("PIN gevonden: " + pin);
    break;
  }
}</pre>
        <p>Voer hem uit in de <strong>Console</strong>: druk op <kbd>F12</kbd>, open het tabblad <em>Console</em>, plak de code en druk op <kbd>Enter</kbd>. (Chrome vraagt misschien eerst om <code>allow pasting</code> te typen.) Kun je DevTools niet openen? Plak hem dan in de <em>scriptrunner</em> onder de kluis.</p>`,
    },
    task: {
      en: "Find the PIN of the vault and type it in the terminal.",
      nl: "Vind de pincode van de kluis en typ hem in de terminal.",
    },
    tool: { name: "vault" },
    placeholder: "0000",
    hints: [
      { en: "Guessing by hand will take forever. Copy the code from the lesson with the Copy button.", nl: "Met de hand raden duurt eeuwen. Kopieer de code uit de uitleg met de knop Kopieer." },
      { en: "Paste the code into the script runner under the vault and press Run. Wait a moment: the output shows the PIN.", nl: "Plak de code in de scriptrunner onder de kluis en druk op Uitvoeren. Wacht even: de uitvoer laat de pincode zien." },
      { en: "Nothing happens? Make sure you copied the whole code, including the last <code>}</code>. The PIN starts with a 7.", nl: "Gebeurt er niks? Zorg dat je de hele code gekopieerd hebt, ook de laatste <code>}</code>. De pincode begint met een 7." },
    ],
    debrief: {
      en: "Cracked in seconds! This is why your phone makes you wait longer after every wrong try, and why real systems check passwords on the server, where a hacker can't skip the waiting. Also: a forgotten \"maintenance port\" without security is a real and common problem. And a 4-digit PIN has only 10,000 options; a password of 12 random characters has more than a billion billion.",
      nl: "In een paar seconden gekraakt! Daarom laat je telefoon je na elke foute poging langer wachten, en daarom controleren echte systemen wachtwoorden op de server, waar een hacker het wachten niet kan overslaan. En: een vergeten \"onderhoudspoort\" zonder beveiliging is een echt en veelvoorkomend probleem. Een pincode van 4 cijfers heeft maar 10.000 opties; een wachtwoord van 12 willekeurige tekens heeft er meer dan een miljard miljard.",
    },
    answers: [
      { v: "046824059d6f9d81557b2397575f416962aa7f64c93ca84315911f5c045a5ce3", f: "e6" },
    ],
  },

  /* ------------------------------------------------------------------ 13 */
  {
    id: "hex",
    glyph: "0x",
    category: { en: "Forensics · files", nl: "Forensisch · bestanden" },
    title: { en: "The broken file", nl: "Het kapotte bestand" },
    story: {
      en: "Inside the vault is one file: <code>frostbyte_note.png</code>. It should be an image, but it won't open. FrostByte damaged it on purpose. Can you repair it?",
      nl: "In de kluis zit één bestand: <code>frostbyte_note.png</code>. Het zou een plaatje moeten zijn, maar het opent niet. FrostByte heeft het expres beschadigd. Kun jij het repareren?",
    },
    learn: {
      en: `<p>Every file is just a long row of <strong>bytes</strong>: numbers from 0 to 255. A <strong>hex editor</strong> shows them in <strong>hexadecimal</strong> (base 16, written with 0–9 and A–F), two characters per byte. <code>FF</code> = 255, <code>41</code> = 65 = the letter A.</p>
        <p>How does a computer know a file is a picture? Not from its name! Almost every file type starts with fixed bytes, called the <strong>magic number</strong> or <strong>file signature</strong>:</p>
        <table class="er-table">
          <thead><tr><th>Type</th><th>First bytes (hex)</th><th>As text</th></tr></thead>
          <tbody>
            <tr><td>PNG image</td><td><code>89 50 4E 47 0D 0A 1A 0A</code></td><td>.PNG....</td></tr>
            <tr><td>JPEG photo</td><td><code>FF D8 FF</code></td><td>ÿØÿ</td></tr>
            <tr><td>GIF animation</td><td><code>47 49 46 38</code></td><td>GIF8</td></tr>
            <tr><td>PDF document</td><td><code>25 50 44 46</code></td><td>%PDF</td></tr>
            <tr><td>ZIP archive</td><td><code>50 4B 03 04</code></td><td>PK..</td></tr>
          </tbody>
        </table>
        <p>Use the hex editor below: click a byte, type two new hex characters, and try to open the file as an image. You can also download the file and use an online hex editor like <a href="https://hexed.it/" target="_blank" rel="noopener">hexed.it</a>.</p>`,
      nl: `<p>Elk bestand is gewoon een lange rij <strong>bytes</strong>: getallen van 0 tot 255. Een <strong>hex-editor</strong> laat ze zien in het <strong>hexadecimaal</strong> (het 16-tallige stelsel, geschreven met 0–9 en A–F), twee tekens per byte. <code>FF</code> = 255, <code>41</code> = 65 = de letter A.</p>
        <p>Hoe weet een computer dat een bestand een plaatje is? Niet aan de naam! Bijna elk bestandstype begint met vaste bytes, het <strong>magische getal</strong> of de <strong>bestandshandtekening</strong>:</p>
        <table class="er-table">
          <thead><tr><th>Type</th><th>Eerste bytes (hex)</th><th>Als tekst</th></tr></thead>
          <tbody>
            <tr><td>PNG-afbeelding</td><td><code>89 50 4E 47 0D 0A 1A 0A</code></td><td>.PNG....</td></tr>
            <tr><td>JPEG-foto</td><td><code>FF D8 FF</code></td><td>ÿØÿ</td></tr>
            <tr><td>GIF-animatie</td><td><code>47 49 46 38</code></td><td>GIF8</td></tr>
            <tr><td>PDF-document</td><td><code>25 50 44 46</code></td><td>%PDF</td></tr>
            <tr><td>ZIP-archief</td><td><code>50 4B 03 04</code></td><td>PK..</td></tr>
          </tbody>
        </table>
        <p>Gebruik de hex-editor hieronder: klik op een byte, typ twee nieuwe hex-tekens, en probeer het bestand als plaatje te openen. Je kunt het bestand ook downloaden en een online hex-editor gebruiken, zoals <a href="https://hexed.it/" target="_blank" rel="noopener">hexed.it</a>.</p>`,
    },
    task: {
      en: "Repair the file. What is the vault code written on FrostByte's note?",
      nl: "Repareer het bestand. Wat is de kluiscode die op het briefje van FrostByte staat?",
    },
    tool: { name: "hex", src: "files/frostbyte_note.png", fileName: "frostbyte_note.png" },
    hints: [
      { en: "Compare the first 8 bytes of the file with the PNG row in the table. Look at the text column on the right too: what does it say?", nl: "Vergelijk de eerste 8 bytes van het bestand met de PNG-regel in de tabel. Kijk ook naar de tekstkolom rechts: wat staat daar?" },
      { en: "FrostByte wrote its own name over the magic number. Replace the first 8 bytes with <code>89 50 4E 47 0D 0A 1A 0A</code>.", nl: "FrostByte heeft zijn eigen naam over het magische getal geschreven. Vervang de eerste 8 bytes door <code>89 50 4E 47 0D 0A 1A 0A</code>." },
      { en: "Click the very first byte, type <code>89</code>, then <code>50</code>, <code>4E</code>, <code>47</code>, <code>0D</code>, <code>0A</code>, <code>1A</code>, <code>0A</code> (the cursor moves on by itself). Then press <em>Open as image</em>.", nl: "Klik op de allereerste byte, typ <code>89</code>, dan <code>50</code>, <code>4E</code>, <code>47</code>, <code>0D</code>, <code>0A</code>, <code>1A</code>, <code>0A</code> (de cursor schuift vanzelf door). Druk dan op <em>Open als plaatje</em>." },
    ],
    debrief: {
      en: "File repaired! Digital forensic investigators use hex editors to recover damaged or hidden files, for example from a broken USB stick. And now you know: a file's name or extension doesn't decide what it is. That's why malware sometimes hides as <code>holiday-photo.jpg.exe</code>.",
      nl: "Bestand gerepareerd! Digitaal forensisch onderzoekers gebruiken hex-editors om beschadigde of verstopte bestanden terug te halen, bijvoorbeeld van een kapotte usb-stick. En nu weet je: de naam of extensie van een bestand bepaalt niet wat het is. Daarom verstopt malware zich soms als <code>vakantiefoto.jpg.exe</code>.",
    },
    answers: [
      { v: "ca511b96159d504b5ee4c69f75518b5ad15aac5aa68c491efb1f163eabd54feb", f: "7d" },
    ],
  },

  /* ------------------------------------------------------------------ final */
  {
    id: "final",
    glyph: "★",
    final: true,
    category: { en: "Escape", nl: "Ontsnapping" },
    title: { en: "Unfreeze the network", nl: "Ontdooi het netwerk" },
    story: {
      en: "You've cracked all 13 layers. FrostByte's last defence is the escape code: the 13 letters you collected. Type it in to unlock the school network!",
      nl: "Je hebt alle 13 lagen gekraakt. De laatste verdediging van FrostByte is de ontsnappingscode: de 13 letters die je verzameld hebt. Typ hem in om het schoolnetwerk te ontgrendelen!",
    },
    learn: {
      en: "<p>Read the letters at the top of the page from left to right. They form two English words that describe what you used to get here.</p>",
      nl: "<p>Lees de letters bovenaan de pagina van links naar rechts. Ze vormen twee Engelse woorden die beschrijven wat je gebruikt hebt om hier te komen.</p>",
    },
    task: {
      en: "Type the escape code.",
      nl: "Typ de ontsnappingscode.",
    },
    hints: [
      { en: "The first word is what you are now. The second is a way of thinking.", nl: "Het eerste woord is wat jij nu bent. Het tweede is een manier van denken." },
    ],
    debrief: {
      en: "The network is free!",
      nl: "Het netwerk is vrij!",
    },
    answers: [
      { v: "9c01c7578113ea8d177abb296eb2b5e3edee389eeeea9bdf0a09a54d580f7726", f: "" },
    ],
  },
];
