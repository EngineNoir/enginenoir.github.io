/*
 * devtools-demo.js — animated "how to find it" clips for the CTF pages.
 *
 * Usage in HTML (any number per page):
 *
 *   <figure class="devtools-demo" data-feature="console"></figure>
 *   <script src="../../js/ctf/devtools-demo.js" defer></script>
 *
 * data-feature is one of: inspector, source, styles, console, storage, url
 *
 * The clip is a small animated mock-up of a browser. Students pick their
 * browser (Chrome, Firefox, Edge, Safari) with the toggle; the choice is
 * remembered and shared by every clip on the site. The clips follow the page
 * language (<html lang="nl"> gives Dutch captions).
 *
 * Parts:
 *   1. Text (captions in English + Dutch)
 *   2. Browser descriptions (menus, tab names, shortcuts)
 *   3. Scripts: which steps each feature shows
 *   4. Building the mock browser (HTML)
 *   5. The player (play / pause / steps)
 *   6. Start-up
 *
 * To add a feature: add a title + captions in TEXT, add a function to
 * FEATURES that returns the steps, and (if needed) a panel in buildPanel().
 */
(function () {
  "use strict";

  const lang = document.documentElement.lang === "nl" ? "nl" : "en";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STORAGE_KEY = "ctf_demo_browser";

  /* ===================== 1. Text ===================== */
  const TEXT = {
    en: {
      browser: "Browser",
      fieldGuide: "Field guide",
      shortcut: "Shortcut",
      play: "Play",
      pause: "Pause",
      restart: "Restart",
      prev: "Previous step",
      next: "Next step",
      step: (n) => `Step ${n}`,
      transcript: "Show all steps as text",
      titles: {
        inspector: "Opening the Inspector",
        source: "Viewing the page source",
        styles: "Finding the CSS",
        console: "Opening the Console",
        storage: "Finding your cookies",
        url: "Editing the URL",
      },
      openMenu: (icon) => `Open the browser menu: click ${icon} in the top-right corner.`,
      hover: (label) => `Move your mouse to “${label}”.`,
      clickDevtools: (label) => `Click “${label}”. The developer tools open at the bottom (or the side) of the window.`,
      safariMenu: "Safari hides its developer tools at first. Click “Safari” in the menu bar at the top of the screen.",
      safariSettings: "Choose “Settings…” (on older Macs: “Preferences…”).",
      safariTick: "Open “Advanced” and tick “Show features for web developers”. You only need to do this once.",
      safariDevelop: "Close the settings. A new “Develop” menu is now in the menu bar: open it.",
      safariInspector: "Choose “Show Web Inspector”.",
      safariSource: "Choose “Show Page Source”.",
      clickTab: (tab) => `Click the “${tab}” tab.`,
      inspectorExpand: "Click the ▸ triangles to unfold elements. Everything in the HTML is listed here, even things that are invisible on the page.",
      inspectorTip: "Tip: right-click anything on the page and choose “Inspect” to jump straight to it.",
      sourceClick: "Click the address bar.",
      sourceType: "Type view-source: in front of the address.",
      sourceEnter: "Press Enter. You now see the raw HTML of the page.",
      safariSourceDone: "The raw HTML of the page opens in the developer tools.",
      stylesPane: "Select an element. The “Styles” pane shows its CSS rules, with the file name on the right.",
      stylesEdit: "Click a value, type a new one and press Enter. The page changes immediately: only in your own browser, until you reload.",
      stylesLink: "Click the file name to open the whole stylesheet.",
      ffStyleEditor: (tab) => `Click the “${tab}” tab. On the left is a list of all the page's stylesheets.`,
      ffStyleSheet: "Click a stylesheet to read it.",
      ffStyleEdit: "Click in the code and change a value. The page changes immediately: only in your own browser, until you reload.",
      consoleButton: "Now press the button on the page.",
      consoleLog: "Whatever the script prints with console.log() appears in the Console.",
      storageCookies: "Unfold “Cookies” in the list on the left.",
      storageSite: "Click the website. Its cookies are shown in a table: a name and a value per cookie.",
      urlClick: "Click the address bar (or press the shortcut).",
      urlClickSafari: "Click the address bar. Safari only shows the full address after you click it.",
      urlType: "Change the last part of the address to the page you want to visit.",
      urlEnter: "Press Enter to go there.",
      page: { title: "What is JavaScript?", button: "Print Flag", newPage: "Page loaded" },
      settings: { title: "Advanced", option: "Show features for web developers" },
    },
    nl: {
      browser: "Browser",
      fieldGuide: "Handleiding",
      shortcut: "Sneltoets",
      play: "Afspelen",
      pause: "Pauzeren",
      restart: "Opnieuw",
      prev: "Vorige stap",
      next: "Volgende stap",
      step: (n) => `Stap ${n}`,
      transcript: "Toon alle stappen als tekst",
      titles: {
        inspector: "De Inspector openen",
        source: "De paginabron bekijken",
        styles: "De CSS vinden",
        console: "De Console openen",
        storage: "Je cookies vinden",
        url: "De URL aanpassen",
      },
      openMenu: (icon) => `Open het browsermenu: klik op ${icon} rechtsboven.`,
      hover: (label) => `Ga met je muis naar “${label}”.`,
      clickDevtools: (label) => `Klik op “${label}”. De ontwikkelaarstools openen onderaan (of aan de zijkant) van het venster.`,
      safariMenu: "Safari verbergt de ontwikkelaarstools eerst. Klik op “Safari” in de menubalk bovenaan het scherm.",
      safariSettings: "Kies “Instellingen…” (op oudere Macs: “Voorkeuren…”).",
      safariTick: "Open “Geavanceerd” en vink “Toon functies voor webontwikkelaars” aan. Dit hoef je maar één keer te doen.",
      safariDevelop: "Sluit de instellingen. Er staat nu een nieuw menu “Ontwikkel” in de menubalk: open het.",
      safariInspector: "Kies “Toon webinspecteur”.",
      safariSource: "Kies “Toon paginabron”.",
      clickTab: (tab) => `Klik op het tabblad “${tab}”.`,
      inspectorExpand: "Klik op de ▸ driehoekjes om elementen open te klappen. Alles uit de HTML staat hier, ook dingen die onzichtbaar zijn op de pagina.",
      inspectorTip: "Tip: klik met rechts op iets op de pagina en kies “Inspecteren” om er direct naartoe te gaan.",
      sourceClick: "Klik op de adresbalk.",
      sourceType: "Typ view-source: vóór het adres.",
      sourceEnter: "Druk op Enter. Je ziet nu de pure HTML van de pagina.",
      safariSourceDone: "De pure HTML van de pagina opent in de ontwikkelaarstools.",
      stylesPane: "Selecteer een element. Het paneel “Styles” toont de CSS-regels, met rechts de bestandsnaam.",
      stylesEdit: "Klik op een waarde, typ een nieuwe en druk op Enter. De pagina verandert meteen: alleen in je eigen browser, totdat je herlaadt.",
      stylesLink: "Klik op de bestandsnaam om de hele stylesheet te openen.",
      ffStyleEditor: (tab) => `Klik op het tabblad “${tab}”. Links staat een lijst met alle stylesheets van de pagina.`,
      ffStyleSheet: "Klik op een stylesheet om hem te lezen.",
      ffStyleEdit: "Klik in de code en verander een waarde. De pagina verandert meteen: alleen in je eigen browser, totdat je herlaadt.",
      consoleButton: "Druk nu op de knop op de pagina.",
      consoleLog: "Alles wat het script met console.log() print, verschijnt in de Console.",
      storageCookies: "Klap “Cookies” open in de lijst aan de linkerkant.",
      storageSite: "Klik op de website. De cookies staan in een tabel: per cookie een naam en een waarde.",
      urlClick: "Klik op de adresbalk (of gebruik de sneltoets).",
      urlClickSafari: "Klik op de adresbalk. Safari toont pas het volledige adres als je erop klikt.",
      urlType: "Verander het laatste deel van het adres in de pagina die je wilt bezoeken.",
      urlEnter: "Druk op Enter om erheen te gaan.",
      page: { title: "Wat is JavaScript?", button: "Print Vlag", newPage: "Pagina geladen" },
      settings: { title: "Geavanceerd", option: "Toon functies voor webontwikkelaars" },
    },
  }[lang];

  /* ===================== 2. Browser descriptions ===================== */
  // Menu labels follow the English versions of each browser; most school
  // computers use English or Dutch menus with the same structure.
  const BROWSERS = {
    chrome: {
      label: "Chrome",
      menuIcon: "⋮",
      mainMenu: ["New tab", "New window", "History", "Downloads", "Bookmarks", "MORE", "Settings"],
      moreLabel: "More tools",
      moreMenu: ["Save page as…", "Create shortcut…", "DEVTOOLS", "Task manager"],
      devtoolsLabel: "Developer tools",
      tabs: { elements: "Elements", console: "Console", sources: "Sources", network: "Network", storage: "Application" },
      shortcuts: {
        devtools: "F12 / Ctrl+Shift+I · Mac: ⌥⌘I",
        console: "Ctrl+Shift+J · Mac: ⌥⌘J",
        source: "Ctrl+U · Mac: ⌥⌘U",
        url: "Ctrl+L · Mac: ⌘L",
      },
    },
    firefox: {
      label: "Firefox",
      menuIcon: "≡",
      mainMenu: ["New tab", "New window", "Bookmarks", "History", "Downloads", "MORE", "Settings"],
      moreLabel: "More tools",
      moreMenu: ["Customize toolbar…", "DEVTOOLS", "Task Manager", "Browser Console"],
      devtoolsLabel: "Web Developer Tools",
      tabs: { elements: "Inspector", console: "Console", sources: "Debugger", network: "Network", styleEditor: "Style Editor", storage: "Storage" },
      shortcuts: {
        devtools: "F12 / Ctrl+Shift+I · Mac: ⌥⌘I",
        console: "Ctrl+Shift+K · Mac: ⌥⌘K",
        source: "Ctrl+U · Mac: ⌘U",
        styles: "Shift+F7 opens the Style Editor",
        url: "Ctrl+L · Mac: ⌘L",
      },
    },
    edge: {
      label: "Edge",
      menuIcon: "…",
      mainMenu: ["New tab", "New window", "Favorites", "History", "Downloads", "MORE", "Settings"],
      moreLabel: "More tools",
      moreMenu: ["Save page as", "Pin to taskbar", "DEVTOOLS", "Browser task manager"],
      devtoolsLabel: "Developer tools",
      tabs: { elements: "Elements", console: "Console", sources: "Sources", network: "Network", storage: "Application" },
      shortcuts: {
        devtools: "F12 / Ctrl+Shift+I · Mac: ⌥⌘I",
        console: "Ctrl+Shift+J · Mac: ⌥⌘J",
        source: "Ctrl+U · Mac: ⌥⌘U",
        url: "Ctrl+L · Mac: ⌘L",
      },
    },
    safari: {
      label: "Safari",
      menuIcon: null, // Safari uses the macOS menu bar instead
      tabs: { elements: "Elements", console: "Console", sources: "Sources", network: "Network", storage: "Storage" },
      shortcuts: {
        devtools: "⌥⌘I (after enabling the Develop menu)",
        console: "⌥⌘C",
        source: "⌥⌘U",
        url: "⌘L",
      },
    },
  };

  /* ===================== 3. Scripts ===================== */
  // A step is { caption, actions: [[type, ...args], ...] }.
  // Action types (see runAction):
  //   click id | point id | open menuId anchorId | close | show id | hide id
  //   add id class | tab key | type id text | key label | wait ms

  function openDevtoolsSteps(b, finalSafariItem = "inspect") {
    if (b.id === "safari") {
      return [
        ...enableSafariSteps(),
        {
          caption: finalSafariItem === "source" ? TEXT.safariSource : TEXT.safariInspector,
          actions: [["click", `os-item-${finalSafariItem}`], ["close"], ["show", "devtools"]],
        },
      ];
    }
    return [
      { caption: TEXT.openMenu(b.menuIcon), actions: [["click", "menu"], ["open", "main", "menu"]] },
      { caption: TEXT.hover(b.moreLabel), actions: [["point", "item-MORE"], ["open", "more", "item-MORE"]] },
      {
        caption: TEXT.clickDevtools(b.devtoolsLabel),
        actions: [["click", "item-DEVTOOLS"], ["close"], ["show", "devtools"]],
      },
    ];
  }

  function enableSafariSteps() {
    return [
      { caption: TEXT.safariMenu, actions: [["click", "os-safari"], ["open", "safari", "os-safari"]] },
      { caption: TEXT.safariSettings, actions: [["click", "os-item-settings"], ["close"], ["show", "settings"]] },
      {
        caption: TEXT.safariTick,
        actions: [["click", "dev-check"], ["add", "dev-check", "is-checked"], ["wait", 500]],
      },
      {
        caption: TEXT.safariDevelop,
        actions: [["hide", "settings"], ["show", "os-develop"], ["click", "os-develop"], ["open", "develop", "os-develop"]],
      },
    ];
  }

  const FEATURES = {
    inspector: (b) => [
      ...openDevtoolsSteps(b),
      { caption: TEXT.clickTab(b.tabs.elements), actions: [["click", "tab-elements"], ["tab", "elements"]] },
      { caption: TEXT.inspectorExpand, actions: [["click", "node-body"], ["add", "node-body", "is-open"]] },
      { caption: TEXT.inspectorTip, actions: [["point", "page-text"], ["add", "page-text", "is-highlighted"], ["add", "node-p", "is-selected"]] },
    ],

    source: (b) => {
      if (b.id === "safari") {
        return [...openDevtoolsSteps(b, "source"), { caption: TEXT.safariSourceDone, actions: [["tab", "sources"]] }];
      }
      return [
        { caption: TEXT.sourceClick, actions: [["click", "address"], ["add", "address", "is-focused"]] },
        { caption: TEXT.sourceType, actions: [["type-prefix", "url-text", "view-source:"]] },
        { caption: TEXT.sourceEnter, actions: [["key", "Enter"], ["show", "source-view"]] },
      ];
    },

    styles: (b) => {
      if (b.id === "firefox") {
        return [
          ...openDevtoolsSteps(b),
          { caption: TEXT.ffStyleEditor(b.tabs.styleEditor), actions: [["click", "tab-styleEditor"], ["tab", "styleEditor"]] },
          { caption: TEXT.ffStyleSheet, actions: [["click", "sheet-2"], ["add", "sheet-2", "is-selected"], ["show", "sheet-code"]] },
          {
            caption: TEXT.ffStyleEdit,
            actions: [["click", "sheet-value"], ["retype", "sheet-value", "#ff6b6b"], ["add", "page-text", "is-edited"]],
          },
        ];
      }
      return [
        ...openDevtoolsSteps(b),
        { caption: TEXT.clickTab(b.tabs.elements), actions: [["click", "tab-elements"], ["tab", "elements"]] },
        { caption: TEXT.stylesPane, actions: [["add", "node-body", "is-open"], ["click", "node-p"], ["add", "node-p", "is-selected"], ["show", "styles-pane"]] },
        {
          caption: TEXT.stylesEdit,
          actions: [["click", "style-value"], ["retype", "style-value", "#ff6b6b"], ["key", "Enter"], ["add", "page-text", "is-edited"]],
        },
        { caption: TEXT.stylesLink, actions: [["click", "style-link"], ["tab", "sources"]] },
      ];
    },

    console: (b) => [
      ...openDevtoolsSteps(b),
      { caption: TEXT.clickTab(b.tabs.console), actions: [["click", "tab-console"], ["tab", "console"]] },
      { caption: TEXT.consoleButton, actions: [["click", "page-button"]] },
      { caption: TEXT.consoleLog, actions: [["show", "log-line"]] },
    ],

    storage: (b) => [
      ...openDevtoolsSteps(b),
      { caption: TEXT.clickTab(b.tabs.storage), actions: [["click", "tab-storage"], ["tab", "storage"]] },
      { caption: TEXT.storageCookies, actions: [["click", "cookies-node"], ["add", "cookies-node", "is-open"]] },
      { caption: TEXT.storageSite, actions: [["click", "cookies-site"], ["add", "cookies-site", "is-selected"], ["show", "cookie-table"]] },
    ],

    url: (b) => [
      {
        caption: b.id === "safari" ? TEXT.urlClickSafari : TEXT.urlClick,
        actions: [["click", "address"], ["add", "address", "is-focused"]],
      },
      { caption: TEXT.urlType, actions: [["type-replace", "url-text", "other_page.html"]] },
      { caption: TEXT.urlEnter, actions: [["key", "Enter"], ["show", "page-loaded"]] },
    ],
  };

  function shortcutFor(b, feature) {
    const s = b.shortcuts;
    if (feature === "console") return s.console;
    if (feature === "source") return s.source;
    if (feature === "url") return s.url;
    if (feature === "styles" && s.styles) return s.styles;
    return s.devtools;
  }

  /* ===================== 4. Building the mock browser ===================== */

  // Fake address shown in the mock address bar, based on the current page.
  function mockAddress() {
    const parts = location.pathname.split("/").filter(Boolean);
    const file = parts.pop() || "index.html";
    const folder = parts.includes("ctf_nl") ? "ctf_nl" : "ctf";
    return {
      host: "enginenoir.github.io",
      path: `/${folder}/pages/`,
      file,
    };
  }

  // "What is CSS? · ZCC CTF" -> "What is CSS?"
  function pageTitle() {
    return document.title.split(" · ")[0];
  }

  function esc(text) {
    return String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  }

  function menuHtml(name, items, b) {
    const rows = items
      .map((item) => {
        if (item === "MORE") return `<li data-id="item-MORE" class="has-sub">${esc(b.moreLabel)}<span>›</span></li>`;
        if (item === "DEVTOOLS") return `<li data-id="item-DEVTOOLS">${esc(b.devtoolsLabel)}</li>`;
        return `<li>${esc(item)}</li>`;
      })
      .join("");
    return `<ul class="dd-menu" data-menu="${name}">${rows}</ul>`;
  }

  function buildPanel(feature, b) {
    const tabs = Object.entries(b.tabs)
      .map(([key, label]) => `<li data-id="tab-${key}" data-tab="${key}">${esc(label)}</li>`)
      .join("");

    const tag = (t) => `<span class="tok-tag">${t}</span>`;

    const elements = `
      <div class="dd-panel" data-panel="elements">
        <div class="dd-dom">
          <p>${tag("&lt;!DOCTYPE html&gt;")}</p>
          <p>${tag("&lt;html")} <span class="tok-attr">lang</span>=<span class="tok-val">"${lang}"</span>${tag("&gt;")}</p>
          <p class="i1">▸ ${tag("&lt;head&gt;")}…${tag("&lt;/head&gt;")}</p>
          <div class="i1 dd-node" data-id="node-body">
            <p><span class="dd-twisty">▸</span> ${tag("&lt;body&gt;")}</p>
            <div class="dd-children">
              <p class="i2">▸ ${tag("&lt;header&gt;")}…${tag("&lt;/header&gt;")}</p>
              <p class="i2">▸ ${tag("&lt;main&gt;")}…${tag("&lt;/main&gt;")}</p>
              <p class="i2" data-id="node-p">${tag("&lt;p&gt;")}…${tag("&lt;/p&gt;")}</p>
              <p class="i2">${tag("&lt;script")} <span class="tok-attr">src</span>=<span class="tok-val">"…"</span>${tag("&gt;&lt;/script&gt;")}</p>
            </div>
            <p class="dd-close">${tag("&lt;/body&gt;")}</p>
          </div>
        </div>
        <div class="dd-styles dd-hidden" data-id="styles-pane">
          <p class="dd-styles-title">Styles</p>
          <p>p { <a data-id="style-link">style.css:1</a></p>
          <p class="i1"><span class="tok-attr">color</span>: <span class="tok-val" data-id="style-value">#d3ddd8</span>;</p>
          <p class="i1"><span class="tok-attr">margin</span>: <span class="tok-val">0 0 1em</span>;</p>
          <p>}</p>
        </div>
      </div>`;

    const sources = `
      <div class="dd-panel" data-panel="sources">
        <div class="dd-file">
          <p class="dd-file-tab">${feature === "source" ? esc(mockAddress().file) : "style.css"}</p>
          ${
            feature === "source"
              ? `<p>1 ${tag("&lt;!DOCTYPE html&gt;")}</p><p>2 ${tag("&lt;html")} <span class="tok-attr">lang</span>=<span class="tok-val">"${lang}"</span>${tag("&gt;")}</p><p>3 ${tag("&lt;head&gt;")}…</p><p>4 ${tag("&lt;body&gt;")}</p><p>5 &nbsp;&nbsp;${tag("&lt;p&gt;")}…${tag("&lt;/p&gt;")}</p>`
              : `<p>1 <span class="tok-tag">body</span> {</p><p>2 &nbsp;&nbsp;<span class="tok-attr">background</span>: <span class="tok-val">#07090b</span>;</p><p>3 }</p><p>4 <span class="tok-comment">/* comments live here too */</span></p><p>5 <span class="tok-tag">p</span> { … }</p>`
          }
        </div>
      </div>`;

    const styleEditor = `
      <div class="dd-panel dd-split" data-panel="styleEditor">
        <ul class="dd-sidebar">
          <li>ctf.css</li>
          <li data-id="sheet-2">style.css</li>
          <li>fonts.css</li>
        </ul>
        <div class="dd-file dd-hidden" data-id="sheet-code">
          <p>1 <span class="tok-tag">body</span> {</p><p>2 &nbsp;&nbsp;<span class="tok-attr">background</span>: <span class="tok-val">#07090b</span>;</p><p>3 }</p><p>4 <span class="tok-comment">/* comments live here too */</span></p><p>5 <span class="tok-tag">p</span> { <span class="tok-attr">color</span>: <span class="tok-val" data-id="sheet-value">#d3ddd8</span>; }</p>
        </div>
      </div>`;

    const consolePanel = `
      <div class="dd-panel" data-panel="console">
        <div class="dd-console">
          <p class="dd-log dd-hidden" data-id="log-line"><span>zcc{•••••••••}</span><span class="dd-src">script.js:1</span></p>
          <p class="dd-prompt">›<span class="dd-caret"></span></p>
        </div>
      </div>`;

    const storageTree =
      b.id === "chrome" || b.id === "edge"
        ? ["Local storage", "Session storage", "IndexedDB", "COOKIES"]
        : b.id === "firefox"
        ? ["Cache Storage", "COOKIES", "Indexed DB", "Local Storage", "Session Storage"]
        : ["COOKIES", "Local Storage", "Session Storage"];

    const storage = `
      <div class="dd-panel dd-split" data-panel="storage">
        <ul class="dd-sidebar">
          ${storageTree
            .map((item) =>
              item === "COOKIES"
                ? `<li class="dd-node" data-id="cookies-node"><span class="dd-twisty">▸</span> Cookies
                     <ul class="dd-children"><li data-id="cookies-site">https://enginenoir.github.io</li></ul></li>`
                : `<li>${item}</li>`
            )
            .join("")}
        </ul>
        <table class="dd-table dd-hidden" data-id="cookie-table">
          <thead><tr><th>Name</th><th>Value</th><th>Path</th></tr></thead>
          <tbody>
            <tr><td>theme</td><td>dark</td><td>/</td></tr>
            <tr><td>visited</td><td>true</td><td>/</td></tr>
          </tbody>
        </table>
      </div>`;

    return `
      <div class="dd-devtools" data-id="devtools">
        <ul class="dd-dt-tabs">${tabs}</ul>
        ${elements}${sources}${styleEditor}${consolePanel}${storage}
      </div>`;
  }

  function buildStage(feature, b) {
    const addr = mockAddress();
    const isSafari = b.id === "safari";
    const fullUrl = `${addr.host}${addr.path}<span class="dd-url-file">${esc(addr.file)}</span>`;

    const osBar = isSafari
      ? `<div class="dd-osbar">
           <span></span>
           <span data-id="os-safari"><b>Safari</b></span><span>File</span><span>Edit</span><span>View</span>
           <span data-id="os-develop" class="dd-hidden">Develop</span><span>Window</span>
         </div>
         <ul class="dd-menu" data-menu="safari"><li>About Safari</li><li data-id="os-item-settings">Settings…</li><li>Clear History…</li><li>Quit Safari</li></ul>
         <ul class="dd-menu" data-menu="develop"><li data-id="os-item-inspect">Show Web Inspector</li><li data-id="os-item-source">Show Page Source</li><li>Responsive Design Mode</li></ul>
         <div class="dd-dialog dd-hidden" data-id="settings">
           <p class="dd-dialog-title">${esc(TEXT.settings.title)}</p>
           <p class="dd-check" data-id="dev-check"><span class="dd-box"></span>${esc(TEXT.settings.option)}</p>
         </div>`
      : "";

    const menus = isSafari ? "" : menuHtml("main", b.mainMenu, b) + menuHtml("more", b.moreMenu, b);

    return `
      ${osBar}
      <div class="dd-window">
        <div class="dd-tabstrip">
          ${isSafari ? `<span class="dd-lights"><i></i><i></i><i></i></span>` : ""}
          <span class="dd-tab">${esc(pageTitle())}</span>
          <span class="dd-plus">+</span>
          ${isSafari ? "" : `<span class="dd-winctl">–&nbsp;&nbsp;□&nbsp;&nbsp;×</span>`}
        </div>
        <div class="dd-toolbar">
          <span class="dd-navbtns">‹ › ↻</span>
          <div class="dd-address" data-id="address">
            <span class="dd-lock">⌂</span>
            <span class="dd-url" data-id="url-text">${isSafari && feature === "url" ? addr.host : fullUrl}</span>
            <span class="dd-url-full" hidden>${fullUrl}</span>
          </div>
          ${isSafari ? "" : `<span class="dd-menubtn" data-id="menu">${b.menuIcon}</span>`}
        </div>
        <div class="dd-body">
          <div class="dd-page">
            <p class="dd-page-title">${esc(pageTitle())}</p>
            <p class="dd-line" style="width: 82%"></p>
            <p class="dd-line" style="width: 90%" data-id="page-text"></p>
            <p class="dd-line" style="width: 64%"></p>
            ${feature === "console" ? `<span class="dd-page-button" data-id="page-button">${esc(TEXT.page.button)}</span>` : ""}
            <div class="dd-source-view dd-hidden" data-id="source-view">
              <p>${"&lt;!DOCTYPE html&gt;"}</p><p>&lt;html lang="${lang}"&gt;</p><p>&nbsp;&nbsp;&lt;head&gt;…&lt;/head&gt;</p><p>&nbsp;&nbsp;&lt;body&gt;</p><p>&nbsp;&nbsp;&nbsp;&nbsp;&lt;p&gt;…&lt;/p&gt;</p>
            </div>
            <div class="dd-loaded dd-hidden" data-id="page-loaded">${esc(TEXT.page.newPage)}: other_page.html</div>
          </div>
          ${feature === "url" || (feature === "source" && !isSafari) ? "" : buildPanel(feature, b)}
        </div>
      </div>
      ${menus}
      <div class="dd-key" data-id="keycap"></div>
      <svg class="dd-cursor" viewBox="0 0 16 24" aria-hidden="true"><path d="M1 1v19l5-5 3.5 7.5 3-1.5L9 13.5h7z" fill="#fff" stroke="#000" stroke-width="1.3"/></svg>`;
  }

  /* ===================== 5. The player ===================== */
  class Demo {
    constructor(root) {
      this.root = root;
      this.feature = root.dataset.feature;
      this.browserId = preferredBrowser();
      this.stepIndex = 0;
      this.playing = false;
      this.runId = 0;
      this.build();
    }

    get browser() {
      return { id: this.browserId, ...BROWSERS[this.browserId] };
    }

    build() {
      const uid = Math.random().toString(36).slice(2, 8);
      const tabs = Object.entries(BROWSERS)
        .map(
          ([id, b]) =>
            `<button type="button" role="tab" class="dd-browser" data-browser="${id}" id="dd-${uid}-${id}" aria-controls="dd-${uid}-screen">${b.label}</button>`
        )
        .join("");

      this.root.classList.add("dd");
      this.root.innerHTML = `
        <figcaption class="dd-head">
          <span class="dd-title"><span class="dd-rec" aria-hidden="true"></span>${TEXT.fieldGuide}: ${TEXT.titles[this.feature]}</span>
          <span class="dd-browsers" role="tablist" aria-label="${TEXT.browser}">${tabs}</span>
        </figcaption>
        <div class="dd-screen" role="tabpanel" id="dd-${uid}-screen">
          <div class="dd-stage" aria-hidden="true"></div>
        </div>
        <div class="dd-caption" aria-live="polite">
          <span class="dd-stepnum"></span>
          <p></p>
        </div>
        <div class="dd-controls">
          <button type="button" class="dd-btn" data-action="restart" aria-label="${TEXT.restart}" title="${TEXT.restart}">⟲</button>
          <button type="button" class="dd-btn" data-action="prev" aria-label="${TEXT.prev}" title="${TEXT.prev}">◀</button>
          <button type="button" class="dd-btn dd-play" data-action="play" aria-label="${TEXT.play}" title="${TEXT.play}">▶</button>
          <button type="button" class="dd-btn" data-action="next" aria-label="${TEXT.next}" title="${TEXT.next}">▶|</button>
          <ol class="dd-progress"></ol>
          <span class="dd-shortcut"></span>
        </div>
        <details class="dd-transcript">
          <summary>${TEXT.transcript}</summary>
          <ol></ol>
        </details>`;

      this.stage = this.root.querySelector(".dd-stage");
      this.captionText = this.root.querySelector(".dd-caption p");
      this.stepNum = this.root.querySelector(".dd-stepnum");
      this.progressEl = this.root.querySelector(".dd-progress");
      this.playBtn = this.root.querySelector(".dd-play");

      this.root.querySelectorAll(".dd-browser").forEach((btn) =>
        btn.addEventListener("click", () => setBrowserEverywhere(btn.dataset.browser))
      );
      this.root.querySelector(".dd-browsers").addEventListener("keydown", (e) => this.onTabKey(e));
      this.root.querySelector(".dd-controls").addEventListener("click", (e) => {
        const btn = e.target.closest("[data-action]");
        if (btn) this[btn.dataset.action]();
      });

      this.setBrowser(this.browserId);
    }

    onTabKey(event) {
      const ids = Object.keys(BROWSERS);
      const i = ids.indexOf(this.browserId);
      let next = null;
      if (event.key === "ArrowRight") next = ids[(i + 1) % ids.length];
      if (event.key === "ArrowLeft") next = ids[(i - 1 + ids.length) % ids.length];
      if (!next) return;
      event.preventDefault();
      setBrowserEverywhere(next);
      this.root.querySelector(`[data-browser="${next}"]`).focus();
    }

    setBrowser(id) {
      this.browserId = id;
      this.steps = FEATURES[this.feature](this.browser);

      this.root.querySelectorAll(".dd-browser").forEach((btn) => {
        const selected = btn.dataset.browser === id;
        btn.setAttribute("aria-selected", String(selected));
        btn.tabIndex = selected ? 0 : -1;
      });
      this.root.querySelector(".dd-screen").setAttribute("aria-labelledby", this.root.querySelector(`[data-browser="${id}"]`).id);
      this.root.querySelector(".dd-shortcut").innerHTML =
        `<span>${TEXT.shortcut}:</span> ${esc(shortcutFor(this.browser, this.feature))}`;

      this.progressEl.innerHTML = this.steps
        .map((_, i) => `<li><button type="button" aria-label="${TEXT.step(i + 1)}" data-step="${i}"></button></li>`)
        .join("");
      this.progressEl.querySelectorAll("button").forEach((btn) =>
        btn.addEventListener("click", () => this.goTo(Number(btn.dataset.step), false))
      );

      this.root.querySelector(".dd-transcript ol").innerHTML = this.steps
        .map((s) => `<li>${esc(s.caption)}</li>`)
        .join("");

      this.goTo(0, false);
    }

    /* --- player controls --- */
    play() {
      if (this.playing) return this.pause();
      if (this.stepIndex >= this.steps.length - 1 && this.finished) this.goTo(0, false);
      this.playing = true;
      this.updateButtons();
      this.loop();
    }

    pause() {
      this.playing = false;
      this.runId += 1; // stop animations in progress
      this.goTo(this.stepIndex, false);
    }

    restart() {
      this.playing = false;
      this.goTo(0, false);
      this.play();
    }

    prev() {
      this.playing = false;
      this.goTo(Math.max(0, this.stepIndex - 1), false);
    }

    next() {
      this.playing = false;
      this.goTo(Math.min(this.steps.length - 1, this.stepIndex + 1), false);
    }

    /** Shows step `index`: earlier steps are applied instantly. */
    goTo(index, animate) {
      this.runId += 1;
      this.stepIndex = index;
      this.finished = false;
      this.stage.dataset.browser = this.browserId;
      this.stage.innerHTML = buildStage(this.feature, this.browser);
      this.cursor = this.stage.querySelector(".dd-cursor");
      this.cursor.style.left = "55%";
      this.cursor.style.top = "60%";

      for (let i = 0; i < index; i++) this.applyStepInstantly(this.steps[i]);
      this.showCaption(index);
      if (!animate) {
        this.applyStepInstantly(this.steps[index]);
        this.finished = index === this.steps.length - 1;
      }
      this.updateButtons();
    }

    applyStepInstantly(step) {
      for (const action of step.actions) this.runAction(action, false);
    }

    showCaption(index) {
      this.stepNum.textContent = `${index + 1}/${this.steps.length}`;
      this.captionText.textContent = this.steps[index].caption;
      this.progressEl.querySelectorAll("li").forEach((li, i) => {
        li.classList.toggle("is-done", i < index);
        li.classList.toggle("is-current", i === index);
      });
    }

    updateButtons() {
      this.playBtn.textContent = this.playing ? "❚❚" : "▶";
      const label = this.playing ? TEXT.pause : TEXT.play;
      this.playBtn.setAttribute("aria-label", label);
      this.playBtn.title = label;
      this.root.classList.toggle("is-playing", this.playing);
    }

    async loop() {
      const myRun = this.runId + 1;
      // Start from a clean stage at the current step, then animate onwards.
      this.goTo(this.stepIndex, true);
      if (this.runId !== myRun) return;
      try {
        for (let i = this.stepIndex; i < this.steps.length; i++) {
          this.stepIndex = i;
          this.showCaption(i);
          await this.sleep(600, myRun);
          for (const action of this.steps[i].actions) await this.runAction(action, true, myRun);
          await this.sleep(i === this.steps.length - 1 ? 400 : 1700, myRun);
        }
        this.finished = true;
        this.playing = false;
        this.updateButtons();
      } catch (cancelled) {
        /* another control was used: nothing to do */
      }
    }

    sleep(ms, run) {
      return new Promise((resolve, reject) =>
        setTimeout(() => (this.runId === run ? resolve() : reject("cancelled")), ms)
      );
    }

    find(id) {
      return this.stage.querySelector(`[data-id="${id}"]`);
    }

    /** Runs one action. With animate=false it only applies the end state. */
    async runAction([type, ...args], animate, run) {
      const el = args[0] ? this.find(args[0]) : null;

      switch (type) {
        case "point":
        case "click": {
          if (!el) return;
          this.moveCursorTo(el);
          if (!animate) return;
          await this.sleep(750, run);
          if (type === "click") {
            el.classList.add("is-pressed");
            this.cursor.classList.add("is-clicking");
            await this.sleep(250, run);
            el.classList.remove("is-pressed");
            this.cursor.classList.remove("is-clicking");
          }
          return;
        }
        case "open": {
          const menu = this.stage.querySelector(`[data-menu="${args[0]}"]`);
          const anchor = this.find(args[1]);
          if (!menu || !anchor) return;
          this.placeMenu(menu, anchor, args[0] === "more");
          menu.classList.add("is-open");
          if (animate) await this.sleep(300, run);
          return;
        }
        case "close":
          this.stage.querySelectorAll(".dd-menu.is-open").forEach((m) => m.classList.remove("is-open"));
          return;
        case "show":
          if (el) el.classList.remove("dd-hidden"), el.classList.add("is-visible");
          if (animate) await this.sleep(350, run);
          return;
        case "hide":
          if (el) el.classList.add("dd-hidden"), el.classList.remove("is-visible");
          return;
        case "add":
          if (el) el.classList.add(args[1]);
          return;
        case "tab": {
          this.stage.querySelectorAll("[data-tab]").forEach((t) => t.classList.toggle("is-active", t.dataset.tab === args[0]));
          this.stage.querySelectorAll("[data-panel]").forEach((p) => p.classList.toggle("is-active", p.dataset.panel === args[0]));
          return;
        }
        case "type-prefix":
        case "type-replace":
          return this.typeInAddress(type, el, args[1], animate, run);
        case "key": {
          const key = this.find("keycap");
          key.textContent = args[0];
          key.classList.add("is-visible");
          if (animate) {
            await this.sleep(700, run);
            key.classList.remove("is-visible");
          } else {
            key.classList.remove("is-visible");
          }
          return;
        }
        case "wait":
          if (animate) await this.sleep(args[0], run);
          return;
        case "retype":
          return this.retype(el, args[1], animate, run);
      }
    }

    /** Replaces an element's text as if someone deleted it and typed a new value. */
    async retype(el, text, animate, run) {
      if (!el) return;
      el.classList.add("is-editing");
      if (animate) {
        while (el.textContent.length) {
          el.textContent = el.textContent.slice(0, -1);
          await this.sleep(60, run);
        }
        for (let i = 1; i <= text.length; i++) {
          el.textContent = text.slice(0, i);
          await this.sleep(90, run);
        }
        await this.sleep(300, run);
      }
      el.textContent = text;
      el.classList.remove("is-editing");
      el.classList.add("is-edited");
    }

    async typeInAddress(mode, el, text, animate, run) {
      if (!el) return;
      // Safari shows the full address once the bar is clicked.
      const full = this.stage.querySelector(".dd-url-full");
      if (full && el.textContent !== full.textContent) el.innerHTML = full.innerHTML;

      if (mode === "type-prefix") {
        const prefix = document.createElement("span");
        prefix.className = "dd-typed";
        el.prepend(prefix);
        for (let i = 1; i <= text.length; i++) {
          prefix.textContent = text.slice(0, i);
          if (animate) await this.sleep(70, run);
        }
        if (!animate) prefix.textContent = text;
        return;
      }

      // type-replace: delete the file name, then type the new one
      const file = el.querySelector(".dd-url-file");
      if (!file) return;
      if (animate) {
        while (file.textContent.length) {
          file.textContent = file.textContent.slice(0, -1);
          await this.sleep(45, run);
        }
        file.classList.add("dd-typed");
        for (let i = 1; i <= text.length; i++) {
          file.textContent = text.slice(0, i);
          await this.sleep(75, run);
        }
      } else {
        file.classList.add("dd-typed");
        file.textContent = text;
      }
    }

    /** Positions the cursor over the centre of an element (in % of the stage). */
    moveCursorTo(el) {
      const stageBox = this.stage.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      if (!stageBox.width) return;
      const x = ((box.left + Math.min(box.width / 2, 40) - stageBox.left) / stageBox.width) * 100;
      const y = ((box.top + box.height / 2 - stageBox.top) / stageBox.height) * 100;
      this.cursor.style.left = x + "%";
      this.cursor.style.top = y + "%";
    }

    /** Places a menu under its anchor (or beside it, for a submenu). */
    placeMenu(menu, anchor, beside) {
      const stageBox = this.stage.getBoundingClientRect();
      const box = anchor.getBoundingClientRect();
      menu.style.top = ((beside ? box.top - 4 : box.bottom) - stageBox.top) / stageBox.height * 100 + "%";
      if (beside) {
        // open to the left of the parent menu
        const parent = anchor.closest(".dd-menu").getBoundingClientRect();
        menu.style.right = ((stageBox.right - parent.left) / stageBox.width) * 100 + "%";
        menu.style.left = "auto";
      } else if (box.left - stageBox.left > stageBox.width / 2) {
        menu.style.right = ((stageBox.right - box.right) / stageBox.width) * 100 + "%";
        menu.style.left = "auto";
      } else {
        menu.style.left = ((box.left - stageBox.left) / stageBox.width) * 100 + "%";
        menu.style.right = "auto";
      }
    }
  }

  /* ===================== 6. Start-up ===================== */
  const demos = [];

  function detectBrowser() {
    const ua = navigator.userAgent;
    if (/Edg\//.test(ua)) return "edge";
    if (/Firefox\//.test(ua)) return "firefox";
    if (/Safari\//.test(ua) && !/Chrome\/|Chromium\//.test(ua)) return "safari";
    return "chrome";
  }

  function preferredBrowser() {
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      /* storage blocked: fall back to detection */
    }
    return BROWSERS[saved] ? saved : detectBrowser();
  }

  function setBrowserEverywhere(id) {
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch (e) {
      /* ignore */
    }
    demos.forEach((demo) => {
      demo.playing = false;
      demo.setBrowser(id);
    });
  }

  document.querySelectorAll(".devtools-demo[data-feature]").forEach((root) => {
    if (!FEATURES[root.dataset.feature]) return;
    demos.push(new Demo(root));
  });

  // Play each clip once when it scrolls into view (not with reduced motion).
  if (!reduceMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const demo = demos.find((d) => d.root === entry.target);
          observer.unobserve(entry.target);
          if (demo && !demo.playing) demo.play();
        });
      },
      { threshold: 0.6 }
    );
    demos.forEach((d) => observer.observe(d.root));
  }
})();
