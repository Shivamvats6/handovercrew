import React, { useState } from 'react';
import { A } from './adminApi.js';

export function ImageField({ value, onChange }) {
  const [busy, setBusy] = useState(false), [pick, setPick] = useState(null);
  const up = async (e) => { const f = e.target.files[0]; if (!f) return; setBusy(true); try { const m = await A.upload(f); onChange(m.url); } catch (x) { alert(x.message); } setBusy(false); e.target.value = ''; };
  const lib = async () => setPick(await A.get('/media'));
  return (<div className="imgf">
    {value ? <img src={value} alt="" /> : <div className="imgf-empty">No image</div>}
    <div className="imgf-actions"><label className="abtn sm">{busy ? 'Uploading…' : 'Upload'}<input type="file" accept="image/*" hidden onChange={up} /></label><button type="button" className="abtn sm ghost" onClick={lib}>Library</button>{value && <button type="button" className="abtn sm ghost" onClick={() => onChange('')}>Remove</button>}</div>
    <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="or paste image URL" />
    {pick && <div className="modal" onClick={() => setPick(null)}><div className="modal-box" onClick={(e) => e.stopPropagation()}><h3>Media library</h3><div className="media-grid">{pick.map((m) => <button type="button" key={m.id} onClick={() => { onChange(m.url); setPick(null); }}><img src={m.url} alt={m.name} /></button>)}</div><button className="abtn ghost" onClick={() => setPick(null)}>Close</button></div></div>}
  </div>);
}

export function Field({ f, value, onChange }) {
  const v = value ?? '';
  let input;
  if (f.type === 'textarea') input = <textarea rows={f.rows || 3} value={v} onChange={(e) => onChange(e.target.value)} />;
  else if (f.type === 'html') input = <textarea rows="6" value={v} onChange={(e) => onChange(e.target.value)} placeholder="<p>HTML content…</p>" />;
  else if (f.type === 'number') input = <input type="number" step={f.step || 1} value={v} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />;
  else if (f.type === 'select') input = <select value={v} onChange={(e) => onChange(e.target.value)}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>;
  else if (f.type === 'image') input = <ImageField value={v} onChange={onChange} />;
  else if (f.type === 'strings') input = <Strings value={value || []} onChange={onChange} />;
  else input = <input value={v} onChange={(e) => onChange(e.target.value)} />;
  const len = f.max && typeof v === 'string' ? <span className={'cnt' + (v.length > f.max ? ' bad' : '')}>{v.length}/{f.max}</span> : null;
  return <div className="fld"><label>{f.label}{len}</label>{input}{f.hint && <small>{f.hint}</small>}</div>;
}
export function Strings({ value, onChange }) {
  const set = (i, x) => onChange(value.map((v, j) => (j === i ? x : v)));
  return (<div className="strings">{value.map((v, i) => <div className="row" key={i}><input value={v} onChange={(e) => set(i, e.target.value)} /><button type="button" className="abtn sm ghost" onClick={() => onChange(value.filter((_, j) => j !== i))}>✕</button></div>)}<button type="button" className="abtn sm ghost" onClick={() => onChange([...value, ''])}>+ Add</button></div>);
}
export const Fields = ({ fields, data, set }) => <>{fields.map((f) => <Field key={f.key} f={f} value={data[f.key]} onChange={(x) => set(f.key, x)} />)}</>;
