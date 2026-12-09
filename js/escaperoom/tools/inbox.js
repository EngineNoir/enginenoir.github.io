/*
 * inbox.js — a practice e-mail inbox for the phishing layer.
 *
 * Links never open. Hovering (or focusing / tapping) a link shows its real destination
 * in the status bar at the bottom, like a real browser does.
 * Edit EMAILS to change the messages; exactly one should be the phishing mail.
 */
(function () {
  const EMAILS = [
    {
      from: "Roosterbureau", address: "rooster@zcc-school.nl", time: "08:12",
      subject: { en: "Schedule change on Thursday", nl: "Roosterwijziging donderdag" },
      body: {
        en: "<p>Dear colleague,</p><p>Because of the Christmas gala, the last two lessons on Thursday are cancelled. You can find the new schedule on the usual page.</p>",
        nl: "<p>Beste collega,</p><p>Vanwege het kerstgala vervallen donderdag de laatste twee lesuren. Het nieuwe rooster vind je op de bekende pagina.</p>",
      },
      link: { text: "rooster.zcc-school.nl", href: "https://rooster.zcc-school.nl/" },
    },
    {
      from: "ICT Helpdesk", address: "helpdesk@zcc-schooI.nl", time: "09:47", unread: true,
      subject: { en: "URGENT: your account will be deleted!", nl: "DRINGEND: je account wordt verwijderd!" },
      body: {
        en: "<p>Dear user,</p><p>We detected <strong>suspicious activity</strong> on your account. If you do not confirm your password <strong>within 24 hours</strong>, your account and all your files will be <strong>permanently deleted</strong>.</p><p>Log in now to keep your account:</p>",
        nl: "<p>Beste gebruiker,</p><p>We hebben <strong>verdachte activiteit</strong> gezien op je account. Als je <strong>binnen 24 uur</strong> je wachtwoord niet bevestigt, worden je account en al je bestanden <strong>definitief verwijderd</strong>.</p><p>Log nu in om je account te behouden:</p>",
      },
      link: { text: "https://mijn.zcc-school.nl/login", href: "http://zcc-school.account-check.xyz/login", button: true },
    },
    {
      from: "Mediatheek", address: "mediatheek@zcc-school.nl", time: "11:30",
      subject: { en: "New books for the holidays", nl: "Nieuwe boeken voor de vakantie" },
      body: {
        en: "<p>Hi all,</p><p>Twenty new books have arrived, including three about programming and cybersecurity. Borrow them before the holidays!</p>",
        nl: "<p>Hoi allemaal,</p><p>Er zijn twintig nieuwe boeken binnengekomen, waaronder drie over programmeren en cybersecurity. Leen ze voor de vakantie!</p>",
      },
      link: { text: "mediatheek.zcc-school.nl/nieuw", href: "https://mediatheek.zcc-school.nl/nieuw" },
    },
    {
      from: "Leerlingenraad", address: "llr@zcc-school.nl", time: "13:05",
      subject: { en: "Tickets for the Christmas gala", nl: "Kaartjes voor het kerstgala" },
      body: {
        en: "<p>Hello!</p><p>Ticket sales for the Christmas gala start today at the reception desk. Tickets cost €5. See you there!</p>",
        nl: "<p>Hallo!</p><p>De kaartverkoop voor het kerstgala begint vandaag bij de receptie. Een kaartje kost €5. Tot dan!</p>",
      },
      link: { text: "zcc-school.nl/gala", href: "https://zcc-school.nl/gala" },
    },
  ];

  ER.registerTool("inbox", {
    render(container) {
      const L = ER.L;
      let open = 1;

      const draw = () => {
        const mail = EMAILS[open];
        container.innerHTML = `
          <div class="er-inbox">
            <div class="er-inbox-bar"><span>✉ ${L({ en: "Inbox", nl: "Inbox" })} · j.devries@zcc-school.nl</span></div>
            <div class="er-inbox-body">
              <ul class="er-inbox-list" role="list">
                ${EMAILS.map((m, i) => `
                  <li><button type="button" class="er-mail-item${i === open ? " is-open" : ""}${m.unread ? " is-unread" : ""}" data-mail="${i}" aria-pressed="${i === open}">
                    <span class="er-mail-from">${ER.escapeHtml(m.from)}</span><span class="er-mail-time">${m.time}</span>
                    <span class="er-mail-subject">${ER.escapeHtml(L(m.subject))}</span>
                  </button></li>`).join("")}
              </ul>
              <article class="er-mail">
                <h3 class="er-mail-title">${ER.escapeHtml(L(mail.subject))}</h3>
                <p class="er-mail-meta">${L({ en: "From", nl: "Van" })}: ${ER.escapeHtml(mail.from)} &lt;<code class="er-mail-address">${ER.escapeHtml(mail.address)}</code>&gt;</p>
                <div class="er-mail-text">${L(mail.body)}</div>
                <p><a class="er-mail-link${mail.link.button ? " is-button" : ""}" href="${mail.link.href}" data-href="${mail.link.href}">${ER.escapeHtml(mail.link.text)}</a></p>
              </article>
            </div>
            <div class="er-statusbar" aria-live="polite"><span data-status>${L({ en: "Hover over a link to see where it really goes.", nl: "Beweeg over een link om te zien waar hij echt heen gaat." })}</span></div>
          </div>`;

        container.querySelectorAll("[data-mail]").forEach((b) =>
          b.addEventListener("click", () => {
            open = Number(b.dataset.mail);
            EMAILS[open].unread = false;
            draw();
          })
        );

        const status = container.querySelector("[data-status]");
        const link = container.querySelector(".er-mail-link");
        const showHref = () => (status.innerHTML = `🔗 <code>${ER.escapeHtml(link.dataset.href)}</code>`);
        link.addEventListener("mouseenter", showHref);
        link.addEventListener("focus", showHref);
        link.addEventListener("click", (e) => {
          e.preventDefault();
          showHref();
          status.innerHTML += ` <span class="er-status-warn">${L({ en: "(practice inbox: links don't open. In real life: check BEFORE you click!)", nl: "(oefeninbox: links openen niet. In het echt: controleer VOORDAT je klikt!)" })}</span>`;
        });
      };
      draw();
    },
  });
})();
