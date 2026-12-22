/*
 * invite.js: the small interactions of the wedding invitation (wedding_invite.html).
 *
 *   - the language: Dutch by default, English with the toggle (or a link ending in ?lang=en)
 *   - the opening screen: a tap, Enter or Space opens the invitation; its hint switches
 *     between Dutch and English by itself
 *   - the countdown to the day
 *   - "Copy link" next to the RSVP link
 *   - a smooth open and close for the schedule (it also works without this file)
 *
 * Without JavaScript the page simply shows the invitation in Dutch, already open.
 */

// Runs at once, before the page is drawn: the CSS shows the opening screen only on pages marked "js".
document.documentElement.classList.add("js");

(function () {
  const WEDDING = new Date(2027, 6, 22); // 22 July 2027, local time (months count from 0)
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  /* Texts that are not in the page itself: attributes, the title and the countdown. */
  const TEXT = {
    nl: {
      title: "Aimée & Matt · 22 juli 2027",
      open: "Open de uitnodiging",
      qr: "QR-code naar het RSVP-formulier",
      photo: "Aimée en Matt op het strand, lachend, met de verlovingsring",
      days: (n) => `nog ${n} dagen`,
      tomorrow: "Morgen is het zover!",
      today: "Vandaag is het zover",
      after: "Bedankt dat je erbij was",
    },
    en: {
      title: "Aimée & Matt · 22 July 2027",
      open: "Open the invitation",
      qr: "QR code that opens the RSVP form",
      photo: "Aimée and Matt on the beach, laughing, showing the engagement ring",
      days: (n) => `${n} days to go`,
      tomorrow: "Tomorrow!",
      today: "Today is the day",
      after: "Thank you for celebrating with us",
    },
  };

  /* ------------------------------------------------------------ language */
  // Set early, so the right language is drawn at once. ?lang=en in the address chooses English.
  let lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "nl";
  root.dataset.lang = lang;
  root.lang = lang;

  function setLang(next) {
    lang = next === "en" ? "en" : "nl";
    root.dataset.lang = lang;
    root.lang = lang;
    const t = TEXT[lang];
    document.title = t.title;
    document.querySelectorAll("[data-set-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setLang === lang)));
    const orb = document.getElementById("orb");
    if (orb) orb.setAttribute("aria-label", t.open);
    const qr = document.querySelector(".qr");
    if (qr) qr.alt = t.qr;
    const photo = document.querySelector(".photo-img");
    if (photo) photo.alt = t.photo;
    updateCountdown();
    // Keep the choice in the address, so a shared link opens in the same language.
    const url = new URL(location.href);
    if (lang === "en") url.searchParams.set("lang", "en");
    else url.searchParams.delete("lang");
    history.replaceState(null, "", url);
  }

  function setupLang() {
    const toggle = document.querySelector(".lang-toggle");
    if (!toggle) return;
    toggle.hidden = false;
    toggle.addEventListener("click", (e) => {
      const b = e.target.closest("[data-set-lang]");
      if (b) setLang(b.dataset.setLang);
    });
    setLang(lang);
  }

  /* ------------------------------------------------------------ opening screen */
  function setupIntro() {
    const intro = document.getElementById("intro");
    const orb = document.getElementById("orb");
    const invite = document.getElementById("invite");
    if (!intro || !orb || !invite) return;

    // The hint under the button: "Tik om te openen" and "Tap to open", one after the other.
    const words = intro.querySelectorAll(".hint-word");
    let shown = 0;
    const timer = reduceMotion
      ? null
      : setInterval(() => {
          words[shown].classList.remove("is-shown");
          shown = (shown + 1) % words.length;
          words[shown].classList.add("is-shown");
        }, 2600);
    if (reduceMotion) words.forEach((w) => w.classList.add("is-shown"));

    function reveal(instant) {
      clearInterval(timer);
      root.classList.add("is-open");
      orb.setAttribute("aria-expanded", "true");
      const done = () => {
        intro.hidden = true;
        invite.focus({ preventScroll: true });
      };
      if (instant || reduceMotion) done();
      else setTimeout(done, 900); // the length of the opening animation in invite.css
    }

    // A link to the page that ends in #open skips the opening screen.
    if (location.hash === "#open") return reveal(true);
    orb.focus({ preventScroll: true });
    orb.addEventListener("click", () => reveal(false));
  }

  /* ------------------------------------------------------------ countdown */
  function updateCountdown() {
    const el = document.getElementById("countdown");
    if (!el) return;
    const t = TEXT[lang];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.round((WEDDING - today) / 86400000);
    el.textContent = days > 1 ? t.days(days) : days === 1 ? t.tomorrow : days === 0 ? t.today : t.after;
  }

  /* ------------------------------------------------------------ copy the RSVP link */
  function setupCopy() {
    const btn = document.getElementById("copy-link");
    if (!btn || !navigator.clipboard) return;
    const label = btn.querySelector(".copy-label");
    const doneLabel = btn.querySelector(".copy-done");
    btn.hidden = false;
    let timer = null;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.link);
      } catch (e) {
        return;
      }
      label.hidden = true;
      doneLabel.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        label.hidden = false;
        doneLabel.hidden = true;
      }, 1800);
    });
  }

  /* ------------------------------------------------------------ smooth schedule */
  // <details> opens and closes at once; this animates its height instead.
  function setupSchedule() {
    const details = document.getElementById("schedule");
    if (!details || reduceMotion) return;
    const summary = details.querySelector("summary");
    const body = details.querySelector(".schedule-list");
    let busy = false;

    summary.addEventListener("click", (e) => {
      e.preventDefault();
      if (busy) return;
      busy = true;
      const closing = details.open;
      if (!closing) details.open = true;
      const full = body.scrollHeight;
      const anim = body.animate(
        [
          { height: closing ? full + "px" : "0px", opacity: closing ? 1 : 0 },
          { height: closing ? "0px" : full + "px", opacity: closing ? 0 : 1 },
        ],
        { duration: 380, easing: "cubic-bezier(.2,.7,.2,1)" }
      );
      anim.onfinish = () => {
        if (closing) details.open = false;
        busy = false;
      };
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    setupLang();
    setupIntro();
    updateCountdown();
    setupCopy();
    setupSchedule();
  });
})();
