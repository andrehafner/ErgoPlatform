#!/usr/bin/env node
// Static site generator for ergoplatform.org.
// Reads markdown from content/, templates from site/, and writes plain HTML to dist/.
// No database, no server code: the output folder is the whole site.
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const { marked } = require('marked');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'dist');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const exists = f => fs.existsSync(path.join(ROOT, f));
const write = (f, s) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const site = yaml.load(read('site/site.yml'));
const LANGS = Object.keys(site.languages);
const DEF = site.defaultLanguage;
const i18n = {};
for (const l of LANGS) i18n[l] = Object.assign({}, yaml.load(read(`site/i18n/${DEF}.yml`)), exists(`site/i18n/${l}.yml`) ? yaml.load(read(`site/i18n/${l}.yml`)) : {});
const partial = n => read(`site/partials/${n}.html`);
const svgCache = {};
const svg = n => svgCache[n] || (svgCache[n] = exists(`site/svg/${n}.svg`) ? read(`site/svg/${n}.svg`).trim() : `<!-- missing svg ${esc(n)} -->`);

// Adds ?v=<hash> to a CSS/JS address, so browsers and Cloudflare fetch the new file whenever it changes.
const verCache = {};
const asset = u => { if (!(u in verCache)) verCache[u] = exists('static' + u) ? `${u}?v=${require('crypto').createHash('sha1').update(fs.readFileSync(path.join(ROOT, 'static' + u))).digest('hex').slice(0, 10)}` : u; return verCache[u]; };

// ---------- content loading ----------
function parse(file) {
  const text = read(file).replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  let data = {};
  if (m) { try { data = yaml.load(m[1]) || {}; } catch (e) { throw new Error(`${file}: front matter is not valid YAML (${e.message.split('\n')[0]})`); } }
  return { data, body: m ? m[2] : text, file };
}
const isHtmlBody = b => /^\s*</.test(b) && !/\n\s*\n\s*[^\s<]/.test(b.trim());
function renderBody(body) { return isHtmlBody(body) ? body : marked.parse(body, { gfm: true }); }
const plain = html => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const truncate = (s, n) => s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…';
const toDate = d => { const x = d instanceof Date ? d : new Date(d); return isNaN(x) ? new Date(0) : x; };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fmtDate = (d, lang) => lang === 'zh' ? `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${String(d.getUTCDate()).padStart(2, '0')}` : `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}, ${d.getUTCFullYear()}`;
const tagSlug = t => String(t).trim().toLowerCase().replace(/\s+/g, '-');
const localUrl = u => String(u || '').replace(/^https?:\/\/(www\.)?ergoplatform\.org\//, '/');

function loadCollection(lang, name) {
  const dir = `content/${lang}/${name}`; if (!exists(dir)) return [];
  const items = [];
  for (const f of fs.readdirSync(path.join(ROOT, dir))) {
    if (!f.endsWith('.md')) continue;
    const { data, body, file } = parse(`${dir}/${f}`);
    const slug = data.slug || f.slice(0, -3);
    const date = toDate(data.date);
    const it = { lang, slug, file, data, title: String(data.title || slug).trim(), date, tags: Array.isArray(data.tags) ? data.tags.filter(Boolean) : [] };
    if (name === 'blog') { it.html = renderBody(body); it.url = `/${lang}/blog/${slug}/`; it.summary = truncate(plain(it.html), 220); it.image = localUrl(data.blogPhoto); it.author = data.author || ''; it.authorPhoto = localUrl(data.authorPhoto); }
    else {
      // a news item is a link card, unless it has text of its own: then it gets a page
      it.summary = String(data.subtitle || data.subTitle || '').trim();
      if (body.trim()) { it.html = renderBody(body); it.url = `/${lang}/news/${slug}/`; it.link = localUrl(data.link); it.image = localUrl(data.blogPhoto); if (!it.summary) it.summary = truncate(plain(it.html), 220); }
      else it.url = localUrl(data.link) || '';
    }
    items.push(it);
  }
  return items.sort((a, b) => b.date - a.date || a.slug.localeCompare(b.slug));
}
const posts = {}, news = {};
for (const l of LANGS) { posts[l] = loadCollection(l, 'blog'); news[l] = loadCollection(l, 'news'); }
const postsFor = l => posts[l].length ? posts[l] : posts[DEF];
const newsFor = l => news[l].length ? news[l] : news[DEF];

// ---------- shared pieces ----------
function t(lang, key) { const v = i18n[lang][key]; return v == null ? key : esc(v); }
function languageMenu(lang, alternates) {
  const items = LANGS.map(l => `<li><a href="${alternates[l] || `/${l}/`}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${esc(site.languages[l])}</a></li>`).join('');
  return `<div class="x-lang" data-dropdown><button type="button" class="x-lang-btn" aria-haspopup="true" aria-expanded="false" aria-label="Language: ${esc(site.languages[lang])}"><span>${lang.toUpperCase()}</span><svg width="12" height="7" viewBox="0 0 17 10" aria-hidden="true"><path fill="currentColor" d="M0 1.415 8.485 9.9l8.485-8.485L15.556 0 8.485 7.072 1.414 0 0 1.415Z"/></svg></button><ul class="x-lang-list" hidden>${items}</ul></div>`;
}
const NAV = (yaml.load(read('site/nav.yml')) || {}).doors || [];
const navHref = (h, lang) => String(h).replace('{lang}', lang);
const navA = (l, lang) => { const h = navHref(l.href, lang), ext = /^https?:/.test(h); return `<a href="${esc(h)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${t(lang, l.label)}</a>`; };
const CHEV = '<svg width="10" height="6" viewBox="0 0 17 10" aria-hidden="true"><path fill="currentColor" d="M0 1.415 8.485 9.9l8.485-8.485L15.556 0 8.485 7.072 1.414 0 0 1.415Z"/></svg>';
const navHeader = lang => `<nav class="x-nav" aria-label="Main">${NAV.map(d => `<div class="x-nav-item" data-dropdown data-section="${esc(navHref(d.href, lang).split('/')[2] || '')}"><button type="button" aria-haspopup="true" aria-expanded="false">${t(lang, d.label)}${CHEV}</button><ul hidden>${d.links.map(l => `<li>${navA(l, lang)}</li>`).join('')}</ul></div>`).join('')}</nav>`;
const navFooter = lang => `<div class="x-ft-nav">${NAV.map(d => `<div><p>${navA(d, lang)}</p><ul>${d.links.map(l => `<li>${navA(l, lang)}</li>`).join('')}</ul></div>`).join('')}</div>`;
const SEARCH_ICON = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
const searchButton = lang => `<button type="button" class="x-hd-search" data-search-open aria-label="${t(lang, 'n_search')}">${SEARCH_ICON}</button>`;
const searchPanel = lang => `<div class="x-search" data-search hidden><div class="x-search-box" role="dialog" aria-label="${t(lang, 'n_search')}"><label class="x-search-field">${SEARCH_ICON}<input type="search" placeholder="${t(lang, 'n_search_ph')}" aria-label="${t(lang, 'n_search')}" autocomplete="off"><button type="button" data-search-close aria-label="Close">✕</button></label><div class="x-search-chain" data-search-chain data-src="${esc(asset('/js/community.js'))}" data-read="/${lang}/articles/read/?id=" hidden><p><b>${t(lang, 'n_posts')}</b><span data-wait><i class="x-spin"></i>${t(lang, 'j_reading')}</span></p><ul class="x-search-results"></ul></div><ul class="x-search-results" data-none="${t(lang, 'n_search_none')}"></ul></div></div>`;
const themeToggle = lang => `<button type="button" class="x-theme" data-theme-toggle aria-label="${t(lang, 'theme')}"><span class="x-theme-knob"></span></button>`;
const menuButton = lang => `<button type="button" class="x-menu-btn" data-menu-toggle aria-label="${t(lang, 'open_menu')}" aria-expanded="false"><svg width="50" height="25" xmlns="http://www.w3.org/2000/svg" class="fill-current text-black dark:text-white"><path d="M0 0h50v3H0zM0 11h50v3H0zM0 22h50v3H0z"></path></svg></button>`;
function mobileMenu(lang, alternates) {
  return `<nav class="x-menu" data-menu hidden><div class="x-menu-inner">
  <div class="x-menu-groups">${NAV.map(d => `<div><p>${navA(d, lang)}</p>${d.links.map(l => navA(l, lang)).join('')}</div>`).join('')}</div>
  <div class="x-menu-langs">${LANGS.map(l => `<a href="${alternates[l] || `/${l}/`}"${l === lang ? ' aria-current="true"' : ''}>${esc(site.languages[l])}</a>`).join('')}</div>
</div></nav>`;
}
function footerList(lang, items) {
  return `<ul class="hidden md:block">${items.slice(0, 5).map(p => `<li class="mb-4"><a href="${esc(p.url || `/${lang}/news/`)}"><span class="text-black dark:text-gray-300 cursor-pointer x-clamp">${esc(truncate(p.title, 60))}</span></a></li>`).join('')}</ul>`;
}
// list of exchanges on the Get ERG page, from site/data/exchanges.yml
function exchangesBlock(lang) {
  const list = (yaml.load(read('site/data/exchanges.yml')) || {}).exchanges || [];
  const tags = []; for (const e of list) for (const tg of e.tags || []) if (!tags.includes(tg)) tags.push(tg);
  const tagLabel = tg => { const k = 'x_tag_' + tg.toLowerCase().replace(/[^a-z0-9]+/g, '_'); return i18n[lang][k] ?? i18n[DEF][k] ?? tg; };
  const btn = (v, label, on) => `<button type="button" data-ex-filter="${esc(v)}" aria-pressed="${on ? 'true' : 'false'}">${esc(label)}</button>`;
  const card = e => `<a class="x-ex-card" href="${esc(e.url)}" target="_blank" rel="noopener noreferrer nofollow" data-ex-tags="${esc((e.tags || []).join('|'))}"><b>${esc(e.name)}</b><span class="x-ex-tags">${(e.tags || []).map(tg => `<i>${esc(tagLabel(tg))}</i>`).join('')}</span></a>`;
  // two groups: exchanges (regular money to crypto) and swaps (crypto to crypto)
  const group = type => { const own = list.filter(e => (e.type === 'swap' ? 'swap' : 'exchange') === type); return own.length ? `<div class="x-ex-group"><h3>${t(lang, 'x_type_' + type)}</h3><p>${t(lang, 'x_type_' + type + '_t')}</p><div class="x-ex-grid">${own.map(card).join('')}</div></div>` : ''; };
  return `<div class="x-ex"><p class="x-ex-filters">${btn('', t(lang, 'g_exchanges_all'), true)}${tags.map(tg => btn(tg, tagLabel(tg))).join('')}</p>${group('exchange')}${group('swap')}</div>`;
}
const MARK = { yes: 'p_yes', no: 'p_no', partial: 'p_partial' };
function walletsBlock(lang) {
  const d = yaml.load(read('site/data/wallets.yml')) || {}, feats = d.features || [];
  const state = v => v === true || v === 'yes' ? 'yes' : v === 'partial' ? 'partial' : 'no';
  const row = w => { const ext = /^https?:/.test(w.url); return `<tr><th scope="row"><a href="${esc(String(w.url).replace('{lang}', lang))}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}><b>${esc(w.name)}</b><span>${t(lang, w.note)}</span></a></th>${feats.map(f => { const st = state(w[f.key]); return `<td><i class="x-mark x-mark-${st}" title="${t(lang, MARK[st])}"></i><span class="sr-only">${t(lang, MARK[st])}</span></td>`; }).join('')}</tr>`; };
  return `<div class="x-wallets"><table><thead><tr><th scope="col">${t(lang, 'p_wallet')}</th>${feats.map(f => `<th scope="col">${t(lang, f.label)}</th>`).join('')}</tr></thead>
${(d.groups || []).map(g => `<tbody><tr class="x-wal-group"><th colspan="${feats.length + 1}" scope="colgroup">${(g.title || []).map(k => t(lang, k)).join(' ')}</th></tr>${(g.wallets || []).map(row).join('')}</tbody>`).join('')}</table>
<p class="x-legend">${['yes', 'partial', 'no'].map(st => `<span><i class="x-mark x-mark-${st}"></i>${t(lang, MARK[st])}</span>`).join('')}</p></div>`;
}
function linksBlock(name, file = 'links') {
  const list = (yaml.load(read(`site/data/${file}.yml`)) || {})[name] || [];
  return `<div class="x-chips">${list.map(l => `<a class="x-chip" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(l.name)}</b>${l.note ? `<span>${esc(l.note)}</span>` : ''}${svg('arrow')}</a>`).join('')}</div>`;
}
// one card per contributor token; the browser adds each member's posts from the chain
// where a mirror finds the list of file hashes of the official build (see "verify.json" below)
const VERIFY_URL = site.repo.replace('https://github.com/', 'https://raw.githubusercontent.com/') + '/live/verify.json';
function contributorsBlock(lang) {
  const list = (JSON.parse(read('community/tokens.json')).tokens || []).filter(m => /^[0-9a-f]{64}$/.test(m.id || ''));
  return `<div class="x-cards x-members">${list.map(m => `<div class="x-card" data-member="${m.id}"><b>${esc(m.name || '')}</b><span data-count>&nbsp;</span><ul></ul><a href="${esc(site.explorerUi)}/en/token/${m.id}" target="_blank" rel="noopener noreferrer">${t(lang, 'co_token')}${svg('arrow')}</a></div>`).join('')}</div>`;
}
// "Popular services": the projects featured on ErgoLand. tools/snapshot-featured.js refreshes
// .cache/featured.json before a build; site/data/featured.json is the copy used when it could not.
function featuredBlock(lang) {
  let list = [];
  for (const f of ['.cache/featured.json', 'site/data/featured.json']) if (exists(f)) { try { const d = JSON.parse(read(f)); if (Array.isArray(d) && d.length) { list = d; break; } } catch (e) {} }
  return `<div class="x-cards x-cards-3 x-services">${list.filter(p => /^https:\/\//.test(p.url || '')).slice(0, 12).map(p => `<div class="x-card">${/^https:\/\//.test(p.logo || '') ? `<img src="${esc(p.logo)}" alt="" width="44" height="44" loading="lazy" data-hide-broken>` : ''}<b>${esc(p.name)}</b><span>${esc(p.description || '')}</span><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer nofollow">${esc(p.url.replace(/^https:\/\/(www\.)?/, '').replace(/\/.*$/, ''))}${svg('arrow')}</a></div>`).join('')}</div>`;
}
// the newest older news and blog posts, mixed by date: the start of the News & Blog page, and the
// three items the home page shows until posts from the chain arrive
// ---------- posts from the blockchain ----------
// tools/snapshot-posts.js reads them (with their text) into .cache/posts.json before the build, so
// they are plain HTML here: search engines and AI readers see them, and pages show at once. The
// script on the page still asks the chain, to catch a post published since the last build.
const SNAP = exists('.cache/posts.json') ? JSON.parse(read('.cache/posts.json')).filter(p => /^[0-9a-f]{64}$/.test(p.id)) : [];
const snapLang = p => LANGS.includes(p.lang) ? p.lang : DEF;
const snapDate = (ms, lang) => new Date(ms).toLocaleDateString(lang === 'zh' ? 'zh-CN' : lang, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const snapImage = u => typeof u === 'string' && /^https:\/\/[^\s"'<>]{4,300}$/.test(u) ? u : '';
const kindKey = k => k === 'announcement' ? 'j_announcement' : k === 'news' ? 'j_k_news' : k === 'blog' ? 'j_k_blog' : 'j_k_article';
const shortAddr = a => a ? a.slice(0, 6) + '…' + a.slice(-6) : '';
const snapByline = (p, lang) => `<p class="x-card-date">${esc(snapDate(p.first || p.time, lang))} · <a href="${esc(site.explorerUi)}/en/addresses/${esc(p.author)}" target="_blank" rel="noopener noreferrer" title="${esc(p.author)}">${esc(p.authorName || shortAddr(p.author))}</a> · ${t(lang, kindKey(p.kind))}${p.edited ? ' · ' + t(lang, 'j_edited') : ''}</p>`;
const snapCard = (p, lang) => `<article class="x-card" data-id="${p.id}" data-lang="${esc(p.lang)}" data-kind="${esc(p.kind)}">${snapImage(p.image) ? `<a class="x-card-img" href="/p/${p.id}/"><img src="${esc(p.image)}" alt="" loading="lazy" referrerpolicy="no-referrer"></a>` : ''}<div class="x-card-body">${snapByline(p, lang)}<h2><a href="/p/${p.id}/">${esc(p.title)}</a></h2><p class="x-card-text">${esc(p.summary)}</p></div></article>`;
// The text of a post is markdown written by a member, so it gets the same treatment as in the browser
// (static/js/community.js): raw HTML is shown as text, links are https or mailto only, pictures https only.
const unent = s => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const cleanUrl = u => { try { return encodeURI(u).replace(/%25/g, '%'); } catch (e) { return ''; } };
const postMarked = new (require('marked').Marked)({ gfm: true, breaks: false, renderer: {
  link(href, title, text) { const u = unent(cleanUrl(href)); return `<a${/^(https:|mailto:)/i.test(u) ? ` href="${esc(u)}"` : ''}${title ? ` title="${esc(unent(title))}"` : ''} rel="nofollow ugc noopener noreferrer" target="_blank">${text}</a>`; },
  image(href, title, text) { const u = unent(cleanUrl(href)); return snapImage(u) ? `<img src="${esc(u)}" alt="${esc(unent(text))}"${title ? ` title="${esc(unent(title))}"` : ''} loading="lazy" referrerpolicy="no-referrer">` : ''; },
  html() { return ''; }, checkbox() { return ''; },
} });
// code was escaped twice (once here, once by marked): undo one, so `a < b` reads as written
const fixCode = html => html.replace(/<code[^>]*>[\s\S]*?<\/code>/g, c => c.replace(/^<code[^>]*>/, '<code>').replace(/&amp;(lt|amp);/g, '&$1;'));
const postHtml = md => fixCode(postMarked.parse(String(md).replace(/&/g, '&amp;').replace(/</g, '&lt;')));

function oldItems(lang, each) {
  const mark = (list, kind) => list.slice(0, each).map(p => ({ p, kind }));
  return [...mark(newsFor(lang), 'news'), ...mark(postsFor(lang), 'blog')].sort((a, b) => b.p.date - a.p.date);
}
const oldPostsBlock = lang => SNAP.map(p => snapCard(p, lang)).join('\n') + '\n' + oldItems(lang, 36).filter(o => o.p.url).map(o => (o.kind === 'news' ? newsCard(o.p, lang) : postCard(o.p, lang)).replace('<article class="x-card', `<article data-kind="${o.kind}" data-lang="${esc(o.p.lang || lang)}" class="x-card`)).join('\n');
const latestOldBlock = lang => [
  ...SNAP.slice(0, 3).map(p => `<a href="/p/${p.id}/" data-id="${p.id}"><small>${t(lang, kindKey(p.kind))} · ${esc(snapDate(p.first || p.time, lang))}</small><b>${esc(p.title)}</b><span>${esc(p.summary)}</span></a>`),
  ...oldItems(lang, 3).filter(o => o.p.url).map(o => `<a href="${esc(o.p.url)}"><small>${t(lang, o.kind === 'news' ? 'j_k_news' : 'j_k_blog')} · ${fmtDate(o.p.date, lang)}</small><b>${esc(truncate(o.p.title, 90))}</b><span>${esc(truncate(o.p.summary, 150))}</span></a>`),
].slice(0, 3).join('');
// a sentence with glossary words: {wallet} becomes the word gl_wallet with the explanation gl_wallet_tip
const termText = (lang, key) => t(lang, key).replace(/\{([a-z]+)\}/g, (m, n) => `<span class="x-term" tabindex="0">${t(lang, 'gl_' + n)}<span class="x-tip" role="tooltip">${t(lang, 'gl_' + n + '_tip')}</span></span>`);
function fill(html, ctx) {
  // {{svg name}}  {{t key}}  {{lang}}  and named blocks
  return fillRaw(html, ctx).replace(/(<\/a>|<\/em>|<\/b>)[ \t]+([.,;:!?。，])/g, '$1$2');   // no gap before punctuation that follows a link
}
function fillRaw(html, ctx) {
  return html.replace(/\{\{\s*([a-z-]+)(?:\s+([^}\s]+))?\s*\}\}/g, (m, name, arg) => {
    if (name === 'svg') return svg(arg);
    if (name === 'exchanges') return exchangesBlock(ctx.lang);
    if (name === 'wallets') return walletsBlock(ctx.lang);
    if (name === 'links') return linksBlock(arg);
    if (name === 'links-file') return linksBlock(arg, arg);
    if (name === 'contributors') return contributorsBlock(ctx.lang);
    if (name === 'featured') return featuredBlock(ctx.lang);
    if (name === 'old-posts') return oldPostsBlock(ctx.lang);
    if (name === 'latest-old') return latestOldBlock(ctx.lang);
    if (name === 'tt') return termText(ctx.lang, arg);
    if (name === 'verify-url') return VERIFY_URL;
    if (name === 'partial') return exists(`site/partials/${arg}.html`) ? fillRaw(partial(arg), ctx) : m;
    if (name === 't') return t(ctx.lang, arg);
    if (name === 'lang') return ctx.lang;
    if (name === 'year') return String(new Date().getUTCFullYear());
    if (ctx.blocks && name in ctx.blocks) return ctx.blocks[name];
    return m;
  });
}
// shown on blog cards when a post has no blogPhoto
const DEFAULT_COVER = '/img/default-cover.svg';
function postCard(p, lang) {
  return `<article class="x-card"><a href="${esc(p.url)}" class="x-card-img"><img src="${esc(p.image || DEFAULT_COVER)}" alt="" loading="lazy" width="335" height="188"></a>
  <div class="x-card-body"><p class="x-card-date">${fmtDate(p.date, lang)}${p.author ? ` · ${esc(p.author)}` : ''}</p><h2><a href="${esc(p.url)}">${esc(truncate(p.title, 90))}</a></h2><p class="x-card-text">${esc(truncate(p.summary, 160))}</p>
  ${p.tags.length ? `<p class="x-tags">${p.tags.map(tg => `<a href="/${p.lang}/tags/${encodeURIComponent(tagSlug(tg))}/">${esc(tg)}</a>`).join('')}</p>` : ''}</div></article>`;
}
function newsCard(n, lang) {
  const inner = `<p class="x-card-date">${fmtDate(n.date, lang)}</p><h2>${esc(n.title)}</h2>${n.summary ? `<p class="x-card-text">${esc(truncate(n.summary, 260))}</p>` : ''}`;
  return `<article class="x-card x-card-news">${n.url ? `<a href="${esc(n.url)}" class="x-card-body">${inner}</a>` : `<div class="x-card-body">${inner}</div>`}</article>`;
}
const listShell = (id, heading, inner, intro = '') => `<div id="${id}" class="max-w-[1300px] mx-auto p-4 relative z-10"><div class="x-list-head"><h1 class="font-vinila-extended x-title">${heading}</h1>${intro}</div>${inner}</div>`;
const pagedGrid = (cards, lang) => cards.length ? `<div class="x-grid" data-paged="12">${cards.join('\n')}</div><p class="x-more"><button type="button" class="x-btn" data-more hidden>${t(lang, 'read_more')}</button></p>` : `<p class="x-empty">${t(lang, 'no_posts')}</p>`;
const proseShell = (heading, html, before = '', after = '') => `<div class="max-w-[1300px] mx-auto p-4 relative z-10">${before}<div class="flex flex-col md:flex-row"><p class="font-vinila-extended x-prose-title md:w-1/3">${esc(heading)}</p><div class="mdPage x-prose md:w-2/3">${html}</div></div>${after}</div>`;

// ---------- page shell ----------
const built = [];
function page({ lang, urlPath, title, description, content, backdrop, wrap, source, alternates, scripts = [], image, noindex, ogType }) {
  const alt = alternates || {};
  const blocks = {
    'language-menu': languageMenu(lang, alt), 'nav': navHeader(lang), 'nav-footer': navFooter(lang), 'search-button': searchButton(lang), 'theme-toggle': themeToggle(lang), 'menu-button': menuButton(lang), 'mobile-menu': mobileMenu(lang, alt),
    'footer-blog': footerList(lang, postsFor(lang)), 'footer-news': footerList(lang, newsFor(lang)),
    'edit-link': source ? `<li><a href="${site.repo}/edit/${site.branch}/${source.split('/').map(encodeURIComponent).join('/')}" rel="noopener" target="_blank">${t(lang, 'edit_page')}</a></li>` : '',
    'latest-posts': `<div class="x-grid">${postsFor(lang).slice(0, 3).map(p => postCard(p, lang)).join('')}</div>`,
    'latest-news': `<div class="x-grid">${newsFor(lang).slice(0, 3).map(n => newsCard(n, lang)).join('')}</div>`,
  };
  const ctx = { lang, blocks };
  const back = backdrop && exists(`site/backdrops/${backdrop}.html`) ? read(`site/backdrops/${backdrop}.html`) : '';
  const canonical = site.baseUrl + urlPath;
  const fullTitle = title ? `${title} | ${site.title}` : site.title;
  const desc = description || 'Ergo is a next-generation smart contract platform focused on secure, accessible, and decentralized financial tools.';
  const html = `<!DOCTYPE html>
<html lang="${lang}" class="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' https: data:; media-src 'self' https:; style-src 'self' 'unsafe-inline'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self' ${site.explorerApi} https://api.coingecko.com https://raw.githubusercontent.com; frame-src https://www.youtube.com https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self' mailto:">
<meta name="referrer" content="strict-origin-when-cross-origin">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${esc(canonical)}">
${Object.entries(alt).map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${esc(site.baseUrl + u)}">`).join('\n')}
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:type" content="${ogType || 'website'}">
${image ? `<meta property="og:image" content="${esc(image.startsWith('/') ? site.baseUrl + image : image)}">\n<meta name="twitter:card" content="summary_large_image">\n` : ''}<link rel="icon" href="/favicon.ico">
<link rel="preload" href="/fonts/space-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<script src="${asset('/js/theme.js')}"></script>
<link rel="stylesheet" href="${asset('/css/site.css')}">
<link rel="stylesheet" href="${asset('/css/extra.css')}">
<link rel="stylesheet" href="${asset('/css/theme2.css')}">
</head>
<body data-lang="${lang}" data-explorer-api="${esc(site.explorerApi)}" data-explorer-ui="${esc(site.explorerUi)}" data-fleet="${esc(asset('/js/vendor/fleet.js'))}">
<div id="__next"><div class="${esc(wrap || '')}">
${fill(partial('header'), ctx)}
${blocks['mobile-menu']}
${searchPanel(lang)}
<main class="min-h-screen">
<div class="flex-grow">
${fill(content, ctx)}
</div>
${fill(partial('footer'), ctx)}
</main>
</div></div>
<script src="${asset('/js/site.js')}" defer></script>
${scripts.map(s => `<script src="${esc(asset(s))}" defer></script>`).join('\n')}
</body>
</html>
`;
  write(path.join(urlPath, 'index.html'), html);
  built.push({ lang, url: urlPath, title: title || site.title, text: plain(fill(content, { lang, blocks: {} })).slice(0, 4000), noindex });
}

// ---------- build ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'static'), OUT, { recursive: true });
// messages for the community post app, one small script per language (j_* keys in site/i18n)
for (const l of LANGS) {
  if (l === DEF) continue;
  const str = Object.fromEntries(Object.entries(i18n[l]).filter(([k]) => k.startsWith('j_')));
  const js = `window.EPC_STR = ${JSON.stringify(str).replace(/</g, '\\u003c')};\n`;
  fs.writeFileSync(path.join(OUT, 'js', `strings-${l}.js`), js);
  verCache[`/js/strings-${l}.js`] = `/js/strings-${l}.js?v=${require('crypto').createHash('sha1').update(js).digest('hex').slice(0, 10)}`;
}

// which top-level pages exist in which language (for the language switcher)
const pageNames = {};
const COLLECTIONS = ['blog', 'news'];
function findPages(dir, prefix = '') {
  const out = [];
  for (const f of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    if (f.isDirectory()) { if (!(prefix === '' && COLLECTIONS.includes(f.name))) out.push(...findPages(`${dir}/${f.name}`, `${prefix}${f.name}/`)); }
    else if (f.name.endsWith('.md')) out.push(prefix + f.name.slice(0, -3));
  }
  return out;
}
for (const l of LANGS) pageNames[l] = exists(`content/${l}`) ? findPages(`content/${l}`) : [];
const pageUrl = (l, name) => name === 'index' ? `/${l}/` : `/${l}/${name}/`;
const everyLang = fn => Object.fromEntries(LANGS.map(l => [l, fn(l)]));

// one page per post from the blockchain, in the language it was written in
for (const p of SNAP) {
  const lang = snapLang(p), url = `/p/${p.id}/`;
  const content = `<div class="max-w-[1300px] mx-auto p-4 relative z-10"><div data-epc="read" data-id="${p.id}">
  <p class="x-back"><a href="/${lang}/articles/">← ${t(lang, 'a_back')}</a></p>
  <p id="epc-status" class="x-epc-status" role="status"></p>
  <article id="epc-post" class="x-epc-post"><h1 class="font-vinila-extended x-post-title">${esc(p.title)}</h1>${snapByline(p, lang)}${snapImage(p.image) ? `<p><img class="x-post-hero" src="${esc(p.image)}" alt="" referrerpolicy="no-referrer"></p>` : ''}<div class="mdPage x-prose">${postHtml(p.body)}</div><p class="x-epc-note">${t(lang, 'j_written')} <a href="${esc(site.explorerUi)}/en/transactions/${esc(p.txId)}" target="_blank" rel="noopener noreferrer">${t(lang, 'j_view_tx')}</a> · <a href="${esc(site.explorerUi)}/en/token/${p.id}" target="_blank" rel="noopener noreferrer">${t(lang, 'j_view_token')}</a> · <a href="/${lang}/articles/submit/?edit=${p.id}">${t(lang, 'j_edit_this')}</a></p></article>
</div></div>`;
  page({ lang, urlPath: url, title: p.title, description: p.summary, content, image: snapImage(p.image), ogType: 'article', scripts: [...(lang !== DEF ? [`/js/strings-${lang}.js`] : []), '/js/vendor/marked.js', '/js/vendor/purify.js', '/js/community.js'] });
  // an edited post keeps its old addresses: they forward to the current version
  for (const old of (p.olds || []).filter(o => /^[0-9a-f]{64}$/.test(o))) write(`p/${old}/index.html`, `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(p.title)}</title><link rel="canonical" href="${site.baseUrl}${url}"><meta http-equiv="refresh" content="0; url=${url}"></head><body><p><a href="${url}">${esc(p.title)}</a></p></body></html>\n`);
}

for (const lang of LANGS) {
  // pages: content/<lang>/<name>.md  ->  /<lang>/<name>/   (missing translations fall back to the default language)
  const names = new Set([...pageNames[lang], ...pageNames[DEF]]);
  for (const name of names) {
    const own = pageNames[lang].includes(name);
    const file = `content/${own ? lang : DEF}/${name}.md`;
    const { data, body } = parse(file);
    for (const k of ['title', 'description']) if (typeof data[k] === 'string') data[k] = data[k].replace(/\{\{t ([a-z0-9_]+)\}\}/g, (m, key) => i18n[lang][key] ?? i18n[DEF][key] ?? key);
    let content = renderBody(body);
    if (data.layout === 'prose' || (!isHtmlBody(body) && !data.layout)) content = proseShell(data.heading || data.title || '', content);
    let scripts = data.scripts || [];
    if (data.layout === 'articles') {
      const app = read(`site/partials/articles-${data.app}.html`).replace('{{language-options}}', LANGS.map(l => `<option value="${l}"${l === lang ? ' selected' : ''}>${esc(site.languages[l])}</option>`).join(''));
      content = `<div class="max-w-[1300px] mx-auto p-4 relative z-10">${data.plain ? '' : `<div class="x-epc-head"><h1 class="font-vinila-extended x-post-title">${esc(data.title)}</h1><div class="x-prose">${content}</div></div>`}${app}</div>`;
      scripts = ['/js/vendor/marked.js', '/js/vendor/purify.js', ...(data.app === 'submit' ? ['/js/vendor/fleet.js'] : []), '/js/community.js'];
    }
    if (scripts.includes('/js/community.js') && lang !== DEF) scripts = [`/js/strings-${lang}.js`, ...scripts];
    page({ lang, urlPath: pageUrl(lang, name), title: name === 'index' ? '' : data.title, description: data.description, content, backdrop: data.backdrop, wrap: data.wrap, source: file, alternates: everyLang(l => pageUrl(l, name)), scripts, noindex: name === '404' || data.app === 'read' });
  }

  // blog
  const ps = postsFor(lang);
  const tags = {};
  for (const p of ps) for (const tg of p.tags) (tags[tagSlug(tg)] = tags[tagSlug(tg)] || { name: tg, posts: [] }).posts.push(p);
  const tagCloud = Object.keys(tags).length ? `<p class="x-tags">${Object.entries(tags).sort().map(([s, v]) => `<a href="/${ps[0].lang}/tags/${encodeURIComponent(s)}/">${esc(v.name)}</a>`).join('')}</p>` : '';
  page({ lang, urlPath: `/${lang}/blog/`, title: i18n[lang].blog, content: listShell('Blog', t(lang, 'blog'), pagedGrid(ps.map(p => postCard(p, lang)), lang), tagCloud), backdrop: 'blog', alternates: everyLang(l => `/${l}/blog/`) });
  page({ lang, urlPath: `/${lang}/news/`, title: i18n[lang].news, content: listShell('News', t(lang, 'news'), pagedGrid(newsFor(lang).map(n => newsCard(n, lang)), lang)), backdrop: 'blog', alternates: everyLang(l => `/${l}/news/`) });
  for (const p of posts[lang]) {
    const related = posts[lang].filter(o => o !== p && o.tags.some(tg => p.tags.includes(tg))).concat(posts[lang].filter(o => o !== p)).filter((o, i, a) => a.indexOf(o) === i).slice(0, 3);
    const before = `<p class="x-back"><a href="/${lang}/blog/">← ${t(lang, 'back_to_blog')}</a></p>`;
    const head = `<p class="x-card-date">${fmtDate(p.date, lang)}</p>${p.author ? `<p class="x-author">${p.authorPhoto ? `<img src="${esc(p.authorPhoto)}" alt="" width="48" height="48" loading="lazy">` : ''}<span>${esc(p.author)}</span></p>` : ''}${p.tags.length ? `<p class="x-tags">${p.tags.map(tg => `<a href="/${lang}/tags/${encodeURIComponent(tagSlug(tg))}/">${esc(tg)}</a>`).join('')}</p>` : ''}`;
    const content = `<div class="max-w-[1300px] mx-auto p-4 relative z-10">${before}<div class="flex flex-col md:flex-row"><div class="md:w-1/3 x-post-side"><h1 class="font-vinila-extended x-post-title">${esc(p.title)}</h1>${head}</div><div class="mdPage x-prose md:w-2/3">${p.image ? `<p><img class="x-post-hero" src="${esc(p.image)}" alt=""></p>` : ''}${p.html}</div></div>${related.length ? `<div class="x-related"><div class="x-grid">${related.map(r => postCard(r, lang)).join('')}</div></div>` : ''}</div>`;
    page({ lang, urlPath: p.url, title: p.title, description: truncate(p.summary, 160), content, backdrop: 'blog', source: p.file, image: p.image, alternates: {} });
  }
  for (const n of news[lang].filter(n => n.html)) {
    const before = `<p class="x-back"><a href="/${lang}/news/">← ${t(lang, 'news')}</a></p>`;
    const more = n.link ? `<p><a href="${esc(n.link)}">${t(lang, 'read_more')}</a></p>` : '';
    const content = `<div class="max-w-[1300px] mx-auto p-4 relative z-10">${before}<div class="flex flex-col md:flex-row"><div class="md:w-1/3 x-post-side"><h1 class="font-vinila-extended x-post-title">${esc(n.title)}</h1><p class="x-card-date">${fmtDate(n.date, lang)}</p></div><div class="mdPage x-prose md:w-2/3">${n.image ? `<p><img class="x-post-hero" src="${esc(n.image)}" alt=""></p>` : ''}${n.html}${more}</div></div></div>`;
    page({ lang, urlPath: n.url, title: n.title, description: truncate(n.summary, 160), content, backdrop: 'blog', source: n.file, image: n.image, alternates: {} });
  }
  if (posts[lang].length) for (const [s, v] of Object.entries(tags)) page({ lang, urlPath: `/${lang}/tags/${s}/`, title: `${i18n[lang].posts_by_tag} “${v.name}”`, content: listShell('Tag', `${t(lang, 'posts_by_tag')} “${esc(v.name)}”`, pagedGrid(v.posts.map(p => postCard(p, lang)), lang), `<p class="x-back"><a href="/${lang}/blog/">← ${t(lang, 'back_to_blog')}</a></p>`), backdrop: 'blog', alternates: {} });

  // search index for this language
  write(`${lang}/search.json`, JSON.stringify(built.filter(b => b.lang === lang && !b.noindex).map(b => ({ u: b.url, t: b.title, x: b.text.slice(0, 600) }))));
}

// Community posts snapshot (written by tools/snapshot-posts.js; optional). Gives crawlers what they
// cannot get from JavaScript: an RSS feed, a share page per post with preview tags, and the X queue.
{
  const snap = SNAP;
  const x = s => esc(String(s == null ? '' : s));
  write('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${x(site.title)}: news and blog</title><link>${site.baseUrl}/${DEF}/articles/</link><description>News, blog posts, articles and announcements published by Ergo contributors on the Ergo blockchain.</description>
${snap.slice(0, 50).map(p => `<item><title>${x(p.title)}</title><link>${site.baseUrl}/p/${p.id}/</link><guid isPermaLink="false">${p.id}</guid><pubDate>${new Date(p.time).toUTCString()}</pubDate><author>${x(p.authorName || p.author)}</author><description>${x(p.summary)}</description></item>`).join('\n')}
</channel></rss>
`);
  // the snapshot itself: programs can read it, and the next build falls back on it if the explorer is down
  write('community/posts.json', JSON.stringify(snap));
  // posts whose authors ticked "suggest for the Ergo X account"; a bot can read this later
  write('community/x-queue.json', JSON.stringify(snap.filter(p => p.forX).map(p => ({ id: p.id, time: p.time, title: p.title, summary: p.summary, author: p.authorName || p.author, lang: p.lang, image: p.image, url: `${site.baseUrl}/p/${p.id}/` })), null, 1));
  if (snap.length) console.log(`Community snapshot: ${snap.length} posts as pages (/p/), cards and feed.xml`);
}

// community token allowlist + blocklist are served as plain JSON for the browser
fs.mkdirSync(path.join(OUT, 'community'), { recursive: true });
for (const f of ['tokens.json', 'blocklist.json']) { JSON.parse(read(`community/${f}`)); fs.copyFileSync(path.join(ROOT, 'community', f), path.join(OUT, 'community', f)); }

// verify.json: SHA-256 of every script, stylesheet and community list in this build. The "verify this
// copy" button on the host page compares a mirror's files with the list from the official live branch.
{
  const files = {};
  const walk = d => { for (const e of fs.readdirSync(path.join(OUT, d), { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) walk(p); else if (/\.(js|css|json)$/.test(e.name) && e.name !== 'x-queue.json') files['/' + p] = require('crypto').createHash('sha256').update(fs.readFileSync(path.join(OUT, p))).digest('hex'); } };
  ['js', 'css', 'community'].forEach(walk);
  write('verify.json', JSON.stringify({ files: Object.fromEntries(Object.entries(files).sort()) }, null, 1));
}

// root redirect, 404, sitemap, robots
write('index.html', `<!DOCTYPE html><html lang="${DEF}"><head><meta charset="utf-8"><title>${esc(site.title)}</title><meta http-equiv="refresh" content="0; url=/${DEF}/"><link rel="canonical" href="${site.baseUrl}/${DEF}/"></head><body><a href="/${DEF}/">${esc(site.title)}</a></body></html>\n`);
if (fs.existsSync(path.join(OUT, DEF, '404', 'index.html'))) fs.copyFileSync(path.join(OUT, DEF, '404', 'index.html'), path.join(OUT, '404.html'));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${built.filter(b => !b.noindex).map(b => `<url><loc>${esc(site.baseUrl + encodeURI(b.url))}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.baseUrl}/sitemap.xml\n`);
console.log(`Built ${built.length} pages in ${LANGS.length} languages -> dist/`);
