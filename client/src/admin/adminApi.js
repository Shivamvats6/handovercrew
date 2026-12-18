let token = localStorage.getItem('hc_token') || '';
export const setToken = (t) => { token = t || ''; t ? localStorage.setItem('hc_token', t) : localStorage.removeItem('hc_token'); };
export const hasToken = () => !!token;
async function req(method, url, body, isForm) {
  const r = await fetch('/api' + url, { method, headers: { Authorization: 'Bearer ' + token, ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}) }, body: body ? (isForm ? body : JSON.stringify(body)) : undefined });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && token) { setToken(''); location.reload(); }
  if (!r.ok) throw new Error(d.error || 'Request failed');
  return d;
}
export const A = {
  login: (username, password) => fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) }).then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error); return d; }),
  get: (u) => req('GET', '/admin' + u), put: (u, b) => req('PUT', '/admin' + u, b), post: (u, b) => req('POST', '/admin' + u, b),
  patch: (u, b) => req('PATCH', '/admin' + u, b), del: (u) => req('DELETE', '/admin' + u),
  upload: (file) => { const f = new FormData(); f.append('file', file); return req('POST', '/admin/media', f, true); }
};
