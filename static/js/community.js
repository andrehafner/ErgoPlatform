// Community posts: articles and announcements stored in Ergo tokens.
//
// The format ("EPC 1") is documented in community/README.md. In short:
//   * A post is one token (amount 1) minted by its author.
//   * The minting transaction must SPEND an Ergo Platform Community pass token
//     (ids listed in community/tokens.json) and return it to the author. That is
//     the proof of authorship: nobody can plant a post on a member's wallet.
//   * Output 0 of that transaction holds the new token and the post:
//       R4 name ("EPC: <title>"), R5 summary, R6 "0" (EIP-4 token fields)
//       R7 JSON details, R8 first part of the text
//     Output 1 returns the pass. Outputs 2.. carry further parts of the text in R4.
//   * The post is shown while the token still exists. Burning it unpublishes it.
//
// Everything read from the chain is untrusted text: it is rendered as markdown with
// raw HTML switched off and then sanitised.
(function () {
  'use strict';
  var API = document.body.getAttribute('data-explorer-api') || 'https://api-p2p.ergoplatform.com';
  var UI = document.body.getAttribute('data-explorer-ui') || 'https://explorer.ergoplatform.com';
  var LANG = document.body.getAttribute('data-lang') || 'en';
  var PREFIX = 'EPC: ';
  var VERSION = 1;
  var MAX_TEXT_BYTES = 40000;      // stored size limit (after compression)
  var MAX_RAW_BYTES = 400000;      // refuse to unpack more than this
  var FIRST_BOX_BUDGET = 3500;     // bytes available for all registers of output 0
  var PART_BYTES = 3700;           // text bytes per extra box
  var DATA_BOX_VALUE = '2000000';  // 0.002 ERG: above the minimum for a full 4 KB box
  var enc = new TextEncoder(), dec = new TextDecoder('utf-8', { fatal: false });

  // ---------- small helpers ----------
  function $(id) { return document.getElementById(id); }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) { if (k === 'text') n.textContent = attrs[k]; else if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function hex(bytes) { var s = ''; for (var i = 0; i < bytes.length; i++) s += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16); return s; }
  function unhex(h) { var a = new Uint8Array(h.length / 2); for (var i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16); return a; }
  function concat(list) { var n = 0; list.forEach(function (b) { n += b.length; }); var out = new Uint8Array(n), o = 0; list.forEach(function (b) { out.set(b, o); o += b.length; }); return out; }
  function isId(s) { return typeof s === 'string' && /^[0-9a-f]{64}$/.test(s); }
  function shortAddr(a) { return a ? a.slice(0, 6) + '…' + a.slice(-6) : ''; }
  function fmtDate(ms) { try { return new Date(ms).toLocaleDateString(LANG === 'zh' ? 'zh-CN' : LANG, { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return new Date(ms).toISOString().slice(0, 10); } }
  async function sha256hex(bytes) { return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))); }
  async function pipe(bytes, stream, limit) {
    var w = stream.writable.getWriter(); w.write(bytes); w.close();
    var r = stream.readable.getReader(), parts = [], total = 0;
    for (;;) { var x = await r.read(); if (x.done) break; total += x.value.length; if (limit && total > limit) { r.cancel(); throw new Error('Post is too large to unpack.'); } parts.push(x.value); }
    return concat(parts);
  }
  function deflate(bytes) { return pipe(bytes, new CompressionStream('deflate-raw')); }
  function inflate(bytes) { return pipe(bytes, new DecompressionStream('deflate-raw'), MAX_RAW_BYTES); }
  async function api(path) {
    var r = await fetch(API + path, { headers: { accept: 'application/json' } });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('The Ergo explorer answered ' + r.status + '. Please try again in a moment.');
    return r.json();
  }
  // Coll[Byte] register as the explorer returns it -> bytes
  function regBytes(reg) {
    if (!reg) return null;
    var s = typeof reg === 'string' ? reg : reg.serializedValue;
    if (!s || !/^0e([0-9a-f]{2})+$/.test(s)) return null;
    var b = unhex(s), i = 1, len = 0, shift = 0;
    for (;;) { var c = b[i++]; len |= (c & 0x7f) << shift; if (!(c & 0x80)) break; shift += 7; if (shift > 28) return null; }
    if (i + len > b.length) return null;
    return b.subarray(i, i + len);
  }

  // ---------- allowlist ----------
  var listsPromise;
  function lists() {
    if (!listsPromise) listsPromise = Promise.all([fetch('/community/tokens.json').then(function (r) { return r.json(); }), fetch('/community/blocklist.json').then(function (r) { return r.json(); })]).then(function (x) {
      var passes = {}; (x[0].tokens || []).forEach(function (t) { if (t && isId(t.id)) passes[t.id] = t; });
      var blocked = {}; (x[1].articles || []).forEach(function (a) { var id = typeof a === 'string' ? a : a && a.id; if (isId(id)) blocked[id] = true; });
      return { passes: passes, blocked: blocked };
    });
    return listsPromise;
  }

  // ---------- reading posts ----------
  // Checks one transaction against the rules and returns the post header (no text yet), or null.
  function headerFromTx(tx, L) {
    if (!tx || !tx.outputs || !tx.outputs.length || !tx.inputs || !tx.inputs.length) return null;
    var out = tx.outputs[0], asset = (out.assets || [])[0];
    if (!asset || asset.tokenId !== tx.inputs[0].boxId || String(asset.amount) !== '1') return null;   // freshly minted, single token
    var passId = null;
    tx.inputs.forEach(function (i) { (i.assets || []).forEach(function (a) { if (L.passes[a.tokenId]) passId = passId || a.tokenId; }); });
    if (!passId) return null;                                                                          // pass was not spent here
    if (!tx.outputs.some(function (o) { return o.address === out.address && (o.assets || []).some(function (a) { return a.tokenId === passId; }); })) return null; // pass must come back to the author
    var R = out.additionalRegisters || {};
    var name = regBytes(R.R4), meta = regBytes(R.R7);
    if (!name || !meta || dec.decode(name).indexOf(PREFIX) !== 0) return null;
    var m; try { m = JSON.parse(dec.decode(meta)); } catch (e) { return null; }
    if (!m || m.epc !== VERSION || typeof m.title !== 'string') return null;
    if (L.blocked[asset.tokenId]) return null;
    return {
      id: asset.tokenId, txId: tx.id, time: tx.timestamp, confirmations: tx.numConfirmations, author: out.address, passId: passId,
      authorName: String(L.passes[passId].name || ''), title: m.title.slice(0, 200), kind: m.kind === 'announcement' ? 'announcement' : 'article',
      lang: typeof m.lang === 'string' ? m.lang.slice(0, 5) : '', image: safeImage(m.image), summary: dec.decode(regBytes(R.R5) || new Uint8Array()).slice(0, 600), meta: m, tx: tx
    };
  }
  async function textOf(h) {
    var m = h.meta, parts = [regBytes((h.tx.outputs[0].additionalRegisters || {}).R8) || new Uint8Array()];
    var n = Math.min(+m.parts || 1, 60);
    for (var i = 1; i < n; i++) { var o = h.tx.outputs[i + 1]; var b = o && regBytes((o.additionalRegisters || {}).R4); if (!b) throw new Error('This post is incomplete on chain.'); parts.push(b); }
    var packed = concat(parts);
    if (m.sha256 && (await sha256hex(packed)) !== m.sha256) throw new Error('This post failed its integrity check.');
    return dec.decode(m.enc === 'deflate' ? await inflate(packed) : packed);
  }
  async function stillExists(tokenId) { var r = await api('/api/v1/boxes/unspent/byTokenId/' + tokenId + '?limit=1'); return !!(r && r.items && r.items.length); }
  async function loadPost(tokenId) {
    var L = await lists(); if (!isId(tokenId) || L.blocked[tokenId]) return null;
    var box = await api('/api/v1/boxes/' + tokenId);            // the token id is the id of the first input of its mint transaction
    if (!box || !box.spentTransactionId) return null;
    var h = headerFromTx(await api('/api/v1/transactions/' + box.spentTransactionId), L);
    if (!h || h.id !== tokenId || !(await stillExists(tokenId))) return null;
    return h;
  }
  // All posts minted with any allowlisted pass, newest first.
  async function loadFeed(onProgress) {
    var L = await lists(), txIds = {}, ids = Object.keys(L.passes);
    for (var p = 0; p < ids.length; p++) {
      for (var offset = 0; offset < 2000; offset += 100) {
        var page = await api('/api/v1/boxes/byTokenId/' + ids[p] + '?limit=100&offset=' + offset);
        if (!page || !page.items) break;
        page.items.forEach(function (b) { if (b.index === 1 && b.mainChain !== false) txIds[b.transactionId] = true; });   // pass returns sit at output 1
        if (offset + 100 >= page.total) break;
      }
      if (onProgress) onProgress(p + 1, ids.length);
    }
    var headers = [], list = Object.keys(txIds);
    for (var i = 0; i < list.length; i += 6) {
      var batch = await Promise.all(list.slice(i, i + 6).map(function (id) { return api('/api/v1/transactions/' + id).catch(function () { return null; }); }));
      batch.forEach(function (tx) { var h = headerFromTx(tx, L); if (h) headers.push(h); });
    }
    return headers.sort(function (a, b) { return b.time - a.time; });
  }

  // Published posts (burned ones left out), remembered in this browser for ten minutes so
  // moving between pages does not ask the explorer again.
  var CACHE_KEY = 'epc-posts-v1', CACHE_MS = 10 * 60 * 1000;
  function forgetPosts() { try { localStorage.removeItem(CACHE_KEY); } catch (e) {} }
  async function publishedPosts(onProgress) {
    var L = await lists(), ids = Object.keys(L.passes).sort().join(',');
    var allowed = function (h) { return L.passes[h.passId] && !L.blocked[h.id]; };       // a revoked member or blocked post disappears at once
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (c && c.ids === ids && Date.now() - c.at < CACHE_MS && Array.isArray(c.posts)) return c.posts.filter(allowed);
    } catch (e) {}
    var all = await loadFeed(onProgress), posts = [];
    for (var i = 0; i < all.length; i++) {
      if (!(await stillExists(all[i].id).catch(function () { return true; }))) continue;   // burned = unpublished
      var h = Object.assign({}, all[i]); delete h.tx; posts.push(h);
    }
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), ids: ids, posts: posts })); } catch (e) {}
    return posts;
  }
  // run a task only when its box is about to scroll into view
  function whenNear(node, task) {
    if (!('IntersectionObserver' in window)) return task();
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); task(); } }, { rootMargin: '0px' });
    io.observe(node);
  }

  // ---------- safe rendering ----------
  function safeImage(u) { return typeof u === 'string' && /^https:\/\/[^\s"'<>]{4,300}$/.test(u) ? u : ''; }
  function renderMarkdown(md) {
    var escaped = String(md).replace(/&/g, '&amp;').replace(/</g, '&lt;');           // raw HTML in posts is shown as text, never run
    var html = window.marked.parse(escaped, { gfm: true, breaks: false });
    var clean = window.DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ['p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'em', 'del', 'blockquote', 'ul', 'ol', 'li', 'code', 'pre', 'a', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'align'], ALLOWED_URI_REGEXP: /^(https:|mailto:)/i, RETURN_DOM_FRAGMENT: true
    });
    clean.querySelectorAll('a').forEach(function (a) { a.setAttribute('rel', 'nofollow ugc noopener noreferrer'); a.setAttribute('target', '_blank'); });
    clean.querySelectorAll('img').forEach(function (i) { if (!safeImage(i.getAttribute('src'))) i.remove(); else { i.setAttribute('loading', 'lazy'); i.setAttribute('referrerpolicy', 'no-referrer'); } });
    return clean;
  }
  function byline(h) {
    return el('p', { class: 'x-card-date' }, [fmtDate(h.time), ' · ', el('a', { href: UI + '/en/addresses/' + h.author, target: '_blank', rel: 'noopener noreferrer', title: h.author, text: h.authorName || shortAddr(h.author) }), h.kind === 'announcement' ? ' · Announcement' : '']);
  }

  // ---------- page: feed ----------
  async function feedPage(root) {
    var status = $('epc-status'), grid = $('epc-feed');
    try {
      var L = await lists();
      if (!Object.keys(L.passes).length) { status.textContent = 'No community members have been added yet.'; return; }
      status.textContent = 'Reading posts from the Ergo blockchain…';
      var posts = await publishedPosts(function (a, b) { status.textContent = 'Reading posts from the Ergo blockchain… (' + a + '/' + b + ' members)'; });
      var shown = 0;
      for (var i = 0; i < posts.length; i++) {
        var h = posts[i];
        var href = '/' + LANG + '/articles/read/?id=' + h.id;
        grid.appendChild(el('article', { class: 'x-card' }, [
          h.image ? el('a', { class: 'x-card-img', href: href }, [el('img', { src: h.image, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' })]) : null,
          el('div', { class: 'x-card-body' }, [byline(h), el('h2', {}, [el('a', { href: href, text: h.title })]), el('p', { class: 'x-card-text', text: h.summary })])
        ]));
        shown++;
      }
      status.textContent = shown ? '' : 'No posts yet. Be the first to publish one.';
    } catch (e) { status.textContent = e.message || String(e); }
  }

  // ---------- home page: the three newest posts ----------
  async function latestBox(root) {
    var status = $('epc-status'), grid = $('epc-latest'), note = status.textContent;
    try {
      var L = await lists(); if (!Object.keys(L.passes).length) return;
      var posts = await publishedPosts(function () {}), shown = 0;
      for (var i = 0; i < posts.length && shown < 3; i++) {
        var h = posts[i];
        var who = h.authorName || shortAddr(h.author);
        grid.appendChild(el('a', { href: '/' + LANG + '/articles/read/?id=' + h.id }, [el('small', { text: who }), el('b', { text: h.title }), el('span', { text: h.summary })]));
        shown++;
      }
      status.textContent = shown ? note : 'No posts yet. Be the first to publish one.';
    } catch (e) { status.textContent = note; }
  }

  // ---------- page: read ----------
  async function readPage(root) {
    var status = $('epc-status'), box = $('epc-post');
    try {
      var id = new URLSearchParams(location.search).get('id');
      status.textContent = 'Reading the post from the Ergo blockchain…';
      var h = await loadPost(id);
      if (!h) { status.textContent = 'This post does not exist, was unpublished, or was not written by a community member.'; return; }
      var body = renderMarkdown(await textOf(h));
      document.title = h.title + ' | Ergo Platform';
      box.appendChild(el('h1', { class: 'font-vinila-extended x-post-title', text: h.title }));
      box.appendChild(byline(h));
      if (h.image) box.appendChild(el('p', {}, [el('img', { class: 'x-post-hero', src: h.image, alt: '', referrerpolicy: 'no-referrer' })]));
      var prose = el('div', { class: 'mdPage x-prose' }); prose.appendChild(body); box.appendChild(prose);
      box.appendChild(el('p', { class: 'x-epc-note' }, ['Written by a community member and stored on the Ergo blockchain. ', el('a', { href: UI + '/en/transactions/' + h.txId, target: '_blank', rel: 'noopener noreferrer', text: 'View the transaction' }), ' · ', el('a', { href: UI + '/en/token/' + h.id, target: '_blank', rel: 'noopener noreferrer', text: 'View the token' })]));
      status.textContent = '';
    } catch (e) { status.textContent = e.message || String(e); }
  }

  // ---------- building a post ----------
  // Returns everything needed for the transaction, plus sizes for the form.
  async function packPost(f) {
    var raw = enc.encode(f.body), packed = raw, encName = 'plain';
    if (typeof CompressionStream !== 'undefined') { var z = await deflate(raw); if (z.length < raw.length) { packed = z; encName = 'deflate'; } }
    var name = enc.encode((PREFIX + f.title).slice(0, 120)), summary = enc.encode(f.summary);
    var meta = { epc: VERSION, kind: f.kind, title: f.title, lang: f.lang, enc: encName, size: raw.length, parts: 1, sha256: await sha256hex(packed) };
    if (f.image) meta.image = f.image;
    var metaLen = function () { return enc.encode(JSON.stringify(meta)).length; };
    var room = Math.max(0, FIRST_BOX_BUDGET - name.length - summary.length - metaLen() - 8);
    var parts = [packed.subarray(0, room)];
    for (var o = room; o < packed.length; o += PART_BYTES) parts.push(packed.subarray(o, o + PART_BYTES));
    meta.parts = parts.length;
    return { name: name, summary: summary, meta: enc.encode(JSON.stringify(meta)), parts: parts, rawBytes: raw.length, packedBytes: packed.length, tooBig: packed.length > MAX_TEXT_BYTES || name.length + summary.length + metaLen() > FIRST_BOX_BUDGET };
  }
  // Pure function: wallet boxes in, unsigned transaction out. Exposed for tests as window.EPC.buildMintTx.
  function buildMintTx(F, o) {
    var coll = function (bytes) { return F.SColl(F.SByte, bytes).toHex(); };
    var passBox = o.boxes.find(function (b) { return (b.assets || []).some(function (a) { return a.tokenId === o.passId; }); });
    if (!passBox) throw new Error('Your wallet does not hold an Ergo Platform Community token.');
    var post = new F.OutputBuilder(DATA_BOX_VALUE, o.address).mintToken({ amount: '1', name: dec.decode(o.pack.name), decimals: 0 })
      .setAdditionalRegisters({ R4: coll(o.pack.name), R5: coll(o.pack.summary), R6: coll(enc.encode('0')), R7: coll(o.pack.meta), R8: coll(o.pack.parts[0]) });
    var outputs = [post, new F.OutputBuilder(F.SAFE_MIN_BOX_VALUE, o.address).addTokens({ tokenId: o.passId, amount: '1' })];
    for (var i = 1; i < o.pack.parts.length; i++) outputs.push(new F.OutputBuilder(DATA_BOX_VALUE, o.address).setAdditionalRegisters({ R4: coll(o.pack.parts[i]) }));
    // The pass box goes first so it is certainly spent; the new token id is the id of the first input.
    var rest = o.boxes.filter(function (b) { return b !== passBox; });
    return new F.TransactionBuilder(o.height).from([passBox].concat(rest)).configureSelector(function (s) { return s.ensureInclusion(passBox.boxId); })
      .to(outputs).sendChangeTo(o.address).payMinFee().build().toEIP12Object();
  }
  function buildBurnTx(F, o) {
    var box = o.boxes.find(function (b) { return (b.assets || []).some(function (a) { return a.tokenId === o.tokenId; }); });
    if (!box) throw new Error('This wallet does not hold that post.');
    return new F.TransactionBuilder(o.height).from([box].concat(o.boxes.filter(function (b) { return b !== box; }))).configureSelector(function (s) { return s.ensureInclusion(box.boxId); })
      .burnTokens({ tokenId: o.tokenId, amount: '1' }).sendChangeTo(o.address).payMinFee().build().toEIP12Object();
  }

  // ---------- page: submit ----------
  async function connectWallet() {
    if (!window.ergoConnector || !window.ergoConnector.nautilus) throw new Error('The Nautilus wallet extension was not found. Install Nautilus in a desktop browser and reload this page.');
    if (!(await window.ergoConnector.nautilus.connect())) throw new Error('The wallet connection was declined.');
    var ergo = window.ergo || (await window.ergoConnector.nautilus.getContext());
    return ergo;
  }
  function submitPage(root) {
    var form = $('epc-form'), status = $('epc-status'), preview = $('epc-preview'), size = $('epc-size'), publish = $('epc-publish'), connectBtn = $('epc-connect'), walletInfo = $('epc-wallet'), mine = $('epc-mine');
    var wallet = null, passId = null, timer = null;
    function fields() { var d = new FormData(form); return { kind: d.get('kind') === 'announcement' ? 'announcement' : 'article', title: String(d.get('title') || '').trim(), summary: String(d.get('summary') || '').trim(), lang: String(d.get('lang') || LANG), image: String(d.get('image') || '').trim(), body: String(d.get('body') || '') }; }
    function problems(f, pack) {
      if (!f.title) return 'Add a title.';
      if (!f.body.trim()) return 'Write the text of your post.';
      if (f.image && !safeImage(f.image)) return 'The cover image must be an https:// link.';
      if (pack.tooBig) return 'This post is too long to store. Shorten the text, title or summary.';
      return '';
    }
    async function refresh() {
      var f = fields(), pack = await packPost(f), bad = problems(f, pack);
      preview.textContent = ''; preview.appendChild(renderMarkdown(f.body));
      size.textContent = pack.rawBytes.toLocaleString() + ' bytes of text, stored as ' + pack.packedBytes.toLocaleString() + ' bytes in ' + pack.parts.length + (pack.parts.length === 1 ? ' box' : ' boxes') + ' (limit ' + MAX_TEXT_BYTES.toLocaleString() + '). About ' + ((pack.parts.length * 2 + 1) / 1000).toFixed(3) + ' ERG stays in your wallet inside those boxes; the network fee is 0.0011 ERG.';
      publish.disabled = !!bad || !wallet || !passId;
      status.textContent = bad && (f.title || f.body) ? bad : (!wallet ? 'Connect your wallet to publish.' : (!passId ? 'This wallet holds no Ergo Platform Community token, so it cannot publish here.' : ''));
      return { f: f, pack: pack, bad: bad };
    }
    form.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(refresh, 250); });
    connectBtn.addEventListener('click', async function () {
      try {
        status.textContent = 'Connecting…'; wallet = await connectWallet();
        var L = await lists(), boxes = await wallet.get_utxos(), address = await wallet.get_change_address();
        passId = null; var held = [];
        boxes.forEach(function (b) { (b.assets || []).forEach(function (a) { if (L.passes[a.tokenId]) passId = passId || a.tokenId; held.push(a.tokenId); }); });
        walletInfo.textContent = 'Connected: ' + shortAddr(address) + (passId ? ' · community member' + (L.passes[passId].name ? ' “' + L.passes[passId].name + '”' : '') : '');
        connectBtn.hidden = true; await refresh(); showMine(held, L);
      } catch (e) { status.textContent = e.info || e.message || String(e); }
    });
    // posts held by this wallet, with an unpublish (burn) button
    async function showMine(held, L) {
      mine.textContent = '';
      for (var i = 0; i < held.length && i < 300; i++) {
        var box = await api('/api/v1/boxes/' + held[i]).catch(function () { return null; }); if (!box || !box.spentTransactionId) continue;
        var tx = await api('/api/v1/transactions/' + box.spentTransactionId).catch(function () { return null; });
        var h = headerFromTx(tx, L); if (!h || h.id !== held[i]) continue;
        (function (h) {
          var btn = el('button', { type: 'button', class: 'x-btn x-btn-ghost', text: 'Unpublish' });
          btn.addEventListener('click', async function () {
            if (!confirm('Unpublish “' + h.title + '”? This burns the token and cannot be undone.')) return;
            try { var tx = buildBurnTx(window.Fleet, { boxes: await wallet.get_utxos(), address: await wallet.get_change_address(), height: await wallet.get_current_height(), tokenId: h.id }); var id = await wallet.submit_tx(await wallet.sign_tx(tx)); forgetPosts(); btn.disabled = true; btn.textContent = 'Unpublishing…'; status.textContent = 'Unpublish sent: ' + id; } catch (e) { status.textContent = e.info || e.message || String(e); }
          });
          mine.appendChild(el('li', {}, [el('a', { href: '/' + LANG + '/articles/read/?id=' + h.id, text: h.title }), ' ', btn]));
        })(h);
      }
      $('epc-mine-wrap').hidden = !mine.children.length;
    }
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      try {
        var r = await refresh(); if (r.bad || !wallet || !passId) return;
        publish.disabled = true; status.textContent = 'Building the transaction…';
        var tx = buildMintTx(window.Fleet, { boxes: await wallet.get_utxos(), address: await wallet.get_change_address(), height: await wallet.get_current_height(), passId: passId, pack: r.pack });
        var tokenId = tx.inputs[0].boxId;
        status.textContent = 'Please check and sign the transaction in your wallet…';
        var txId = await wallet.submit_tx(await wallet.sign_tx(tx)); forgetPosts();
        status.textContent = '';
        $('epc-done').hidden = false;
        $('epc-done').appendChild(el('p', {}, ['Published. It appears on the site once the transaction is confirmed (about two minutes). ', el('a', { href: '/' + LANG + '/articles/read/?id=' + tokenId, text: 'Your post' }), ' · ', el('a', { href: UI + '/en/transactions/' + txId, target: '_blank', rel: 'noopener noreferrer', text: 'Transaction' })]));
        form.hidden = true;
      } catch (e2) { publish.disabled = false; status.textContent = e2.info || e2.message || String(e2); }
    });
    refresh();
  }

  window.EPC = { buildMintTx: buildMintTx, buildBurnTx: buildBurnTx, packPost: packPost, headerFromTx: headerFromTx, textOf: textOf, renderMarkdown: renderMarkdown, regBytes: regBytes };
  var app = document.querySelector('[data-epc]');
  if (app) ({ feed: feedPage, read: readPage, submit: submitPage, latest: function (root) { whenNear(root, function () { latestBox(root); }); } })[app.getAttribute('data-epc')](app);
})();
