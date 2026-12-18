import React, { useEffect, useState } from 'react';
import { A, hasToken, setToken } from './adminApi.js';
import { CalculatorEditor, ListEditor, PagesEditor, ScopeEditor, SettingsEditor } from './Editors.jsx';
import BlogEditor from './BlogEditor.jsx';
import { Ic } from './icons.jsx';
import './admin.css';

function Login({ onLogin }) {
  const [u, setU] = useState(''), [p, setP] = useState(''), [e, setE] = useState(''), [busy, setBusy] = useState(false);
  const go = async (ev) => { ev.preventDefault(); setBusy(true); setE(''); try { const r = await A.login(u, p); setToken(r.token); onLogin(r.user); } catch (x) { setE(x.message); } setBusy(false); };
  return (<div className="login"><div className="login-bg" />
    <div className="login-side"><div className="logo lg">HC</div><h2>Run your entire website from one place.</h2><p>Pages, blog, SEO, services, pricing calculator and customer enquiries — all editable, all live instantly.</p>
      <ul><li><Ic.check /> SEO tools for every page</li><li><Ic.check /> Blog with Yoast-style score</li><li><Ic.check /> Mobile friendly dashboard</li></ul></div>
    <form onSubmit={go} className="login-card"><h1>Welcome back</h1><p className="muted">Sign in to the Handover Crew admin.</p>
      <div className="fld"><label>Username</label><input value={u} onChange={(e) => setU(e.target.value)} autoFocus autoComplete="username" /></div>
      <div className="fld"><label>Password</label><input type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" /></div>
      {e && <p className="err">{e}</p>}<button className="abtn wide lgb" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></form></div>);
}

const ago = (d) => { const s = (Date.now() - new Date(d)) / 1000; if (s < 3600) return Math.max(1, Math.round(s / 60)) + 'm ago'; if (s < 86400) return Math.round(s / 3600) + 'h ago'; return Math.round(s / 86400) + 'd ago'; };

function Dashboard({ go, me }) {
  const [d, setD] = useState(null);
  useEffect(() => { Promise.all([A.get('/stats'), A.get('/enquiries'), A.get('/posts'), A.get('/content/settings')]).then(([s, e, p, st]) => setD({ s, e, p, st })); }, []);
  if (!d) return <div className="skel"><div /><div /><div /></div>;
  const { s, e, p, st } = d, h = new Date().getHours(), hi = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const noKw = p.filter((x) => x.status === 'published' && !x.seo?.focusKeyword).length;
  const health = [
    [!me.mustChange, 'Admin password changed', 'Change the default password', 'account'],
    [!!st.siteUrl, 'Website URL set for SEO', 'Set website URL in Site settings', 'settings'],
    [!!st.phone || !!st.email, 'Contact details added', 'Add phone / email in Site settings', 'settings'],
    [noKw === 0, 'All posts have a focus keyword', `${noKw} published post(s) missing a focus keyword`, 'blog'],
    [!!st.gaId || true, 'Sitemap & robots.txt active', '', '']
  ];
  const cards = [['New enquiries', s.newEnquiries, 'enquiries', Ic.mail, 'c1'], ['Total enquiries', s.enquiries, 'enquiries', Ic.user, 'c2'], ['Published posts', s.published, 'blog', Ic.blog, 'c3'], ['Services', s.services, 'services', Ic.services, 'c4']];
  return (<>
    <div className="hello"><div><h1>{hi}, {me.username} 👋</h1><p>Here's what's happening with your website today.</p></div><div className="bar-r"><button className="abtn" onClick={() => go('blog/new')}><Ic.plus /> New post</button><a className="abtn ghost" href="/" target="_blank" rel="noreferrer"><Ic.ext /> View site</a></div></div>
    <div className="stats">{cards.map(([l, n, to, Icn, c]) => <button key={l} className={'stat ' + c} onClick={() => go(to)}><span className="stat-i"><Icn /></span><b>{n}</b><span>{l}</span></button>)}</div>
    <div className="dgrid">
      <section className="card"><div className="card-h"><h2>Recent enquiries</h2><a href="#/enquiries">View all</a></div>
        {e.slice(0, 5).map((x) => <a href="#/enquiries" className="li" key={x.id}><span className="av">{(x.name || '?')[0].toUpperCase()}</span><div><b>{x.name}</b><small>{x.service} · {x.city}</small></div><span className="li-r"><span className={'pill ' + x.status}>{x.status}</span><small>{ago(x.createdAt)}</small></span></a>)}
        {!e.length && <p className="empty">No enquiries yet. They will appear here when visitors submit the quote form.</p>}</section>
      <section className="card"><div className="card-h"><h2>Latest posts</h2><a href="#/blog">View all</a></div>
        {p.slice(0, 5).map((x) => <a href={'#/blog/' + x.id} className="li" key={x.id}><span className="av sq"><Ic.blog /></span><div><b>{x.title}</b><small>/blog/{x.slug}</small></div><span className="li-r"><span className={'pill ' + x.status}>{x.status}</span></span></a>)}
        {!p.length && <p className="empty">No posts yet.</p>}</section>
      <section className="card"><div className="card-h"><h2>Website health</h2></div>
        {health.map(([ok, good, bad, to], i) => <a key={i} href={ok || !to ? undefined : '#/' + to} className={'hl ' + (ok ? 'ok' : 'bad')}><span>{ok ? <Ic.check /> : <Ic.warn />}</span>{ok ? good : bad}</a>)}</section>
      <section className="card"><div className="card-h"><h2>Quick actions</h2></div><div className="qa">
        {[['pages', 'Edit pages & SEO', Ic.pages], ['services', 'Services', Ic.services], ['calculator', 'Calculator', Ic.calc], ['media', 'Media', Ic.media], ['settings', 'Site settings', Ic.settings], ['faqs', 'FAQs', Ic.faq]].map(([to, l, Icn]) => <button key={to} onClick={() => go(to)}><Icn />{l}</button>)}</div></section>
    </div></>);
}

function Posts({ go }) {
  const [list, setList] = useState(null); const load = () => A.get('/posts').then(setList); useEffect(() => { load(); }, []);
  if (!list) return <div className="skel"><div /><div /></div>;
  return (<><div className="bar"><h1>Blog posts</h1><div className="bar-r"><button className="abtn" onClick={() => go('blog/new')}><Ic.plus /> New post</button></div></div>
    <section className="card flush">{list.map((p) => <div className="li big" key={p.id}>
      <span className="av sq"><Ic.blog /></span><div style={{ minWidth: 0 }}><a href={'#/blog/' + p.id}><b>{p.title}</b></a><small>/blog/{p.slug} · {p.words} words · {p.seo?.focusKeyword ? '🔑 ' + p.seo.focusKeyword : 'no keyword'}</small></div>
      <span className="li-r"><span className={'pill ' + p.status}>{p.status}</span><span className="li-act"><a className="abtn sm ghost" href={'#/blog/' + p.id}>Edit</a><button className="abtn sm danger" onClick={async () => { if (confirm('Delete post?')) { await A.del('/posts/' + p.id); load(); } }}>Delete</button></span></span></div>)}
      {!list.length && <p className="empty">No posts yet — write your first one.</p>}</section></>);
}

function Enquiries() {
  const [list, setList] = useState(null), [f, setF] = useState('all'); const load = () => A.get('/enquiries').then(setList); useEffect(() => { load(); }, []);
  if (!list) return <div className="skel"><div /><div /></div>;
  const shown = list.filter((e) => f === 'all' || e.status === f);
  return (<><div className="bar"><h1>Enquiries <span className="count">{list.length}</span></h1></div>
    <div className="tabs">{['all', 'new', 'contacted', 'closed'].map((x) => <button key={x} className={f === x ? 'on' : ''} onClick={() => setF(x)}>{x[0].toUpperCase() + x.slice(1)}</button>)}</div>
    {shown.map((e) => <section className={'card enq ' + e.status} key={e.id}>
      <div className="enq-h"><span className="av">{(e.name || '?')[0].toUpperCase()}</span><div><b>{e.name}</b>{e.company && <small> · {e.company}</small>}<br /><small>{new Date(e.createdAt).toLocaleString()}</small></div>
        <span className="li-r"><select value={e.status} onChange={async (x) => { await A.patch('/enquiries/' + e.id, { status: x.target.value }); load(); }}><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select><button className="abtn sm danger" onClick={async () => { if (confirm('Delete?')) { await A.del('/enquiries/' + e.id); load(); } }}>Delete</button></span></div>
      <div className="chips"><a className="chip" href={/@/.test(e.phone) ? 'mailto:' + e.phone : 'tel:' + e.phone}>{e.phone}</a><span className="chip">{e.city}</span><span className="chip">{e.service}</span>{e.area && <span className="chip">{e.area} sq. ft.</span>}</div>
      {e.notes && <pre>{e.notes}</pre>}</section>)}{!shown.length && <p className="empty card">No enquiries here.</p>}</>);
}

function Media() {
  const [list, setList] = useState(null); const load = () => A.get('/media').then(setList); useEffect(() => { load(); }, []);
  if (!list) return <div className="skel"><div /><div /></div>;
  const up = async (e) => { for (const f of e.target.files) await A.upload(f); load(); e.target.value = ''; };
  return (<><div className="bar"><h1>Media library</h1><div className="bar-r"><label className="abtn"><Ic.plus /> Upload<input type="file" multiple accept="image/*" hidden onChange={up} /></label></div></div>
    <div className="media-grid big">{list.map((m) => <div key={m.id} className="mitem"><img src={m.url} alt={m.name} /><small>{m.name}</small><div><button className="abtn sm ghost" onClick={() => navigator.clipboard.writeText(location.origin + m.url)}>Copy URL</button> <button className="abtn sm danger" onClick={async () => { if (confirm('Delete image? Pages using it will break.')) { await A.del('/media/' + m.id); load(); } }}>✕</button></div></div>)}</div></>);
}

function Account({ me, setMe }) {
  const [f, setF] = useState({ currentPassword: '', newPassword: '', username: me.username }), [m, setM] = useState('');
  const go = async (e) => { e.preventDefault(); try { const r = await A.post('/account', f); setToken(r.token); setMe(r.user); setM('Updated ✓'); setF({ ...f, currentPassword: '', newPassword: '' }); } catch (x) { setM(x.message); } };
  return (<><div className="bar"><h1>Account</h1></div><form className="card" onSubmit={go} style={{ maxWidth: 520 }}>{me.mustChange && <p className="warn"><Ic.warn /> Please change the default password now.</p>}
    <div className="fld"><label>Username</label><input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} /></div>
    <div className="fld"><label>Current password</label><input type="password" required value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} /></div>
    <div className="fld"><label>New password (min 8 characters)</label><input type="password" value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} /></div>
    {m && <p className="ok">{m}</p>}<button className="abtn">Update account</button></form></>);
}

const GROUPS = [
  ['Overview', [['', 'Dashboard', Ic.dash]]],
  ['Content', [['pages', 'Pages & SEO', Ic.pages], ['blog', 'Blog', Ic.blog], ['services', 'Services', Ic.services], ['faqs', 'FAQs', Ic.faq], ['scope', "What's included", Ic.scope], ['sectors', 'Who we serve', Ic.sectors], ['process', 'Process', Ic.process], ['calculator', 'Calculator', Ic.calc]]],
  ['Business', [['enquiries', 'Enquiries', Ic.mail], ['media', 'Media', Ic.media]]],
  ['System', [['settings', 'Site settings', Ic.settings], ['account', 'Account', Ic.user]]]
];
const ALL = GROUPS.flatMap((g) => g[1]);
const TABS = [['', 'Home', Ic.dash], ['pages', 'Pages', Ic.pages], ['blog', 'Blog', Ic.blog], ['enquiries', 'Leads', Ic.mail]];

export default function Admin() {
  const [me, setMe] = useState(null), [schema, setSchema] = useState(null), [route, setRoute] = useState(location.hash.replace(/^#\/?/, '')), [sheet, setSheet] = useState(false);
  useEffect(() => { const h = () => { setRoute(location.hash.replace(/^#\/?/, '')); setSheet(false); window.scrollTo(0, 0); }; window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);
  useEffect(() => { if (hasToken()) A.get('/me').then((u) => { setMe(u); return A.get('/schema'); }).then(setSchema).catch(() => {}); }, []);
  const login = (u) => { setMe(u); A.get('/schema').then(setSchema); };
  const go = (r) => { location.hash = '#/' + r; };
  const logout = () => { setToken(''); location.hash = ''; location.reload(); };
  if (!hasToken()) return <Login onLogin={login} />;
  if (!me || !schema) return <div className="boot">Loading…</div>;
  const [sec, sub] = route.split('/');
  const cur = ALL.find((x) => x[0] === sec);
  let view;
  if (sec === '') view = <Dashboard go={go} me={me} />;
  else if (sec === 'pages') view = <PagesEditor schema={schema.pages} />;
  else if (sec === 'settings') view = <SettingsEditor schema={schema.settings} />;
  else if (sec === 'blog') view = sub ? <BlogEditor key={sub} id={sub} back={() => go('blog')} /> : <Posts go={go} />;
  else if (sec === 'scope') view = <ScopeEditor />;
  else if (sec === 'calculator') view = <CalculatorEditor />;
  else if (sec === 'enquiries') view = <Enquiries />;
  else if (sec === 'media') view = <Media />;
  else if (sec === 'account') view = <Account me={me} setMe={setMe} />;
  else if (schema[sec]?.kind === 'list') view = <ListEditor key={sec} k={sec} schema={schema[sec]} />;
  else view = <p>Not found</p>;
  const inMore = !TABS.some((t) => t[0] === sec);
  return (<div className="adm">
    <aside className="adm-side"><div className="adm-brand"><span className="logo">HC</span><div><b>Handover Crew</b><small>Admin console</small></div></div>
      <nav>{GROUPS.map(([g, items]) => <div key={g}><div className="grp">{g}</div>{items.map(([k, l, Icn]) => <a key={k} href={'#/' + k} className={sec === k ? 'on' : ''}><Icn />{l}</a>)}</div>)}</nav>
      <div className="adm-user"><span className="av">{me.username[0].toUpperCase()}</span><div><b>{me.username}</b><small>Administrator</small></div><button onClick={logout} title="Log out"><Ic.out /></button></div></aside>
    <div className="adm-wrap">
      <header className="adm-top"><div className="adm-title"><span className="logo sm">HC</span><b>{cur ? cur[1] : 'Admin'}</b></div><div className="bar-r"><a className="abtn ghost sm" href="/" target="_blank" rel="noreferrer"><Ic.ext /> <span className="hide-s">View site</span></a><button className="abtn ghost sm only-m" onClick={logout} aria-label="Log out"><Ic.out /></button></div></header>
      <main className="adm-main">{me.mustChange && sec !== 'account' && <div className="warn"><Ic.warn /> You are using the default password. <a href="#/account">Change it now</a></div>}{view}</main></div>
    <nav className="adm-tabs">{TABS.map(([k, l, Icn]) => <a key={k} href={'#/' + k} className={sec === k ? 'on' : ''}><Icn /><span>{l}</span></a>)}<button className={inMore || sheet ? 'on' : ''} onClick={() => setSheet(!sheet)}><Ic.more /><span>More</span></button></nav>
    {sheet && <><div className="shade" onClick={() => setSheet(false)} /><div className="sheet"><div className="sheet-h"><b>All sections</b><button onClick={() => setSheet(false)}><Ic.close /></button></div><div className="sheet-g">{ALL.filter((x) => !TABS.some((t) => t[0] === x[0]) ).map(([k, l, Icn]) => <a key={k} href={'#/' + k} className={sec === k ? 'on' : ''}><Icn />{l}</a>)}<button onClick={logout}><Ic.out />Log out</button></div></div></>}
  </div>);
}
