import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from './api.js';
import { useSite } from './ui.jsx';

export default function QuoteForm() {
  const { services, pages } = useSite();
  const p = pages.contact, loc = useLocation(), pre = loc.state || {};
  const empty = { name: '', company: '', phone: '', city: '', service: pre.service || services[0]?.name || '', area: pre.area || '', notes: pre.notes || '', website: '' };
  const [f, setF] = useState(empty), [state, setState] = useState('idle'), [err, setErr] = useState('');
  useEffect(() => { if (pre.service) setF((x) => ({ ...x, service: pre.service, area: pre.area || '', notes: pre.notes || '' })); }, [loc.key]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setState('sending'); setErr('');
    try { await api.enquiry({ ...f, estimate: pre.notes ? 'yes' : '' }); setState('done'); setF(empty); }
    catch (x) { setErr(x.message); setState('idle'); }
  };
  if (state === 'done') return <div className="contact-form"><div className="notice show"><strong>{p.successTitle}</strong><p>{p.successText}</p></div></div>;
  return (
    <form className="contact-form" onSubmit={submit}>
      <h3>{p.formTitle}</h3>
      <div className="form-row">
        <div className="field"><label htmlFor="name">Your name</label><input id="name" required autoComplete="name" placeholder="Full name" value={f.name} onChange={set('name')} /></div>
        <div className="field"><label htmlFor="company">Company / property name</label><input id="company" placeholder="Optional" value={f.company} onChange={set('company')} /></div>
        <div className="field"><label htmlFor="phone">Phone or email</label><input id="phone" required placeholder="Contact details" autoComplete="tel" value={f.phone} onChange={set('phone')} /></div>
        <div className="field"><label htmlFor="city">Property location</label><input id="city" required placeholder="City / locality" value={f.city} onChange={set('city')} /></div>
        <div className="field"><label htmlFor="service">Service</label><select id="service" value={f.service} onChange={set('service')}>{services.map((s) => <option key={s.id}>{s.name}</option>)}</select></div>
        <div className="field"><label htmlFor="area">Area (sq. ft.)</label><input id="area" type="number" inputMode="numeric" min="1" placeholder="Optional" value={f.area} onChange={set('area')} /></div>
        <div className="field field-wide"><label htmlFor="notes">Project requirements</label><textarea id="notes" placeholder="Preferred date, special requirements or estimated budget" value={f.notes} onChange={set('notes')} /></div>
        <input type="text" name="website" tabIndex="-1" autoComplete="off" value={f.website} onChange={set('website')} style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true" />
      </div>
      {err && <p className="small" style={{ color: '#b3261e' }}>{err}</p>}
      <button className="btn dark" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : p.submitLabel}</button>
      <p className="small">{p.formNote}</p>
    </form>
  );
}
