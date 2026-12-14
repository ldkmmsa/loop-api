import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs/promises';
import { randomUUID } from 'crypto';
const app = express();
let appEnabled = true;
const controlToken = process.env.CONTROL_TOKEN || 'loop-control-7c91e2a4';
const dbFile = new URL('./data/users.json', import.meta.url);
async function users() { try { return JSON.parse(await fs.readFile(dbFile, 'utf8')); } catch { await fs.mkdir(new URL('./data/', import.meta.url), { recursive: true }); await fs.writeFile(dbFile, '[]'); return []; } }
async function saveUsers(value) { await fs.writeFile(dbFile, JSON.stringify(value, null, 2)); }
app.use(cors());
app.use(express.json());
function token(user) { return jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '30d' }); }
function auth(req, res, next) { try { req.user = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), process.env.JWT_SECRET); next(); } catch { res.status(401).json({ error: 'Niet ingelogd' }); } }
app.get('/health', (_req, res) => res.json({ ok: true }));
app.get('/app-status', (_req, res) => res.json({ enabled: appEnabled }));
app.post('/app-status', (req, res) => {
  if (req.headers['x-control-token'] !== controlToken) return res.status(403).json({ error: 'Geen toegang' });
  appEnabled = req.body?.enabled !== false;
  res.json({ enabled: appEnabled });
});
app.post('/auth/register', async (req, res) => { try { const { name, email, password } = req.body; if (!name || !email || !password || password.length < 6) return res.status(400).json({ error: 'Naam, geldig e-mailadres en wachtwoord van minimaal 6 tekens zijn verplicht' }); const hash = await bcrypt.hash(password, 12); const list = await users(); const normalized = email.toLowerCase(); if (list.some(u => u.email === normalized)) return res.status(409).json({ error: 'E-mailadres bestaat al' }); const user = { id: randomUUID(), name, email: normalized, password_hash: hash, created_at: new Date().toISOString() }; list.push(user); await saveUsers(list); res.status(201).json({ user: { id: user.id, name, email: normalized }, token: token(user) }); } catch { res.status(500).json({ error: 'Serverfout' }); } });
app.post('/auth/login', async (req, res) => { const list = await users(); const user = list.find(u => u.email === (req.body.email || '').toLowerCase()); if (!user || !(await bcrypt.compare(req.body.password || '', user.password_hash))) return res.status(401).json({ error: 'Ongeldige gegevens' }); res.json({ user: { id: user.id, name: user.name, email: user.email }, token: token(user) }); });
app.get('/me', auth, async (req, res) => { const user = (await users()).find(u => u.id === req.user.id); res.json(user && { id: user.id, name: user.name, email: user.email, created_at: user.created_at }); });
const port = process.env.PORT || 3000;
users().then(() => app.listen(port, '0.0.0.0', () => console.log(`API draait op poort ${port}`))).catch(err => { console.error(err); process.exit(1); });
