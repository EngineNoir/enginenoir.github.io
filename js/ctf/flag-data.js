/*
 * flag-data.js — the missions and flags of the web CTF.
 *
 * This file is shared by the English and Dutch versions of the CTF.
 *
 * MISSIONS: one entry per challenge page. `url` is relative to the flag
 * submission page of each language. Set a url to null to leave it unlisted
 * (like the admin page, whose link was "removed for safety reasons").
 *
 * FLAGS: one entry per flag, in the order the flags are numbered
 * ("Flag 0", "Flag 1", ...). `mission` must match a mission id.
 * The flags themselves are NOT stored here, only one-way verifiers.
 * To add or change a flag, run:   node tools/hash-flags.js "zcc{new_flag}"
 * and paste the verifier below. See README.md for the details.
 */
window.CTF_DATA = {
  // Changing the salt invalidates every verifier AND everyone's saved progress.
  salt: "enginenoir-zcc-ctf-v2",

  // The test flag is given away on the submission page.
  testFlag: "zcc{t35t_fl4g}",

  missions: [
    {
      id: "test",
      glyph: "00",
      name: { en: "Test flag", nl: "Testvlag" },
      url: null,
      hint: {
        en: "The test flag is printed right on this page. Submit it to check the uplink works.",
        nl: "De testvlag staat gewoon op deze pagina. Lever hem in om te testen of alles werkt.",
      },
    },
    {
      id: "html",
      glyph: "</>",
      name: { en: "What is HTML?", nl: "Wat is HTML?" },
      url: { en: "pages/what_is_html.html", nl: "pages/wat_is_html.html" },
      hint: {
        en: "Not everything in the HTML is visible on screen. Read the page with the Inspector or view-source:.",
        nl: "Niet alles in de HTML is zichtbaar op het scherm. Bekijk de pagina met de Inspector of view-source:.",
      },
    },
    {
      id: "css",
      glyph: "{ }",
      name: { en: "What is CSS?", nl: "Wat is CSS?" },
      url: { en: "pages/what_is_css.html", nl: "pages/wat_is_css.html" },
      hint: {
        en: "Stylesheets can contain comments. And a button can be pushed far away... or made invisible.",
        nl: "Stylesheets kunnen commentaar bevatten. En een knop kan ver weg geschoven worden... of onzichtbaar gemaakt.",
      },
    },
    {
      id: "js",
      glyph: "JS",
      name: { en: "What is JavaScript?", nl: "Wat is JavaScript?" },
      url: { en: "pages/what_is_javascript.html", nl: "pages/wat_is_javascript.html" },
      hint: {
        en: "Press the button, then look where developers read the messages their scripts print.",
        nl: "Druk op de knop en kijk dan waar ontwikkelaars de berichten van hun scripts lezen.",
      },
    },
    {
      id: "url",
      glyph: "://",
      name: { en: "URL", nl: "URL" },
      url: { en: "pages/URL.html", nl: "pages/URL_nl.html" },
      hint: {
        en: "You can type in the address bar too. Replace the last part of the URL.",
        nl: "Je kunt ook zelf in de adresbalk typen. Vervang het laatste deel van de URL.",
      },
    },
    {
      id: "gif",
      glyph: "GIF",
      name: { en: "GIF Gallery", nl: "GIF Gallerij" },
      url: { en: "pages/gif_gallery.html", nl: "pages/gif_gallerij.html" },
      hint: {
        en: "One image won't load: read the HTML around it. And keep your eyes on the spinning cards.",
        nl: "Eén afbeelding laadt niet: lees de HTML eromheen. En blijf goed naar de draaiende kaarten kijken.",
      },
    },
    {
      id: "cookies",
      glyph: "(o)",
      name: { en: "Cookies", nl: "Cookies" },
      url: { en: "pages/cookies.html", nl: "pages/cookies_nl.html" },
      hint: {
        en: "Visiting the page leaves crumbs in your browser's storage.",
        nl: "Als je de pagina bezoekt, blijven er kruimels achter in de opslag van je browser.",
      },
    },
    {
      id: "crypto",
      glyph: "#!",
      name: { en: "Cryptography", nl: "Cryptografie" },
      url: { en: "pages/cryptography.html", nl: "pages/cryptografie.html" },
      hint: {
        en: "Think shifted letters, old phone keypads and hexadecimal ASCII. CyberChef can help.",
        nl: "Denk aan verschoven letters, oude telefoontoetsen en hexadecimale ASCII. CyberChef kan helpen.",
      },
    },
    {
      id: "admin",
      glyph: "su",
      name: { en: "Admin", nl: "Admin" },
      url: null, // link removed for safety reasons!
      hint: {
        en: "There is no link, but pages in the same folder often have predictable names. Once inside: this is the laziest admin on the planet, who never changed the default account.",
        nl: "Er is geen link, maar pagina's in dezelfde map hebben vaak voorspelbare namen. Eenmaal binnen: dit is de luiste admin ter wereld, die het standaardaccount nooit heeft veranderd.",
      },
    },
  ],

  // Order matters: index 0 is "Flag 0", index 1 is "Flag 1", etc.
  flags: [
    { mission: "test",    verifier: "afde16be63de7161081a32187f869d96b093a69917883d4e1c82451cb25ab203" },
    { mission: "html",    verifier: "523484e419d5689f92aa2db1196649dbe8ae938ebeac62dfd32412169fbf1a0c" },
    { mission: "css",     verifier: "bc4a51ff3c04675d73ff258329c78930a6a44906eeb295c684b69682b0ddc11f" },
    { mission: "css",     verifier: "57065e826cbd54fb54692a105bda2448453bb260ed1ec347df370096befc7ae9" },
    { mission: "js",      verifier: "9d14c915109fc2abe9581fe579e62de579795b0741a04cc7f626468b5f6307a6" },
    { mission: "url",     verifier: "a86325635bd3d0edbc73b6310c3aa4c380d11eeb4f352993e9d0c076d9ee0e8e" },
    { mission: "gif",     verifier: "cf1eeaa567b9e73a560013cf44550ab846fe0ff183aa2394cdfca599980960bc" },
    { mission: "gif",     verifier: "9a06dc9e8bf2cb4c331f3b0bb9236ddb5f0e3e27bd2a61db160ef4fa64171556" },
    { mission: "cookies", verifier: "c2cfd0f8d8cd408dd9b276bdfa55fc83a7870ce83117adba16496185505231ec" },
    { mission: "crypto",  verifier: "151cc3c6b7d4bd3a728d7a256a4548a625c7ee3bc8a2fb9ba6af5f8a743e2961" },
    { mission: "crypto",  verifier: "335ba747ebc9b8ada49e2d263b3546a7df6dffd48111b33da49e6ea8e8002c62" },
    { mission: "crypto",  verifier: "1f787fbe53a165e08f5cfc7d6b6a1eeb482879fdfc4de3795ca38aa1c9729dab" },
    { mission: "admin",   verifier: "acd3d1488652abf1d5df15a57d637cd4f81e849383d43a390f3dac4200b381fe" },
    { mission: "admin",   verifier: "613dc1f66a9bf2ff448368264b986815be616f9a91e98f6f1f5c5620797e8196" },
  ],
};
