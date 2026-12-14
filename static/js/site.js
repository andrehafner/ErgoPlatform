// Small behaviours for the static site. No framework, no third-party code.
(function () {
  var doc = document, root = doc.documentElement;
  function on(sel, ev, fn) { doc.querySelectorAll(sel).forEach(function (el) { el.addEventListener(ev, function (e) { fn(e, el); }); }); }

  // light / dark
  on('[data-theme-toggle]', 'click', function () {
    var dark = !root.classList.contains('dark');
    root.classList.toggle('dark', dark); root.style.colorScheme = dark ? 'dark' : 'light';
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  });

  // dropdowns (language, main navigation)
  on('[data-dropdown] > button', 'click', function (e, btn) {
    var list = btn.parentNode.querySelector('ul'); var open = list.hidden;
    doc.querySelectorAll('[data-dropdown] > ul').forEach(function (l) { l.hidden = true; l.parentNode.querySelector('button').setAttribute('aria-expanded', 'false'); });
    list.hidden = !open; btn.setAttribute('aria-expanded', String(open)); e.stopPropagation();
  });
  doc.addEventListener('click', function () { doc.querySelectorAll('[data-dropdown] > ul').forEach(function (l) { l.hidden = true; }); });

  // mobile / full menu
  on('[data-menu-toggle]', 'click', function (e, btn) {
    var menu = doc.querySelector('[data-menu]'); if (!menu) return;
    menu.hidden = !menu.hidden; btn.setAttribute('aria-expanded', String(!menu.hidden));
  });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var m = doc.querySelector('[data-menu]'); if (m) m.hidden = true; } });

  // mark the current section in the main navigation
  var here = location.pathname.split('/')[2] || '';
  var doorOf = { articles: 'community', 'ergo-wallet-app': 'get-erg', ecosystem: 'get-erg', manifesto: 'about', blog: 'about', news: 'about', tags: 'about' };
  doc.querySelectorAll('.x-nav-item').forEach(function (it) { if (here && it.getAttribute('data-section') === (doorOf[here] || here)) { if (!doc.querySelector('.x-nav-item.is-here')) it.classList.add('is-here'); } });

  // search: the build writes /<lang>/search.json; nothing is sent anywhere
  (function () {
    var panel = doc.querySelector('[data-search]'); if (!panel) return;
    var input = panel.querySelector('input'), list = panel.querySelector('ul'), data = null, lang = doc.body.getAttribute('data-lang') || 'en';
    function open() { panel.hidden = false; input.value = ''; list.textContent = ''; input.focus(); if (!data) fetch('/' + lang + '/search.json').then(function (r) { return r.json(); }).then(function (d) { data = d; run(); }).catch(function () { data = []; }); }
    function close() { panel.hidden = true; }
    function run() {
      var q = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean); list.textContent = '';
      if (!q.length || !data) return;
      var hits = [];
      data.forEach(function (p) {
        var t = (p.t || '').toLowerCase(), x = (p.x || '').toLowerCase(), score = 0;
        for (var i = 0; i < q.length; i++) { if (t.indexOf(q[i]) >= 0) score += 5; else if (x.indexOf(q[i]) >= 0) score += 1; else return; }
        if (!/\/(blog|news|tags)\//.test(p.u)) score += 3;
        hits.push([score, p]);
      });
      hits.sort(function (a, b) { return b[0] - a[0]; });
      if (!hits.length) { var n = doc.createElement('li'); n.className = 'x-none'; n.textContent = list.getAttribute('data-none'); list.appendChild(n); return; }
      hits.slice(0, 12).forEach(function (h) {
        var li = doc.createElement('li'), a = doc.createElement('a'), b = doc.createElement('b'), s = doc.createElement('span');
        a.href = h[1].u; b.textContent = h[1].t || h[1].u; s.textContent = (h[1].x || '').slice(0, 140); a.appendChild(b); a.appendChild(s); li.appendChild(a); list.appendChild(li);
      });
    }
    on('[data-search-open]', 'click', open); on('[data-search-close]', 'click', close);
    panel.addEventListener('click', function (e) { if (e.target === panel) close(); });
    input.addEventListener('input', run);
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); if (e.key === '/' && panel.hidden && !/input|textarea/i.test((e.target.tagName || ''))) { e.preventDefault(); open(); } });
  })();

  // carousels (markup comes from the original design: .swiper > .swiper-wrapper > .swiper-slide)
  doc.querySelectorAll('.swiper').forEach(function (sw) {
    var wrap = sw.querySelector('.swiper-wrapper'); if (!wrap) return;
    var slides = wrap.children, i = 0, scope = sw.parentNode;
    function go(n) {
      i = (n + slides.length) % slides.length;
      wrap.style.transform = 'translateX(' + (-100 * i) + '%)';
      for (var k = 0; k < slides.length; k++) slides[k].classList.toggle('swiper-slide-active', k === i);
    }
    scope.querySelectorAll('[class*="swiper-prev"], [class*="swiper-button-prev"]').forEach(function (b) { b.classList.remove('swiper-button-disabled'); b.style.cursor = 'pointer'; b.addEventListener('click', function () { go(i - 1); }); });
    scope.querySelectorAll('[class*="swiper-next"], [class*="swiper-button-next"]').forEach(function (b) { b.classList.remove('swiper-button-disabled'); b.style.cursor = 'pointer'; b.addEventListener('click', function () { go(i + 1); }); });
    var x0 = null;
    sw.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    sw.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
    go(0);
  });

  // home hero: play the motion video that matches the theme, only in the visible (mobile or desktop) slot
  (function () {
    var vids = doc.querySelectorAll('[data-hero-video]'); if (!vids.length) return;
    var calm = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || (navigator.connection && navigator.connection.saveData);
    if (calm) return;
    function sync() {
      var dark = doc.documentElement.classList.contains('dark');
      vids.forEach(function (v) {
        if (!v.parentElement.offsetParent && !v.parentElement.offsetHeight) return;
        var src = v.getAttribute(dark ? 'data-dark' : 'data-light');
        if (v.getAttribute('src') === src) return;
        v.classList.remove('is-playing'); v.setAttribute('src', src); v.load();
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      });
    }
    vids.forEach(function (v) { v.addEventListener('playing', function () { v.classList.add('is-playing'); }); });
    sync();
    new MutationObserver(sync).observe(doc.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', sync);
  })();

  // exchanges: filter the cards by tag
  on('[data-ex-filter]', 'click', function (e, btn) {
    var box = btn.closest('.x-ex'), tag = btn.getAttribute('data-ex-filter');
    box.querySelectorAll('[data-ex-filter]').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    box.querySelectorAll('[data-ex-tags]').forEach(function (c) { c.hidden = !!tag && c.getAttribute('data-ex-tags').split('|').indexOf(tag) < 0; });
  });

  // "show more" on long lists
  doc.querySelectorAll('[data-paged]').forEach(function (grid) {
    var step = +grid.getAttribute('data-paged') || 12, shown = step, items = grid.children;
    var btn = grid.parentNode.querySelector('[data-more]');
    function apply() { for (var k = 0; k < items.length; k++) items[k].hidden = k >= shown; if (btn) btn.hidden = shown >= items.length; }
    if (btn) btn.addEventListener('click', function () { shown += step; apply(); });
    apply();
  });

  // contact form: no server here, so hand the message to the visitor's mail program
  doc.querySelectorAll('form').forEach(function (form) {
    if (form.hasAttribute('data-app')) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = [].map.call(form.querySelectorAll('input, textarea'), function (f) { return f.value.trim(); }).filter(Boolean);
      location.href = 'mailto:team@ergoplatform.org?subject=' + encodeURIComponent('Website contact: ' + (v[0] || '')) + '&body=' + encodeURIComponent(v.join('\n\n'));
    });
  });
  // live network numbers (home page) and the mining calculator (get-erg page), from the public explorer API
  var info = doc.getElementById('HomeInfo'), calc = doc.getElementById('MiningCalculator'), net2 = doc.querySelectorAll('[data-net]');
  if (info || calc || net2.length) {
    var api = doc.body.getAttribute('data-explorer-api') || 'https://api.ergoplatform.com';
    var num = function (n, d) { return n.toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
    var REWARD = 3;   // ERG per block
    fetch(api + '/info').then(function (r) { return r.json(); }).then(function (net) {
      net2.forEach(function (el) { var k = el.getAttribute('data-net'); el.textContent = k === 'hash' ? num(net.hashRate / 1e12, 2) + ' TH/s' : k === 'tx' ? num(net.transactionAverage) : num(Math.round(net.supply / 1e9)); });
      if (info) {
        var values = [null, num(Math.round(net.supply / 1e9)), num(net.transactionAverage), num(net.hashRate / 1e12, 2) + ' TH/s'];
        info.querySelectorAll('.inline-grid').forEach(function (grid, k) {
          var v = values[k % 4]; if (!v) return;
          grid.querySelectorAll('span').forEach(function (sp) { if (!sp.children.length) sp.textContent = v; });
        });
      }
      if (calc) {
        var input = calc.querySelector('input[name="hashrate"]'), cols = calc.querySelectorAll(':scope > div > div');
        var ps = cols.length > 1 ? cols[1].querySelectorAll('p') : [];
        if (!input || ps.length < 12) return;
        var price = parseFloat((ps[5].textContent || '').replace(/[^0-9.]/g, '')) || 0;
        var paint = function () {
          var erg = (parseFloat(input.value) || 0) * 1e6 / net.hashRate * 720 * REWARD;
          ps[1].textContent = num(erg, 2) + ' ERG';
          var usd = ps[2].querySelector('span'); if (usd) usd.textContent = '$' + num(erg * price, 2);
          ps[5].textContent = '$' + num(price, 2); ps[7].textContent = num(REWARD, 2) + ' ERG = '; ps[8].textContent = '$' + num(REWARD * price, 2);
          ps[10].textContent = num(net.hashRate / 1e12, 2) + ' ';
        };
        input.addEventListener('input', paint); paint();
        fetch('https://api.coingecko.com/api/v3/simple/price?ids=ergo&vs_currencies=usd').then(function (r) { return r.json(); }).then(function (j) { if (j && j.ergo && j.ergo.usd) { price = j.ergo.usd; paint(); } }).catch(function () {});
      }
    }).catch(function () {});
  }
})();
