import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from './api.js';
import { Head, imgStyle, useReveal, useSeo, useSite } from './ui.jsx';
import Calculator from './Calculator.jsx';
import Compare from './Compare.jsx';
import QuoteForm from './QuoteForm.jsx';

const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export function ServiceGrid() {
  const { services, settings } = useSite();
  return (
    <div className="service-grid">
      {services.map((s) => (
        <article className="service-card" key={s.id}>
          <Link to={`/services/${s.slug}`} className="service-photo" role="img" aria-label={s.imageAlt || s.name} style={imgStyle(s, settings.servicesImage)} />
          <div className="service-content"><span className="tag">{s.tag}</span><h3>{s.name}</h3><p>{s.short}</p><Link className="text-button" to={`/services/${s.slug}`}>Explore service</Link></div>
        </article>
      ))}
    </div>
  );
}
const Sectors = ({ p }) => { const { sectors } = useSite(); return (<section className="section sectors"><Head light eyebrow={p.sectorsEyebrow} title={p.sectorsTitle} text={p.sectorsText} /><div className="sector-grid">{sectors.map((s) => <div className="sector" key={s.id}><span>{s.icon}</span><h3>{s.title}</h3><p>{s.text}</p></div>)}</div></section>); };
const Process = ({ p }) => { const { process } = useSite(); return (<section className="section"><Head eyebrow={p.processEyebrow} title={p.processTitle} text={p.processText} /><div className="process-grid">{process.map((s, i) => <div className="stage" key={s.id}><i>{i + 1}</i><h3>{s.title}</h3><p>{s.text}</p></div>)}</div></section>); };

export function FaqList({ limit }) {
  const { faqs } = useSite(); const [open, setOpen] = useState(-1);
  return (<div className="faq-list">{faqs.slice(0, limit || faqs.length).map((f, i) => (
    <div className={'faq' + (open === i ? ' open' : '')} key={f.id}>
      <button className="faq-q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{f.q}<span aria-hidden="true">+</span></button><p className="faq-a">{f.a}</p>
    </div>))}</div>);
}
export function PostCard({ p }) {
  return (<article className="post-card"><Link to={`/blog/${p.slug}`} className="post-img" style={{ backgroundImage: p.featuredImage ? `url(${p.featuredImage})` : undefined }} aria-label={p.featuredImageAlt || p.title} />
    <div className="post-body"><span className="tag">{p.category || 'Blog'} · {p.readMinutes} min read</span><h3><Link to={`/blog/${p.slug}`}>{p.title}</Link></h3><p>{p.excerpt}</p><small>{fmtDate(p.publishAt)}</small></div></article>);
}

export function Home() {
  const { pages, latestPosts } = useSite(); const p = pages.home; const r = useReveal();
  useSeo({ seo: p.seo, title: p.seo.metaTitle || 'Home' });
  const { settings } = useSite();
  return (<>
    <section className="hero" style={{ '--hero': `url(${settings.heroImage})` }}><div className="hero-inner">
      <div><div className="eyebrow">{p.heroEyebrow}</div><h1>{p.heroLine1}<br />{p.heroLine2} <span>{p.heroHighlight}</span></h1><p>{p.heroText}</p>
        <div className="cta-row"><Link className="btn" to="/cost-calculator">{p.heroCta1}</Link><Link className="btn outline" to="/transformations">{p.heroCta2}</Link></div></div>
      <aside className="hero-aside"><h3>{p.asideTitle}</h3><p>{p.asideText}</p><Link to="/services">{p.asideLink}</Link></aside></div></section>
    <div className="ribbon">{p.ribbon.map((t, i) => <span key={i}><i className="tick">✓</i> {t}</span>)}</div>
    <section className="section"><Head eyebrow={p.servicesEyebrow} title={p.servicesTitle} text={p.servicesText} /><ServiceGrid /></section>
    <section className="section compare-section"><Head light eyebrow={p.compareEyebrow} title={p.compareTitle} text={p.compareText} /><div className="compare-layout"><Compare /><div className="compare-copy"><h3>{pages.transformations.copyTitle}</h3><p>{pages.transformations.copyText}</p><Link className="btn" to="/transformations">{pages.transformations.button}</Link></div></div></section>
    <section className="section calculator-area"><Head eyebrow={p.calcEyebrow} title={p.calcTitle} text={p.calcText} /><Link className="btn dark" to="/cost-calculator">{p.calcButton}</Link></section>
    <Sectors p={p} /><Process p={p} />
    <section className="section"><div className="faq-layout"><div><div className="eyebrow" style={{ color: '#557b56', marginBottom: 14 }}>{p.faqEyebrow}</div><h2>{p.faqTitle}</h2><p className="muted" style={{ margin: '18px 0 25px' }}>{p.faqText}</p><Link to="/faqs" className="btn dark">{p.faqButton}</Link></div><FaqList limit={4} /></div></section>
    {latestPosts?.length > 0 && <section className="section"><Head eyebrow={pages.blog.eyebrow} title={pages.blog.title} text={pages.blog.text} /><div className="post-grid">{latestPosts.map((x) => <PostCard key={x.id} p={x} />)}</div></section>}
    <CtaBand p={p} />
  </>);
}
function CtaBand({ p }) { return (<section className="booking"><div><div className="eyebrow" style={{ color: 'var(--leaf)' }}>{p.bookingEyebrow}</div><h2>{p.bookingTitle}</h2><p>{p.bookingText}</p></div><div style={{ alignSelf: 'center' }}><Link className="btn" to="/contact">{p.bookingButton}</Link></div></section>); }

export function ServicesPage() {
  const { pages } = useSite(); const p = pages.services; useSeo({ seo: p.seo, title: p.title });
  return (<><section className="section page-top"><Head as="h1" eyebrow={p.eyebrow} title={p.title} text={p.text} /><ServiceGrid /></section><Sectors p={p} /><Process p={p} /><CtaBand p={pages.home} /></>);
}
export function ServicePage() {
  const { slug } = useParams(); const { services, settings, pages } = useSite(); const s = services.find((x) => x.slug === slug); const nav = useNavigate();
  useSeo({ seo: s?.seo, title: s?.name, description: s?.short, image: s?.image, noindex: !s });
  if (!s) return <NotFound />;
  const idx = services.indexOf(s);
  return (<><section className="section page-top">
    <nav className="crumbs"><Link to="/">Home</Link> / <Link to="/services">Services</Link> / <span>{s.name}</span></nav>
    <div className="service-hero"><div className="service-photo big" role="img" aria-label={s.imageAlt} style={imgStyle(s, settings.servicesImage)} />
      <div><span className="tag">{s.tag}</span><h1 className="h1s">{s.name}</h1><p className="muted lead">{s.short}</p><h3 style={{ marginTop: 26 }}>{s.detailTitle}</h3><p className="muted" style={{ marginTop: 10 }}>{s.detailText}</p>
        <strong style={{ display: 'block', marginTop: 20 }}>Typical scope</strong><ul className="detail-list">{(s.scope || []).map((t, i) => <li key={i}>{t}</li>)}</ul>
        <div className="cta-row" style={{ marginTop: 24 }}><button className="btn dark" onClick={() => nav('/cost-calculator?service=' + s.slug)}>Estimate cost</button><Link className="btn soft" to="/contact" state={{ service: s.name }}>Get a quote</Link></div></div></div>
    {s.body && <div className="prose" dangerouslySetInnerHTML={{ __html: s.body }} />}
  </section>
    <section className="section"><Head eyebrow="More" title="Other services" /><div className="service-grid">{services.filter((x) => x !== s).map((x) => <article className="service-card" key={x.id}><Link to={`/services/${x.slug}`} className="service-photo" style={imgStyle(x, settings.servicesImage)} aria-label={x.name} /><div className="service-content"><span className="tag">{x.tag}</span><h3>{x.name}</h3><Link className="text-button" to={`/services/${x.slug}`}>Explore service</Link></div></article>)}</div></section></>);
}
export function Transformations() {
  const { pages } = useSite(); const p = pages.transformations; useSeo({ seo: p.seo, title: p.title });
  return (<section className="section compare-section page-top"><Head as="h1" light eyebrow={p.eyebrow} title={p.title} text={p.text} /><div className="compare-layout"><div><Compare /><p className="compare-note">{p.note}</p></div><div className="compare-copy"><h3>{p.copyTitle}</h3><p>{p.copyText}</p><ul className="list">{p.points.map((t, i) => <li key={i}><b>✓</b> {t}</li>)}</ul><Link className="btn" style={{ marginTop: 26 }} to="/cost-calculator">{p.button}</Link></div></div></section>);
}
export function CalculatorPage() {
  const { pages, services } = useSite(); const p = pages.calculator; const [sp] = useSearchParams(); useSeo({ seo: p.seo, title: p.title });
  const i = Math.max(0, services.findIndex((s) => s.slug === sp.get('service')));
  return (<section className="section calculator-area page-top"><Head as="h1" eyebrow={p.eyebrow} title={p.title} text={p.text} /><Calculator key={i} initial={i} /></section>);
}
export function ScopePage() {
  const { pages, scope } = useSite(); const p = pages.scope; useSeo({ seo: p.seo, title: p.title });
  return (<section className="section page-top"><Head as="h1" eyebrow={p.eyebrow} title={p.title} text={p.text} /><div className="scope-grid"><div style={{ overflow: 'auto', borderRadius: 18 }}><table className="scope-table"><thead><tr><th>Typical task</th>{scope.columns.map((c, i) => <th key={i}>{c}</th>)}</tr></thead><tbody>{scope.rows.map((r) => <tr key={r.id || r.task}><td>{r.task}</td>{r.values.map((v, i) => <td key={i} className={v === '✓' ? 'y' : 'n'}>{v}</td>)}</tr>)}</tbody></table></div>
    <aside className="scope-side"><div className="eyebrow">{p.sideEyebrow}</div><h3>{p.sideTitle}</h3><p>{p.sideText}</p><Link to="/contact" className="btn dark">{p.sideButton}</Link></aside></div></section>);
}
export function FaqPage() {
  const { pages } = useSite(); const p = pages.faq; useSeo({ seo: p.seo, title: p.title });
  return (<section className="section page-top"><div className="faq-layout"><div><div className="eyebrow" style={{ color: '#557b56', marginBottom: 14 }}>{p.eyebrow}</div><h1 className="h2s">{p.title}</h1><p className="muted" style={{ margin: '18px 0 25px' }}>{p.text}</p><Link to="/contact" className="btn dark">{p.button}</Link></div><FaqList /></div></section>);
}
export function ContactPage() {
  const { pages, settings } = useSite(); const p = pages.contact; useSeo({ seo: p.seo, title: p.title });
  return (<section className="booking page-top-b" id="booking"><div><div className="eyebrow" style={{ color: 'var(--leaf)' }}>{p.eyebrow}</div><h1 className="h2s">{p.title}</h1><p>{p.text}</p>
    <div className="contact-info">{settings.phone && <a href={'tel:' + settings.phone}>📞 {settings.phone}</a>}{settings.email && <a href={'mailto:' + settings.email}>✉️ {settings.email}</a>}{settings.whatsapp && <a href={'https://wa.me/' + settings.whatsapp.replace(/\D/g, '')} target="_blank" rel="noreferrer">💬 WhatsApp</a>}{settings.address && <span>📍 {settings.address}</span>}</div></div><QuoteForm /></section>);
}
export function BlogList() {
  const { pages } = useSite(); const p = pages.blog; useSeo({ seo: p.seo, title: p.title });
  const [d, setD] = useState(null), [cat, setCat] = useState('');
  useEffect(() => { api.posts(cat ? '?category=' + encodeURIComponent(cat) : '').then(setD); }, [cat]);
  return (<section className="section page-top"><Head as="h1" eyebrow={p.eyebrow} title={p.title} text={p.text} />
    {d?.categories.length > 0 && <div className="chip-group" style={{ marginBottom: 24 }}><button className="chip" aria-pressed={!cat} onClick={() => setCat('')}>All</button>{d.categories.map((c) => <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}</div>}
    {!d ? <p className="muted">Loading…</p> : d.posts.length === 0 ? <p className="muted">No posts yet.</p> : <div className="post-grid">{d.posts.map((x) => <PostCard key={x.id} p={x} />)}</div>}</section>);
}
export function BlogPost() {
  const { slug } = useParams(); const [d, setD] = useState(null), [err, setErr] = useState(false);
  useEffect(() => { setD(null); setErr(false); api.post(slug).then(setD).catch(() => setErr(true)); window.scrollTo(0, 0); }, [slug]);
  const post = d?.post;
  useSeo({ seo: post?.seo, title: post?.title, description: post?.excerpt, image: post?.featuredImage, type: 'article', noindex: err });
  if (err) return <NotFound />;
  if (!post) return <section className="section page-top"><p className="muted">Loading…</p></section>;
  return (<article className="section page-top post-page">
    <nav className="crumbs"><Link to="/">Home</Link> / <Link to="/blog">Blog</Link> / <span>{post.title}</span></nav>
    <span className="tag">{post.category}</span><h1 className="h1s">{post.title}</h1><p className="muted">By {post.author} · {fmtDate(post.publishAt)} · {post.readMinutes} min read</p>
    {post.featuredImage && <img className="post-hero" src={post.featuredImage} alt={post.featuredImageAlt || post.title} />}
    <div className="prose" dangerouslySetInnerHTML={{ __html: post.content }} />
    {post.tags?.length > 0 && <p className="small" style={{ marginTop: 24 }}>{post.tags.map((t) => '#' + t).join('  ')}</p>}
    <div className="cta-panel"><h3>Need a clean property?</h3><Link to="/contact" className="btn dark">Get a quote</Link></div>
    {d.related.length > 0 && <><h2 className="h2s" style={{ margin: '50px 0 20px', fontSize: 34 }}>Keep reading</h2><div className="post-grid">{d.related.map((x) => <PostCard key={x.id} p={x} />)}</div></>}
  </article>);
}
export function NotFound() { useSeo({ title: 'Page not found', noindex: true }); return (<section className="section page-top" style={{ textAlign: 'center' }}><h1 className="h2s">Page not found</h1><p className="muted" style={{ margin: '16px 0 24px' }}>The page you are looking for does not exist.</p><Link className="btn dark" to="/">Back to home</Link></section>); }
