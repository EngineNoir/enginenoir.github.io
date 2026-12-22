/*
 * invite.js: the small interactions of the wedding invitation (wedding_invite.html).
 *
 *   - the sealed envelope: a tap, Enter or Space opens the invitation
 *   - the countdown to the day
 *   - "Copy link" next to the RSVP link
 *   - a smooth open and close for the schedule (it also works without this file)
 *
 * Without JavaScript the page simply shows the invitation, already open.
 */

// Runs at once, before the page is drawn: the CSS shows the envelope only on pages marked "js".
document.documentElement.classList.add("js");

(function () {
  const WEDDING = new Date(2027, 6, 22); // 22 July 2027, local time (months count from 0)
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------ the envelope */
  function setupSeal() {
    const screen = document.getElementById("seal-screen");
    const seal = document.getElementById("seal");
    const invite = document.getElementById("invite");
    if (!screen || !seal || !invite) return;

    // A link to the page that ends in #open skips the envelope.
    if (location.hash === "#open") return reveal(true);
    seal.focus({ preventScroll: true });

    function reveal(instant) {
      document.documentElement.classList.add("is-open");
      seal.setAttribute("aria-expanded", "true");
      const done = () => {
        screen.hidden = true;
        invite.focus({ preventScroll: true });
      };
      if (instant || reduceMotion) done();
      else setTimeout(done, 900); // the length of the opening animation in invite.css
    }
    seal.addEventListener("click", () => reveal(false));
  }

  /* ------------------------------------------------------------ countdown */
  function setupCountdown() {
    const el = document.getElementById("countdown");
    if (!el) return;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.round((WEDDING - today) / 86400000);
    if (days > 1) el.textContent = `${days} days to go`;
    else if (days === 1) el.textContent = "Tomorrow!";
    else if (days === 0) el.textContent = "Today is the day";
    else el.textContent = "Thank you for celebrating with us";
  }

  /* ------------------------------------------------------------ copy the RSVP link */
  function setupCopy() {
    const btn = document.getElementById("copy-link");
    if (!btn || !navigator.clipboard) return;
    btn.hidden = false;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.link);
        btn.textContent = "Copied";
      } catch (e) {
        btn.textContent = "Copy failed";
      }
      setTimeout(() => (btn.textContent = "Copy link"), 1800);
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
      details.classList.toggle("is-opening", !closing);
      anim.onfinish = () => {
        if (closing) details.open = false;
        details.classList.remove("is-opening");
        busy = false;
      };
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    setupSeal();
    setupCountdown();
    setupCopy();
    setupSchedule();
  });
})();
