const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { pool } = require('./db');

const PROD = process.env.NODE_ENV === 'production';
const SECRET = process.env.JWT_SECRET || (PROD ? null : 'dev-secret-a-changer');
if (!SECRET) {
  console.error('JWT_SECRET manquant en production.');
  process.exit(1);
}

const COOKIE = 'sid';
const attempts = new Map(); // limitation simple des tentatives de connexion, par adresse IP

const hash = pw => bcrypt.hash(String(pw), 11);
const newId = () => 'u' + crypto.randomBytes(6).toString('hex');
const pub = u => ({ id: u.id, email: u.email, nom: u.nom, role: u.role, actif: u.actif });

async function login(req, res) {
  const ip = req.ip, now = Date.now();
  const a = attempts.get(ip) || { n: 0, t: now };
  if (now - a.t > 15 * 60e3) { a.n = 0; a.t = now; }
  if (a.n >= 10) return res.status(429).json({ error: 'Trop de tentatives. Réessayez dans 15 minutes.' });

  const { email, password } = req.body || {};
  const { rows } = await pool.query('select * from users where lower(email) = lower($1)', [String(email || '').trim()]);
  const u = rows[0];
  if (!u || !u.actif || !(await bcrypt.compare(String(password || ''), u.password_hash))) {
    a.n++; attempts.set(ip, a);
    return res.status(401).json({ error: 'E-mail ou mot de passe incorrect.' });
  }
  attempts.delete(ip);
  const token = jwt.sign({ sub: u.id }, SECRET, { expiresIn: '7d' });
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: PROD, maxAge: 7 * 864e5 });
  res.json({ me: pub(u) });
}

function logout(req, res) {
  res.clearCookie(COOKIE, { httpOnly: true, sameSite: 'lax', secure: PROD });
  res.json({ ok: true });
}

async function required(req, res, next) {
  try {
    const p = jwt.verify(req.cookies[COOKIE] || '', SECRET);
    const { rows } = await pool.query('select id, email, nom, role, actif from users where id = $1', [p.sub]);
    if (!rows[0] || !rows[0].actif) throw new Error('inactif');
    req.user = rows[0];
    next();
  } catch (e) {
    res.status(401).json({ error: 'Session expirée. Reconnectez-vous.' });
  }
}

const adminOnly = (req, res, next) => req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Réservé aux administrateurs.' });

module.exports = { login, logout, required, adminOnly, hash, newId, pub };
