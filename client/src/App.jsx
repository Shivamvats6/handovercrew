import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { api } from './api.js';
import { Icons, SiteCtx } from './ui.jsx';
import * as P from './pages.jsx';
const Admin = lazy(() => import('./admin/Admin.jsx'));

function Layout({ children }) {
  const s = React.useContext(SiteCtx).settings, [open, setOpen] = useState(false), loc = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [loc.pathname]);
  const links = [['/services', 'Services'], ['/transformations', 'Transformations'], ['/cost-calculator', 'Cost calculator'], ['/whats-included', "What's included"], ['/faqs', 'FAQs'], ['/blog', 'Blog']];
  const Brand = ({ cls = '' }) => <Link className={'brand ' + cls} to="/"><span className="monogram">{s.monogram}</span><span>{s.brandA}<strong>{s.brandB}</strong></span></Link>;
  const tabs = [['/', 'Home', Icons.home, true], ['/services', 'Services', Icons.services], ['/cost-calculator', 'Cost', Icons.calc], ['/blog', 'Blog', Icons.blog], ['/contact', 'Quote', Icons.quote]];
  return (<>
    <div className="top"><span>{s.topLeft}</span><span>{s.topRight}</span></div>
    <nav className="nav"><Brand />
      <div className={'links' + (open ? ' open' : '')}>{links.map(([to, l]) => <NavLink key={to} to={to}>{l}</NavLink>)}</div>
      <Link className="btn dark" to="/contact">{s.navCta}</Link>
      <button className="menu" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <Icons.close /> : <Icons.menu />}</button></nav>
    <main>{children}</main>
    <footer className="footer"><Brand /><span>{s.footerText}</span>
      <span className="socials">{['facebook', 'instagram', 'linkedin', 'youtube'].filter((k) => s[k]).map((k) => <a key={k} href={s[k]} target="_blank" rel="noreferrer">{k}</a>)}</span><span>{s.copyright}</span></footer>
    {loc.pathname !== '/contact' && loc.pathname !== '/cost-calculator' && <Link className="btn float" to="/cost-calculator">Calculate cost</Link>}
    <nav className="tabbar" aria-label="Primary">{tabs.map(([to, l, Ic, end]) => <NavLink key={to} to={to} end={end || false} className="tab"><Ic /><span>{l}</span></NavLink>)}</nav>
  </>);
}

export default function App() {
  const [site, setSite] = useState(null), [err, setErr] = useState(false), loc = useLocation();
  useEffect(() => { api.site().then(setSite).catch(() => setErr(true)); }, []);
  if (loc.pathname.startsWith('/admin')) return <Suspense fallback={<div className="boot">Loading…</div>}><Admin /></Suspense>;
  if (err) return <div className="boot">Unable to load the site. Make sure the backend is running (npm run dev:server, port 4000) and refresh.</div>;
  if (!site) return <div className="boot">Loading…</div>;
  return (<SiteCtx.Provider value={site}><Layout><Routes>
    <Route path="/" element={<P.Home />} /><Route path="/services" element={<P.ServicesPage />} /><Route path="/services/:slug" element={<P.ServicePage />} />
    <Route path="/transformations" element={<P.Transformations />} /><Route path="/cost-calculator" element={<P.CalculatorPage />} />
    <Route path="/whats-included" element={<P.ScopePage />} /><Route path="/faqs" element={<P.FaqPage />} /><Route path="/contact" element={<P.ContactPage />} />
    <Route path="/blog" element={<P.BlogList />} /><Route path="/blog/:slug" element={<P.BlogPost />} /><Route path="*" element={<P.NotFound />} />
  </Routes></Layout></SiteCtx.Provider>);
}
