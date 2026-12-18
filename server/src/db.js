import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import * as D from './defaults.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');
const FILE = path.join(DATA_DIR, 'db.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// copy default images into uploads on first run
const assets = path.join(__dirname, '..', 'seed-assets');
for (const f of ['hero.jpg', 'comparison.jpg', 'services.jpg']) {
  const dst = path.join(UPLOAD_DIR, f);
  if (!fs.existsSync(dst) && fs.existsSync(path.join(assets, f))) fs.copyFileSync(path.join(assets, f), dst);
}

const clone = (o) => JSON.parse(JSON.stringify(o));
let db;

function seed() {
  const user = process.env.ADMIN_USER || 'admin';
  const pass = process.env.ADMIN_PASSWORD || 'admin123';
  return {
    settings: clone(D.settings), pages: clone(D.pages), services: clone(D.services), faqs: clone(D.faqs),
    scope: clone(D.scope), sectors: clone(D.sectors), process: clone(D.process), calculator: clone(D.calculator),
    posts: clone(D.posts), enquiries: [],
    media: ['hero.jpg', 'comparison.jpg', 'services.jpg'].map((f) => ({ id: 'm_' + f, url: '/uploads/' + f, name: f, size: 0, createdAt: new Date().toISOString() })),
    users: [{ id: 'u1', username: user, passwordHash: bcrypt.hashSync(pass, 10), mustChange: pass === 'admin123' }]
  };
}

export function load() {
  if (fs.existsSync(FILE)) {
    db = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    // fill any keys added in newer versions with defaults
    const d = seed();
    for (const k of Object.keys(d)) if (db[k] === undefined) db[k] = d[k];
    for (const k of Object.keys(d.settings)) if (db.settings[k] === undefined) db.settings[k] = d.settings[k];
    for (const k of Object.keys(d.pages)) if (!db.pages[k]) db.pages[k] = d.pages[k];
  } else {
    db = seed();
    save();
  }
  return db;
}

let timer = null;
export function save() {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, FILE);
}
export const get = () => db;
export const defaults = () => clone(D);
export const uid = (p = 'x') => p + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
