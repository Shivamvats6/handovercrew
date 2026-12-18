import React, { useEffect, useState } from 'react';
import { A } from './adminApi.js';
import { Field, Fields, Strings } from './Fields.jsx';
import { SeoPanel } from './Seo.jsx';

const clone = (o) => JSON.parse(JSON.stringify(o));
export function useDoc(key) {
  const [data, setData] = useState(null), [msg, setMsg] = useState('');
  useEffect(() => { A.get('/content/' + key).then(setData); }, [key]);
  const save = async (d = data) => { try { setData(await A.put('/content/' + key, d)); setMsg('Saved ✓ — live on website'); } catch (e) { setMsg(e.message); } setTimeout(() => setMsg(''), 3500); };
  const reset = async () => { if (confirm('Reset this section to the original default content?')) { setData(await A.post(`/content/${key}/reset`, {})); setMsg('Reset to defaults'); setTimeout(() => setMsg(''), 3000); } };
  return { data, setData, save, reset, msg };
}
const Bar = ({ title, save, reset, msg }) => (<div className="bar"><h1>{title}</h1><div className="bar-r">{msg && <span className="ok">{msg}</span>}<button className="abtn ghost" onClick={reset}>Reset to default</button><button className="abtn" onClick={() => save()}>Save changes</button></div></div>);

export function SettingsEditor({ schema }) {
  const d = useDoc('settings'); if (!d.data) return <p>Loading…</p>;
  const set = (k, v) => d.setData({ ...d.data, [k]: v });
  return (<><Bar title={schema.title} {...d} />{schema.groups.map((g) => <section className="card" key={g.title}><h2>{g.title}</h2><div className="grid2"><Fields fields={g.fields} data={d.data} set={set} /></div></section>)}</>);
}

export function PagesEditor({ schema }) {
  const d = useDoc('pages'); const keys = Object.keys(schema.pages); const [k, setK] = useState(keys[0]);
  if (!d.data) return <p>Loading…</p>;
  const pg = d.data[k], def = schema.pages[k];
  const setP = (f, v) => d.setData({ ...d.data, [k]: { ...pg, [f]: v } });
  const setSeo = (s) => d.setData({ ...d.data, [k]: { ...pg, seo: s } });
  const text = [pg.heroText, pg.text, pg.title].filter(Boolean).join(' ');
  return (<><Bar title="Pages & SEO" {...d} />
    <div className="tabs">{keys.map((x) => <button key={x} className={x === k ? 'on' : ''} onClick={() => setK(x)}>{schema.pages[x].label}</button>)}</div>
    <section className="card"><h2>SEO — {def.label} <small>({def.path})</small></h2><SeoPanel seo={pg.seo} onChange={setSeo} url={def.path} title={pg.title || pg.heroLine1} text={text} /></section>
    <section className="card"><h2>Page content</h2><div className="grid2"><Fields fields={def.fields} data={pg} set={setP} /></div></section></>);
}

export function ListEditor({ k, schema }) {
  const d = useDoc(k); const [open, setOpen] = useState(0);
  if (!d.data) return <p>Loading…</p>;
  const items = d.data;
  const upd = (i, f, v) => d.setData(items.map((it, j) => (j === i ? { ...it, [f]: v } : it)));
  const move = (i, dir) => { const a = [...items], j = i + dir; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; d.setData(a); setOpen(j); };
  return (<><Bar title={schema.title} {...d} />
    {items.map((it, i) => (<section className="card item" key={it.id || i}>
      <div className="item-h" onClick={() => setOpen(open === i ? -1 : i)}><b>{i + 1}. {it[schema.itemLabel] || 'Untitled'}</b><span><button className="abtn sm ghost" onClick={(e) => { e.stopPropagation(); move(i, -1); }}>↑</button><button className="abtn sm ghost" onClick={(e) => { e.stopPropagation(); move(i, 1); }}>↓</button><button className="abtn sm danger" onClick={(e) => { e.stopPropagation(); confirm('Delete this item?') && d.setData(items.filter((_, j) => j !== i)); }}>Delete</button></span></div>
      {open === i && <div className="item-b"><div className="grid2"><Fields fields={schema.fields} data={it} set={(f, v) => upd(i, f, v)} /></div>
        {schema.seo && <><h3>SEO for this page (/services/{it.slug})</h3><SeoPanel seo={it.seo || {}} onChange={(s) => upd(i, 'seo', s)} url={'/services/' + it.slug} title={it.name} text={[it.short, it.detailText, ...(it.scope || [])].join(' ')} /></>}</div>}
    </section>))}
    <button className="abtn" onClick={() => { d.setData([...items, clone(schema.defaultItem)]); setOpen(items.length); }}>+ Add new</button></>);
}

export function ScopeEditor() {
  const d = useDoc('scope'); if (!d.data) return <p>Loading…</p>;
  const s = d.data, n = s.columns.length;
  const setCol = (i, v) => d.setData({ ...s, columns: s.columns.map((c, j) => (j === i ? v : c)) });
  const setRow = (i, r) => d.setData({ ...s, rows: s.rows.map((x, j) => (j === i ? r : x)) });
  return (<><Bar title="What's included table" {...d} /><section className="card"><p className="muted">Use ✓ for included. Anything else (Optional, As agreed, —) shows as grey text.</p>
    <div className="scroll"><table className="atable"><thead><tr><th>Task</th>{s.columns.map((c, i) => <th key={i}><input value={c} onChange={(e) => setCol(i, e.target.value)} /></th>)}<th /></tr></thead>
      <tbody>{s.rows.map((r, i) => <tr key={i}><td><input value={r.task} onChange={(e) => setRow(i, { ...r, task: e.target.value })} /></td>{r.values.map((v, j) => <td key={j}><input value={v} onChange={(e) => setRow(i, { ...r, values: r.values.map((x, y) => (y === j ? e.target.value : x)) })} /></td>)}<td><button className="abtn sm danger" onClick={() => d.setData({ ...s, rows: s.rows.filter((_, j) => j !== i) })}>✕</button></td></tr>)}</tbody></table></div>
    <button className="abtn ghost" onClick={() => d.setData({ ...s, rows: [...s.rows, { task: 'New task', values: Array(n).fill('✓') }] })}>+ Add row</button></section></>);
}

const Table = ({ title, items, cols, onChange, blank }) => (<section className="card"><h2>{title}</h2><div className="scroll"><table className="atable"><thead><tr>{cols.map((c) => <th key={c[0]}>{c[1]}</th>)}<th /></tr></thead><tbody>
  {items.map((it, i) => <tr key={i}>{cols.map(([k, , t]) => <td key={k}><input type={t || 'text'} step="any" value={it[k]} onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, [k]: t === 'number' ? Number(e.target.value) : e.target.value } : x)))} /></td>)}<td><button className="abtn sm danger" onClick={() => onChange(items.filter((_, j) => j !== i))}>✕</button></td></tr>)}</tbody></table></div>
  <button className="abtn ghost" onClick={() => onChange([...items, blank])}>+ Add</button></section>);

export function CalculatorEditor() {
  const d = useDoc('calculator'); if (!d.data) return <p>Loading…</p>;
  const c = d.data, set = (k, v) => d.setData({ ...c, [k]: v });
  const num = (k, label) => <Field key={k} f={{ label, type: 'number', step: 'any' }} value={c[k]} onChange={(v) => set(k, v)} />;
  return (<><Bar title="Calculator rates" {...d} />
    <section className="card"><h2>General</h2><p className="muted">Per-service rate (₹/sq. ft.) is edited in <b>Services</b>. The last service in the list is treated as the recurring (visits per month) service.</p><div className="grid2">{num('minCharge', 'Minimum charge per visit (₹)')}{num('lowFactor', 'Range low factor (0.9 = -10%)')}{num('highFactor', 'Range high factor (1.15 = +15%)')}{num('minArea', 'Minimum area')}{num('maxArea', 'Maximum area')}{num('sliderMax', 'Slider maximum')}{num('defaultArea', 'Default area')}</div></section>
    <Table title="Property types" items={c.propertyTypes} cols={[['label', 'Label'], ['factor', 'Multiplier', 'number']]} onChange={(v) => set('propertyTypes', v)} blank={{ label: 'New', factor: 1 }} />
    <Table title="Property condition" items={c.conditions} cols={[['label', 'Label'], ['factor', 'Multiplier', 'number']]} onChange={(v) => set('conditions', v)} blank={{ label: 'New', factor: 1 }} />
    <Table title="Visit frequency" items={c.frequencies} cols={[['label', 'Label'], ['visits', 'Visits / month', 'number']]} onChange={(v) => set('frequencies', v)} blank={{ label: 'New', visits: 4 }} />
    <Table title="Add-ons" items={c.addons} cols={[['label', 'Checkbox label'], ['name', 'Name in estimate'], ['price', 'Price ₹ / visit', 'number']]} onChange={(v) => set('addons', v)} blank={{ label: 'New add-on', name: 'New add-on', price: 500 }} /></>);
}
