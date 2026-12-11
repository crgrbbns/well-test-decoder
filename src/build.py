#!/usr/bin/env python3
"""Static site generator for Well Test Decoder. Run: python3 src/build.py  (writes HTML into the site root)."""
import json, os, html, datetime
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_URL=os.environ.get("SITE_URL") or json.load(open(os.path.join(ROOT,"site.config.json")))["site_url"].rstrip("/")  # switch domains by editing site.config.json, then rebuild
BRAND="Well Test Decoder"
D=json.load(open(os.path.join(ROOT,"data/contaminants.json")))
LABS=json.load(open(os.path.join(ROOT,"data/state-labs.json")))
CFG=json.load(open(os.path.join(ROOT,"site.config.json")))
PARTNERS={k:v for k,v in json.load(open(os.path.join(ROOT,"data/partners.json"))).items() if not k.startswith("_")}
AN=CFG.get("analytics") or {}
S=D["sources"]; T=D["treatments"]; C=D["contaminants"]
TODAY=D["_meta"]["retrieved"]
e=html.escape
def layout(path,title,desc,body,depth=0,schema=None):
    p="../"*depth
    nav=f'''<header class="site"><div class="wrap nav"><a class="logo" href="{p}index.html"><span class="drop" aria-hidden="true"></span>{BRAND}</a>
<nav aria-label="Main"><ul><li><a href="{p}index.html">Decode results</a></li><li><a href="{p}softener.html">Softener sizing</a></li><li><a href="{p}labs.html">Find a certified lab</a></li><li><a href="{p}contaminants/index.html">Contaminant guides</a></li></ul></nav></div></header>'''
    foot=f'''<footer class="site"><div class="wrap"><p><strong>{BRAND}</strong> helps private-well owners understand lab results using EPA, CDC, USGS and state health-department sources. Educational information only; not medical, legal or engineering advice.</p>
<ul><li><a href="{p}about.html">About &amp; editorial standards</a></li><li><a href="{p}disclosure.html">Affiliate disclosure</a></li><li><a href="{p}privacy.html">Privacy</a></li><li><a href="{p}terms.html">Terms of use</a></li><li><a href="{p}corrections.html">Corrections &amp; removal requests</a></li><li><a href="{p}contact.html">Contact</a></li></ul><p class="small">Data last checked {TODAY}. Part of the Everoak portfolio.</p></div></footer>'''
    sch=f'<script type="application/ld+json">{json.dumps(schema)}</script>' if schema else ''
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{SITE_URL}/{path}">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:type" content="website">
<link rel="stylesheet" href="{p}assets/style.css"><link rel="icon" href="{p}assets/favicon.svg">{sch}
{analytics_tags()}
</head><body><a class="skip" href="#main">Skip to content</a>{nav}<main id="main" class="wrap">{body}</main>{foot}<script src="{p}assets/track.js"></script></body></html>'''
def analytics_tags():
    t=[]
    if AN.get("goatcounter_code"): t.append(f'<script data-goatcounter="https://{AN["goatcounter_code"]}.goatcounter.com/count" data-goatcounter-settings=\'{{"allow_local":false}}\' async src="//gc.zgo.at/count.js"></script>')
    if AN.get("cf_beacon_token"): t.append(f'<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{{"token":"{AN["cf_beacon_token"]}"}}\'></script>')
    return "\n".join(t) or "<!-- Analytics: none active. Configure in site.config.json (analytics) after owner approval; events send names only. -->"
SAFETY='''<div class="safety" role="note"><strong>Not a guarantee of safety.</strong> This tool only interprets the results you enter. A result marked A result marked &ldquo;OK&rdquo; does not meanldquo;Within limitA result marked &ldquo;OK&rdquo; does not meanrdquo; does not mean your water is safe: contaminants you didn&rsquo;t test for can be present, and one sample can miss problems that come and go. Confirm any decision with a retest at a <a href="{p}labs.html">state-certified lab</a> and your local health department.</div>'''
def cta(pid,variant=None,p=""):
    P=PARTNERS[pid]; url=P.get("url_"+variant) if variant else P["url"]; url=url or P["url"]; btn=(P.get("button_"+variant) if variant else None) or P["button"]
    rel="sponsored nofollow noopener" if P["affiliate"] else "noopener"
    disc=("<strong>Affiliate link:</strong> if you buy through it we may earn a commission, at no extra cost to you." if P["affiliate"] else f"<strong>Disclosure:</strong> regular link, not an affiliate link today. We may later join {e(P['name'])}&rsquo;s affiliate program; if so we may earn a commission at no extra cost to you.")
    return f'<aside class="cta" aria-label="Partner suggestion"><p class="cta-h"><strong>{e(P["headline"])}</strong></p><p class="small">{e(P["body"])}</p><p><a class="btn" href="{e(url)}" target="_blank" rel="{rel}" data-partner="{pid}">{e(btn)} &rarr;</a></p><p class="small muted cta-disc">{disc} Partners never change which results we flag. <a href="{p}disclosure.html">Disclosure policy</a>.</p></aside>'
def write(path,content):
    fp=os.path.join(ROOT,path); os.makedirs(os.path.dirname(fp),exist_ok=True); open(fp,"w").write(content)
def src_list(keys,depth=0):
    return "<ul class='sources small'>"+"".join(f'<li><a href="{S[k]["url"]}" rel="noopener" target="_blank">{e(S[k]["title"])}</a></li>' for k in keys)+"</ul>"
# data.js
write("assets/data.js","window.WTD_DATA="+json.dumps(D,ensure_ascii=False)+";\nwindow.WTD_LABS="+json.dumps(LABS)+";\nwindow.WTD_PARTNERS="+json.dumps(PARTNERS,ensure_ascii=False)+";\n")
write("assets/favicon.svg",'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 2C16 2 6 14 6 20a10 10 0 0020 0C26 14 16 2 16 2z" fill="#0b6e8a"/></svg>')
# index
faq=[("What do ND, BDL or '<' mean on my report?","They mean the lab did not detect the substance above its detection limit. Enter them as-is; the decoder treats them as below the limit."),
     ("What should a private well be tested for every year?","CDC and EPA recommend testing at least once a year for total coliform bacteria, nitrates, total dissolved solids and pH, using a state-certified lab."),
     ("Are EPA limits legally binding on private wells?","No. EPA standards apply to public water systems. They are still the most widely used benchmark for judging private well results.")]
schema={"@context":"https://schema.org","@graph":[{"@type":"WebApplication","name":BRAND+" results decoder","applicationCategory":"UtilitiesApplication","operatingSystem":"Any","offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},"url":SITE_URL+"/"},
 {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in faq]}]}
body=f'''<section class="hero"><h1>Decode your well water test results</h1><p>Type in the numbers from your lab report. You'll see which results exceed EPA health limits or nuisance guidelines, what each one means in plain English, and the treatment options state health agencies recommend. Free, no sign-up, and nothing you type leaves your browser.</p></section>
{SAFETY.format(p="")}
<form id="decoder-form" class="card" novalidate><h2 style="margin-top:0">Your lab results</h2><p class="small muted">Leave anything you didn't test blank. Pick the unit printed on your report (1 mg/L = 1 ppm = 1,000 µg/L).</p>
<div id="fields-primary" class="grid"></div>
<details style="margin-top:14px"><summary><strong>More contaminants</strong> (radium, gross alpha, barium, cadmium, chromium, selenium, mercury, antimony, nitrite, zinc)</summary><div id="fields-more" class="grid" style="margin-top:10px"></div></details>
<p style="margin-top:16px"><button type="submit">Decode my results</button> <button type="button" class="secondary" id="btn-example">Try an example report</button></p></form>
<section id="results" class="card" hidden aria-live="polite"></section>
<section class="card"><h2>Don&rsquo;t have lab results yet?</h2><p>Start with your state&rsquo;s <a href="labs.html">certified-lab list</a> or your county health department; many offer low-cost bacteria and nitrate tests.</p>{cta("tapscore")}</section>
<section class="card"><h2>How this works</h2><p>Each result is compared with the U.S. EPA's enforceable limits for public water systems (<a href="{S['npdwr']['url']}" target="_blank" rel="noopener">National Primary Drinking Water Regulations</a>), EPA's non-enforceable <a href="{S['smcl']['url']}" target="_blank" rel="noopener">secondary (nuisance) guidelines</a>, EPA health advisories, and the USGS hardness scale. Treatment options come from the <a href="{S['vt_table']['url']}" target="_blank" rel="noopener">Vermont Department of Health treatment table</a> and <a href="{S['cdc_home']['url']}" target="_blank" rel="noopener">CDC guidance</a>. More than 43 million Americans rely on private wells, which no federal agency tests for them (<a href="{S['usgs_wells']['url']}" target="_blank" rel="noopener">USGS</a>).</p>
<h3>Common questions</h3>{''.join(f"<p><strong>{e(q)}</strong><br>{e(a)}</p>" for q,a in faq)}</section>
<script src="assets/data.js"></script><script src="assets/cta.js"></script><script src="assets/decoder.js"></script>'''
write("index.html",layout("","Well Water Test Results Explained: Free Decoder | "+BRAND,"Enter the numbers from your well water lab report and see which exceed EPA limits, what they mean, and which treatment options fit. Free, private, sourced from EPA and CDC.",body,0,schema))
# softener
body=f'''<section class="hero"><h1>Water softener sizing calculator</h1><p>Work out how many grains of capacity you need from your hardness, iron and household size, using the standard sizing formula.</p></section>
<form id="soft-form" class="card"><div class="grid">
<div><label for="people">People in the home</label><input id="people" name="people" type="number" min="1" value="4"></div>
<div><label for="gal">Gallons per person per day</label><input id="gal" name="gal" type="number" min="20" value="75"><span class="small muted">75 is the common planning figure (Nelsen); EPA household estimates range 60–100.</span></div>
<div><label for="hard">Hardness</label><div class="row"><input id="hard" name="hard" type="number" step="any" min="0" placeholder="e.g. 290"><select name="hu" aria-label="Hardness unit"><option value="mg">mg/L as CaCO3</option><option value="gpg">gpg</option></select></div></div>
<div><label for="iron">Dissolved iron (mg/L = ppm)</label><input id="iron" name="iron" type="number" step="any" min="0" value="0"></div>
<div><label for="ironf">Iron allowance (gpg per ppm iron)</label><input id="ironf" name="ironf" type="number" step="any" min="3" max="5" value="4"><span class="small muted">Rule of thumb: 3–5 (Nelsen).</span></div>
<div><label for="days">Days between regenerations</label><input id="days" name="days" type="number" min="1" max="14" value="3"><span class="small muted">2–4 days is the usual target.</span></div>
</div><p><button type="submit">Calculate</button></p></form>
<section id="soft-out" class="card" hidden aria-live="polite"></section>
<section class="card"><h2>The formula</h2><p>Daily grains = people × gallons per person per day × (hardness in gpg + iron ppm × iron allowance). Capacity needed = daily grains × days between regenerations. 1 gpg = 17.1 mg/L. Hardness classes (USGS): 0–60 mg/L soft, 61–120 moderately hard, 121–180 hard, over 180 very hard.</p>{src_list(["nelsen","usgs_hard","nsf"])}</section>
{cta("springwell","softener")}
<script src="assets/softener.js"></script>'''
write("softener.html",layout("softener.html","Water Softener Size Calculator (with Iron) | "+BRAND,"Calculate the grain capacity your water softener needs from hardness, iron and household size. Shows the formula and sources.",body))
# labs
body=f'''<section class="hero"><h1>Find a state-certified lab for well water testing</h1><p>Every state runs (or delegates) a program that certifies drinking-water laboratories. Pick your state to get the official list straight from the source.</p></section>
<div class="card"><label for="state">Your state or territory</label><select id="state"><option value="">Choose…</option></select></div>
<section id="lab-out" class="card" hidden aria-live="polite"></section>
<section class="card"><h2>What to test for</h2><p>CDC and EPA recommend testing a private well at least once a year for <strong>total coliform bacteria, nitrates, total dissolved solids and pH</strong>, and testing again after flooding, well repairs, a change in taste, color or smell, a pregnancy in the household, or when a child comes to live in the home. Local geology may call for arsenic, uranium, radium, manganese or PFAS tests; your state program or county health department can tell you what's common nearby.</p>{src_list(["cdc_test","epa_wells","epa_labs"])}</section>
<section class="card"><h2>All {len(LABS)} jurisdictions</h2><table><thead><tr><th>State / territory</th><th>Certified lab list</th></tr></thead><tbody>{''.join(f"<tr><td>{e(s['state'])}</td><td>{('<a href=\"'+e(s['list_url'])+'\" rel=\"noopener\" target=\"_blank\">'+('Request by email' if s['list_url'].startswith('mailto:') else 'Official list')+'</a>') if s['list_url'] else '<a href=\"'+e(s['program_url'])+'\" rel=\"noopener\" target=\"_blank\">Program page</a>'}</td></tr>" for s in sorted(LABS,key=lambda x:x['state']))}</tbody></table><p class="small muted">Compiled from EPA's state certification program PDF (August 2025), retrieved {TODAY}.</p></section>
<section class="card"><h2>Prefer a mail-in kit?</h2>{cta("tapscore")}</section>
<script src="assets/data.js"></script><script src="assets/labs.js"></script>'''
write("labs.html",layout("labs.html","Certified Well Water Testing Labs by State | "+BRAND,"Official lists of state-certified drinking water laboratories for all 50 states and territories, plus what to test a private well for.",body))
# contaminant pages
pages=[c for c in C if c.get("slug")]
WHOLEHOUSE={"iron","manganese","h2s","hardness"}  # SpringWell CTA only on nuisance/whole-house topics, never on health-contaminant pages
def limit_row(c):
    r=[]
    if c.get("mcl") is not None: r.append(f"EPA maximum contaminant level: <strong>{c['mcl']} {c['unit']}</strong>")
    if c.get("al") is not None: r.append(f"EPA action level: <strong>{c['al']} {c['unit']}</strong>"+(f" (lowering to {c['al_future']} {c['unit']} for public systems from Nov 1, 2027)" if c.get('al_future') else ""))
    if c.get("ha") is not None: r.append(f"EPA lifetime health advisory: <strong>{c['ha']} {c['unit']}</strong> (non-enforceable)")
    if c.get("smcl") is not None: r.append(f"EPA secondary (nuisance) guideline: <strong>{c['smcl']} {c['unit']}</strong>")
    if c.get("type")=="range": r.append(f"EPA secondary guideline: <strong>pH {c['low']}–{c['high']}</strong>")
    if c.get("type")=="hardness": r.append("USGS classes: 0–60 mg/L soft · 61–120 moderately hard · 121–180 hard · over 180 very hard")
    if c.get("limit_text"): r.append(e(c["limit_text"]))
    return "<ul>"+"".join(f"<li>{x}</li>" for x in r)+"</ul>"
cards=[]
for c in pages:
    short=c["name"].split(" (")[0]
    tr="".join(f"<tr><td><strong>{e(T[t]['name'])}</strong></td><td>{e(T[t]['where'])}</td><td>{e(T[t]['nsf'] or '—')}</td><td>{e(T[t]['note'])}</td></tr>" for t in c["treat"])
    body=f'''<p class="small"><a href="index.html">Contaminant guides</a> › {e(short)}</p><section class="hero"><h1>{e(short)} in well water: limits, what it means, and treatment</h1><p>{e(c['plain'])}</p></section>
<div class="card"><h2>The numbers that matter</h2>{limit_row(c)}<p class="small muted">EPA limits apply to public water systems; they are the standard benchmark for private wells, which are the owner's responsibility.</p></div>
{SAFETY.format(p="../")}<div class="card"><h2>What to do</h2><p>{e(c['action'])}</p><p><a class="btn" href="../index.html">Check your full lab report →</a></p></div>
<div class="card"><h2>Treatment options</h2><table><thead><tr><th>Method</th><th>Where installed</th><th>Certification to look for</th><th>Notes</th></tr></thead><tbody>{tr}</tbody></table><p class="small">First listed is the most common first choice. Retest after installing any system.</p></div>
<div class="card"><h2>Sources</h2>{src_list(c['src']+['nsf'],1)}<p class="small muted">Last checked {TODAY}. Spot an error? <a href="../corrections.html">Request a correction</a>.</p></div>
{cta("tapscore",None,"../")}{cta("springwell","softener" if c["id"]=="hardness" else None,"../") if c["id"] in WHOLEHOUSE else ""}'''
    sch={"@context":"https://schema.org","@type":"Article","headline":f"{short} in well water","dateModified":TODAY,"publisher":{"@type":"Organization","name":BRAND}}
    write(f"contaminants/{c['slug']}.html",layout(f"contaminants/{c['slug']}.html",f"{short} in Well Water: EPA Limit, Health Effects & Treatment | {BRAND}",f"{short} in private well water: the EPA limit, what your result means, and certified treatment options, with sources.",body,1,sch))
    cards.append(f'<li><a href="{c["slug"]}.html">{e(short)}</a> <span class="tag">{e(c["group"])}</span></li>')
write("contaminants/index.html",layout("contaminants/index.html",f"Well Water Contaminant Guides | {BRAND}","Plain-English guides to common private well contaminants: limits, health effects and treatment.",f'<section class="hero"><h1>Contaminant guides</h1><p>One page per common well-water problem, each with the federal limit, what to do, and certified treatment options.</p></section><div class="card"><ul>{"".join(cards)}</ul></div>',1))
# static policy pages
def simple(path,title,desc,inner): write(path,layout(path,f"{title} | {BRAND}",desc,f'<section class="hero"><h1>{title}</h1></section><div class="card">{inner}</div>'))
simple("about.html","About & editorial standards","How Well Test Decoder researches, sources and updates its information.",f'''<p>{BRAND} is a free tool for private-well owners. It is not affiliated with EPA, CDC, USGS, NSF or any state agency.</p><h2>Editorial standards</h2><ul><li>Every limit and recommendation links to a primary source (federal or state agency, or a named industry standard).</li><li>We do not publish testimonials, ratings, or claims of personal testing experience.</li><li>Regulatory values are re-checked at least quarterly and whenever EPA finalizes a rule change. Pending proposals are labeled as proposals.</li><li>Commercial partnerships never change which results we flag or which treatments we list.</li><li>Content is written with AI assistance and reviewed against the cited sources before publishing.</li></ul><h2>Sources used site-wide</h2>{src_list(list(S.keys()))}''')
plist="".join(f"<li><strong>{e(v['name'])}</strong>: {'affiliate link active (approved '+e(str(v['approved_on']))+')' if v['affiliate'] else 'regular link only; no affiliate relationship yet'}.</li>" for v in PARTNERS.values())
simple("disclosure.html","Affiliate disclosure","How Well Test Decoder may earn money.",f"<p>{BRAND} is free and supported by partner links. Some links to products or test kits are, or may become, <strong>affiliate links</strong>: if you buy through one, we may earn a commission at no extra cost to you. Every partner link is labeled right next to the button, and affiliate links are marked <code>rel=&quot;sponsored&quot;</code>.</p><h2>Current status</h2><ul>{plist}</ul><h2>Our rules</h2><ul><li>Results, flags and treatment lists come from public standards (EPA, CDC, USGS, state health departments) and are never influenced by partners.</li><li>We always point you to your state&rsquo;s certified-lab list and health department as a free or low-cost alternative.</li><li>Equipment links appear only after the results and the advice to confirm with a certified-lab retest.</li><li>We do not publish testimonials, star ratings or claims that we personally tested products.</li><li>No product can guarantee safe water; retest after installing any treatment.</li></ul>")
simple("privacy.html","Privacy","Privacy policy for Well Test Decoder.","<h2>Your test results stay on your device</h2><p>The decoder, softener calculator and lab finder run entirely in your browser. The numbers you type are <strong>never sent to us, to a server, or to any analytics service</strong>, and they are not stored after you close the page.</p><p>If you choose <em>Copy private share link</em>, your entries are written into a link after the <code>#</code>. The part after <code>#</code> is never sent to web servers by browsers; it only goes where you paste it, so share it only with people you trust.</p><h2>Analytics</h2><p>We may use privacy-friendly, cookie-free analytics (Cloudflare Web Analytics and/or GoatCounter) to count page views and a few anonymous events, such as &ldquo;decoder used&rdquo;, &ldquo;lab state selected&rdquo; or &ldquo;partner link clicked&rdquo;. These events carry <strong>only an event name</strong>: never your results, units, state, or anything you type. No advertising trackers, no cross-site profiles, no data sales. Current status: <strong>"+("analytics active" if (AN.get("goatcounter_code") or AN.get("cf_beacon_token")) else "no analytics installed")+"</strong>.</p><h2>Partner links</h2><p>If you click a partner link, you leave this site and the partner&rsquo;s own privacy policy applies; affiliate networks may set their own cookies to credit the referral.</p><h2>Contact</h2><p>See the <a href='contact.html'>contact page</a>. Last updated "+TODAY+".</p>")
simple("terms.html","Terms of use","Terms of use for Well Test Decoder.","<p>Information on this site is educational and provided as-is, without warranty. It is not medical, legal, or engineering advice. Water-quality decisions, especially for infants, pregnancy, or health conditions, should be confirmed with a state-certified laboratory, your local health department, and qualified professionals. Regulatory values can change; always check the linked source.</p>")
simple("corrections.html","Corrections & removal requests","Report an error or request a change.","<p>Found an outdated limit, a broken source link, or something unclear? We fix verified errors promptly and note the date on the page.</p><p>Report it as an issue on this site&rsquo;s public GitHub repository: <a href='https://github.com/crgrbbns/well-test-decoder/issues'>github.com/crgrbbns/well-test-decoder/issues</a>. More options on the <a href='contact.html'>contact page</a>.</p>")
simple("contact.html","Contact","How to contact Well Test Decoder.","<p><strong>Corrections, questions and partnership inquiries:</strong> open an issue at <a href='https://github.com/crgrbbns/well-test-decoder/issues'>github.com/crgrbbns/well-test-decoder/issues</a> (free GitHub account required). Please do not post your full lab report or address publicly.</p>"+(f"<p><strong>Email:</strong> <a href='mailto:{CFG['contact_email']}'>{CFG['contact_email']}</a></p>" if CFG.get("contact_email") else f"<p><strong>Email:</strong> {CFG.get('contact_email_pending','')} is <em>coming soon</em> and is not active yet; please use the link above for now.</p>")+"<p>We can&rsquo;t give medical advice or interpret results for a specific person; for that, contact your local health department or the EPA Safe Drinking Water Hotline at (800) 426-4791.</p>")
# sitemap/robots
urls=["","softener.html","labs.html","contaminants/index.html"]+[f"contaminants/{c['slug']}.html" for c in pages]+["about.html","disclosure.html","privacy.html","terms.html","corrections.html","contact.html"]
write("sitemap.xml",'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+"".join(f"<url><loc>{SITE_URL}/{u}</loc><lastmod>{TODAY}</lastmod></url>" for u in urls)+"</urlset>\n")
write("robots.txt",f"User-agent: *\nAllow: /\nSitemap: {SITE_URL}/sitemap.xml\n")
print("built",len(urls),"pages")
