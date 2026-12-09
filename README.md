# enginenoir.github.io

The repository for a personal blog, plus a small web CTF for students (English + Dutch).

## Structure

```
index.html                 home page
misc/videos.html           video recommendations
content/content_template.html   template for new pages on the main site
content/web/, content/no_secrets_here.html   separate projects (unchanged)

css/site.css               look of the main site (home, videos, template)
css/ctf/ctf.css            "terminal" look shared by every CTF page
css/ctf/devtools-demo.css  the animated browser clips
css/style_flag(_nl).css    challenge stylesheet of the "What is CSS?" page (contains a flag!)

ctf/flag_submit.html       mission control (English)  ── flags are submitted here
ctf/pages/*.html           English challenge pages
ctf_nl/flag_submit_nl.html mission control (Dutch)
ctf_nl/pages/*.html        Dutch challenge pages
ctf/wordlists/, ctf_nl/wordlists/   short default-login wordlists linked from the admin page

js/ctf/flag-data.js        missions, hints and flag verifiers (no plaintext flags)
js/ctf/progress.js         checks flags, saves progress in a cookie
js/ctf/mission-control.js  terminal, mission cards, toasts on the submission page
js/ctf/hud.js              "x/13 flags" counter in the top bar of challenge pages
js/ctf/devtools-demo.js    animated "where do I find it?" clips with browser toggle
js/ctf/challenges/*.js     the (deliberately obfuscated) challenge scripts

images/ctf                 CTF emblem (SVG); favicon.svg is the main-site icon
                           (after changing favicon.svg, raise ?v=2 in the icon links so browsers reload it)
tools/hash-flags.js        generates verifiers for new flags
```

## How flags are checked and saved

`flag-data.js` never contains the flags. For every flag it stores a verifier:

```
key      = first 32 hex chars of SHA-256(salt + "|" + flag in lowercase)
verifier = SHA-256(key)
```

A submitted flag is correct when `SHA-256(key)` matches a verifier. The cookie
`ctf_progress` only stores the keys of found flags. Because SHA-256 is one-way,
the flags cannot be recovered from the cookie, and copying verifiers from the
JavaScript into the cookie does not work either (every key is re-checked on load).
Progress is shared between the English and Dutch versions.

Hashing uses the browser's Web Crypto API, which needs `https://` or `localhost`.
To test locally, run a small web server from the repository root, for example:

```bash
python3 -m http.server 8000
```

and open http://localhost:8000/ctf/flag_submit.html

## Adding or changing a flag

1. Put the flag in its challenge page or script.
2. Generate its verifier: `node tools/hash-flags.js "zcc{my_new_flag}"`
3. Add `{ mission: "...", verifier: "..." }` to `flags` in `js/ctf/flag-data.js`
   (and a mission to `missions` if it belongs to a new page).
4. Update the "13 flags" text on both submission pages if the total changed.

## Adding a browser clip to a page

Add the stylesheet `css/ctf/devtools-demo.css`, the script `js/ctf/devtools-demo.js`
and an element like:

```html
<figure class="devtools-demo" data-feature="console"></figure>
```

Features: `inspector`, `source`, `styles`, `console`, `storage`, `url`.
Captions (English + Dutch), menus and tab names per browser are at the top of
`devtools-demo.js`.
