#!/usr/bin/env node
// Reads the featured projects from the ErgoLand directory (featured.json + projects.json in its
// repository) and saves them to .cache/featured.json for the "Popular services" page.
//   node tools/snapshot-featured.js                      from GitHub
//   node tools/snapshot-featured.js <ergoland dir> <out>  from a local checkout, e.g. to refresh
//                                                         the fallback copy site/data/featured.json
// Only plain text and https links are taken over, and at most 12 entries.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const SRC = 'https://raw.githubusercontent.com/andrehafner/ErgoLand/main/';
const LOGOS = 'https://ergoland.ergoplatform.com/';
const [dir, outArg] = process.argv.slice(2);
const load = async name => {
  if (dir) return JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
  const r = await fetch(SRC + name, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`);
  return r.json();
};
const text = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
(async () => {
  const [featured, projectsData] = await Promise.all([load('featured.json'), load('projects.json')]);
  const projects = (Array.isArray(projectsData) ? projectsData : projectsData.projects || []).filter(p => p && p.publish !== false && p.category !== 'Archive');
  const out = [];
  for (const entry of Array.isArray(featured) ? featured : []) {
    const want = typeof entry === 'string' ? { name: entry } : entry || {};
    const name = String(want.name || '').trim().toLowerCase();
    const p = projects.find(x => String(x.name || '').trim().toLowerCase() === name && (!want.websiteLink || x.websiteLink === want.websiteLink));
    if (!p || !/^https:\/\/[^\s"'<>]+$/.test(p.websiteLink || '') || out.some(o => o.url === p.websiteLink)) continue;
    out.push({ name: text(p.name, 60), description: text(p.description, 220), url: p.websiteLink, logo: /^logo\/project\/[A-Za-z0-9._-]+\.(png|svg|jpg|jpeg|webp)$/.test(p.logo || '') ? LOGOS + p.logo : null });
    if (out.length === 12) break;
  }
  if (!out.length) throw new Error('no featured projects found');
  const file = outArg ? path.resolve(outArg) : path.join(ROOT, '.cache/featured.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(out, null, 1) + '\n');
  console.log(`Saved ${out.length} featured services to ${path.relative(ROOT, file)}`);
})().catch(e => { console.error('Featured snapshot failed:', e.message); process.exit(1); });
