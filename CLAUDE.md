# Game Knights website v1

Single-page landing hub for Game Knights, a Bloomington board game night crew. Hook: "Game Valiantly." Feel: knights of the round table, but everyone is welcome at the table. Adults and teens, not a kids' brand.

## Stack
- Plain HTML, CSS and JavaScript. No build step, no framework. Open `index.html` through any static server.
- Content lives in `data/*.json`. Change content there, not in the HTML.
- PWA-ready: `manifest.webmanifest`, `sw.js` (offline cache), `icons/icon.svg`. The service worker is network first for pages, code and data, so edits show up on the next load; fonts and icons are cache first. Bump `VERSION` in `sw.js` when you change the precached file list.
- Hosting: GitHub Pages, published from `main` (repo root). `.nojekyll` makes Pages serve files as-is. Paths are relative, so the site works under `/game-knights/`.

## Files
- `index.html`: page skeleton and fixed copy (hero, reservations, about, footer).
- `css/site.css`: all styles. Brand tokens are the CSS variables at the top.
- `js/app.js`: renders the round table menu, events, game cards, video reviews, game detail dialog and socials from the data files.
- `data/site.json`: name, hook, tagline, socials, `calendarUrl` (leave empty to hide the Full calendar button).
- `data/events.json`: upcoming nights. `kind` is `games` (board game nights, Wednesdays at Sinkhole) or `magic` (Casual Commander, off-week Tuesdays at Heartwork Brewing, styled gold). `title` shows on the card and in invites. ISO dates with the -05:00 offset (America/New_York; use -04:00 after the second Sunday in March). `end` is required for calendar invites; optional `until` (e.g. "close") replaces the card's "Starts at" line. Past events hide themselves.
- `data/games.json`: one object per game. `id` is the URL slug (`#game-<id>`), `instagram` is the post link, `youtube` is the video link (any YouTube URL; it embeds through youtube-nocookie).

## Sections
1. Hero with the round table menu: a top-down table, eight shield seats, each a link. Seats are defined in the `seats` array in `js/app.js`.
2. Next game nights. Each event has Add to calendar buttons: Google, Outlook (outlook.live.com) and Apple / other (.ics download). Built in `js/app.js` (`googleLink`, `outlookLink`, `icsLink`). Invites carry only title, time and place, no description. The Google and Outlook link formats are undocumented, so times go out in UTC and event titles should avoid "&". Optional Full calendar link.
3. The shelf: game cards. Tapping one opens its detail view with our take, the Instagram post and the video review.
4. Video reviews: lists games that have a `youtube` link, or a coming-soon panel.
5. Reservations: coming soon.
6. About and the code of the table.
7. Contact/footer with socials.

## Brand (working direction, not final)
- Colours: crimson `#9e1b2c`, deep crimson `#6e0f1c`, gold `#e8b931`, oak `#7a4a24`, dark oak `#3b1a0c`.
- Type: Cinzel 700 for headings, Nunito 400/800 for body. Self-hosted in `fonts/` (Fontsource 5.3.0, latin and latin-ext subsets, OFL licences included), declared in `css/fonts.css`. The latin files are precached by `sw.js`.
- Logo: placeholder shield with a gold knight chess piece (`icons/icon.svg`). Add 192 and 512 px PNG icons to the manifest when the real logo exists.
- Voice: dry, casual, self-aware, specific. Short sentences. No em dashes. No brand-speak.
