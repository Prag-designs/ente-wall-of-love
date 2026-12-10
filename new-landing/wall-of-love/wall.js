// Wall of love: notes from Ente users, word for word.
// The notes come from data/wall-of-love.json (built weekly by the Wall of Love scripts: App Store, Google Play, Discord),
// plus the hand-picked ente.io notes in quotes.js, which lead the Featured order. Nothing is ever reworded:
// a long note is cut at a word with an ellipsis, and Read more shows the full text.
(() => {
  const grid = document.querySelector('.wall-grid');
  const status = document.querySelector('.wall-status');
  const input = document.querySelector('.wall-search input');
  const tabs = document.querySelector('.wall-apps');
  const moreWrap = document.querySelector('.wall-more-wrap'), moreBtn = moreWrap.querySelector('button');
  const collected = document.querySelector('.wall-collected');
  const sort = { value: 'latest' };   // newest first, so every note up top shows its date; notes without a date go last
  const PAGE = 45;                      // notes per "Show more"
  const LIMIT = 220;                    // characters shown before Read more
  const APPS = [
    { key: 'photos', label: 'Photos', product: 'Ente Photos', color: '#08c225', mat: '#057817' },
    { key: 'auth', label: 'Auth', product: 'Ente Auth', color: '#9610d6', mat: '#5d0a85' },
    { key: 'locker', label: 'Locker', product: 'Ente Locker', color: '#1668f2', mat: '#093f9b' },
  ];
  const STAR = '<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" aria-hidden="true"><path d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z"></path></svg>';
  const QMARK = '<svg class="note-mark" viewBox="0 0 28 22" fill="currentColor" aria-hidden="true"><path d="M0 22V13.2C0 5.9 3.9 1.5 11.1 0l1.3 3.1C8.6 4.3 6.6 6.6 6.3 10H12v12H0Zm15.6 0V13.2C15.6 5.9 19.5 1.5 26.7 0L28 3.1c-3.8 1.2-5.8 3.5-6.1 6.9h5.7v12h-12Z"/></svg>';
  // paper looks for the notes, in turn: torn notebook page (tape), index card (push pin), plain sheet (tape)
  // matte pin heads in a few colours (fill, rim), picked per note so neighbours differ
  const PINS = [['#e5579a', '#c43f80'], ['#f4c232', '#d4a10f'], ['#3fb8c0', '#2a979e'], ['#f06c4a', '#d14f2f'], ['#9a7be0', '#7c5cc4']];
  // a chunky matte map pin (boss pick 9 Dec); each note's pin leans left or right and sits a little off centre (boss 10 Dec): big soft-lit ball close to the paper, short steel needle into a small hole, soft shadow to the right
  const PIN = n => { const [f, r] = PINS[n % PINS.length], id = 'pg' + (n % PINS.length), hx = [14.5, 17.5, 24.5, 27.5][(n >> 3) % 4], dx = ((n >> 5) % 5 - 2) * 12; return `<svg class="note-pin" viewBox="0 0 62 62" aria-hidden="true" style="translate:${dx}px 0"><defs><radialGradient id="${id}h" cx="36%" cy="32%" r="75%"><stop offset="0" stop-color="${f}"/><stop offset=".5" stop-color="${f}"/><stop offset=".85" stop-color="${r}"/><stop offset="1" stop-color="${r}"/></radialGradient><radialGradient id="${id}s" cx="34%" cy="28%" r="40%"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="${id}r" cx="70%" cy="78%" r="35%"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><filter id="${id}a" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.4"/></filter><filter id="${id}c" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation=".8"/></filter></defs><line x1="${hx}" y1="30" x2="${hx + 7.5}" y2="31.5" stroke="rgba(0,0,0,.3)" stroke-width="1.6" stroke-linecap="round" filter="url(#${id}c)"/><ellipse cx="31" cy="25" rx="9.5" ry="8" fill="rgba(0,0,0,.28)" filter="url(#${id}a)"/><circle cx="${hx}" cy="30" r="1" fill="rgba(0,0,0,.5)"/><line x1="${21 + (hx - 21) * .45}" y1="24" x2="${hx}" y2="30" stroke="#9aa1a7" stroke-width="1.7" stroke-linecap="round"/><circle cx="21" cy="19" r="9.6" fill="url(#${id}h)"/><circle cx="21" cy="19" r="9.6" fill="url(#${id}s)"/><circle cx="21" cy="19" r="9.6" fill="url(#${id}r)"/></svg>`; };
  const PAPER = ['is-torn', 'is-card', 'is-sheet'];
  const TAPES = ['is-dots', 'is-check', 'is-stripe'];
  const ICON = {
    appstore: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.37 1.43c0 1.14-.5 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.2-2.98.81-.94 2.15-1.64 3.25-1.68.03.13.06.28.06.43Zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8-1.28-1.82-2.32-4.63-2.32-7.28 0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.62 0 2.89.06 4.38 2.19-.13.09-2.39 1.37-2.39 4.19 0 3.26 2.86 4.42 2.96 4.45Z"/></svg>',
    playstore: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m22.02 13.3-3.92 2.22-3.52-3.5 3.55-3.52 3.89 2.2a1.49 1.49 0 0 1 0 2.6ZM1.34.92a1.49 1.49 0 0 0-.11.57v21.02c0 .22.04.42.12.6l11.16-11.09L1.34.92Zm12.2 10.07 3.26-3.24L3.45.2a1.47 1.47 0 0 0-.95-.18l11.04 10.97Zm0 2.07L2.55 23.99c.3.04.61-.02.9-.18l13.33-7.54-3.24-3.21Z"/></svg>',
    hackernews: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="5" fill="currentColor"/><path d="m7 6 5 7.5M17 6l-5 7.5V19" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
    discord: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.86-.61 1.25a18.27 18.27 0 0 0-5.49 0 12.6 12.6 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.88 1.52.07.07 0 0 0-.04.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .09-.03c.46-.63.87-1.29 1.22-1.99a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1-.01-.13l.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.07 0a.07.07 0 0 1 .08.01l.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.89a.08.08 0 0 0-.04.11c.36.7.77 1.36 1.22 1.99a.08.08 0 0 0 .09.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.67-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.09-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.33-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.15-1.09-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.33-.95 2.42-2.16 2.42Z"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.18h1.7L7.4 4.73H5.58l11.09 14.45Z"/></svg>',
    reddit: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="currentColor"/><path fill="#fff" d="M19.5 12.1a1.6 1.6 0 0 0-2.7-1.1 7.9 7.9 0 0 0-4.2-1.3l.7-3.4 2.4.5a1.1 1.1 0 1 0 .1-.6l-2.7-.6a.3.3 0 0 0-.4.2l-.8 3.8a7.9 7.9 0 0 0-4.3 1.3 1.6 1.6 0 1 0-1.8 2.6 3 3 0 0 0 0 .5c0 2.4 2.8 4.4 6.3 4.4s6.3-2 6.3-4.4a3 3 0 0 0 0-.5 1.6 1.6 0 0 0 1.1-1.4ZM8.6 13.2a1.1 1.1 0 1 1 2.2 0 1.1 1.1 0 0 1-2.2 0Zm6.2 3c-.8.8-2.3.8-2.8.8s-2-.1-2.8-.8a.3.3 0 0 1 .4-.4c.5.5 1.6.7 2.4.7s1.9-.2 2.4-.7a.3.3 0 0 1 .4.4Zm-.2-1.9a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Z"/></svg>',
    cryptographer: '',
  };
  const SRC_LABEL = { appstore: 'App Store', playstore: 'Google Play', x: 'X', reddit: 'Reddit', hackernews: 'Hacker News', discord: 'Discord', email: 'Email', cryptographer: 'Cryptographer' };
  // the chips wear the real marks in colour (boss 10 Dec): Google Play's four-colour play, Apple, and the social marks stacked
  const CHIP_ICON = {
    playstore: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#34A853" d="M3.6 1.8 13.7 12 3.6 22.2c-.4-.2-.6-.6-.6-1.1V2.9c0-.5.2-.9.6-1.1Z"/><path fill="#FBBC04" d="m17.2 15.5-3.5-3.5 3.5-3.5 4 2.3c1.1.6 1.1 1.8 0 2.4l-4 2.3Z"/><path fill="#EA4335" d="M17.2 15.5 13.7 12 3.6 22.2c.4.2.9.2 1.4-.1l12.2-6.6Z"/><path fill="#4285F4" d="M17.2 8.5 5 1.9c-.5-.3-1-.3-1.4-.1L13.7 12l3.5-3.5Z"/></svg>',
    appstore: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#111" d="M16.37 1.43c0 1.14-.5 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.2-2.98.81-.94 2.15-1.64 3.25-1.68.03.13.06.28.06.43Zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8-1.28-1.82-2.32-4.63-2.32-7.28 0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.62 0 2.89.06 4.38 2.19-.13.09-2.39 1.37-2.39 4.19 0 3.26 2.86 4.42 2.96 4.45Z"/></svg>',
    social: '<span class="chip-stack" aria-hidden="true"><i style="background:#5865F2"><svg viewBox="0 0 24 24"><path fill="#fff" d="M19 6.2a15 15 0 0 0-3.7-1.1l-.5.9a13.8 13.8 0 0 0-5.6 0l-.5-.9A15 15 0 0 0 5 6.2C2.6 9.7 2 13.1 2.3 16.5a15 15 0 0 0 4.5 2.3l.9-1.5c-.5-.2-1-.4-1.4-.7l.3-.3a10.7 10.7 0 0 0 9.2 0l.3.3c-.4.3-.9.5-1.4.7l.9 1.5a15 15 0 0 0 4.5-2.3c.4-3.9-.6-7.3-2.1-10.3ZM9 14.4c-.9 0-1.6-.8-1.6-1.8S8.1 10.8 9 10.8s1.6.8 1.6 1.8-.7 1.8-1.6 1.8Zm6 0c-.9 0-1.6-.8-1.6-1.8s.7-1.8 1.6-1.8 1.6.8 1.6 1.8-.7 1.8-1.6 1.8Z"/></svg></i><i style="background:#FF6600"><svg viewBox="0 0 24 24"><path d="m7 5.5 5 8V19m5-13.5-5 8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg></i><i style="background:#111"><svg viewBox="0 0 24 24"><path fill="#fff" d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Z"/></svg></i></span>',
  };
  // the source chips under the switch: the two stores, then one Socials chip for Discord, email, Hacker News, X and Reddit
  const CHIPS = [['playstore', 'Google Play'], ['appstore', 'App Store'], ['social', 'Socials']];
  const chipOf = q => ['x', 'reddit', 'discord', 'hackernews', 'email'].includes(q.source) ? 'social' : q.source;   // every social place shares one chip (boss 10 Dec)

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = iso => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  // display only: Discord markup to readable text; the stored quote is unchanged
  const discordText = t => t.replace(/<a?:(\w+):\d+>/g, ':$1:').replace(/<@[!&]?\d+>/g, '@member').replace(/<#\d+>/g, '#channel');
  const norm = t => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 80);
  const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };

  // one shape for every note: product, source, who, date, rating, title, text, url
  const fromData = (r, i) => {
    const email = r.source === 'Discord' && /support email/.test(r.channel || '');
    const source = email ? 'email' : ({ 'Google Play': 'playstore', 'App Store': 'appstore', 'X': 'x', 'Reddit': 'reddit', 'Hacker News': 'hackernews' })[r.source] || 'discord';
    return {
      i, id: r.source + ':' + r.id, product: r.product, source,
      name: email ? 'Ente customer' : r.author,   // support emails never show a name (handoff rule)
      date: r.date || null, rating: r.rating || null, title: r.title || null,
      text: r.source === 'Discord' ? discordText(r.text) : r.text,
      url: r.url || null, featured: -1,
    };
  };
  const fromQuotes = (q, k, i) => ({
    i, id: 'ente.io:' + k, product: q.product || 'Ente Photos', source: q.source, name: q.name,
    date: q.date || null, rating: q.stars || null, title: null, text: q.text, url: q.url || null, featured: k,
  });

  let ALL = [], app = '', src = 'all', shownMax = PAGE, intro = false;
  const chips = document.querySelector('.wall-sources');
  const open = new Set();

  const mark = (s, term) => {
    if (!term) return esc(s);
    const lo = s.toLowerCase(), t = term.toLowerCase();
    let out = '', at = 0, k;
    while ((k = lo.indexOf(t, at)) !== -1) { out += esc(s.slice(at, k)) + '<mark>' + esc(s.slice(k, k + t.length)) + '</mark>'; at = k + t.length; }
    return out + esc(s.slice(at));
  };
  // cut at the last space before the limit, drop trailing punctuation, add the ellipsis
  const cut = s => {
    if (s.length <= LIMIT + 30) return null;
    let end = s.lastIndexOf(' ', LIMIT);
    if (end < LIMIT * .7) end = LIMIT;
    return s.slice(0, end).replace(/[\s,.;:!?–—-]+$/, '') + '…';
  };
  const source = q => {
    const label = SRC_LABEL[q.source]; if (!label) return '';
    const inner = `${ICON[q.source]}<span>${label}</span>`;
    const tip = q.source === 'email' ? 'Open the original in Ente\'s team Discord (team only)'
      : q.source === 'appstore' ? 'Open App Store reviews' : `${q.name} on ${label}`;
    return q.url && /^https:\/\//.test(q.url)
      ? `<a class="note-src is-${q.source}" href="${esc(q.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(tip)}" title="${esc(tip)}">${inner}</a>`
      : `<span class="note-src is-${q.source}">${inner}</span>`;
  };
  const card = (q, term) => {
    const short = cut(q.text);
    const hit = term && !short?.toLowerCase().includes(term.toLowerCase()) && q.text.toLowerCase().includes(term.toLowerCase());
    const full = !short || open.has(q.id) || hit;   // a search hit past the cut opens the note so the match shows
    const r = q.rating;
    const stars = r ? `<span class="note-stars" role="img" aria-label="Rated ${r} out of 5">${STAR.repeat(r)}${STAR.replace('<svg', '<svg class="is-off"').repeat(5 - r)}</span>` : '';
    const meta = [q.date ? `<time datetime="${esc(q.date)}">${fmtDate(q.date)}</time>` : '', app === 'all' && q.product ? esc(q.product.replace('Ente ', '')) : ''].filter(Boolean).join(' · ');
    const k = Math.max(0, shown.indexOf(q)), h = hash(q.id), paper = PAPER[(k + Math.floor(k / (cols || 1))) % 3];
    const deco = PIN(h);   // every note is pinned with a map pin (no tape, boss 9 Dec)
    return `<article class="note ${paper}" data-id="${esc(q.id)}" style="--tilt:${((h % 7) - 3) * .22}deg">${deco}<div class="note-head">${QMARK}${stars}</div>
      ${q.title ? `<p class="note-title">${mark(q.title, term)}</p>` : ''}
      <p class="note-text" id="n-${q.i}">${mark(full ? q.text : short, term)}</p>
      ${short ? `<button class="wall-more" type="button" aria-expanded="${full}" aria-controls="n-${q.i}">${full ? 'Show less' : 'Read more'}</button>` : ''}
      <div class="note-who"><div class="note-by"><h3 class="note-name">${mark(q.name, term)}</h3>${meta ? `<div class="note-meta"><span>${meta}</span></div>` : ''}</div>${source(q)}</div>
    </article>`;
  };

  // deal the notes into columns left to right, so the order reads across the rows
  const colsFor = () => innerWidth <= 820 ? 1 : innerWidth <= 1100 ? 2 : 3;
  let shown = [], cols = 0;
  const lay = () => {
    cols = colsFor();
    grid.style.setProperty('--cols', cols);
    const term = input.value.trim();
    const bins = Array.from({ length: cols }, () => []);
    // each note goes to the column that is shortest so far, so the columns end together (dealing them in
    // turn left one column hundreds of px longer). Height is estimated from the text shown: about 36 characters
    // a line, plus the head, the name row and the gap.
    const hs = new Array(cols).fill(0), per = cols === 1 ? 44 : 36;
    shown.forEach(q => {
      const body = (open.has(q.id) ? q.text : (cut(q.text) || q.text));
      const lines = body.split('\n').reduce((n, p) => n + Math.max(1, Math.ceil(p.length / per)), 0) + (q.title ? 1 : 0);
      const c = hs.indexOf(Math.min(...hs));
      bins[c].push(card(q, term)); hs[c] += 230 + lines * 28 + (cut(q.text) ? 30 : 0);
    });
    grid.innerHTML = bins.map(b => `<div class="wall-col">${b.join('')}</div>`).join('');
    // then deal again by the real heights: each note (in reading order) to the shortest column, so the columns end together
    if (cols > 1) {
      const colEls = [...grid.children], gap = parseFloat(getComputedStyle(colEls[0]).rowGap) || 0;
      const byId = new Map([...grid.querySelectorAll('.note')].map(n => [n.dataset.id, n]));
      const real = new Array(cols).fill(0);
      shown.forEach(q => { const n = byId.get(q.id); if (!n) return; const c = real.indexOf(Math.min(...real)); real[c] += n.offsetHeight + gap; colEls[c].appendChild(n); });
      // even out the ends: swap tail notes between the tallest and shortest column while it brings them closer
      for (let i = 0; i < 12; i++) {
        const hi = real.indexOf(Math.max(...real)), lo = real.indexOf(Math.min(...real)), diff = real[hi] - real[lo];
        const a = colEls[hi].lastElementChild, b = colEls[lo].lastElementChild; if (!a || !b) break;
        const ha = a.offsetHeight + gap, hb = b.offsetHeight + gap;
        if (ha <= diff && Math.abs(diff - 2 * ha) < diff) { colEls[lo].appendChild(a); real[hi] -= ha; real[lo] += ha; continue; }   // move
        if (ha > hb && Math.abs(diff - 2 * (ha - hb)) < diff) { colEls[lo].appendChild(a); colEls[hi].appendChild(b); real[hi] += hb - ha; real[lo] += ha - hb; continue; }   // swap
        break;
      }
    }
    if (!intro) {
      intro = true;
      grid.querySelectorAll('.note').forEach(n => {
        const k = shown.findIndex(q => q.id === n.dataset.id);
        if (k < 9) { n.classList.add('is-in'); n.style.setProperty('--k', k); n.addEventListener('animationend', () => n.classList.remove('is-in'), { once: true }); }
      });
    }
  };

  const inApp = () => ALL.filter(q => q.product === APPS.find(x => x.key === app).product);
  const time = q => q.date ? Date.parse(q.date) : NaN;
  const byDate = dir => (a, b) => (isNaN(time(a)) - isNaN(time(b))) || dir * ((time(a) || 0) - (time(b) || 0));
  const draw = () => {
    const term = input.value.trim(), t = term.toLowerCase();
    const base = inApp().filter(q => src === 'all' || chipOf(q) === src);
    let list = base.filter(q => !t || q.text.toLowerCase().includes(t) || q.name.toLowerCase().includes(t) || (q.title || '').toLowerCase().includes(t));
    const by = sort.value;
    if (by === 'featured') list = [...list].sort((a, b) => ((a.featured < 0) - (b.featured < 0)) || (a.featured - b.featured) || byDate(-1)(a, b));
    else if (by === 'latest') list = [...list].sort(byDate(-1));
    else if (by === 'oldest') list = [...list].sort(byDate(1));
    else if (by === 's5') list = list.filter(q => q.rating === 5).sort(byDate(-1));
    else if (by === 's4') list = list.filter(q => q.rating === 4).sort(byDate(-1));
    shown = list.slice(0, shownMax);
    lay();
    status.hidden = list.length > 0;
    status.textContent = t ? 'No quotes match. Try another word.' : 'No notes here yet.';
    const left = list.length - shown.length;
    moreWrap.hidden = left <= 0;
    moreBtn.textContent = `Show ${Math.min(PAGE, left)} more`;
  };
  const drawChips = () => {
    const inA = inApp();
    const have = CHIPS.map(([k, label]) => [k, label, inA.filter(q => chipOf(q) === k).length]).filter(c => c[2] > 0);
    if (src !== 'all' && !have.some(c => c[0] === src)) src = 'all';
    const one = (k, label, n) => `<button class="wall-chip" type="button" data-s="${k}" aria-pressed="${k === src}">${k === 'all' ? '' : CHIP_ICON[k] || ICON[k]}${label}<span>${n.toLocaleString('en-US')}</span></button>`;
    chips.innerHTML = one('all', 'All', inA.length) + have.map(c => one(...c)).join('');
  };
  chips.addEventListener('click', e => { const b = e.target.closest('.wall-chip'); if (!b) return; src = b.dataset.s; drawChips(); shownMax = PAGE; open.clear(); draw(); });
  const restart = () => { shownMax = PAGE; open.clear(); drawChips(); draw(); };
  addEventListener('resize', () => { if (colsFor() !== cols) lay(); });
  let tm = 0;
  input.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => { shownMax = PAGE; draw(); }, 120); });
  // Show more: the next page joins the wall, and focus moves to the first new note for keyboard users
  moreBtn.addEventListener('click', () => {
    const next = shown.length; shownMax += PAGE; draw();
    const id = shown[next]?.id;
    const el = id && grid.querySelector(`.note[data-id="${CSS.escape(id)}"]`);
    if (el) { el.tabIndex = -1; el.focus({ preventScroll: true }); }
  });

  grid.addEventListener('click', e => {
    const b = e.target.closest('.wall-more'); if (!b) return;
    const el = b.closest('.note'), id = el.dataset.id;
    open.has(id) ? open.delete(id) : open.add(id);
    const q = shown.find(x => x.id === id);
    el.outerHTML = card(q, input.value.trim());
    grid.querySelector(`.note[data-id="${CSS.escape(id)}"] .wall-more`)?.focus();
  });

  // the app switch: All, Photos, Auth, Locker (also from the address: #photos, #auth, #locker)
  const drawTabs = () => {
    tabs.innerHTML = APPS.map(a => {
      const n = a.product ? ALL.filter(q => q.product === a.product).length : ALL.length;
      return `<button class="wall-app" type="button" role="tab" id="app-${a.key}" aria-selected="${a.key === app}" aria-controls="wall-grid" data-k="${a.key}">${a.label}<span class="wall-app-n">${n.toLocaleString('en-US')}</span></button>`;
    }).join('');
  };
  tabs.addEventListener('click', e => { const b = e.target.closest('.wall-app'); if (!b) return; history.replaceState(null, '', b.dataset.k === 'photos' ? location.pathname : '#' + b.dataset.k); route(); });
  tabs.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const bs = [...tabs.querySelectorAll('.wall-app')], k = bs.findIndex(b => b.dataset.k === app);
    const nb = bs[(k + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length]; nb.click(); nb.focus();
  });
  // phones: the app switch lives in the subline as a dropdown ("Notes from our [Photos v] users"); it drives the same route
  const pick = document.querySelector('.wall-pick'), pickBtn = pick?.querySelector('.wall-pick-btn'), pickMenu = pick?.querySelector('.wall-pick-menu');
  const drawPick = () => {
    if (!pickMenu) return;
    pickMenu.innerHTML = APPS.map(a => {
      const n = a.product ? ALL.filter(q => q.product === a.product).length : ALL.length;
      return `<button type="button" role="option" class="wall-pick-opt" data-k="${a.key}" aria-selected="${a.key === app}" style="--c:${a.color}">${a.label}<span>${n.toLocaleString('en-US')}</span></button>`;
    }).join('');
  };
  const openPick = on => {
    if (!pick) return;
    pickMenu.hidden = !on; pickBtn.setAttribute('aria-expanded', on);
    if (on) { drawPick(); pickMenu.querySelector('[aria-selected="true"]')?.focus(); }
  };
  pickBtn?.addEventListener('click', () => openPick(pickMenu.hidden));
  pickMenu?.addEventListener('click', e => {
    const o = e.target.closest('.wall-pick-opt'); if (!o) return;
    history.replaceState(null, '', o.dataset.k === 'photos' ? location.pathname : '#' + o.dataset.k); route();
    openPick(false); pickBtn.focus();
  });
  pickMenu?.addEventListener('keydown', e => {
    const os = [...pickMenu.querySelectorAll('.wall-pick-opt')], k = os.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); os[(k + (e.key === 'ArrowDown' ? 1 : -1) + os.length) % os.length].focus(); }
  });
  document.addEventListener('click', e => { if (pick && !pickMenu.hidden && !pick.contains(e.target)) openPick(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && pick && !pickMenu.hidden) { openPick(false); pickBtn.focus(); } });
  const route = () => {
    const k = location.hash.slice(1);
    const next = APPS.some(a => a.key === k) ? k : 'photos';
    if (next !== app) { app = next; input.value = ''; }
    tabs.querySelectorAll('.wall-app').forEach(b => { const on = b.dataset.k === app; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    grid.setAttribute('aria-labelledby', 'app-' + app);
    const A = APPS.find(a => a.key === app);
    if (pick) pick.querySelector('.wall-pick-name').textContent = A.label;
    document.documentElement.dataset.app = app;   // shows the matching product patch beside the hero
    document.documentElement.style.setProperty('--wall-accent', A.color);
    document.documentElement.style.setProperty('--wall-mat', A.mat);   // the cutting mat is the product's brand colour, darker (62% of its lightness)
    restart();
  };
  addEventListener('hashchange', route);

  fetch('data/wall-of-love.json')
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => {
      const items = (d.items || []).filter(r => APPS.some(a => a.product === r.product)).map(fromData);
      const seen = new Set(items.map(q => norm(q.text)));
      const picks = (window.ENTE_QUOTES || []).map((q, k) => fromQuotes(q, k, items.length + k)).filter(q => !seen.has(norm(q.text)));
      ALL = [...picks, ...items];
      const from = [['playstore', 'Google Play'], ['appstore', 'App Store'], ['discord', "Ente's Discord"], ['hackernews', 'Hacker News'], ['x', 'X'], ['reddit', 'Reddit']].filter(([k]) => items.some(q => q.source === k || (k === 'discord' && q.source === 'email'))).map(([, l]) => l);
      if (collected && d.generated_at && from.length) collected.textContent = `Collected ${fmtDate(d.generated_at)} from ${from.length > 1 ? from.slice(0, -1).join(', ') + ' and ' + from.at(-1) : from[0]}.`;
      drawTabs(); route();
    })
    .catch(err => {
      status.hidden = false;
      status.textContent = 'The notes didn\'t load. Please refresh the page.';
      console.warn('Wall of love: data/wall-of-love.json', err);
    });

  // the heart: once "love" has risen, it gives one soft beat (grows a little, settles) while the landing hero's
  // light sweep runs over the word. Kept small on purpose: the app's like burst was too much here.
  const love = document.querySelector('.wl-love');
  const heart = love && love.querySelector('.wall-heart');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shine = () => {
    const r = love.getBoundingClientRect(), w = r.width, h = r.height * .78;
    const fx = document.createElement('span');
    fx.className = 'hero-hit-fx'; fx.setAttribute('aria-hidden', 'true');
    fx.style.cssText = `left:0;top:${(r.height - h) / 2}px;width:${w}px;height:${h}px;--h:${h}px;--w:${w}px`;
    fx.innerHTML = '<span class="hero-hit-clip"><i class="hero-hit-shine"></i></span>';
    love.appendChild(fx);
    setTimeout(() => fx.remove(), 1200);
  };
  // no heart beat on load (boss 9 Dec), and no shine sweep over "love"

  // the title words are scraps of paper cut with scissors: a few straight cuts around each word, each corner nudged
  // in or out a little (seeded, so the shape is the same on every visit)
  // title paper variants for review: ?cut=1 scissor cut (default), 2 torn, 3 one torn strip, 4 tight cut, 5 thick card
  const paperCut = new URLSearchParams(location.search).get('cut') || '4', title = document.querySelector('.wall-title');
  title.dataset.cut = paperCut;
  const rnd0 = s => () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const torn = (rnd, step, amp) => {           // many small jagged points all round: a torn edge
    const j = (v, a) => Math.max(0, Math.min(100, v + (rnd() * 2 - 1) * a)).toFixed(1) + '%', pts = [];
    for (let x = 0; x <= 100; x += step) pts.push(`${j(x, step / 3)} ${j(amp, amp)}`);
    for (let y = 0; y <= 100; y += step * 3) pts.push(`${j(100 - amp, amp)} ${j(y, 2)}`);
    for (let x = 100; x >= 0; x -= step) pts.push(`${j(x, step / 3)} ${j(100 - amp, amp)}`);
    for (let y = 100; y >= 0; y -= step * 3) pts.push(`${j(amp, amp)} ${j(y, 2)}`);
    return `polygon(${pts.join(',')})`;
  };
  const scissor = (rnd, a) => {                // a few straight cuts at odd angles
    const j = (v, b) => Math.max(0, Math.min(100, v + (rnd() * 2 - 1) * b)).toFixed(1) + '%';
    const n = 3 + Math.round(rnd()), pts = [];
    for (let k = 0; k <= n; k++) pts.push(`${j(k * 100 / n, 3)} ${j(0, a)}`);
    pts.push(`${j(100, 2)} ${j(50, 2 * a)}`);
    for (let k = n; k >= 0; k--) pts.push(`${j(k * 100 / n, 3)} ${j(100, a)}`);
    pts.push(`${j(0, 2)} ${j(50, 2 * a)}`);
    return `polygon(${pts.join(',')})`;
  };
  const paper = (el, shape) => { const p = document.createElement('i'); p.className = 'wl-paper'; p.setAttribute('aria-hidden', 'true'); p.style.setProperty('--cut', shape); el.prepend(p); };
  if (paperCut === '3') paper(title, torn(rnd0(31), 1.2, 1.4));
  else if (paperCut !== '4') document.querySelectorAll('.wall-title .wl-word').forEach((w, i) => {
    const rnd = rnd0(7 + i * 13);
    paper(w, paperCut === '2' ? torn(rnd, 1.6, 1.8) : scissor(rnd, paperCut === '5' ? 3 : 6));
  });


  // the subline sits on a line of the mat, like writing on ruled paper: the mat grid is drawn from the top of the
  // document (24 px squares), the white sheet over the footer is shifted to the same lines, and the subline is
  // nudged by a few px so its baseline lands just above the nearest line.
  const wallEl = document.querySelector('.wall'), sub = document.querySelector('.wall-sub');
  const snap = () => {
    const y0 = scrollY, top = wallEl.getBoundingClientRect().top + y0 - 160;
    wallEl.style.setProperty('--mat-oy', (-(top % 512)) + 'px');
    if (!sub) return;
    sub.style.translate = '';
    const m = document.createElement('span'); m.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    sub.appendChild(m); const base = m.offsetParent.getBoundingClientRect().top + y0 + m.offsetTop; m.remove();   // offsetTop ignores the entrance transform
    const line = Math.round((base + 1) / 24) * 24 - 1;      // nearest grid line (lines sit at 24k - 1)
    sub.style.translate = `0 ${(line - 2 - base).toFixed(1)}px`;   // baseline 2 px above the line
  };
  snap(); document.fonts?.ready.then(snap); addEventListener('resize', snap);

  // badges on the mat. The hero pair (the picked product on the left, its Ducky on the right) sits level with the middle
  // of the title, mirrored about the page centre, and stays still. Below it the other logos go down the mat one at a
  // time, swapping sides, about a screen and a half apart, each one laid level with the top of the note beside it. All
  // of them hang off the screen edge, about a third cropped by the side.
  // On the first page of notes every logo shows once; the order only comes round again after "Show more".
  // Each drifts a few px around its own spot (parallax centred on the middle of the screen).
  // Moved from Lenis's scroll callback while it eases (same frame as the page), else from a rAF on native scroll.
  // Reduced motion: placed, never moved.
  const tpl = [...document.querySelectorAll('.wp-patch')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis = null;
  if (window.Lenis && !calm) {
    try { lenis = new Lenis({ lerp: .09, wheelMultiplier: 1, smoothWheel: true }); } catch (e) { lenis = null; }
  }
  let place = () => {};
  if (tpl.length) {
    const props = tpl[0].parentElement, LEAD = 960, STEP = 1380, TAIL = 300, DRIFT = [.16, .26, .2], TILT = 6;   // parallax: each badge slides at its own speed (boss 10 Dec)
    const grid = document.getElementById('wall-grid'), prods = [...props.querySelectorAll('.wp-product')];
    const inner = document.querySelector('.wall-inner'), title = document.querySelector('.wall-title');
    const ducks = [...props.querySelectorAll('.wp-duck')], body = tpl;   // the hero's right is the picked app's Ducky; every logo goes down the mat
    const sizer = tpl.find(el => el.classList.contains('is-appstore')) || tpl[0];
    const oy = el => { let y = 0; for (; el && el !== inner; el = el.offsetParent) y += el.offsetTop; return y; };   // top inside .wall-inner; offsetTop ignores tilts and entrance transforms
    let items = [];
    const layout = () => {
      if (getComputedStyle(props).display === 'none') return;
      const pr = props.getBoundingClientRect(), W = props.clientWidth, y0 = inner.getBoundingClientRect().top - pr.top;
      const cols = [...grid.querySelectorAll('.wall-col')];
      const ref = sizer.offsetWidth;
      // the badges down the mat hang off the screen edges: about a third of each is cropped by the side (boss 10 Dec)
      const CROP = .34;
      // the hero pair is not cropped: it sits whole, centred in the gap between the screen edge and the notes
      const g = grid.getBoundingClientRect(), gl = g.left - pr.left, gr = g.right - pr.left;
      const putWhole = (el, left, top) => {
        el.style.right = 'auto';
        el.style.left = ((left ? gl / 2 : (gr + W) / 2) - el.offsetWidth / 2).toFixed(1) + 'px';
        el.style.top = top.toFixed(1) + 'px';
      };
      const put = (el, left, top, tilt) => {
        el.style.right = 'auto';
        el.style.left = (left ? -el.offsetWidth * CROP : W - el.offsetWidth * (1 - CROP)).toFixed(1) + 'px';
        el.style.top = top.toFixed(1) + 'px';
        if (tilt != null) el.style.transform = `rotate(${tilt}deg)`;
      };
      props.querySelectorAll('.wp-patch.is-copy').forEach(el => el.remove());
      items = [];
      // hero pair: both centred on the middle of the title
      const cy = y0 + oy(title) + title.offsetHeight / 2;
      ducks.forEach(el => putWhole(el, false, cy - el.offsetHeight / 2));      // its tilt is in wall.css
      prods.forEach(el => putWhole(el, true, cy - el.offsetHeight / 2));       // its -8deg tilt is in wall.css
      heroItems = calm ? [] : [...ducks.map(el => ({ el, k: .22 })), ...prods.map(el => ({ el, k: .14 }))];   // they float up slower than the page
      // the rest: one about every STEP px, swapping sides, each level with the top of the nearest note in the outer column
      const used = new Set(); let n = 0;
      const outer = left => cols.length ? [...cols[left ? 0 : cols.length - 1].querySelectorAll('.note')].map(el => ({ el, t: y0 + oy(el), h: el.offsetHeight })) : [];
      const notes = [outer(true), outer(false)];
      const bh = ref * 1.1;
      for (let t = cy + LEAD; body.length; t += STEP, n++) {
        const left = n % 2 === 0, list = notes[left ? 0 : 1].filter(o => !used.has(o.el) && o.h >= bh && o.t >= cy + LEAD - 160);
        const end = list.length ? list[list.length - 1].t + list[list.length - 1].h - TAIL : 0;
        if (t > end) break;
        const o = list.reduce((a, c) => Math.abs(c.t - t) < Math.abs(a.t - t) ? c : a);
        if (Math.abs(o.t - t) > STEP / 2) continue;
        used.add(o.el);
        let el = body[n % body.length];
        if (n >= body.length) { el = el.cloneNode(true); el.classList.add('is-copy'); props.appendChild(el); }
        el.style.display = ''; el.style.translate = '';
        put(el, left, o.t, left ? -TILT : TILT);
        items.push({ el, k: calm ? 0 : DRIFT[n % DRIFT.length], y: 0 });
      }
      const shownEls = new Set(items.map(it => it.el));
      body.forEach(el => { if (!shownEls.has(el)) el.style.display = 'none'; });
      const top = pr.top + scrollY;
      items.forEach(it => { it.y = top + it.el.offsetTop + it.el.offsetHeight / 2; });
      place(lenis ? lenis.scroll : scrollY);
    };
    let heroItems = [];
    place = y => {
      const mid = y + innerHeight / 2;
      items.forEach(it => { if (it.k) it.el.style.translate = `0 ${((mid - it.y) * it.k).toFixed(2)}px`; });
      heroItems.forEach(it => { it.el.style.translate = `0 ${(y * it.k).toFixed(2)}px`; });
    };
    layout();
    let queued = false;
    const relay = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; layout(); }); } };
    addEventListener('resize', relay);
    new ResizeObserver(relay).observe(props);
    new ResizeObserver(relay).observe(grid);
    new MutationObserver(relay).observe(grid, { childList: true, subtree: true });      // notes redrawn: filter, search, Show more, Read more
    [...tpl, ...prods].forEach(el => { if (!el.complete) el.addEventListener('load', relay, { once: true }); });
    document.fonts?.ready.then(relay);
    if (!calm) {
      let ticking = false;
      addEventListener('scroll', () => {
        if (lenis && lenis.isScrolling === 'smooth') return;      // Lenis places them in its own frame below
        if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; place(scrollY); }); }
      }, { passive: true });
      lenis?.on('scroll', () => { if (lenis.isScrolling === 'smooth') place(lenis.scroll); });
    }
  }
  // smooth, eased scrolling (Lenis). It drives the real scroll position; while it eases, its scroll callback above places the badges.
  if (lenis) {
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  // phone menu
  const bar = document.querySelector('.topbar'), tog = document.querySelector('.nav-toggle');
  tog?.addEventListener('click', () => { const on = bar.dataset.open !== 'true'; bar.dataset.open = on; tog.setAttribute('aria-expanded', on); });
  bar?.querySelectorAll('.main-nav a').forEach(a => a.addEventListener('click', () => { bar.dataset.open = 'false'; tog?.setAttribute('aria-expanded', 'false'); }));
})();
// no hover light on the wall (boss 9 Dec)
