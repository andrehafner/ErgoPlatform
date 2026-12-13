#!/usr/bin/env node
// Imports a JSON export of the old CMS posts into content/<lang>/{blog,news}/.
// Usage: node tools/import-cms.js <export.json> [covers.json]
// covers.json is a list of { post_id, locale, cover }. A cover is used only if the
// picture exists under static/ (CMS "/uploads/x.png" is looked up as /img/uploads/x.jpg).
// Files already in the repo that the export does not contain are left alone.
const fs = require('fs'), path = require('path'), yaml = require('js-yaml');
const ROOT = path.join(__dirname, '..');
const src = process.argv[2];
if (!src) { console.error('usage: node tools/import-cms.js <export.json>'); process.exit(1); }
const items = JSON.parse(fs.readFileSync(src, 'utf8'));
const covers = {};
if (process.argv[3]) for (const c of JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))) if (c.cover) covers[c.post_id] = c.cover;
const onDisk = u => u && u.startsWith('/') && fs.existsSync(path.join(ROOT, 'static', u)) && fs.statSync(path.join(ROOT, 'static', u)).isFile();
function coverOf(x) {
  const c = String(covers[x.id] || '').replace(/^https?:\/\/(www\.)?ergoplatform\.org/, '');
  const base = path.basename(c).replace(/\.[a-z]+$/i, '');
  for (const u of [c, `/img/uploads/${base}.jpg`, `/img${c}`, String(x.blog_photo || '').trim()]) if (onDisk(u)) return u;
  return '';
}
const norm = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const slugOf = s => String(s || '').normalize('NFKC').trim().replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '');
const clean = s => (s == null ? '' : String(s).trim());
const key = x => `${x.locale}/${x.type}`;

const blogSlugs = {}; // lang -> Set of blog slugs
for (const x of items) if (x.type === 'blog') (blogSlugs[x.locale] = blogSlugs[x.locale] || new Set()).add(slugOf(x.permalink));

// remove files the export replaces
const titles = {}, slugs = {};
for (const x of items) { (titles[key(x)] = titles[key(x)] || new Set()).add(norm(x.title)); (slugs[key(x)] = slugs[key(x)] || new Set()).add(slugOf(x.permalink)); }
let removed = 0, kept = [];
for (const k of Object.keys(titles)) {
  const dir = path.join(ROOT, 'content', k);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md')) continue;
    const m = fs.readFileSync(path.join(dir, f), 'utf8').match(/^---\n([\s\S]*?)\n---/);
    let t = ''; try { t = (yaml.load(m[1]) || {}).title; } catch (e) {}
    if (slugs[k].has(f.slice(0, -3)) || titles[k].has(norm(t))) { fs.unlinkSync(path.join(dir, f)); removed++; } else kept.push(`${k}/${f}`);
  }
}

const used = {}, seen = new Set();
let written = 0, skipped = 0;
for (const x of items.slice().sort((a, b) => a.id - b.id)) {
  const dup = `${key(x)}|${norm(x.title)}|${x.date}`;
  if (seen.has(dup)) { skipped++; continue; }
  seen.add(dup);
  const day = String(x.date || '').slice(0, 10);
  let slug = slugOf(x.permalink) || slugOf(x.title) || String(x.id);
  const u = used[key(x)] = used[key(x)] || new Set();
  if (u.has(slug)) { let i = 2; while (u.has(`${slug}-${i}`)) i++; slug = `${slug}-${i}`; }
  u.add(slug);
  const dated = /^\d{4}[-_]\d{2}/.test(slug);
  let file = (dated ? slug : `${day}-${slug}`).slice(0, 110).replace(/-+$/, '');
  const dir = path.join(ROOT, 'content', x.locale, x.type);
  fs.mkdirSync(dir, { recursive: true });
  while (fs.existsSync(path.join(dir, file + '.md'))) file += '-' + x.id;

  const fm = { title: clean(x.title), date: new Date(x.date + 'Z') };
  if (file !== slug) fm.slug = slug;
  let body = clean(x.content);
  if (x.type === 'blog') {
    if (clean(x.author)) fm.author = clean(x.author);
    if (clean(x.author_photo)) fm.authorPhoto = clean(x.author_photo);
  } else {
    if (clean(x.subtitle)) fm.subtitle = clean(x.subtitle);
    let url = clean(x.url).replace(/^[“"']+|[”"']+$/g, '');
    const m = url.match(/^(blog|news)\/(.+)$/);
    if (m) {
      // internal: points at a blog post, or at this item's own page
      if (m[1] === 'blog' && (blogSlugs[x.locale] || new Set()).has(slugOf(m[2]))) { fm.link = `/${x.locale}/blog/${slugOf(m[2])}/`; body = ''; }
    } else if (url) {
      if (!/^(https?:)?\//.test(url)) url = 'https://' + url;
      fm.link = url; if (!/^\//.test(url) || body.length < 200) body = body.length > 400 ? body : '';
    }
  }
  if (coverOf(x)) fm.blogPhoto = coverOf(x);
  const tags = clean(x.tag).split(',').map(s => s.trim()).filter(Boolean);
  if (tags.length) fm.tags = tags;
  fs.writeFileSync(path.join(dir, file + '.md'), `---\n${yaml.dump(fm, { lineWidth: 100 })}---\n${body ? body.replace(/\r\n/g, '\n') + '\n' : ''}`);
  written++;
}
console.log(`removed ${removed}, wrote ${written}, skipped ${skipped} duplicates, kept ${kept.length} repo-only files`);
for (const k of kept) console.log('  kept ' + k);
