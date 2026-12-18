import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSite } from './ui.jsx';

const num = (n) => new Intl.NumberFormat('en-IN').format(n);
const money = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
const download = (name, content) => { const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); };

export default function Calculator({ initial = 0 }) {
  const { services, calculator: c, pages, settings } = useSite();
  const p = pages.calculator, nav = useNavigate();
  const [active, setActive] = useState(Math.min(initial, services.length - 1));
  const [type, setType] = useState(0), [cond, setCond] = useState(Math.max(0, c.conditions.findIndex((x) => x.factor === 1)));
  const [freq, setFreq] = useState(0), [area, setArea] = useState(c.defaultArea), [add, setAdd] = useState([]);
  const recurring = active === services.length - 1;
  const r = useMemo(() => {
    const a = Math.min(c.maxArea, Math.max(c.minArea, Number(area) || c.minArea));
    const visits = recurring ? c.frequencies[freq]?.visits || 1 : 1;
    const addons = c.addons.filter((_, i) => add.includes(i));
    const addTotal = addons.reduce((s, x) => s + Number(x.price), 0) * visits;
    const rate = Number(services[active]?.rate) || 0;
    const base = Math.max(c.minCharge, a * rate * c.propertyTypes[type].factor * c.conditions[cond].factor) * visits;
    const total = base + addTotal;
    const low = Math.round((total * c.lowFactor) / 100) * 100, high = Math.round((total * c.highFactor) / 100) * 100;
    const text = `${settings.siteName.toUpperCase()} — INDICATIVE ESTIMATE\n\nService: ${services[active]?.name}\nProperty: ${c.propertyTypes[type].label}\nCondition: ${c.conditions[cond].label}\nArea: ${num(a)} sq. ft.\nVisits: ${visits}\nAdd-ons: ${addons.map((x) => x.name).join(', ') || 'None'}\nEstimated range: ${money(low)} – ${money(high)} (excluding taxes)\n\nIllustrative rates only; not a confirmed quote. Final quote depends on site inspection, scope, minimum charge and access.`;
    return { a, visits, base, addTotal, low, high, rate, text };
  }, [active, type, cond, freq, area, add, c, services, settings.siteName, recurring]);

  return (
    <div className="calc">
      <div className="calc-form">
        <div className="form-group"><label>What service do you need?</label>
          <div className="chip-group">{services.map((s, i) => <button key={s.id} className="chip" aria-pressed={active === i} onClick={() => setActive(i)}>{s.name.replace(/ (cleaning|housekeeping)$/i, '').replace(/^Specialist /, '') || s.name}</button>)}</div>
        </div>
        <div className="form-row">
          <div className="form-group"><label htmlFor="type">Property type</label><select id="type" value={type} onChange={(e) => setType(+e.target.value)}>{c.propertyTypes.map((t, i) => <option key={i} value={i}>{t.label}</option>)}</select></div>
          <div className="form-group"><label htmlFor="condition">Property condition</label><select id="condition" value={cond} onChange={(e) => setCond(+e.target.value)}>{c.conditions.map((t, i) => <option key={i} value={i}>{t.label}</option>)}</select></div>
        </div>
        <div className="form-group"><label>Total area (sq. ft.)</label>
          <div className="range-row">
            <input type="range" min={c.minArea} max={c.sliderMax} step="100" value={Math.min(c.sliderMax, Number(area) || c.minArea)} onChange={(e) => setArea(e.target.value)} aria-label="Area slider" />
            <input type="number" inputMode="numeric" min={c.minArea} max={c.maxArea} step="50" value={area} onChange={(e) => setArea(e.target.value)} onBlur={() => setArea(r.a)} aria-label="Total area in square feet" />
          </div>
          <div className="small" style={{ display: 'flex', justifyContent: 'space-between' }}><span>{num(c.minArea)} sq. ft.</span><span>{num(c.sliderMax)}+ sq. ft.</span></div>
        </div>
        {recurring && <div className="form-group"><label htmlFor="frequency">Visits per month</label><select id="frequency" value={freq} onChange={(e) => setFreq(+e.target.value)}>{c.frequencies.map((t, i) => <option key={i} value={i}>{t.label}</option>)}</select></div>}
        <div className="form-group"><label>Optional add-ons (per visit)</label>
          <div className="add-ons">{c.addons.map((a, i) => <label key={i} className="add-on"><input type="checkbox" checked={add.includes(i)} onChange={() => setAdd(add.includes(i) ? add.filter((x) => x !== i) : [...add, i])} /> {a.label}</label>)}</div>
        </div>
        <p className="small">The illustrative minimum cleaning charge is {money(c.minCharge)} per visit. {p.footnote}</p>
      </div>
      <div className="result" aria-live="polite">
        <div className="eyebrow">Indicative estimated range</div>
        <div className="price">{money(r.low)} – {money(r.high)}</div>
        <div className="caption">{recurring ? r.visits + ' visits per month' : 'One-time cleaning'}, excluding taxes</div>
        <div className="lineitems">
          <div><span>Selected service</span><strong>{services[active]?.name}</strong></div>
          <div><span>Area</span><strong>{num(r.a)} sq. ft.</strong></div>
          <div><span>Illustrative base rate</span><strong>₹{r.rate} / sq. ft.</strong></div>
          <div><span>Cleaning subtotal</span><strong>{money(r.base)}</strong></div>
          <div><span>Optional add-ons</span><strong>{money(r.addTotal)}</strong></div>
        </div>
        <p className="small">{p.resultNote}</p>
        <button className="btn" onClick={() => nav('/contact', { state: { service: services[active]?.name, area: r.a, notes: r.text } })}>{p.quoteButton}</button>
        <button className="btn outline" onClick={() => download('handover-crew-estimate.txt', r.text)}>{p.downloadButton}</button>
      </div>
    </div>
  );
}
