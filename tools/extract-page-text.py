#!/usr/bin/env python3
"""One-off helper used for the inner-page rebuild: reads the old captured pages
(from a git revision), lines up each language with English by HTML structure,
and writes the page strings into site/i18n/<lang>.yml under p_* keys.
Usage: python3 tools/extract-page-text.py <git-rev>"""
import re, subprocess, sys, difflib, os, html
REV = sys.argv[1]
LANGS = sorted(os.listdir('content'))
def old(lang, page):
    try: return subprocess.run(['git', 'show', f'{REV}:content/{lang}/{page}.md'], capture_output=True, text=True, check=True).stdout
    except subprocess.CalledProcessError: return ''
def nodes(src):
    s = re.sub(r'^---.*?---', '', src, flags=re.S)
    s = re.sub(r'<svg.*?</svg>', '', s, flags=re.S); s = re.sub(r'\{\{[^}]*\}\}', '', s)
    out, sig = [], []
    for tag, text in re.findall(r'(<[^>]+>)|([^<]+)', s):
        if tag:
            m = re.match(r'<(/?\w+)', tag); sig.append(m.group(1) if m else '?')
            for ph in re.findall(r'placeholder="([^"]*)"', tag): out.append((('ph',), html.unescape(ph)))
        else:
            t = re.sub(r'\s+', ' ', html.unescape(text).replace('\xa0', ' ')).strip()
            if t: out.append((tuple(sig), t)); sig = []
    return out
def norm(s): return re.sub(r'\s+', ' ', s).strip()
# key, page, start of the English text (or full literal when page is None), which match (0 = first)
K = []
def k(key, page, start, nth=0): K.append((key, page, start, nth))
c = 'community'
k('p_c_kicker', c, 'GRASSROOTS'); k('p_c_title', c, 'Community'); k('p_c_lead', c, 'Ergo is a decentralised')
k('p_c_lead2a', c, 'Join us on socials'); k('p_c_lead2_link', c, 'Contributing'); k('p_c_lead2b', c, 'page for more')
for n, s in [('wiki', 'Wiki'), ('reddit', 'Reddit'), ('discord', 'Discord'), ('github', 'Github'), ('x', 'X'), ('telegram', 'Telegram'), ('forum', 'Forum'), ('youtube', 'Youtube')]:
    k(f'p_ch_{n}', c, s); k(f'p_ch_{n}_t', c, '+1:' + s)
k('p_s_title', c, 'Sigmanauts'); k('p_s_sub', c, 'Training programme'); k('p_s_text', c, 'Apply for the'); k('p_s_text2', c, "Let's create"); k('p_s_cta', c, 'READ MORE')
k('p_k_title', c, 'Contribute'); k('p_k_a', c, 'Ergo operates'); k('p_k_b', c, 'anyone is welcome'); k('p_k_iam', c, 'I am a'); k('p_k_dev', c, 'developer'); k('p_k_how', c, 'HOW CAN I')
k('p_k_discord', c, 'JOIN US ON DISCORD'); k('p_k_guide', c, 'CONTRIBUTING GUIDELINES'); k('p_k_dive', c, 'DIVE INTO ERGO'); k('p_k_grants', c, 'GRANTS &')
k('p_k_iam2', c, 'I am a', 1); k('p_k_company', c, 'company'); k('p_k_partner', c, 'WANT TO BECOME'); k('p_k_send', c, 'SEND')
k('p_k_ph_name', c, 'Name / Company'); k('p_k_ph_email', c, 'E-Mail'); k('p_k_ph_text', c, 'Write us your')
g = 'get-erg'
k('p_g_kicker', g, 'UNSTOPPABLE'); k('p_g_title', g, 'Get ERG'); k('p_g_lead', g, 'There is a rich')
for n, s in [('mine', 'Mine it'), ('ex', 'Exchanges'), ('wal', 'Wallets'), ('eco', 'Ecosystem')]: k(f'p_g_{n}', g, s); k(f'p_g_{n}_t', g, '+1:' + s)
k('p_w_kicker', g, 'CHOOSE YOURS'); k('p_w_title', g, 'Wallets', 1); k('p_w_text', g, 'Digital wallets'); k('p_w_note', g, 'Note that wallets'); k('p_w_guides', g, 'SETUP GUIDES')
k('p_w_feature', g, 'Feature'); k('p_w_cold', g, 'Cold Storage'); k('p_w_dapp', g, 'dApp Connector'); k('p_w_ergopay', g, 'ErgoPay'); k('p_w_which', g, 'WHICH WALLET')
k('p_w_g1a', g, 'COMMUNITY'); k('p_w_g1b', g, 'FAVOURITES'); k('p_w_g2a', g, 'EXTRA'); k('p_w_g2b', g, 'FEATURES'); k('p_w_g3a', g, 'REFERENCE'); k('p_w_g3b', g, 'CLIENT')
k('p_w_n_mobile', g, 'Best for mobile'); k('p_w_n_dapps', g, 'Best for dApps'); k('p_w_n_desktop', g, 'Desktop'); k('p_w_n_dev', g, 'Developer Tooling'); k('p_w_n_multi', g, 'Multi Platform'); k('p_w_n_server', g, 'Server')
k('p_m_title', g, 'Mining'); k('p_m_pools', g, 'Mining Pools'); k('p_m_miners', g, 'Miners'); k('p_m_text', g, 'Ergo mining is based'); k('p_m_welcome', g, 'Welcome to the future'); k('p_m_start', g, 'To get started')
k('p_m_docs', g, 'DOCUMENTATION'); k('p_m_stats', g, 'MINING POOL STATS'); k('p_m_discord', g, 'DISCORD'); k('p_m_reddit', g, 'SUBREDDIT'); k('p_m_blog', g, 'MINING BLOG POSTS'); k('p_m_emission', g, 'EMISSION')
k('p_mc_title', g, 'Mining Calculator'); k('p_mc_text', g, 'Autolykos is the underlying'); k('p_mc_your', g, 'Your hashrate'); k('p_mc_daily', g, 'Daily revenue'); k('p_mc_price', g, 'Current price'); k('p_mc_reward', g, 'Current block reward'); k('p_mc_net', g, 'Network hashrate')
d = 'discover'
k('p_d_title', d, 'Discover Ergo'); k('p_d_lead', d, 'Ergo is a next-generation'); k('p_d_manifesto', d, 'READ THE MANIFESTO'); k('p_d_docs', d, 'READ THE DOCS'); k('p_d_deco', d, 'LEARN WITH DECO'); k('p_d_blog', d, 'CHECK THE BLOG')
k('p_d_soft', d, 'Software'); k('p_d_soft_t', d, 'The Ergo Node is'); k('p_d_setup', d, 'GET SETUP'); k('p_d_learn', d, 'Learn'); k('p_d_learn_t', d, 'Start from the basics'); k('p_d_wiki', d, 'VISIT ERGONAUT')
k('p_d_grants', d, 'Grants &'); k('p_d_grants_t', d, 'In general, anything'); k('p_d_contrib', d, 'CONTRIBUTING'); k('p_d_raffle', d, 'START A RAFFLE'); k('p_d_touch', d, 'GET IN TOUCH')
k('p_d_ex_kicker', d, 'DIVE INTO THE'); k('p_d_explore', d, 'Explore'); k('p_d_explore_t', d, 'The Ergo Explorer is'); k('p_d_explorers', d, 'Blockchain Explorers')
e = 'ecosystem'
k('p_e_title', e, 'Ecosystem'); k('p_e_wiki', e, 'Wiki', 1); k('p_e_learn', e, 'LEARN MORE')
a = 'ergo-wallet-app'
k('p_a_title', a, 'Ergo Wallet App'); k('p_a_lead', a, 'Official Ergo Wallet'); k('p_a_desktop', a, 'Desktop downloads'); k('p_a_releases', a, 'releases page')
k('p_a_can', a, 'What this wallet can'); k('p_a_can_t', a, 'Besides receiving')
k('p_a_assets', a, 'Assets support'); k('p_a_assets_t', a, 'You can use this wallet'); k('p_a_offline', a, 'Generate offline'); k('p_a_offline_a', a, 'Use this wallet to generate'); k('p_a_offline_b', a, 'compliant wallet')
k('p_a_watch', a, 'Watch wallets'); k('p_a_watch_t', a, 'Add wallets without'); k('p_a_qr', a, 'Scan QR codes'); k('p_a_qr_t', a, 'Scan payment QR')
k('p_a_is', a, 'What this wallet is'); k('p_a_secure', a, 'Secure'); k('p_a_secure_t', a, 'Your secrets'); k('p_a_open', a, 'Open Source'); k('p_a_open_a', a, 'Check out the'); k('p_a_open_b', a, 'project.')
k('p_a_backed', a, 'Community backed'); k('p_a_backed_a', a, 'Visit the'); k('p_a_backed_discord', a, 'Ergo Discord'); k('p_a_backed_or', a, 'or'); k('p_a_backed_b', a, 'support group')
k('p_a_dev', a, 'In constant development'); k('p_a_dev_t', a, 'ERGO provides much')
b = 'about'
k('p_ab_hl', b, 'HIGHLIGHTS')
for n, s, st, tx in [('fair', 'A Fair Start', '95.57%', 'Ergo is a community-driven'), ('alt', 'Alternative Economics', 'TRUE P2P', 'Enabling more innovative'), ('priv', 'Optional Privacy', 'Σ-protocols', 'Privacy must remain')]:
    k(f'p_ab_{n}', b, s); k(f'p_ab_{n}_stat', b, st); k(f'p_ab_{n}_t', b, tx); k(f'p_ab_{n}_more', b, 'Read More: ' + s)
k('p_ab_fair_label', b, 'Public Allocation')
k('p_ab_unique', b, 'WHAT MAKES ERGO UNIQUE')
for n, s in [('u1', 'RESEARCH-LED'), ('u2', 'POWERFUL AND SAFE'), ('u3', 'INTELLIGENT AND'), ('u4', 'SECURE AND ACCESSIBLE')]: k(f'p_ab_{n}', b, s); k(f'p_ab_{n}_t', b, '+1:' + s)
k('p_ab_explore', b, 'EXPLORE')
k('p_ab_auto_kicker', b, 'AUTOLYKOS'); k('p_ab_auto_title', b, 'The Future of Proof of Work'); k('p_ab_auto_name', b, 'Autolykos'); k('p_ab_auto_t', b, 'is the underlying'); k('p_ab_auto_cta', b, 'START MINING')
# strings that are new with this layout (English only until someone translates them)
NEW = {
 'p_on_this_page': 'On this page', 'p_yes': 'Yes', 'p_no': 'No', 'p_partial': 'In progress', 'p_wallet': 'Wallet',
 'p_mc_ph': 'Hashrate value', 'p_e_lead': 'Applications, tools and guides built by the people who use Ergo.',
 'p_e_use': 'Get started', 'p_ab_title': 'Why Ergo', 'p_ab_lead': 'A fair launch, real peer-to-peer money and privacy as a choice. No company owns Ergo: the people who run and use it do.',
 'p_ab_next': 'Next steps', 'p_d_kicker': 'BUILD ON ERGO', 'p_a_kicker': 'MOBILE AND DESKTOP', 'p_a_get_android': 'Get it on Google Play', 'p_a_get_ios': 'Download on the App Store',
}
# sentences the old pages split differently from English
MANUAL = {
 'de': {'p_k_a': 'Ergo verfolgt einen offenen Ansatz, bei dem', 'p_k_b': 'jeder willkommen ist, einen Beitrag zu leisten.'},
 'tr': {'p_k_a': 'Ergo, herkesin katkıda bulunabileceği', 'p_k_b': 'açık bir model üzerinde çalışıyor.'},
}
pages = sorted({p for _, p, _, _ in K})
en = {p: nodes(old('en', p)) for p in pages}
def find(page, start, nth):
    plus = 0
    m = re.match(r'\+(\d+):(.*)', start)
    if m: plus, start = int(m.group(1)), m.group(2)
    hits = [i for i, (_, t) in enumerate(en[page]) if t.startswith(start)]
    exact = [i for i in hits if en[page][i][1] == start]
    hits = exact or hits
    if len(hits) <= nth: raise SystemExit(f'no match: {page} {start!r} #{nth}')
    return hits[nth] + plus
idx = {key: (page, find(page, start, nth)) for key, page, start, nth in K}
def q(s): return '"' + s.replace('\\', '\\\\').replace('"', '\\"') + '"'
report = {}
for lang in LANGS:
    path = f'site/i18n/{lang}.yml'
    if not os.path.exists(path): continue
    amap = {}
    for p in pages:
        if lang == 'en': amap[p] = {i: i for i in range(len(en[p]))}; continue
        ln = nodes(old(lang, p)); m = {}
        sm = difflib.SequenceMatcher(None, [s for s, _ in en[p]], [s for s, _ in ln], autojunk=False)
        for x, y, n in sm.get_matching_blocks():
            for j in range(n): m[x + j] = y + j
        amap[p] = (m, ln)
    lines = [l for l in open(path, encoding='utf8').read().split('\n') if not l.startswith('p_')]
    while lines and not lines[-1].strip(): lines.pop()
    got = 0
    for key, (page, i) in idx.items():
        if lang == 'en': val = en[page][i][1]
        else:
            m, ln = amap[page]
            if i not in m: continue
            val = ln[m[i]][1]
        lines.append(f'{key}: {q(val)}'); got += 1
    eco = nodes(old(lang, 'ecosystem'))
    if lang == 'en': lines.append('p_e_wiki_t: ' + q(eco[3][1] + ' ' + eco[4][1]))
    elif len(eco) == 7: lines.append('p_e_wiki_t: ' + q(eco[3][1]))
    for k2, v in MANUAL.get(lang, {}).items():
        lines = [l for l in lines if not l.startswith(k2 + ':')] + [f'{k2}: {q(v)}']
    if lang == 'en': lines += [f'{k2}: {q(v)}' for k2, v in NEW.items()]
    open(path, 'w', encoding='utf8').write('\n'.join(lines) + '\n')
    report[lang] = got
print(len(idx), 'keys;', report)
