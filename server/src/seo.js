import { get } from './db.js';

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const isLive = (p) => p.status === 'published' && (!p.publishAt || new Date(p.publishAt) <= new Date());
export const livePosts = () => get().posts.filter(isLive).sort((a, b) => new Date(b.publishAt || b.createdAt) - new Date(a.publishAt || a.createdAt));

export function baseUrl(req) {
  const s = get().settings.siteUrl;
  if (s) return s.replace(/\/+$/, '');
  return `${req.headers['x-forwarded-proto'] || req.protocol}://${req.get('host')}`;
}
const abs = (base, u) => (!u ? '' : /^https?:/.test(u) ? u : base + (u.startsWith('/') ? u : '/' + u));
const title = (t) => { const s = get().settings; return (s.titleTemplate || '%s').replace('%s', t); };

// Resolve SEO data for a URL path
export function resolve(pathname, req) {
  const { settings: st, pages, services } = get();
  const base = baseUrl(req);
  const p = pathname.replace(/\/+$/, '') || '/';
  const pageMap = { '/': 'home', '/services': 'services', '/transformations': 'transformations', '/cost-calculator': 'calculator', '/whats-included': 'scope', '/faqs': 'faq', '/contact': 'contact', '/blog': 'blog' };
  let seo, h1, desc, body = '', type = 'website', ld = [], status = 200, image;
  const org = { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: st.siteName, url: base, ...(st.phone && { telephone: st.phone }), ...(st.email && { email: st.email }), ...(st.address && { address: st.address }), ...(abs(base, st.defaultOgImage) && { image: abs(base, st.defaultOgImage) }) };

  if (p.startsWith('/admin')) return { title: 'Admin | ' + st.siteName, description: '', robots: 'noindex,nofollow', canonical: '', og: {}, ld: [], body: '', status: 200 };

  if (pageMap[p]) {
    const pg = pages[pageMap[p]]; seo = pg.seo || {};
    h1 = pg.title || (pg.heroLine1 ? `${pg.heroLine1} ${pg.heroLine2} ${pg.heroHighlight}` : st.siteName);
    desc = pg.text || pg.heroText || '';
    if (p === '/') ld.push(org, { '@context': 'https://schema.org', '@type': 'WebSite', name: st.siteName, url: base });
    if (p === '/faqs') ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: get().faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
    if (p === '/faqs') body = get().faqs.map((f) => `<h2>${esc(f.q)}</h2><p>${esc(f.a)}</p>`).join('');
    if (p === '/services') body = services.map((s) => `<h2><a href="/services/${esc(s.slug)}">${esc(s.name)}</a></h2><p>${esc(s.short)}</p>`).join('');
    if (p === '/blog') body = livePosts().map((b) => `<h2><a href="/blog/${esc(b.slug)}">${esc(b.title)}</a></h2><p>${esc(b.excerpt)}</p>`).join('');
  } else if (p.startsWith('/services/')) {
    const s = services.find((x) => x.slug === p.slice(10));
    if (!s) status = 404; else {
      seo = s.seo || {}; h1 = s.name; desc = s.short; image = s.image;
      body = `<p>${esc(s.detailText)}</p><ul>${(s.scope || []).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>${s.body || ''}`;
      ld.push({ '@context': 'https://schema.org', '@type': 'Service', name: s.name, description: s.short, provider: { '@type': 'LocalBusiness', name: st.siteName, url: base }, url: base + p });
    }
  } else if (p.startsWith('/blog/')) {
    const b = livePosts().find((x) => x.slug === p.slice(6));
    if (!b) status = 404; else {
      seo = b.seo || {}; h1 = b.title; desc = b.excerpt; type = 'article'; image = b.featuredImage; body = b.content;
      ld.push({ '@context': 'https://schema.org', '@type': seo.schemaType || 'BlogPosting', headline: seo.metaTitle || b.title, description: seo.metaDescription || b.excerpt, image: abs(base, seo.ogImage || b.featuredImage) || undefined, author: { '@type': 'Person', name: b.author }, datePublished: b.publishAt || b.createdAt, dateModified: b.updatedAt, mainEntityOfPage: base + p, publisher: { '@type': 'Organization', name: st.siteName } },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: base }, { '@type': 'ListItem', position: 2, name: 'Blog', item: base + '/blog' }, { '@type': 'ListItem', position: 3, name: b.title, item: base + p }] });
    }
  } else status = 404;

  if (status === 404) return { title: title('Page not found'), description: '', robots: 'noindex,follow', canonical: '', og: {}, ld: [], body: '<h1>Page not found</h1>', status };
  seo = seo || {};
  const t = seo.metaTitle || h1;
  const d = seo.metaDescription || desc;
  const img = abs(base, seo.ogImage || image || st.defaultOgImage);
  const canonical = seo.canonical || base + (p === '/' ? '' : p);
  const ogT = seo.ogTitle || t, ogD = seo.ogDescription || d;
  return {
    title: seo.metaTitle ? (p === '/' ? t : title(t)) : title(t), description: d, robots: seo.robots || 'index,follow', canonical,
    og: { type, title: ogT, description: ogD, image: img, url: canonical, site_name: st.siteName }, ld, status,
    body: `<h1>${esc(h1)}</h1>${body}`
  };
}

export function headTags(r) {
  const st = get().settings;
  const out = [`<title>${esc(r.title)}</title>`];
  if (r.description) out.push(`<meta name="description" content="${esc(r.description)}">`);
  out.push(`<meta name="robots" content="${esc(r.robots)}">`);
  if (r.canonical) out.push(`<link rel="canonical" href="${esc(r.canonical)}">`);
  for (const [k, v] of Object.entries(r.og || {})) if (v) out.push(`<meta property="og:${k}" content="${esc(v)}">`);
  out.push(`<meta name="twitter:card" content="${r.og?.image ? 'summary_large_image' : 'summary'}">`);
  if (r.og?.title) out.push(`<meta name="twitter:title" content="${esc(r.og.title)}">`);
  if (r.og?.description) out.push(`<meta name="twitter:description" content="${esc(r.og.description)}">`);
  if (r.og?.image) out.push(`<meta name="twitter:image" content="${esc(r.og.image)}">`);
  if (st.googleVerification) out.push(`<meta name="google-site-verification" content="${esc(st.googleVerification)}">`);
  if (st.bingVerification) out.push(`<meta name="msvalidate.01" content="${esc(st.bingVerification)}">`);
  for (const l of r.ld || []) out.push(`<script type="application/ld+json">${JSON.stringify(l).replace(/</g, '\\u003c')}</script>`);
  if (st.gaId && /^[\w-]+$/.test(st.gaId)) out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${st.gaId}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${st.gaId}');</script>`);
  return out.join('\n');
}

export function sitemap(req) {
  const base = baseUrl(req), { pages, services } = get();
  const urls = [['/', 1], ['/services', .9], ...services.map((s) => ['/services/' + s.slug, .8, s.seo]), ['/transformations', .6], ['/cost-calculator', .8], ['/whats-included', .6], ['/faqs', .6], ['/contact', .8], ['/blog', .7]];
  const pm = { '/': 'home', '/services': 'services', '/transformations': 'transformations', '/cost-calculator': 'calculator', '/whats-included': 'scope', '/faqs': 'faq', '/contact': 'contact', '/blog': 'blog' };
  const items = urls.filter(([u, , s]) => !String((s || pages[pm[u]]?.seo)?.robots || '').includes('noindex')).map(([u, pr]) => `<url><loc>${base}${u === '/' ? '' : u}</loc><priority>${pr}</priority></url>`);
  for (const b of livePosts()) if (!String(b.seo?.robots || '').includes('noindex')) items.push(`<url><loc>${base}/blog/${esc(b.slug)}</loc><lastmod>${(b.updatedAt || b.createdAt).slice(0, 10)}</lastmod><priority>0.7</priority></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items.join('\n')}\n</urlset>`;
}
export const robots = (req) => `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n${get().settings.robotsExtra || ''}\nSitemap: ${baseUrl(req)}/sitemap.xml\n`;
