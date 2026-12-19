{
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const TZ = 'America/New_York';
  const load = p => fetch(p).then(r => { if (!r.ok) throw new Error(p); return r.json(); });

  // Seats around the round table. Edit labels and targets here.
  const seats = [
    { label: 'Next night', href: '#events', sigil: 'die' },
    { label: 'The shelf', href: '#games', sigil: 'meeple' },
    { label: 'Reviews', href: '#reviews', sigil: 'play' },
    { label: 'Reserve', href: '#reserve', sigil: 'die' },
    { label: 'Discord', social: 'Discord', sigil: 'meeple' },
    { label: 'Instagram', social: 'Instagram', sigil: 'play' },
    { label: 'About', href: '#about', sigil: 'die' },
    { label: 'Contact', href: '#contact', sigil: 'meeple' }
  ];
  const MEEPLE = 'M50 0c-12 0-20 9-20 20 0 8 4 14 10 17L12 45C4 48 0 53 0 59c0 5 4 8 10 8h18l-8 30h20l10-18 10 18h20l-8-30h18c6 0 10-3 10-8 0-6-4-11-12-14L60 37c6-3 10-9 10-17 0-11-8-20-20-20z';
  const sigil = (k, ink) => k === 'meeple'
    ? `<path transform="translate(-13 -24) scale(.26)" fill="${ink}" d="${MEEPLE}"/>`
    : k === 'play' ? `<path d="M-8 -20 L12 -8 L-8 4z" fill="${ink}"/>`
    : `<circle cx="-9" cy="-17" r="4.5" fill="${ink}"/><circle cx="0" cy="-8" r="4.5" fill="${ink}"/><circle cx="9" cy="1" r="4.5" fill="${ink}"/>`;

  function drawTable(site) {
    const cx = 300, cy = 300;
    const knight = 'M262 330h80v-14h-10c0-21-5-34-15-48l22 6c6 2 11-3 9-10-9-25-29-43-56-46l-6-13-8 16c-14 9-22 25-22 45 0 17 6 34 13 50h-7z';
    let out = `<circle cx="${cx}" cy="${cy + 8}" r="232" fill="#6e0f1c"/>
      <circle cx="${cx}" cy="${cy}" r="222" fill="#7a4a24" stroke="#3b1a0c" stroke-width="5"/>
      <circle cx="${cx}" cy="${cy}" r="196" fill="none" stroke="#5e3517" stroke-width="3"/>
      <circle cx="${cx}" cy="${cy}" r="92" fill="#9e1b2c" stroke="#3b1a0c" stroke-width="4"/>
      <circle cx="${cx}" cy="${cy}" r="80" fill="none" stroke="#e8b931" stroke-width="2" stroke-dasharray="4 6"/>
      <path transform="translate(0 -38)" fill="#e8b931" stroke="#3b1a0c" stroke-width="4" d="${knight}"/>
      <text x="${cx}" y="${cy + 34}" text-anchor="middle" style="font:700 11.5px Cinzel,Georgia,serif;fill:#fff">GAME VALIANTLY</text>`;
    seats.forEach((s, i) => {
      const a = (i * 45 - 90) * Math.PI / 180;
      const sx = cx + 252 * Math.cos(a), sy = cy + 252 * Math.sin(a);
      const lx = cx + 148 * Math.cos(a), ly = cy + 148 * Math.sin(a) + 7;
      const gold = i % 2 === 1;
      const fill = gold ? '#e8b931' : '#ffffff', ink = gold ? '#3b1a0c' : '#9e1b2c';
      const soc = s.social && site.socials.find(x => x.name === s.social);
      const href = soc ? soc.url : s.href;
      const ext = soc ? ' target="_blank" rel="noopener"' : '';
      out += `<a class="seat" href="${esc(href)}"${ext} role="listitem" aria-label="${esc(s.label)}">
        <g transform="translate(${sx.toFixed(1)} ${sy.toFixed(1)})"><g class="shield">
          <path class="ring" d="M-30 -36h60v30c0 26-17 38-30 46-13-8-30-20-30-46z" fill="${fill}" stroke="#3b1a0c" stroke-width="4"/>
          <g transform="translate(0 8)">${sigil(s.sigil, ink)}</g>
        </g></g>
        <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle">${esc(s.label)}</text>
      </a>`;
    });
    $('table').innerHTML = out;
  }

  const fmtDay = d => new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', month: 'short', day: 'numeric' }).format(d);
  const fmtTime = d => new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(d).replace(':00', '');
  const icsStamp = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  const icsEsc = s => String(s ?? '').replace(/[\\;,]/g, c => '\\' + c).replace(/\n/g, '\\n');
  function icsLink(ev) {
    const s = new Date(ev.start), e = new Date(ev.end);
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Game Knights//Site//EN', 'BEGIN:VEVENT',
      `UID:${icsStamp(s)}-gameknights`, `DTSTAMP:${icsStamp(new Date())}`, `DTSTART:${icsStamp(s)}`, `DTEND:${icsStamp(e)}`,
      `SUMMARY:${icsEsc(calText(ev))}`, `LOCATION:${icsEsc(ev.place)}`, `DESCRIPTION:${icsEsc(calDetails(ev))}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
  }

  // Add-to-calendar links. Google and Outlook links are undocumented but widely used formats.
  // Times go out in UTC (Outlook mangles "+" offsets) and titles avoid "&" (Outlook shows it encoded).
  const calText = ev => `Game Knights: ${ev.title}`;
  const calDetails = ev => [ev.note, location.origin + location.pathname].filter(Boolean).join('\n\n');
  function googleLink(ev) {
    const q = new URLSearchParams({ action: 'TEMPLATE', text: calText(ev), dates: `${icsStamp(new Date(ev.start))}/${icsStamp(new Date(ev.end))}`, location: ev.place, details: calDetails(ev), ctz: TZ });
    return `https://calendar.google.com/calendar/render?${q}`;
  }
  function outlookLink(ev) {
    const utc = s => new Date(s).toISOString().replace(/\.\d{3}Z$/, 'Z');
    const q = new URLSearchParams({ path: '/calendar/action/compose', rru: 'addevent', subject: calText(ev), startdt: utc(ev.start), enddt: utc(ev.end), location: ev.place, body: calDetails(ev) });
    return `https://outlook.live.com/calendar/0/deeplink/compose?${q}`;
  }

  function drawEvents(events, site) {
    const now = Date.now();
    const up = events.filter(e => new Date(e.end) > now).sort((a, b) => new Date(a.start) - new Date(b.start));
    $('eventList').innerHTML = up.length ? up.map((e, i) => {
      const s = new Date(e.start), en = new Date(e.end);
      return `<li><div class="when">${esc(fmtDay(s))}</div>
        <div class="where">${esc(fmtTime(s))} to ${esc(fmtTime(en))} · ${esc(e.place)}</div>
        <p>${esc(e.note)}</p>
        <div class="addcal" role="group" aria-label="Add ${esc(fmtDay(s))} to your calendar">
          <span>Add to calendar</span>
          <a class="chip" href="${esc(googleLink(e))}" target="_blank" rel="noopener">Google</a>
          <a class="chip" href="${esc(outlookLink(e))}" target="_blank" rel="noopener">Outlook</a>
          <a class="chip" data-ics="${i}" download="game-knights-${esc(e.start.slice(0, 10))}.ics" href="#" title="Apple Calendar, Outlook desktop and most other apps">Apple / other</a>
        </div></li>`;
    }).join('') : '<li>New dates coming soon. Follow us on Instagram or Discord to hear first.</li>';
    document.querySelectorAll('[data-ics]').forEach(a => { a.href = icsLink(up[+a.dataset.ics]); });
    if (site.calendarUrl) { $('calBtn').href = site.calendarUrl; $('calBtn').hidden = false; }
  }

  function drawGames(games) {
    $('gameCards').innerHTML = games.map(g => `<button class="card" data-game="${esc(g.id)}">
      <b>${esc(g.name)}</b>
      ${(g.players || g.time) ? `<span class="meta">${esc([g.players && g.players + ' players', g.time].filter(Boolean).join(' · '))}</span>` : ''}
      <span>${g.blurb ? esc(g.blurb) : '<span class="todo">Our take is coming.</span>'}</span>
      <span class="tags"><span class="tag ${g.instagram ? 'on' : ''}">Instagram</span><span class="tag ${g.youtube ? 'on' : ''}">Video</span></span>
    </button>`).join('');
    document.querySelectorAll('[data-game]').forEach(b => b.addEventListener('click', () => { location.hash = 'game-' + b.dataset.game; }));
    const vids = games.filter(g => g.youtube);
    $('videoList').innerHTML = vids.length
      ? `<div class="videos">${vids.map(g => `<div><iframe class="frame" src="${esc(embed(g.youtube))}" title="${esc(g.name)} review" loading="lazy" allowfullscreen></iframe><p><b>${esc(g.name)}</b></p></div>`).join('')}</div>`
      : '<div class="video-empty"><b>Video reviews are on the way.</b><p>Each game on the shelf will get a short video from us: how it plays, who it is for, and whether it earns a spot at your table. Pick a game above to see where it stands.</p></div>';
  }

  function embed(url) {
    const m = String(url).match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/);
    return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : '';
  }

  function route(games) {
    const m = location.hash.match(/^#game-([\w-]+)$/);
    const dlg = $('gameDialog');
    const g = m && games.find(x => x.id === m[1]);
    if (!g) { if (dlg.open) dlg.close(); return; }
    $('dlgTitle').textContent = g.name;
    const vid = g.youtube && embed(g.youtube);
    $('dlgBody').innerHTML = `${(g.players || g.time) ? `<p class="meta">${esc([g.players && g.players + ' players', g.time].filter(Boolean).join(' · '))}</p>` : ''}
      <p>${g.blurb ? esc(g.blurb) : ''}</p>
      ${g.take ? `<p><b>Our take:</b> ${esc(g.take)}</p>` : ''}
      ${vid ? `<iframe class="frame" src="${esc(vid)}" title="${esc(g.name)} video review" allowfullscreen></iframe>` : '<p class="todo">Video review coming soon.</p>'}
      <div class="actions">${g.instagram ? `<a class="btn" href="${esc(g.instagram)}" target="_blank" rel="noopener">See our Instagram post</a>` : '<span class="todo">Instagram post link coming.</span>'}</div>`;
    if (!dlg.open) dlg.showModal();
  }

  function drawSocials(site) {
    $('socials').innerHTML = site.socials.map(s => `<a class="btn ${s.name === 'Instagram' ? '' : 'ghost'}" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}: ${esc(s.handle)}</a>`).join('');
  }

  Promise.all([load('data/site.json'), load('data/events.json'), load('data/games.json')]).then(([site, events, games]) => {
    drawTable(site); drawEvents(events, site); drawGames(games); drawSocials(site);
    const closeDlg = () => { history.replaceState(null, '', location.pathname + location.search + '#games'); $('gameDialog').close(); };
    $('dlgClose').addEventListener('click', closeDlg);
    $('gameDialog').addEventListener('cancel', e => { e.preventDefault(); closeDlg(); });
    $('gameDialog').addEventListener('click', e => { if (e.target === $('gameDialog')) closeDlg(); });
    addEventListener('hashchange', () => route(games));
    route(games);
  }).catch(err => {
    document.querySelector('main').insertAdjacentHTML('afterbegin', '<p class="wrap" style="padding:20px 0">Something went wrong loading the site data. Try a refresh.</p>');
    console.error(err);
  });

  if ('serviceWorker' in navigator) {
    try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
  }
}
