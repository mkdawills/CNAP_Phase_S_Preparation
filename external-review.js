// External review cards, shared by ExternalReview.html and the individualized guidance pages.
//
//   <div id="er-stats"></div>                 summary boxes (ExternalReview.html only)
//   <div class="er-grid" data-er="all"></div>  every component
//   <div class="er-grid" data-er="ni"></div>   one component (or several: data-er="center,admin")
//
// Reviewers and dates come from reviews.json (made from Heather's reviewer spreadsheet by
// scripts/reviews_from_xlsx.py; a component's "reviewsFolder" links its own Dropbox folder of
// external reviews, and without one the card points to its WORKING DRAFTS folder).
// Document statuses come live from Smartsheet through the hub's relay (hub-config.js), and each
// document links to its assignment (go.html). Needs hub-config.js loaded first.
(function () {
  const ORDER = ['', 'Not Started', 'In Progress', 'Passed to a contributor', 'Ready for Review', 'With External Reviewers', 'Applying Reviewer Feedback', 'Finalized'];
  const PILL = { 'Not Started': 's1', 'In Progress': 's2', 'Passed to a contributor': 'sp', 'Ready for Review': 's3', 'With External Reviewers': 's7', 'Applying Reviewer Feedback': 's4', 'Finalized': 's5' };
  const CSS = `
.er-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:22px}
@media (max-width:900px){.er-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:480px){.er-stats{grid-template-columns:minmax(0,1fr)}}
.er-stat{background:#fff;border:1px solid #E4E0EC;border-radius:8px;padding:14px 16px;display:flex;flex-direction:column;gap:4px}
.er-stat .k{font-size:12px;letter-spacing:0.08em;text-transform:uppercase;font-weight:700;color:#6B6579}
.er-stat .v{font-family:Archivo,'Segoe UI',sans-serif;font-size:24px;font-weight:600;line-height:1.15;color:#1F1B2B}
.er-stat .s{font-size:13.5px;color:#4A4458}
.er-stat.hl{border-color:#512888;box-shadow:inset 3px 0 0 #512888}
.er-meter{height:8px;background:#EEEAF4;border-radius:4px;overflow:hidden;display:flex;margin-top:6px}
.er-meter i{display:block;height:100%}
.er-meter .rc{background:#512888}.er-meter .em{background:#B9A6DA}
.er-legend{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13.5px;color:#4A4458}
.er-legend span{display:inline-flex;align-items:center;gap:6px}
.er-grid .dot,.er-legend .dot{display:inline-block;width:11px;height:11px;border-radius:3px;flex:none}
.dot.rc{background:#512888}.dot.em{background:#B9A6DA}.dot.pl{background:#fff;border:1.5px dashed #B3AAC4}
.er-grid{display:flex;flex-direction:column;gap:16px}
.er-card{background:#fff;border:1px solid #E4E0EC;border-radius:8px;padding:20px 22px 16px;display:flex;flex-direction:column;gap:14px;scroll-margin-top:90px;text-align:left}
.er-card.mine{border-color:#512888;box-shadow:0 0 0 2px #EDE7F6}
.er-top{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.er-top h3{font-family:Archivo,'Segoe UI',sans-serif;font-size:19px;font-weight:600;margin:0;line-height:1.2;color:#1F1B2B}
.er-top .lead{display:block;font-size:13.5px;color:#6B6579;margin-top:3px}
.er-badge{font-size:12px;font-weight:700;padding:5px 9px;border-radius:999px;white-space:nowrap;line-height:1}
.er-badge.b0{background:#fff;color:#6B6579;border:1px dashed #C9C1D9}
.er-badge.b1{background:#E5E2F8;color:#3B3486}
.er-badge.b2{background:#FFF1CF;color:#7A5A00}
.er-badge.b3{background:#DDF1EC;color:#1F6B5E}
.er-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px 0;align-items:stretch}
.er-body > div{display:flex;flex-direction:column;gap:14px;min-width:0}
.er-body > div:first-child{padding-right:36px}
.er-body > div + div{padding-left:36px;border-left:1px solid #E4E0EC}
@media (max-width:760px){.er-body{grid-template-columns:minmax(0,1fr)}.er-body > div:first-child{padding-right:0}.er-body > div + div{padding-left:0;border-left:0}}
.er-count{display:flex;align-items:baseline;gap:8px}
.er-count b{font-family:Archivo,'Segoe UI',sans-serif;font-size:30px;font-weight:600;color:#1F1B2B;line-height:1}
.er-count span{font-size:14px;color:#4A4458}
.er-segs{display:flex;gap:4px;margin-top:8px}
.er-segs i{flex:1;height:10px;border-radius:3px;background:#fff;border:1.5px dashed #B3AAC4}
.er-segs i.em{background:#B9A6DA;border:1.5px solid #B9A6DA}
.er-segs i.rc{background:#512888;border:1.5px solid #512888}
.er-revs{list-style:none;margin:0;padding:0;border-top:1px solid #E4E0EC}
.er-revs li{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;margin:0;border-bottom:1px solid #F0EDF5;font-size:14.5px}
.er-revs .who{display:flex;align-items:center;gap:8px;min-width:0}
.er-revs .st{font-size:12.5px;color:#6B6579;white-space:nowrap}
.er-revs .st.rc{color:#512888;font-weight:700}
.er-revs .st.pt{color:#512888;white-space:normal;text-align:right}
.er-next{background:#F6F3FB;border:1px solid #E6DDF4;border-radius:6px;padding:10px 12px;font-size:14px;color:#4A4458}
.er-next b{color:#1F1B2B}
.er-docs h4{font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#512888;margin:0 0 6px}
.er-docs ul{list-style:none;margin:0;padding:0}
.er-docs li{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:5px 0;margin:0;font-size:14px}
.er-docs li a{color:#1F1B2B}
.er-docs li a:hover{color:#512888}
.er-note{font-size:13px;color:#6B6579;font-style:italic;margin:0}
.er-foot{display:flex;flex-wrap:wrap;gap:6px 20px;font-size:13.5px;border-top:1px solid #E4E0EC;padding-top:10px;margin-top:auto}
.er-src{margin:14px 0 0;font-size:13px;color:#6B6579}
.er-card .st-pill{display:inline-flex;align-items:center;white-space:nowrap;font-size:12px;font-weight:700;line-height:1;padding:5px 9px;border-radius:999px;border:1px solid transparent}
.st-pill.s0{background:#fff;color:#8A8599;border:1px dashed #C9C1D9}.st-pill.s1{background:#EEECF2;color:#4A4458}.st-pill.s2{background:#EDE6F7;color:#512888}
.st-pill.sp{background:#DDF1EC;color:#1F6B5E}.st-pill.s3{background:#FFF1CF;color:#7A5A00}.st-pill.s7{background:#E5E2F8;color:#3B3486}
.st-pill.s4{background:#E3EEF9;color:#2B5C8F}.st-pill.s5{background:#512888;color:#fff}
@media print{.er-card{break-inside:avoid}}
`;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const D = (iso) => new Date(iso + 'T12:00:00');
  const fmt = (iso) => iso ? D(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '';
  const pill = (p) => '<span class="st-pill ' + (PILL[p] || 's0') + '">' + esc(p || 'No status yet') + '</span>';
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const daysTo = (iso) => Math.round((D(iso) - today) / 86400000);

  const start = () => {
    const grids = Array.from(document.querySelectorAll('[data-er]'));
    const statsEl = document.getElementById('er-stats');
    if (!grids.length && !statsEl) return;
    if (!document.getElementById('er-css')) { const st = document.createElement('style'); st.id = 'er-css'; st.textContent = CSS; document.head.appendChild(st); }
    const onFullPage = /ExternalReview\.html$/i.test(location.pathname);

    fetch('reviews.json', { cache: 'no-store' }).then((r) => r.json()).then((data) => {
      const comps = data.components;
      const dt = data.dates;
      let rows = null;

      const card = (c) => {
        const n = c.reviewers.length, e = c.reviewers.filter((x) => x.emailed).length, r = c.reviewers.filter((x) => x.received).length;
        const badge = n && r === n ? ['b3', 'All reviews back'] : r ? ['b2', 'Reviews coming in'] : e ? ['b1', 'With reviewers'] : ['b0', 'Not yet sent'];
        const segs = c.reviewers.map((x) => '<i class="' + (x.received ? 'rc' : x.emailed ? 'em' : '') + '"></i>').join('');
        const revs = c.reviewers.map((x, i) => '<li><span class="who"><i class="dot ' + (x.received ? 'rc' : x.emailed ? 'em' : 'pl') + '"></i>' +
          esc(data.showNames ? x.name : 'Reviewer ' + (i + 1)) + '</span><span class="st' + (x.received ? ' rc' : x.partial ? ' pt' : '') + '">' +
          (x.received ? 'Review back ' + esc(fmt(x.received)) : x.partial ? 'Partly back: ' + esc(x.partial) : x.emailed ? 'Sent ' + esc(fmt(x.emailed)) : 'Not yet sent') + '</span></li>').join('');
        // Live document statuses; a multi-part document shows its least advanced part.
        const byId = rows ? Object.fromEntries(rows.map((x) => [String(x.id), x])) : {};
        const statusOf = (ids) => {
          const ps = ids.map((id) => (byId[id] || {}).progress || '');
          return ps.reduce((a, b) => (ORDER.indexOf(b) < ORDER.indexOf(a) ? b : a), ps[0]);
        };
        const docLine = (label, ids, extra) => '<li><a href="go.html?row=' + esc(ids[0]) + '">' + esc(label) + extra + '</a>' + (rows ? pill(statusOf(ids)) : '') + '</li>';
        const docs = c.docs.map((d) => docLine(d.label, d.rows, '')).join('') +
          docLine(onFullPage ? 'Revisions' : 'Your revisions', [c.revise], ' <span class="muted">· due ' + esc(fmt(dt.revisionsDue)) + '</span>');
        // Where reviews are saved: the component's own reviews folder, or else its WORKING DRAFTS folder.
        const first = byId[c.docs[0].rows[0]] || {};
        const own = c.reviewsFolder || '';
        const revUrl = own || first.folder || '';
        const folder = revUrl ? '<a href="' + esc(revUrl) + '" target="_blank" rel="noopener">' + (own ? 'Open the ' + esc(c.name) + ' reviews folder (Dropbox)' : 'Reviews are saved in WORKING DRAFTS') + '</a>' : '';
        const where = own ? 'the <a href="' + esc(own) + '" target="_blank" rel="noopener">' + esc(c.name) + ' reviews folder</a>' : 'WORKING DRAFTS';
        // The plain-language next step for the writer.
        const notReady = rows ? c.docs.filter((d) => ORDER.indexOf(statusOf(d.rows)) < ORDER.indexOf('Ready for Review')) : [];
        const showsAs = (d) => {
          if (d.rows.length > 1) {
            const ready = d.rows.filter((id) => ORDER.indexOf((byId[id] || {}).progress || '') >= ORDER.indexOf('Ready for Review')).length;
            return 'has ' + ready + ' of ' + d.rows.length + ' sections marked Ready for Review';
          }
          const st = statusOf(d.rows); return st ? 'still shows &ldquo;' + esc(st) + '&rdquo;' : 'has no status yet';
        };
        const plural = notReady.length > 1 || notReady.some((d) => d.rows.length > 1);
        let next;
        if (badge[0] === 'b0') next = notReady.length
          ? '<b>Before ' + esc(fmt(dt.sent)) + ':</b> ' + notReady.map((d) => 'the ' + esc(d.label) + ' ' + showsAs(d)).join(', and ') +
            '. When ' + (plural ? 'they&rsquo;re' : 'it&rsquo;s') + ' ready for the reviewers, please set ' + (plural ? 'them' : 'it') + ' to &ldquo;Ready for Review.&rdquo;'
          : '<b>' + (rows ? 'All set.</b> Everything is marked Ready for Review; ' : 'Next:</b> ') + 'Morgan sends the drafts to the reviewers ' + esc(fmt(dt.sent)) + '.';
        else if (badge[0] === 'b1') next = '<b>Nothing to do yet.</b> Reviews are due back ' + esc(fmt(dt.reviewsDue)) + ' and will be saved in ' + where + '.';
        else if (badge[0] === 'b2') next = '<b>' + r + ' of ' + n + ' reviews are back</b> and saved in ' + where + '. The rest are due ' + esc(fmt(dt.reviewsDue)) + '; Heather and Morgan then send you the must-fix list by ' + esc(fmt(dt.sorted)) + '.';
        else next = '<b>All reviews are back</b> in ' + where + '. Heather and Morgan send you the must-fix list by ' + esc(fmt(dt.sorted)) + '; then set your status to Applying Reviewer Feedback and revise by ' + esc(fmt(dt.revisionsDue)) + '.';
        const links = [
          onFullPage ? '<a href="' + esc(c.page) + '">Open the guidance page</a>' : '<a href="ExternalReview.html?c=' + esc(c.key) + '">See every component on the External Review page</a>',
          folder
        ].filter(Boolean).join('');
        return '<article class="er-card" id="' + (onFullPage ? '' : 'er-') + esc(c.key) + '">' +
          '<div class="er-top"><div><h3>' + esc(c.name) + '</h3><span class="lead">' + esc(c.lead) + '</span></div><span class="er-badge ' + badge[0] + '">' + badge[1] + '</span></div>' +
          '<div class="er-body"><div>' +
            '<div><div class="er-count"><b>' + r + ' of ' + n + '</b><span>reviews back</span></div><div class="er-segs" aria-hidden="true">' + segs + '</div></div>' +
            '<ul class="er-revs">' + revs + '</ul>' +
            (c.notes && c.notes.length ? '<p class="er-note">' + c.notes.map(esc).join(' ') + '</p>' : '') +
          '</div><div>' +
            '<div class="er-next">' + next + '</div>' +
            '<div class="er-docs"><h4>Documents under review</h4><ul>' + docs + '</ul></div>' +
          '</div></div>' +
          '<div class="er-foot">' + links + '</div>' +
          '</article>';
      };

      const draw = () => {
        if (statsEl) {
          let N = 0, E = 0, R = 0, sent = 0;
          comps.forEach((c) => {
            const n = c.reviewers.length, e = c.reviewers.filter((x) => x.emailed).length, r = c.reviewers.filter((x) => x.received).length;
            N += n; E += e; R += r; if (e) sent++;
          });
          const dd = daysTo(dt.reviewsDue);
          statsEl.innerHTML =
            '<div class="er-stat hl"><span class="k">Reviews back</span><span class="v">' + R + ' of ' + N + '</span>' +
              '<div class="er-meter" role="img" aria-label="' + R + ' reviews back, ' + (E - R) + ' sent and awaiting review, ' + (N - E) + ' not yet sent">' +
              '<i class="rc" style="width:' + (N ? R / N * 100 : 0) + '%"></i><i class="em" style="width:' + (N ? (E - R) / N * 100 : 0) + '%"></i></div>' +
              '<span class="s">' + E + ' of ' + N + ' reviews sent so far</span></div>' +
            '<div class="er-stat"><span class="k">Components sent</span><span class="v">' + sent + ' of ' + comps.length + '</span><span class="s">Drafts go out ' + esc(fmt(dt.sent)) + '</span></div>' +
            '<div class="er-stat"><span class="k">Reviews due back</span><span class="v">' + esc(fmt(dt.reviewsDue)) + '</span><span class="s">' +
              (dd > 1 ? dd + ' days from today' : dd === 1 ? 'Tomorrow' : dd === 0 ? 'Today' : 'Reviews are in') + '</span></div>' +
            '<div class="er-stat"><span class="k">Revisions due</span><span class="v">' + esc(fmt(dt.revisionsDue)) + '</span><span class="s">Must-fix changes to Aims and Strategy</span></div>';
        }
        grids.forEach((g) => {
          const want = g.dataset.er === 'all' ? comps.map((c) => c.key) : g.dataset.er.split(',').map((k) => k.trim());
          g.innerHTML = comps.filter((c) => want.includes(c.key)).map(card).join('');
        });
        const src = document.getElementById('er-src');
        if (src) src.innerHTML = 'Reviewer list updated ' + esc(data.updatedLabel) + ' from Heather&rsquo;s reviewer spreadsheet. ' +
          (rows ? 'Document statuses are live from Smartsheet.' : (window.CNAP_API ? 'Loading document statuses from Smartsheet…' : ''));
        // ExternalReview.html?c=ni (or #ni) highlights one component's card.
        if (onFullPage) {
          const want = (new URLSearchParams(location.search).get('c') || location.hash.slice(1)).toLowerCase();
          const el = want && document.getElementById(want);
          if (el) { el.classList.add('mine'); if (!draw.scrolled) { draw.scrolled = true; setTimeout(() => el.scrollIntoView({ block: 'start' }), 60); } }
        }
      };
      draw();
      const api = (window.CNAP_API || '').replace(/\/+$/, '');
      if (api) {
        fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'tasks' }) })
          .then((r) => r.json()).then((j) => { if (!j.error) { rows = j.rows || []; draw(); } }).catch(() => {});
      }
    }).catch(() => {
      grids.forEach((g) => { g.innerHTML = '<p class="muted">The reviewer list couldn&rsquo;t load. Please refresh to try again.</p>'; });
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
