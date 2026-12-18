import React, { useEffect, useState } from 'react';
import { A, hasToken, setToken } from './adminApi.js';
import { CalculatorEditor, ListEditor, PagesEditor, ScopeEditor, SettingsEditor } from './Editors.jsx';
import BlogEditor from './BlogEditor.jsx';
import { ImageField } from './Fields.jsx';
import './admin.css';

function Login({ onLogin }) {
  const [u, setU] = useState(''), [p, setP] = useState(''), [e, setE] = useState('');
  const go = async (ev) => { ev.preventDefault(); try { const r = await A.login(u, p); setToken(r.token); onLogin(r.user); } catch (x) { setE(x.message); } };
  return (<div className="login"><form onSubmit={go} className="card"><div className="logo">HC</div><h1>Admin login</h1><div className="fld"><label>Username</label><input value={u} onChange={(e) => setU(e.target.value)} autoFocus autoComplete="username" /></div><div className="fld"><label>Password</label><input type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" /></div>{e && <p className="err">{e}</p>}<button className="abtn wide">Sign in</button></form></div>);
}

function Dashboard({ go }) {
  const [s, setS] = useState(null); useEffect(() => { A.get('/stats').then(setS); }, []);
  if (!s) return <p>Loading…</p>;
  const cards = [['New enquiries', s.newEnquiries, 'enquiries'], ['Total enquiries', s.enquiries, 'enquiries'], ['Published posts', s.published, 'blog'], ['All posts', s.posts, 'blog'], ['Services', s.services, 'services'], ['Media files', s.media, 'media']];
  return (<><div className="bar"><h1>Dashboard</h1></div><div className="stats">{cards.map(([l, n, to]) => <button key={l} className="stat" onClick={() => go(to)}><b>{n}</b><span>{l}</span></button>)}</div>
    <section className="card"><h2>Quick actions</h2><div className="bar-r" style={{ justifyContent: 'flex-start' }}><button className="abtn" onClick={() => go('blog/new')}>+ New blog post</button><button className="abtn ghost" onClick={() => go('pages')}>Edit pages & SEO</button><button className="abtn ghost" onClick={() => go('settings')}>Site settings</button><a className="abtn ghost" href="/" target="_blank" rel="noreferrer">View website</a></div></section>
    <section className="card"><h2>Tips</h2><ul className="muted"><li>Everything on the website is editable from here and goes live instantly after “Save changes”.</li><li>Set your real website URL in <b>Site settings → Global SEO</b> for correct canonical URLs and sitemap.</li><li>Your sitemap is at <code>/sitemap.xml</code> and robots at <code>/robots.txt</code> (auto-generated).</li></ul></section></>);
}

function Posts({ go }) {
  const [list, setList] = useState(null); const load = () => A.get('/posts').then(setList); useEffect(() => { load(); }, []);
  if (!list) return <p>Loading…</p>;
  return (<><div className="bar"><h1>Blog posts</h1><div className="bar-r"><button className="abtn" onClick={() => go('blog/new')}>+ New post</button></div></div>
    <section className="card scroll"><table className="atable"><thead><tr><th>Title</th><th>Status</th><th>Focus keyword</th><th>Updated</th><th /></tr></thead><tbody>
      {list.map((p) => <tr key={p.id}><td><a href={'#/blog/' + p.id}><b>{p.title}</b></a><br /><small>/blog/{p.slug} · {p.words} words</small></td><td><span className={'pill ' + p.status}>{p.status}</span></td><td>{p.seo?.focusKeyword || '—'}</td><td>{new Date(p.updatedAt).toLocaleDateString()}</td>
        <td><a className="abtn sm ghost" href={'#/blog/' + p.id}>Edit</a> <button className="abtn sm danger" onClick={async () => { if (confirm('Delete post?')) { await A.del('/posts/' + p.id); load(); } }}>Delete</button></td></tr>)}
      {!list.length && <tr><td colSpan="5">No posts yet.</td></tr>}</tbody></table></section></>);
}

function Enquiries() {
  const [list, setList] = useState(null); const load = () => A.get('/enquiries').then(setList); useEffect(() => { load(); }, []);
  if (!list) return <p>Loading…</p>;
  return (<><div className="bar"><h1>Enquiries</h1></div>{list.map((e) => <section className={'card enq ' + e.status} key={e.id}>
    <div className="item-h"><b>{e.name} {e.company && <small>· {e.company}</small>}</b><span><select value={e.status} onChange={async (x) => { await A.patch('/enquiries/' + e.id, { status: x.target.value }); load(); }}><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select> <button className="abtn sm danger" onClick={async () => { if (confirm('Delete?')) { await A.del('/enquiries/' + e.id); load(); } }}>Delete</button></span></div>
    <p><a href={/@/.test(e.phone) ? 'mailto:' + e.phone : 'tel:' + e.phone}>{e.phone}</a> · {e.city} · {e.service}{e.area ? ' · ' + e.area + ' sq. ft.' : ''} · <small>{new Date(e.createdAt).toLocaleString()}</small></p>{e.notes && <pre>{e.notes}</pre>}</section>)}{!list.length && <p className="muted">No enquiries yet.</p>}</>);
}

function Media() {
  const [list, setList] = useState(null); const load = () => A.get('/media').then(setList); useEffect(() => { load(); }, []);
  if (!list) return <p>Loading…</p>;
  const up = async (e) => { for (const f of e.target.files) await A.upload(f); load(); e.target.value = ''; };
  return (<><div className="bar"><h1>Media library</h1><div className="bar-r"><label className="abtn">Upload images<input type="file" multiple accept="image/*" hidden onChange={up} /></label></div></div>
    <div className="media-grid big">{list.map((m) => <div key={m.id} className="mitem"><img src={m.url} alt={m.name} /><small>{m.name}</small><div><button className="abtn sm ghost" onClick={() => navigator.clipboard.writeText(location.origin + m.url)}>Copy URL</button> <button className="abtn sm danger" onClick={async () => { if (confirm('Delete image? Pages using it will break.')) { await A.del('/media/' + m.id); load(); } }}>✕</button></div></div>)}</div></>);
}

function Account({ me, setMe }) {
  const [f, setF] = useState({ currentPassword: '', newPassword: '', username: me.username }), [m, setM] = useState('');
  const go = async (e) => { e.preventDefault(); try { const r = await A.post('/account', f); setToken(r.token); setMe(r.user); setM('Updated ✓'); setF({ ...f, currentPassword: '', newPassword: '' }); } catch (x) { setM(x.message); } };
  return (<><div className="bar"><h1>Account</h1></div><form className="card" onSubmit={go} style={{ maxWidth: 480 }}>{me.mustChange && <p className="err">Please change the default password now.</p>}
    <div className="fld"><label>Username</label><input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} /></div>
    <div className="fld"><label>Current password</label><input type="password" required value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} /></div>
    <div className="fld"><label>New password (min 8 characters)</label><input type="password" value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} /></div>
    {m && <p className="ok">{m}</p>}<button className="abtn">Update account</button></form></>);
}

const NAV = [['', 'Dashboard', '▦'], ['pages', 'Pages & SEO', '✎'], ['blog', 'Blog', '✍'], ['services', 'Services', '✦'], ['faqs', 'FAQs', '?'], ['scope', "What's included", '☰'], ['sectors', 'Who we serve', '◇'], ['process', 'Process', '①'], ['calculator', 'Calculator', '₹'], ['enquiries', 'Enquiries', '✉'], ['media', 'Media', '▣'], ['settings', 'Site settings', '⚙'], ['account', 'Account', '☺']];

export default function Admin() {
  const [me, setMe] = useState(null), [schema, setSchema] = useState(null), [route, setRoute] = useState(location.hash.replace(/^#\/?/, '')), [menu, setMenu] = useState(false);
  useEffect(() => { const h = () => { setRoute(location.hash.replace(/^#\/?/, '')); setMenu(false); window.scrollTo(0, 0); }; window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);
  useEffect(() => { if (hasToken()) A.get('/me').then((u) => { setMe(u); return A.get('/schema'); }).then(setSchema).catch(() => {}); }, []);
  const login = (u) => { setMe(u); A.get('/schema').then(setSchema); };
  const go = (r) => { location.hash = '#/' + r; };
  if (!hasToken() || !me) return hasToken() ? <div className="boot">Loading…</div> : <Login onLogin={login} />;
  if (!schema) return <div className="boot">Loading…</div>;
  const [sec, sub] = route.split('/');
  let view;
  if (sec === '') view = <Dashboard go={go} />;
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
  return (<div className="adm"><header className="adm-top"><button onClick={() => setMenu(!menu)} aria-label="Menu">☰</button><b>Handover Crew Admin</b><a href="/" target="_blank" rel="noreferrer">View site ↗</a></header>
    <aside className={'adm-side' + (menu ? ' open' : '')}><div className="adm-brand"><span className="logo">HC</span> Admin</div>
      {NAV.map(([k, l, ic]) => <a key={k} href={'#/' + k} className={sec === k ? 'on' : ''}><i>{ic}</i>{l}</a>)}
      <button onClick={() => { setToken(''); location.hash = ''; location.reload(); }}>Log out</button></aside>
    {menu && <div className="adm-shade" onClick={() => setMenu(false)} />}
    <main className="adm-main">{me.mustChange && sec !== 'account' && <div className="warn">⚠ You are using the default password. <a href="#/account">Change it now</a>.</div>}{view}</main></div>);
}
