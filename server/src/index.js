import 'dotenv/config';
import express from 'express';
import compression from 'compression';
import helmet from 'helmet';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import sanitizeHtml from 'sanitize-html';
import * as DB from './db.js';
import { schema } from './schema.js';
import { sign, requireAuth } from './auth.js';
import * as SEO from './seo.js';

DB.load();
const { get, save, uid } = DB;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, '..', '..', 'client', 'dist');
const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(compression());
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const slugify = (s) => String(s || '').toLowerCase().trim().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);
const clean = (html) => sanitizeHtml(html || '', {
  allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'h1', 'h2', 'h3', 'h4', 'figure', 'figcaption', 'u', 'span', 'iframe'],
  allowedAttributes: { a: ['href', 'name', 'target', 'rel', 'title'], img: ['src', 'alt', 'width', 'height', 'loading'], iframe: ['src', 'width', 'height', 'allowfullscreen', 'title'], '*': ['class'] },
  allowedIframeHostnames: ['www.youtube.com', 'player.vimeo.com'], allowedSchemes: ['http', 'https', 'mailto', 'tel']
});
const wordCount = (h) => sanitizeHtml(h || '', { allowedTags: [] }).split(/\s+/).filter(Boolean).length;
const publicPost = (p, full) => ({ id: p.id, title: p.title, slug: p.slug, excerpt: p.excerpt, featuredImage: p.featuredImage, featuredImageAlt: p.featuredImageAlt, category: p.category, tags: p.tags, author: p.author, publishAt: p.publishAt || p.createdAt, updatedAt: p.updatedAt, readMinutes: Math.max(1, Math.round(wordCount(p.content) / 200)), ...(full && { content: p.content }) });

/* ---------- Public API ---------- */
app.get('/api/site', (req, res) => {
  const d = get();
  const { gaId, ...settings } = d.settings;
  res.set('Cache-Control', 'no-store');
  res.json({ settings, pages: d.pages, services: d.services, faqs: d.faqs, scope: d.scope, sectors: d.sectors, process: d.process, calculator: d.calculator, latestPosts: SEO.livePosts().slice(0, 3).map((p) => publicPost(p)) });
});
app.get('/api/posts', (req, res) => {
  const { category, tag, q } = req.query;
  let list = SEO.livePosts();
  if (category) list = list.filter((p) => p.category === category);
  if (tag) list = list.filter((p) => (p.tags || []).includes(tag));
  if (q) list = list.filter((p) => (p.title + p.excerpt).toLowerCase().includes(String(q).toLowerCase()));
  res.set('Cache-Control', 'no-store');
  res.json({ posts: list.map((p) => publicPost(p)), categories: [...new Set(SEO.livePosts().map((p) => p.category).filter(Boolean))] });
});
app.get('/api/posts/:slug', (req, res) => {
  const all = SEO.livePosts();
  const i = all.findIndex((p) => p.slug === req.params.slug);
  if (i < 0) return res.status(404).json({ error: 'Not found' });
  const related = all.filter((p, j) => j !== i).slice(0, 3).map((p) => publicPost(p));
  res.json({ post: { ...publicPost(all[i], true), seo: all[i].seo }, related });
});
const enqLimit = rateLimit({ windowMs: 10 * 60 * 1000, limit: 15, standardHeaders: true, legacyHeaders: false });
app.post('/api/enquiries', enqLimit, (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot
  const e = { id: uid('e'), createdAt: new Date().toISOString(), status: 'new' };
  for (const k of ['name', 'company', 'phone', 'city', 'service', 'area', 'notes', 'estimate']) e[k] = String(b[k] || '').slice(0, 3000);
  if (!e.name || !e.phone || !e.city) return res.status(400).json({ error: 'Name, contact and location are required' });
  get().enquiries.unshift(e); save();
  res.json({ ok: true });
});

/* ---------- Auth ---------- */
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });
app.post('/api/auth/login', loginLimit, (req, res) => {
  const { username, password } = req.body || {};
  const u = get().users.find((x) => x.username === username);
  if (!u || !bcrypt.compareSync(String(password || ''), u.passwordHash)) return res.status(401).json({ error: 'Invalid username or password' });
  res.json({ token: sign(u), user: { username: u.username, mustChange: !!u.mustChange } });
});
const admin = express.Router();
admin.use(requireAuth);
app.use('/api/admin', admin);
admin.get('/me', (req, res) => { const u = get().users.find((x) => x.id === req.user.id); res.json({ username: u.username, mustChange: !!u.mustChange }); });
admin.post('/account', (req, res) => {
  const { currentPassword, newPassword, username } = req.body || {};
  const u = get().users.find((x) => x.id === req.user.id);
  if (!bcrypt.compareSync(String(currentPassword || ''), u.passwordHash)) return res.status(400).json({ error: 'Current password is wrong' });
  if (newPassword) { if (String(newPassword).length < 8) return res.status(400).json({ error: 'New password must be at least 8 characters' }); u.passwordHash = bcrypt.hashSync(newPassword, 10); u.mustChange = false; }
  if (username) u.username = String(username).trim();
  save(); res.json({ ok: true, token: sign(u), user: { username: u.username, mustChange: false } });
});

/* ---------- Admin: content ---------- */
admin.get('/schema', (req, res) => res.json(schema));
const KEYS = ['settings', 'pages', 'services', 'faqs', 'scope', 'sectors', 'process', 'calculator'];
admin.get('/content/:key', (req, res) => KEYS.includes(req.params.key) ? res.json(get()[req.params.key]) : res.status(404).json({ error: 'Unknown content' }));
admin.put('/content/:key', (req, res) => {
  const k = req.params.key; if (!KEYS.includes(k)) return res.status(404).json({ error: 'Unknown content' });
  let v = req.body;
  if (v === null || typeof v !== 'object') return res.status(400).json({ error: 'Invalid data' });
  if (k === 'services') {
    const seen = new Set();
    v = v.map((s) => { s.id = s.id || uid('s'); s.slug = slugify(s.slug || s.name) || s.id; while (seen.has(s.slug)) s.slug += '-2'; seen.add(s.slug); s.body = clean(s.body); return s; });
  }
  if (Array.isArray(v)) v = v.map((i) => ({ ...i, id: i.id || uid(k[0]) }));
  get()[k] = v; save(); res.json(get()[k]);
});
admin.post('/content/:key/reset', (req, res) => {
  const k = req.params.key; if (!KEYS.includes(k)) return res.status(404).json({ error: 'Unknown content' });
  get()[k] = DB.defaults()[k]; save(); res.json(get()[k]);
});

/* ---------- Admin: blog ---------- */
admin.get('/posts', (req, res) => res.json(get().posts.map((p) => ({ ...p, content: undefined, words: wordCount(p.content) })).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))));
admin.get('/posts/:id', (req, res) => { const p = get().posts.find((x) => x.id === req.params.id); p ? res.json(p) : res.status(404).json({ error: 'Not found' }); });
function normalizePost(b, existing) {
  const now = new Date().toISOString();
  const p = existing || { id: uid('b'), createdAt: now };
  Object.assign(p, {
    title: String(b.title || '').trim() || 'Untitled', excerpt: String(b.excerpt || ''), content: clean(b.content), featuredImage: b.featuredImage || '', featuredImageAlt: b.featuredImageAlt || '',
    category: String(b.category || '').trim(), tags: (Array.isArray(b.tags) ? b.tags : String(b.tags || '').split(',')).map((t) => String(t).trim()).filter(Boolean),
    author: b.author || 'Handover Crew', status: ['draft', 'published'].includes(b.status) ? b.status : 'draft', publishAt: b.publishAt || (b.status === 'published' ? existing?.publishAt || now : ''),
    updatedAt: now, seo: { metaTitle: '', metaDescription: '', focusKeyword: '', canonical: '', ogTitle: '', ogDescription: '', ogImage: '', robots: 'index,follow', schemaType: 'BlogPosting', ...(b.seo || {}) }
  });
  let slug = slugify(b.slug || b.title) || p.id, n = 1, base = slug;
  while (get().posts.some((x) => x.slug === slug && x.id !== p.id)) slug = base + '-' + ++n;
  p.slug = slug;
  return p;
}
admin.post('/posts', (req, res) => { const p = normalizePost(req.body); get().posts.push(p); save(); res.json(p); });
admin.put('/posts/:id', (req, res) => { const p = get().posts.find((x) => x.id === req.params.id); if (!p) return res.status(404).json({ error: 'Not found' }); normalizePost(req.body, p); save(); res.json(p); });
admin.delete('/posts/:id', (req, res) => { get().posts = get().posts.filter((x) => x.id !== req.params.id); save(); res.json({ ok: true }); });

/* ---------- Admin: enquiries ---------- */
admin.get('/enquiries', (req, res) => res.json(get().enquiries));
admin.patch('/enquiries/:id', (req, res) => { const e = get().enquiries.find((x) => x.id === req.params.id); if (!e) return res.status(404).json({}); e.status = req.body.status || e.status; save(); res.json(e); });
admin.delete('/enquiries/:id', (req, res) => { get().enquiries = get().enquiries.filter((x) => x.id !== req.params.id); save(); res.json({ ok: true }); });
admin.get('/stats', (req, res) => { const d = get(); res.json({ posts: d.posts.length, published: d.posts.filter(SEO.isLive).length, enquiries: d.enquiries.length, newEnquiries: d.enquiries.filter((e) => e.status === 'new').length, services: d.services.length, media: d.media.length }); });

/* ---------- Admin: media ---------- */
const upload = multer({
  storage: multer.diskStorage({ destination: DB.UPLOAD_DIR, filename: (req, f, cb) => cb(null, Date.now() + '-' + slugify(path.parse(f.originalname).name) + path.extname(f.originalname).toLowerCase()) }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, f, cb) => cb(/^image\/(jpeg|png|webp|gif|svg\+xml|avif)$/.test(f.mimetype) ? null : new Error('Only images allowed'), /^image\//.test(f.mimetype))
});
admin.post('/media', upload.single('file'), (req, res) => {
  const m = { id: uid('m'), url: '/uploads/' + req.file.filename, name: req.file.originalname, size: req.file.size, createdAt: new Date().toISOString() };
  get().media.unshift(m); save(); res.json(m);
});
admin.get('/media', (req, res) => res.json(get().media));
admin.delete('/media/:id', (req, res) => {
  const m = get().media.find((x) => x.id === req.params.id); if (!m) return res.status(404).json({});
  try { fs.unlinkSync(path.join(DB.UPLOAD_DIR, path.basename(m.url))); } catch {}
  get().media = get().media.filter((x) => x.id !== m.id); save(); res.json({ ok: true });
});

/* ---------- Static, SEO, SPA ---------- */
app.use('/uploads', express.static(DB.UPLOAD_DIR, { maxAge: '30d', immutable: true }));
app.get('/sitemap.xml', (req, res) => res.type('application/xml').send(SEO.sitemap(req)));
app.get('/robots.txt', (req, res) => res.type('text/plain').send(SEO.robots(req)));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use(express.static(DIST, { index: false, maxAge: '1h' }));
app.get('*', (req, res) => {
  const idx = path.join(DIST, 'index.html');
  if (!fs.existsSync(idx)) return res.status(503).send('Frontend not built yet. Run: npm run build');
  const r = SEO.resolve(req.path, req);
  const html = fs.readFileSync(idx, 'utf8')
    .replace(/<title>.*?<\/title>/s, '')
    .replace('<!--SEO-->', SEO.headTags(r))
    .replace('<!--SSR-->', r.body || '');
  res.status(r.status).type('html').send(html);
});
app.use((err, req, res, next) => { console.error(err); res.status(err.status || 400).json({ error: err.message || 'Server error' }); });

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Handover Crew running on http://localhost:${PORT}  (admin: /admin)`));
