// Build script for israelcodes.com. No dependencies. Run:  npm run build   (or: node scripts/build.mjs)
//
// What it does
//   1. Generates /projects/<slug>.html for every entry in data/projects.json using templates/project.html
//   2. Generates /projects (public/projects.html) using templates/projects-index.html
//   3. Rewrites the marked blocks inside every page in public/ (they look like <!--@name:arg-->...<!--@/name-->):
//        head     -> title, meta description, canonical, Open Graph, Twitter, icons, JSON-LD for Google
//        socials  -> your social icons (edit them once in site.config.json)
//        nav      -> sidebar and mobile-drawer links
//        projects -> project cards
//   4. Writes sitemap.xml, robots.txt, site.webmanifest and Js/contact.js
//
// Everything is idempotent: running it twice gives the same result.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
const readJSON = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const cfg = readJSON('site.config.json');
const projects = readJSON('data/projects.json').projects;
const D = cfg.domain.replace(/\/$/, '');
const P = cfg.person;
const warn = [];
const DL = cfg.downloads || {};

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (u) => (/^(https?:|mailto:|tel:)/.test(u) ? u : D + (u.startsWith('/') ? u : '/' + u));
const pageUrl = (p) => D + (p === '/' ? '/' : p);
const isExternal = (u) => /^https?:\/\//.test(u) && !u.startsWith(D);
const write = (rel, body) => { const f = path.join(PUB, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); };
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
const ldScript = (obj) => `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2).replace(/</g, '\\u003c')}\n</script>`;

function imageSize(rel) {
  const f = path.join(PUB, rel.replace(/^\//, ''));
  if (!fs.existsSync(f)) { warn.push(`Missing image: ${rel}`); return null; }
  const b = fs.readFileSync(f);
  if (b.slice(1, 4).toString() === 'PNG') return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  return null;
}

// ---------- socials ----------
const ICON = {
  github: 'fa-brands fa-github', x: 'fa-brands fa-x-twitter', linkedin: 'fa-brands fa-linkedin-in', tiktok: 'fa-brands fa-tiktok',
  whatsapp: 'fa-brands fa-whatsapp', bluesky: 'fa-brands fa-bluesky', telegram: 'fa-brands fa-telegram', instagram: 'fa-brands fa-instagram',
  discord: 'fa-brands fa-discord', dribbble: 'fa-brands fa-dribbble', email: 'fa-solid fa-envelope'
};
const BRAND = { linkedin: '#0a66c2', whatsapp: '#25d366', bluesky: '#0085ff', telegram: '#229ed9', instagram: '#e1306c', discord: '#5865f2', dribbble: '#ea4c89' };
const socials = cfg.socials.filter((s) => s.url);
cfg.socials.filter((s) => !s.url).forEach((s) => warn.push(`${s.label} has no URL in site.config.json, so its icon is hidden for now.`));
const sameAs = socials.filter((s) => s.sameAs).map((s) => s.url);
const relOf = (s) => (s.id === 'email' ? '' : s.sameAs ? 'me noopener noreferrer' : 'noopener noreferrer');
const aAttrs = (s) => `href="${esc(s.url)}"${s.id === 'email' ? '' : ' target="_blank"'}${relOf(s) ? ` rel="${relOf(s)}"` : ''} aria-label="${esc(s.label)}" title="${esc(s.label)}"`;

function socialsHTML(variant) {
  const ic = (s) => `<i class="${ICON[s.id]}" aria-hidden="true"></i>`;
  switch (variant) {
    case 'rail':
      return `<div class="side-soc" role="group" aria-label="Social links">${socials.map((s) => `<a class="soc-ic" ${aAttrs(s)}>${ic(s)}</a>`).join('')}</div>`;
    case 'footer':
      return socials.map((s) => `<a data-social="${esc(s.label)}" ${aAttrs(s)} class="footer-link"${BRAND[s.id] ? ` style="--brand:${BRAND[s.id]}"` : ''}>${ic(s)}</a>`).join('\n                ');
    case 'home': // whatsapp + email already sit in the contact trio of the home footer
      return socials.filter((s) => !['whatsapp', 'email'].includes(s.id)).map((s) => `<a ${aAttrs(s)}>${ic(s)}</a>`).join('\n            ');
    case 'mini':
      return `<span class="nav-soc" role="group" aria-label="Social links">${socials.filter((s) => s.id !== 'email').map((s) => `<a class="soc-ic" ${aAttrs(s)}>${ic(s)}</a>`).join('')}</span>`;
    case 'row':
      return `<div class="foot-soc" role="group" aria-label="Social links">${socials.map((s) => `<a class="soc-ic" ${aAttrs(s)}>${ic(s)}</a>`).join('')}</div>`;
    default: throw new Error('Unknown socials variant ' + variant);
  }
}

// ---------- nav ----------
function navHTML(kind, key) {
  const inpage = cfg.nav.inpage[key];
  // pages with their own in-page list (About) do not link to themselves
  const links = cfg.nav.global.filter((n) => !(inpage && n.key === key)).map((n) => ({ ...n, current: n.key === key }));
  const sub = inpage || cfg.nav.quick;
  const subLabel = inpage ? 'On this page' : 'Hire me';
  if (kind === 'side') {
    const g = links.map((n) => `<a href="${n.href}" class="ink${n.current && !inpage ? ' active' : ''}"${n.current ? ' aria-current="page"' : ''}><i class="${n.icon}"></i>&nbsp;${esc(n.label)}</a>`);
    const s = sub.map((n) => `<a href="${n.href}" class="ink"><i class="${n.icon}"></i>&nbsp;${esc(n.label)}</a>`);
    return [...g, `<span class="nav-label">${subLabel}</span>`, ...s].join('\n                ');
  }
  const m = (n) => `<a href="${n.href}" class="m-link"><span class="m-link-icon"><i class="${n.icon}"></i></span>${esc(n.label)}<span class="m-link-arrow">›</span></a>`;
  return [...links.map(m), `<span class="m-label">${subLabel}</span>`, ...sub.map(m), `<span class="m-label">Find me online</span>`, socialsHTML('rail')].join('\n                    ');
}

// ---------- project helpers ----------
const slugs = new Set();
projects.forEach((p) => { if (slugs.has(p.slug)) throw new Error('Duplicate slug: ' + p.slug); slugs.add(p.slug); });
const projUrl = (p) => `/projects/${p.slug}`;

function cardHTML(p) {
  const sz = imageSize(p.cover);
  return `<a class="pj" href="${projUrl(p)}">
                <div class="pj-media"><img src="${p.cover}" alt="${esc(p.coverAlt || p.title)}" loading="lazy" decoding="async"${sz ? ` width="${sz.w}" height="${sz.h}"` : ''}><span class="pj-tags">${p.tags.map((t) => `<i>${esc(t)}</i>`).join('')}</span></div>
                <div class="pj-body"><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><span class="pj-go">View project <b><i class="fa-solid fa-arrow-right"></i></b></span></div>
            </a>`;
}

// ---------- JSON-LD ----------
const personId = `${D}/#person`, siteId = `${D}/#website`, orgId = `${D}/#business`;
const personNode = () => ({
  '@type': 'Person', '@id': personId, name: P.name, givenName: P.givenName, familyName: P.familyName, alternateName: P.alsoKnownAs,
  url: D + '/', mainEntityOfPage: `${D}/about`,
  image: { '@type': 'ImageObject', url: abs(P.image), contentUrl: abs(P.image), width: P.imageWidth, height: P.imageHeight, caption: P.name },
  jobTitle: P.jobTitle, description: P.description, email: cfg.contact.email,
  address: { '@type': 'PostalAddress', addressLocality: P.locality, addressRegion: P.region, addressCountry: P.country },
  knowsAbout: P.knowsAbout, sameAs, worksFor: { '@id': orgId }
});
const websiteNode = () => ({ '@type': 'WebSite', '@id': siteId, url: D + '/', name: cfg.siteName, alternateName: ['IsraelCodes', P.name], inLanguage: 'en', publisher: { '@id': personId } });
const businessNode = (withOffers) => ({
  '@type': 'ProfessionalService', '@id': orgId, name: cfg.siteName, url: D + '/', image: abs(P.image), founder: { '@id': personId },
  areaServed: [{ '@type': 'Country', name: 'Uganda' }, { '@type': 'AdministrativeArea', name: 'Worldwide (remote)' }],
  address: { '@type': 'PostalAddress', addressLocality: P.locality, addressCountry: P.country }, sameAs,
  ...(withOffers ? { priceRange: 'UGX', makesOffer: cfg.offers.map((o) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: o.name, provider: { '@id': orgId } }, priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'UGX', minPrice: o.minPrice } })) } : {})
});
const crumbNode = (pg) => pg.breadcrumb && ({ '@type': 'BreadcrumbList', '@id': pageUrl(pg.path) + '#breadcrumb', itemListElement: pg.breadcrumb.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: pageUrl(p) })) });
const converterNode = () => ({
  '@type': 'SoftwareApplication', '@id': `${D}/download#converter`, name: cfg.converter.name, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Windows',
  url: `${D}/download#converter`, description: cfg.converter.description, author: { '@id': personId }, publisher: { '@id': personId },
  ...(DL.converter ? { downloadUrl: DL.converter } : {})
});
const softwareNode = (extra = {}) => ({
  '@type': 'SoftwareApplication', '@id': `${D}/download#software`, name: 'Friday', applicationCategory: 'UtilitiesApplication', operatingSystem: 'Windows 10, Windows 11',
  softwareVersion: cfg.friday.version, downloadUrl: DL.installer, url: `${D}/download`, screenshot: abs(cfg.friday.screenshot),
  description: 'A free, local, JARVIS-style voice assistant for Windows that opens apps and controls your PC by voice, with no cloud and no subscription.',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, author: { '@id': personId }, publisher: { '@id': personId }, ...extra
});
function blogPostsFromHtml() {
  const f = path.join(PUB, 'blog.html');
  if (!fs.existsSync(f)) return [];
  const html = fs.readFileSync(f, 'utf8');
  return [...html.matchAll(/<article class="post" id="(post-\d+)">\s*<h2>([\s\S]*?)<\/h2>\s*<p class="post-excerpt">([\s\S]*?)<\/p>[\s\S]*?<time datetime="([^"]+)"/g)]
    .map((m) => ({ id: m[1], headline: m[2].replace(/<[^>]+>/g, '').trim(), excerpt: m[3].replace(/<[^>]+>/g, '').trim(), date: m[4] }));
}

function jsonLd(pg) {
  const url = pageUrl(pg.path);
  const graph = [];
  const has = (k) => pg.schema.includes(k);
  const base = { '@id': url + '#webpage', url, name: pg.title, description: pg.description, inLanguage: 'en', isPartOf: { '@id': siteId }, primaryImageOfPage: { '@type': 'ImageObject', url: abs(pg.ogImage) }, dateModified: pg.lastmod || cfg.buildDate, ...(pg.breadcrumb ? { breadcrumb: { '@id': url + '#breadcrumb' } } : {}) };
  if (has('profilepage')) graph.push({ '@type': 'ProfilePage', ...base, mainEntity: { '@id': personId } });
  else if (has('collection')) graph.push({ '@type': 'CollectionPage', ...base, mainEntity: { '@type': 'ItemList', itemListElement: projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: D + projUrl(p), name: p.title })) } });
  else if (has('blog')) {
    const posts = blogPostsFromHtml();
    graph.push({ '@type': 'Blog', '@id': url + '#blog', url, name: 'Israel Codes Tech News', description: pg.description, inLanguage: 'en', publisher: { '@id': personId }, author: { '@id': personId },
      blogPost: posts.map((b) => ({ '@type': 'BlogPosting', headline: b.headline, description: b.excerpt, datePublished: b.date, url: `${url}#${b.id}`, author: { '@id': personId }, publisher: { '@id': personId }, image: abs(pg.ogImage), mainEntityOfPage: `${url}#${b.id}` })) });
    graph.push({ '@type': 'WebPage', ...base });
  } else if (has('software')) { graph.push({ '@type': 'WebPage', ...base, mainEntity: { '@id': `${D}/download#software` } }); graph.push(softwareNode(), converterNode()); }
  else if (has('techarticle')) graph.push({ '@type': 'TechArticle', ...base, headline: 'Friday user guide and privacy policy', about: { '@id': `${D}/download#software` }, author: { '@id': personId }, publisher: { '@id': personId }, datePublished: '2026-07-03', image: abs(pg.ogImage) }, softwareNode());
  else if (has('project')) graph.push({ '@type': 'WebPage', ...base, mainEntity: pg.projectNode });
  else graph.push({ '@type': 'WebPage', ...base });
  graph.push(personNode(), websiteNode());
  if (has('service')) graph.push(businessNode(pg.path === '/about'));
  if (pg.breadcrumb) graph.push(crumbNode(pg));
  return ldScript({ '@context': 'https://schema.org', '@graph': graph });
}

// ---------- <head> ----------
function headHTML(pg) {
  const url = pageUrl(pg.path), img = abs(pg.ogImage), sz = imageSize(pg.ogImage);
  const v = cfg.verification;
  const icons = pg.icons === 'friday'
    ? `<link rel="icon" type="image/x-icon" href="/images/Friday.ico">\n    <link rel="apple-touch-icon" href="/images/apple-touch-icon.png">`
    : `<link rel="icon" href="/images/favicon.ico" sizes="48x48">\n    <link rel="icon" href="/images/favicon.svg" type="image/svg+xml">\n    <link rel="apple-touch-icon" href="/images/apple-touch-icon.png">`;
  const og = [
    ['og:type', pg.ogType], ['og:site_name', cfg.siteName], ['og:title', pg.title], ['og:description', pg.description], ['og:url', url],
    ['og:image', img], ...(sz ? [['og:image:width', sz.w], ['og:image:height', sz.h]] : []), ['og:image:alt', pg.ogImageAlt], ['og:locale', cfg.locale],
    ...(pg.ogType === 'profile' ? [['profile:first_name', P.givenName], ['profile:last_name', P.familyName], ['profile:username', 'l5r431']] : [])
  ];
  return [
    '<meta charset="UTF-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">',
    `<title>${esc(pg.title)}</title>`,
    `<meta name="description" content="${esc(pg.description)}">`,
    `<meta name="keywords" content="${esc(pg.keywords)}">`,
    `<meta name="author" content="${esc(P.name)}">`,
    '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">',
    `<link rel="canonical" href="${url}">`,
    `<meta name="geo.region" content="${P.regionCode}">`, `<meta name="geo.placename" content="${P.locality}">`,
    ...(v.google ? [`<meta name="google-site-verification" content="${esc(v.google)}">`] : []),
    ...(v.bing ? [`<meta name="msvalidate.01" content="${esc(v.bing)}">`] : []),
    ...sameAs.filter((u) => !u.includes('dribbble')).map((u) => `<link rel="me" href="${esc(u)}">`),
    ...og.map(([k, val]) => `<meta property="${k}" content="${esc(val)}">`),
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:site" content="${P.twitterHandle}">`, `<meta name="twitter:creator" content="${P.twitterHandle}">`,
    `<meta name="twitter:title" content="${esc(pg.title)}">`, `<meta name="twitter:description" content="${esc(pg.description)}">`,
    `<meta name="twitter:image" content="${img}">`, `<meta name="twitter:image:alt" content="${esc(pg.ogImageAlt)}">`,
    `<meta name="theme-color" content="${pg.themeColor}">`, '<meta name="color-scheme" content="dark light">',
    icons, '<link rel="manifest" href="/site.webmanifest">',
    jsonLd(pg)
  ].join('\n    ');
}

// ---------- generate project pages ----------
const fill = (tpl, vars) => tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in vars)) throw new Error(`Template token {{${k}}} has no value`); return vars[k]; });
const tplProject = fs.readFileSync(path.join(ROOT, 'templates/project.html'), 'utf8');
const tplIndex = fs.readFileSync(path.join(ROOT, 'templates/projects-index.html'), 'utf8');

projects.forEach((p, i) => {
  const sz = imageSize(p.cover);
  const prev = projects[(i - 1 + projects.length) % projects.length], next = projects[(i + 1) % projects.length];
  const primary = p.links.find((l) => l.primary) || p.links[0];
  const linkHTML = (l) => `<a class="prj-btn${l === primary ? ' solid' : ''}" href="${esc(l.url)}"${isExternal(l.url) ? ' target="_blank" rel="noopener"' : ''}>${esc(l.label)} <i class="fa-solid ${isExternal(l.url) ? 'fa-arrow-up-right-from-square' : 'fa-arrow-right'}"></i></a>`;
  const gallery = p.gallery.length
    ? `<section class="prj-gallery" aria-label="More screenshots">\n${p.gallery.map((g) => { const s = imageSize(g); return `            <figure><img src="${g}" alt="${esc(p.title)} screenshot" loading="lazy" decoding="async"${s ? ` width="${s.w}" height="${s.h}"` : ''}></figure>`; }).join('\n')}\n        </section>`
    : '';
  const pg = {
    path: projUrl(p), title: `${p.title} | Projects by ${P.name}`, description: (p.tagline + ' ' + p.summary).length <= 158 ? p.tagline + ' ' + p.summary : p.tagline, keywords: `${p.title}, ${p.tags.join(', ')}, ${P.name}, Israel Codes, portfolio`,
    ogType: 'article', ogImage: p.cover, ogImageAlt: p.coverAlt || p.title, themeColor: '#0f0e0c', schema: ['project'], lastmod: p.updated,
    breadcrumb: [['Home', '/'], ['Projects', '/projects'], [p.title, projUrl(p)]],
    projectNode: p.type === 'software'
      ? softwareNode({ '@id': `${D + projUrl(p)}#software`, name: p.title, url: D + projUrl(p), image: abs(p.cover), keywords: p.tags.join(', '),
          description: p.tagline, screenshot: abs(p.cover),
          downloadUrl: p.downloadKey ? (DL[p.downloadKey] || undefined) : undefined,
          softwareVersion: p.slug === 'friday' ? cfg.friday.version : undefined })
      : { '@type': 'CreativeWork', '@id': `${D + projUrl(p)}#work`, name: p.title, headline: p.title, description: (p.tagline + ' ' + p.summary).length <= 158 ? p.tagline + ' ' + p.summary : p.tagline, url: D + projUrl(p), image: abs(p.cover), keywords: p.tags.join(', '), dateModified: p.updated, datePublished: `${p.year}-01-01`, author: { '@id': personId }, creator: { '@id': personId }, inLanguage: 'en', ...(isExternal(primary.url) ? { sameAs: primary.url } : {}) }
  };
  p._pg = pg;
  write(`projects/${p.slug}.html`, fill(tplProject, {
    head: `<!--@head:project|${p.slug}--><!--@/head-->`,
    title: esc(p.title), category: esc(p.category), tagline: esc(p.tagline),
    actions: p.links.map(linkHTML).join('\n                    '),
    cover: p.cover, coverAlt: esc(p.coverAlt || p.title), coverSize: sz ? ` width="${sz.w}" height="${sz.h}"` : '',
    role: esc(p.role), year: esc(p.year), status: esc(p.status), tags: p.tags.map((t) => `<li>${esc(t)}</li>`).join(''),
    description: p.description.map((t) => `<p>${esc(t)}</p>`).join('\n            '),
    features: p.features.map((t) => `<li>${esc(t)}</li>`).join('\n                '),
    gallery,
    prevUrl: projUrl(prev), prevTitle: esc(prev.title), nextUrl: projUrl(next), nextTitle: esc(next.title),
    navSide: `<!--@nav:side|projects--><!--@/nav-->`, navDrawer: `<!--@nav:drawer|projects--><!--@/nav-->`,
    socialsRail: `<!--@socials:rail--><!--@/socials-->`, socialsFooter: `<!--@socials:footer--><!--@/socials-->`
  }));
});
write('projects.html', fill(tplIndex, {
  head: '<!--@head:projects--><!--@/head-->',
  cards: `<!--@projects:cards--><!--@/projects-->`,
  navSide: `<!--@nav:side|projects--><!--@/nav-->`, navDrawer: `<!--@nav:drawer|projects--><!--@/nav-->`,
  socialsRail: `<!--@socials:rail--><!--@/socials-->`, socialsFooter: `<!--@socials:footer--><!--@/socials-->`, count: String(projects.length)
}));

// ---------- make every link and asset path relative to the page it is on ----------
// Sources and templates are written with root paths like /css/site.css and /about. After the build, each page
// gets paths relative to its own folder (css/site.css, ../css/site.css, about.html, ../about.html), so the site
// works when you open the files straight from a folder, with Live Server, or on Cloudflare.
// 404.html is relativized too. It is shown at whatever wrong URL someone typed, so it carries a small script
// that points relative paths at the site root when served over http(s) (see the <base> script in public/404.html).
const KEEP_ROOT_PATHS = new Set();
function relativize(html, fileRel) {
  if (KEEP_ROOT_PATHS.has(fileRel)) return html;
  const up = '../'.repeat(fileRel.split(path.sep).length - 1);
  return html.replace(/\b(href|src)="\/(?!\/)([^"]*)"/g, (_, attr, rest) => {
    const [, p = '', tail = ''] = rest.match(/^([^#?]*)([#?].*)?$/);
    const last = p.split('/').pop();
    const target = p === '' ? 'index.html' : /\.[a-z0-9]+$/i.test(last) ? p : p.replace(/\/$/, '') + '.html';
    return `${attr}="${up}${target}${tail}"`;
  });
}

// ---------- download buttons: href comes from site.config.json -> downloads ----------
// <a data-dl="vosk" ...> gets its href from downloads.vosk. If that link is empty the button is shown disabled
// ("link coming soon") instead of pointing nowhere. <code data-dl-name="vosk"> shows the file name from the link.
function resolveDownloads(html) {
  html = html.replace(/<a\b([^>]*?)>/g, (tag, attrs) => {
    const key = (attrs.match(/\sdata-dl="(\w+)"/) || [])[1];
    if (!key) return tag;
    if (!(key in DL)) throw new Error(`data-dl="${key}" is not listed in site.config.json -> downloads`);
    const url = DL[key];
    if (!url) warn.push(`downloads.${key} is empty, so its buttons show "link coming soon".`);
    let a = attrs.replace(/\shref="[^"]*"/g, '').replace(/\saria-disabled="[^"]*"/g, '').replace(/\stitle="Link coming soon"/g, '');
    a = a.replace(/class="([^"]*)"/, (_, c) => `class="${c.split(/\s+/).filter((x) => x && x !== 'is-disabled').join(' ')}${url ? '' : ' is-disabled'}"`);
    return `<a${a}${url ? ` href="${esc(url)}"` : ' aria-disabled="true" title="Link coming soon"'}>`;
  });
  return html.replace(/<code data-dl-name="(\w+)">[\s\S]*?<\/code>/g, (_, key) => {
    const url = DL[key];
    return `<code data-dl-name="${key}">${url ? esc(decodeURIComponent(url.split('/').pop().split('?')[0])) : 'file name coming soon'}</code>`;
  });
}

// ---------- process markers in every page ----------
const MARK = /<!--@([a-z]+)(?::([^>]*?))?-->[\s\S]*?<!--@\/\1-->/g;
let pagesTouched = 0;
for (const f of walk(PUB).filter((x) => x.endsWith('.html'))) {
  const before = fs.readFileSync(f, 'utf8');
  const after = before.replace(MARK, (_, name, arg = '') => {
    let inner;
    if (name === 'head') {
      const [a, b] = arg.split('|');
      const pg = a === 'project' ? projects.find((p) => p.slug === b)?._pg : cfg.pages[a];
      if (!pg) throw new Error(`${path.relative(PUB, f)}: no page config for head marker "${arg}"`);
      inner = '\n    ' + headHTML(pg) + '\n    ';
    } else if (name === 'socials') inner = socialsHTML(arg);
    else if (name === 'nav') { const [kind, key] = arg.split('|'); inner = navHTML(kind, key); }
    else if (name === 'projects') inner = projects.map(cardHTML).join('\n            ');
    else throw new Error('Unknown marker ' + name);
    return `<!--@${name}${arg ? ':' + arg : ''}-->${inner}<!--@/${name}-->`;
  });
  const final = relativize(resolveDownloads(after), path.relative(PUB, f));
  if (final !== before) { fs.writeFileSync(f, final); pagesTouched++; }
}

// ---------- sitemap, robots, manifest, contact.js ----------
const urls = [
  ...Object.values(cfg.pages).map((pg) => ({ loc: pageUrl(pg.path), lastmod: pg.lastmod || cfg.buildDate, changefreq: pg.changefreq, priority: pg.priority })),
  ...projects.map((p) => ({ loc: D + projUrl(p), lastmod: p.updated, changefreq: 'monthly', priority: '0.6' }))
];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${D}/sitemap.xml\n`);
write('site.webmanifest', JSON.stringify({
  name: `${cfg.siteName} | ${P.name}`, short_name: cfg.siteName, description: P.description, start_url: '/', scope: '/', display: 'standalone',
  background_color: '#0f0e0c', theme_color: '#0f0e0c', lang: 'en',
  icons: [{ src: '/images/logo-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '/images/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }]
}, null, 2) + '\n');
write('Js/contact.js', `// GENERATED from site.config.json ("contact"). Edit the config, not this file.\nconst CONTACT = ${JSON.stringify(cfg.contact, null, 4)};\n`);

// ---------- report ----------
console.log(`Built ${projects.length} project pages + projects index, updated ${pagesTouched} page(s), wrote sitemap.xml (${urls.length} urls).`);
if (warn.length) console.log('\nHeads up:\n' + [...new Set(warn)].map((w) => '  - ' + w).join('\n'));
