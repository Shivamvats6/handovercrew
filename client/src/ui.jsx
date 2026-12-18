import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

export const SiteCtx = createContext(null);
export const useSite = () => useContext(SiteCtx);

/* ---- SEO: keeps <head> in sync on client-side navigation (server already renders it for first load/crawlers) ---- */
function setMeta(sel, attr, key, val) {
  let el = document.head.querySelector(sel);
  if (!val) { el && el.remove(); return; }
  if (!el) { el = document.createElement(sel.startsWith('link') ? 'link' : 'meta'); if (attr) el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute(sel.startsWith('link') ? 'href' : 'content', val);
}
export function useSeo({ seo = {}, title, description, image, type = 'website', noindex }) {
  const { settings } = useSite();
  useEffect(() => {
    const base = (settings.siteUrl || window.location.origin).replace(/\/+$/, '');
    const abs = (u) => (!u ? '' : /^https?:/.test(u) ? u : base + u);
    const t = seo.metaTitle || title || settings.siteName;
    const full = location.pathname === '/' ? t : (settings.titleTemplate || '%s').replace('%s', t);
    const d = seo.metaDescription || description || '';
    const path = location.pathname.replace(/\/+$/, '');
    const canonical = seo.canonical || base + path;
    const img = abs(seo.ogImage || image || settings.defaultOgImage);
    document.title = full;
    setMeta('meta[name="description"]', 'name', 'description', d);
    setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex,nofollow' : seo.robots || 'index,follow');
    setMeta('link[rel="canonical"]', 'rel', 'canonical', canonical);
    setMeta('meta[property="og:title"]', 'property', 'og:title', seo.ogTitle || t);
    setMeta('meta[property="og:description"]', 'property', 'og:description', seo.ogDescription || d);
    setMeta('meta[property="og:image"]', 'property', 'og:image', img);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonical);
    setMeta('meta[property="og:type"]', 'property', 'og:type', type);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', img ? 'summary_large_image' : 'summary');
  }, [seo, title, description, image, type, noindex, settings]);
}

/* ---- scroll-reveal ---- */
export function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (!('IntersectionObserver' in window)) { el.classList.add('visible'); return; }
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('visible'); o.disconnect(); } }, { threshold: 0.1 });
    o.observe(el); return () => o.disconnect();
  }, []);
  return ref;
}
export function Head({ eyebrow, title, text, light, as: H = 'h2' }) {
  const ref = useReveal();
  return (
    <div className="head reveal" ref={ref}>
      <div>
        {eyebrow && <div className="eyebrow" style={light ? { color: 'var(--leaf)' } : undefined}>{eyebrow}</div>}
        <H>{title}</H>
      </div>
      {text && <p>{text}</p>}
    </div>
  );
}

export const imgStyle = (s, fallback) => {
  const url = `url(${s.image || fallback})`;
  const m = s.imageMode || 'cover';
  if (m === 'cover') return { background: `#527567 ${url} center/cover` };
  const pos = { 'sprite-tl': '0 0', 'sprite-tr': '100% 0', 'sprite-bl': '0 100%', 'sprite-br': '100% 100%' }[m] || '0 0';
  return { background: `#527567 ${url} ${pos}/200% 200%` };
};

/* ---- icons (bottom navigation) ---- */
const I = (d) => (p) => <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>{d}</svg>;
export const Icons = {
  home: I(<><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10v10h13V10" /><path d="M10 20v-5.5h4V20" /></>),
  services: I(<><path d="m12 3 1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4Z" /><path d="m18.5 15 .9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9Z" /></>),
  calc: I(<><rect x="5" y="3" width="14" height="18" rx="3" /><path d="M8.5 7.5h7" /><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" strokeWidth="2.4" /></>),
  blog: I(<><path d="M5 4h11l3 3v13H5Z" /><path d="M8.5 10h7M8.5 14h7M8.5 17.5h4" /></>),
  quote: I(<><path d="M4 5h16v11H9.5L5.5 20v-4H4Z" /><path d="M8.5 9.5h7M8.5 12.5h4" /></>),
  menu: I(<><path d="M4 7h16M4 12h16M4 17h16" /></>),
  close: I(<><path d="M6 6l12 12M18 6 6 18" /></>)
};
