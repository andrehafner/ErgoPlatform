#!/usr/bin/env node
// Reads the published community posts from the Ergo explorer and saves them to .cache/posts.json.
// The build uses that file for the RSS feed, the share pages (/p/<id>/) and the X queue.
// It runs the same code the website runs in the browser (static/js/community.js), so the
// same rules decide what counts as a post. Needs Node 22+ and network access.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const site = require('js-yaml').load(fs.readFileSync(path.join(ROOT, 'site/site.yml'), 'utf8'));
const realFetch = globalThis.fetch;
const sandbox = {
  window: {}, console, TextEncoder, TextDecoder, URLSearchParams, crypto: globalThis.crypto, setTimeout, Uint8Array, Promise, JSON, Date, Math, Object, Array, String, Error,
  CompressionStream: globalThis.CompressionStream, DecompressionStream: globalThis.DecompressionStream, Response: globalThis.Response, Blob: globalThis.Blob,
  document: { body: { getAttribute: k => ({ 'data-explorer-api': site.explorerApi, 'data-explorer-ui': site.explorerUi, 'data-lang': 'en' })[k] || null }, querySelector: () => null, getElementById: () => null },
  fetch: (u, o) => u.startsWith('/community/') ? Promise.resolve({ ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(path.join(ROOT, u), 'utf8')) }) : realFetch(u, o),
};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'static/js/community.js'), 'utf8'), sandbox);
(async () => {
  const posts = await sandbox.window.EPC.posts(() => {});
  const out = posts.map(h => ({ id: h.id, txId: h.txId, time: h.time, author: h.author, authorName: h.authorName, title: h.title, summary: h.summary, kind: h.kind, lang: h.lang, image: h.image, forX: !!h.forX }));
  fs.mkdirSync(path.join(ROOT, '.cache'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, '.cache/posts.json'), JSON.stringify(out, null, 1));
  console.log(`Saved ${out.length} community posts to .cache/posts.json`);
})().catch(e => { console.error('Snapshot failed:', e.message); process.exit(1); });
