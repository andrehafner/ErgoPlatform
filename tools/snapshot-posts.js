#!/usr/bin/env node
// Reads the published posts, with their full text, from the Ergo explorer and saves them to
// .cache/posts.json. The build turns that file into plain HTML: the cards on the News & Blog page,
// one page per post (/p/<id>/), the RSS feed and the X queue.
// It runs the same code the website runs in the browser (static/js/community.js), so the
// same rules decide what counts as a post. Needs Node 22+ and network access.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const site = require('js-yaml').load(fs.readFileSync(path.join(ROOT, 'site/site.yml'), 'utf8'));
// the explorer sometimes drops a request; a post must not vanish from the site because of that
const realFetch = async (u, o) => {
  for (let i = 0; ; i++) {
    try { const r = await fetch(u, o); if (r.ok || r.status === 404 || i >= 3) return r; } catch (e) { if (i >= 3) throw e; }
    await new Promise(ok => setTimeout(ok, 1500 * (i + 1)));
  }
};
const sandbox = {
  window: {}, console, TextEncoder, TextDecoder, URLSearchParams, crypto: globalThis.crypto, setTimeout, Uint8Array, Promise, JSON, Date, Math, Object, Array, String, Error,
  CompressionStream: globalThis.CompressionStream, DecompressionStream: globalThis.DecompressionStream, Response: globalThis.Response, Blob: globalThis.Blob,
  document: { body: { getAttribute: k => ({ 'data-explorer-api': site.explorerApi, 'data-explorer-ui': site.explorerUi, 'data-lang': 'en' })[k] || null }, querySelector: () => null, getElementById: () => null },
  fetch: (u, o) => u.startsWith('/community/') ? Promise.resolve({ ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(path.join(ROOT, u), 'utf8')) }) : realFetch(u, o),
};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'static/js/community.js'), 'utf8'), sandbox);
(async () => {
  const EPC = sandbox.window.EPC, S = await EPC.snapshot(() => {}), out = [];
  for (const h of S.posts) {
    const r = await realFetch(`${site.explorerApi}/api/v1/transactions/${h.txId}`);
    if (!r.ok) throw new Error(`transaction ${h.txId}: HTTP ${r.status}`);
    const body = await EPC.textOf({ meta: h.meta, tx: await r.json() });
    // earlier versions of an edited post: their pages forward to this one
    const olds = Object.keys(S.replacedBy).filter(old => { let id = old, n = 0; while (S.replacedBy[id] && n++ < 50) id = S.replacedBy[id]; return id === h.id; });
    out.push({ id: h.id, txId: h.txId, time: h.time, first: h.first || h.time, edited: !!h.edited, author: h.author, authorName: h.authorName, title: h.title, summary: h.summary, kind: h.kind, lang: h.lang, image: h.image, forX: !!h.forX, olds, body });
  }
  fs.mkdirSync(path.join(ROOT, '.cache'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, '.cache/posts.json'), JSON.stringify(out, null, 1));
  console.log(`Saved ${out.length} posts to .cache/posts.json`);
})().catch(e => { console.error('Snapshot failed:', e.message); process.exit(1); });
