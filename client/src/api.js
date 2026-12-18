const j = async (r) => { const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Request failed'); return d; };
export const api = {
  site: () => fetch('/api/site').then(j),
  posts: (q = '') => fetch('/api/posts' + q).then(j),
  post: (slug) => fetch('/api/posts/' + slug).then(j),
  enquiry: (body) => fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(j)
};
