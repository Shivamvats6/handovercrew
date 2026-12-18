import React, { useMemo } from 'react';
import { Fields } from './Fields.jsx';

const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const has = (hay, kw) => !!kw && strip(hay).toLowerCase().includes(kw.toLowerCase());

export function analyze({ seo = {}, title = '', slugv = '', content = '', excerpt = '', image = '', alt = '' }) {
  const kw = (seo.focusKeyword || '').trim(), mt = seo.metaTitle || title, md = seo.metaDescription || excerpt;
  const text = strip(content), words = text ? text.split(' ').length : 0;
  const first = text.split(' ').slice(0, 100).join(' ');
  const heads = (content.match(/<h[2-3][^>]*>.*?<\/h[2-3]>/gis) || []).join(' ');
  const checks = [];
  const add = (ok, good, bad, warn) => checks.push({ s: ok ? 'good' : warn ? 'warn' : 'bad', t: ok ? good : bad });
  add(!!kw, 'Focus keyword is set', 'Set a focus keyword');
  add(mt.length >= 30 && mt.length <= 60, `Meta title length is good (${mt.length})`, `Meta title should be 30–60 characters (now ${mt.length})`, mt.length > 0);
  add(md.length >= 70 && md.length <= 160, `Meta description length is good (${md.length})`, `Meta description should be 70–160 characters (now ${md.length})`, md.length > 0);
  if (kw) {
    add(has(mt, kw), 'Keyword is in the meta title', 'Add the focus keyword to the meta title');
    add(has(md, kw), 'Keyword is in the meta description', 'Add the focus keyword to the meta description');
    if (slugv !== undefined && slugv !== null) add(slugv.includes(slug(kw)), 'Keyword is in the URL slug', 'Add the focus keyword to the URL slug', true);
    if (content) {
      add(has(first, kw), 'Keyword appears in the first paragraph', 'Use the keyword in the first paragraph');
      add(has(heads, kw), 'Keyword is used in a subheading', 'Use the keyword in an H2/H3 subheading', true);
      const n = (text.toLowerCase().match(new RegExp(kw.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length, dens = words ? (n / words) * 100 : 0;
      add(dens >= 0.3 && dens <= 2.5, `Keyword density is good (${dens.toFixed(1)}%)`, `Keyword density is ${dens.toFixed(1)}% (aim for 0.5–2%)`, true);
    }
  }
  if (content) {
    add(words >= 300, `Content length is good (${words} words)`, `Content is short (${words} words) — aim for 300+`, true);
    add(/<a\s[^>]*href=["']\//i.test(content), 'Has an internal link', 'Add at least one internal link', true);
    add(/<h2/i.test(content), 'Uses H2 subheadings', 'Add H2 subheadings to structure content', true);
    if (image !== undefined) add(!!image && !!alt, 'Featured image with alt text', 'Add a featured image and alt text', !!image);
  }
  const pts = checks.reduce((s, c) => s + (c.s === 'good' ? 1 : c.s === 'warn' ? 0.5 : 0), 0);
  return { checks, score: Math.round((pts / checks.length) * 100) };
}

const SEO_FIELDS = [
  { key: 'metaTitle', label: 'Meta title', type: 'text', max: 60 },
  { key: 'metaDescription', label: 'Meta description', type: 'textarea', rows: 3, max: 160 },
  { key: 'focusKeyword', label: 'Focus keyword', type: 'text' },
  { key: 'canonical', label: 'Canonical URL (optional)', type: 'text' },
  { key: 'ogTitle', label: 'Social title (optional)', type: 'text' },
  { key: 'ogDescription', label: 'Social description (optional)', type: 'textarea', rows: 2 },
  { key: 'ogImage', label: 'Social share image', type: 'image' },
  { key: 'robots', label: 'Search engine visibility', type: 'select', options: ['index,follow', 'noindex,follow', 'index,nofollow', 'noindex,nofollow'] }
];

export function SeoPanel({ seo = {}, onChange, url = '', title = '', text = '', content, slugv, excerpt, image, alt, extra }) {
  const r = useMemo(() => analyze({ seo, title, slugv: slugv ?? (url ? url.split('/').pop() : undefined), content: content ?? text, excerpt: excerpt ?? text.slice(0, 160), image, alt }), [seo, title, content, text, slugv, excerpt, image, alt, url]);
  const mt = seo.metaTitle || title, md = seo.metaDescription || excerpt || text.slice(0, 160);
  const set = (k, v) => onChange({ ...seo, [k]: v });
  return (<div className="seo">
    <div className="serp"><small>{(location.origin + url).replace(/\/+$/, '')}</small><b>{mt || 'Meta title'}</b><p>{md || 'Meta description will appear here.'}</p></div>
    <div className="grid2"><Fields fields={SEO_FIELDS} data={seo} set={set} />{extra}</div>
    <div className={'score ' + (r.score >= 80 ? 'g' : r.score >= 50 ? 'w' : 'b')}><b>SEO score: {r.score}/100</b><ul>{r.checks.map((c, i) => <li key={i} className={c.s}>{c.t}</li>)}</ul></div>
  </div>);
}
