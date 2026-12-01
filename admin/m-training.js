/* App: Training. The training guides staff download and send to customers: PDFs built by tools/training/build.js into
   admin/training/ (listed in admin/training/guides.json). Each guide: its cover, who it is for, Download PDF, Open, and
   Copy link to paste into an email or WhatsApp. Everyone with the app can use it; nothing here changes data. */
(function (L) {
  'use strict';
  var esc = L.esc, $ = L.$;
  var BASE = L.href('training');
  var DIR = '/admin/training/';
  var GROUPS = ['Independent stores', 'Stores in a group', 'Head offices', 'All Star (Autobarn)', 'Batteries', 'Stravik staff'];

  // the app's own styles, once
  if (!document.getElementById('trCss')) {
    var st = document.createElement('style'); st.id = 'trCss';
    st.textContent = '.tr-intro{max-width:760px;margin:0 0 18px;color:#444}' +
      '.tr-group{margin:0 0 26px}.tr-group h2{font-size:1.05rem;margin:0 0 10px}' +
      '.tr-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:14px}' +
      '.tr-card{background:#fff;border:1px solid #e1e4e1;border-radius:4px;display:grid;grid-template-columns:108px 1fr;gap:14px;padding:14px}' +
      '.tr-card img{width:108px;height:153px;object-fit:cover;border-radius:3px;border:1px solid #e1e4e1;background:#0b203d;display:block}' +
      '.tr-cover{width:108px;height:153px;border-radius:3px;background:#0b203d}' +
      '.tr-card h3{font-size:1rem;margin:0 0 4px;line-height:1.25}' +
      '.tr-for{font-size:.82rem;color:#8a6326;font-weight:600;margin:0 0 6px}' +
      '.tr-sum{font-size:.85rem;color:#444;margin:0 0 8px}' +
      '.tr-meta{font-size:.78rem;color:#777;margin:0 0 10px}' +
      '.tr-act{display:flex;flex-wrap:wrap;gap:6px}.tr-act .btn{font-size:.8rem}';
    document.head.appendChild(st);
  }
  var kb = function (n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' kB'; };
  var link = function (g) { return location.origin + DIR + g.file; };

  async function home() {
    L.cp({ crumbs: [['Training']], buttons: '' }); if ($('cpSearch')) $('cpSearch').innerHTML = '';
    try {
      var r = await fetch(DIR + 'guides.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) throw new Error('The list of guides could not be read (' + r.status + ')');
      var list = (await r.json()).guides || [];
      if (!list.length) return L.content(L.empty('No guides yet', 'The training guides appear here once they are built.'));
      var groups = GROUPS.concat(list.map(function (g) { return g.group; }).filter(function (x, i, a) { return GROUPS.indexOf(x) < 0 && a.indexOf(x) === i; }));
      var card = function (g) {
        var v = '?v=' + encodeURIComponent(g.built || '');
        return '<div class="tr-card">' + (g.thumb ? '<a href="' + DIR + g.file + v + '" target="_blank" rel="noopener"><img src="' + DIR + g.thumb + v + '" alt="" loading="lazy"></a>' : '<div class="tr-cover"></div>') +
          '<div><h3>' + esc(g.title) + (g.internal ? ' ' + L.pill('Staff only', 'warn') : '') + '</h3>' +
          '<p class="tr-for">For: ' + esc(g.audience) + '</p><p class="tr-sum">' + esc(g.summary) + '</p>' +
          '<p class="tr-meta">' + g.pages + ' pages · ' + kb(g.size) + ' · ' + esc(g.edition || '') + '</p>' +
          '<div class="tr-act"><a class="btn" href="' + DIR + g.file + v + '" download="' + esc('Stravik - ' + g.title + '.pdf') + '">Download PDF</a>' +
          '<a class="btn ghost" href="' + DIR + g.file + v + '" target="_blank" rel="noopener">Open</a>' +
          (g.internal ? '' : '<button type="button" class="btn ghost" data-copy="' + esc(link(g)) + '">Copy link</button>') + '</div></div></div>';
      };
      L.content('<p class="tr-intro">Guides to share with customers and to train them. Download a PDF to attach it, or copy its link to paste into an email or WhatsApp: anyone with the link can open it. The staff guide is for Stravik staff only.</p>' +
        groups.map(function (gr) {
          var gs = list.filter(function (g) { return g.group === gr; });
          return gs.length ? '<section class="tr-group"><h2>' + esc(gr) + '</h2><div class="tr-cards">' + gs.map(card).join('') + '</div></section>' : '';
        }).join(''));
      $('content').querySelectorAll('[data-copy]').forEach(function (b) {
        b.onclick = async function () {
          var u = b.getAttribute('data-copy');
          try { await navigator.clipboard.writeText(u); L.toast('Link copied'); }
          catch (e) { window.prompt('Copy this link', u); }
        };
      });
    } catch (e) { L.fail(e); }
  }

  L.register({
    key: 'training', name: 'Training', color: '#b98a45',
    icon: '<path d="M2 7l10-4 10 4-10 4z"/><path d="M6 9v5c0 1.7 2.7 3 6 3s6-1.3 6-3V9"/><path d="M22 7v6"/>',
    menus: [{ label: 'Guides', href: BASE }],
    route: function () { return home(); }
  });
})(window.LS);
