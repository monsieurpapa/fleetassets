const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const { pool, migrate, tx } = require('./db');
const auth = require('./auth');
const { ENTITIES, PHOTO_ENTITIES, ROLES, ROLE_HELP, VALIDATORS, permsFor, can, check, fieldsAllowed } = require('./perms');
const { seedDemo, ensureDonors } = require('./seed');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const ah = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const fail = (status, message) => Object.assign(new Error(message), { status });

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));
app.use(cookieParser());
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'SAMEORIGIN' });
  next();
});

app.get('/healthz', ah(async (req, res) => {
  await pool.query('select 1');
  res.json({ ok: true });
}));

/* ---------- authentification ---------- */
app.post('/api/login', ah(auth.login));
app.post('/api/logout', auth.logout);
app.use('/api', ah(auth.required));

app.post('/api/password', ah(async (req, res) => {
  const { current, next } = req.body || {};
  if (!next || String(next).length < 8) throw fail(400, 'Le nouveau mot de passe doit faire au moins 8 caractères.');
  const { rows } = await pool.query('select password_hash from users where id = $1', [req.user.id]);
  const ok = await require('bcryptjs').compare(String(current || ''), rows[0].password_hash);
  if (!ok) throw fail(400, 'Mot de passe actuel incorrect.');
  await pool.query('update users set password_hash = $2 where id = $1', [req.user.id, await auth.hash(next)]);
  await pool.query('insert into audit (user_id, user_nom, action, entity, label) values ($1, $2, $3, $4, $5)', [req.user.id, req.user.nom, 'Mot de passe', 'Utilisateur', req.user.email]);
  res.json({ ok: true });
}));

/* ---------- données ---------- */
app.get('/api/bootstrap', ah(async (req, res) => {
  const { rows } = await pool.query('select entity, data from records order by created_at desc');
  const data = Object.fromEntries(ENTITIES.map(e => [e, []]));
  rows.forEach(r => { if (data[r.entity]) data[r.entity].push(r.data); });
  const a = await pool.query('select t, user_nom, action, entity, label from audit order by id desc limit 400');
  const f = await pool.query('select id, entity, record_id, nom, size, created_at, created_by, created_by_nom from files order by created_at');
  res.json({
    me: auth.pub(req.user),
    perms: permsFor(req.user.role),
    validators: VALIDATORS,
    roles: ROLES,
    roleHelp: ROLE_HELP,
    data,
    audit: a.rows.map(x => ({ t: x.t, u: x.user_nom, a: x.action, e: x.entity, l: x.label })),
    files: f.rows
  });
}));

// Numérotation unique côté serveur (MVT-0046, AST-0013…), quelle que soit la proposition du client.
async function uniqueCode(c, entity, field, prefix, wanted) {
  if (wanted && new RegExp(`^${prefix}\\d{4}$`).test(wanted)) {
    const ex = await c.query(`select 1 from records where entity = $1 and data->>'${field}' = $2`, [entity, wanted]);
    if (!ex.rowCount) return wanted;
  }
  const m = await c.query(
    `select coalesce(max((substring(data->>'${field}' from '\\d+$'))::int), 0) as n from records where entity = $1 and data->>'${field}' ~ $2`,
    [entity, `^${prefix}\\d+$`]
  );
  return prefix + String(m.rows[0].n + 1).padStart(4, '0');
}

// Un seul point d'écriture : le client envoie ce qui a changé ; tout passe ou rien ne passe.
app.post('/api/sync', ah(async (req, res) => {
  const { upserts = [], deletes = [], audit = [] } = req.body || {};
  const u = req.user;
  if (!Array.isArray(upserts) || !Array.isArray(deletes) || !Array.isArray(audit)) throw fail(400, 'Données envoyées illisibles. Rechargez la page puis recommencez.');

  const saved = await tx(async c => {
    const out = [];
    for (const item of upserts) {
      const e = item && item.e, r = item && item.r;
      if (!ENTITIES.includes(e) || !r || typeof r !== 'object' || typeof r.id !== 'string' || !r.id) throw fail(400, `Enregistrement refusé : type « ${String(e)} » inconnu ou identifiant manquant. Rechargez la page.`);
      const ex = await c.query('select data from records where entity = $1 and id = $2 for update', [e, r.id]);
      const before = ex.rows[0] ? ex.rows[0].data : null;
      const err = check(u.role, e, before, r);
      if (err) throw fail(403, err);

      let next = r;
      if (before) {
        const allowed = fieldsAllowed(u.role, e);
        if (allowed) {
          next = { ...before };
          allowed.forEach(f => { if (f in r) next[f] = r[f]; });
        }
        await c.query('update records set data = $3, updated_at = now(), updated_by = $4 where entity = $1 and id = $2', [e, r.id, next, u.id]);
      } else {
        if (e === 'movements') {
          next = { ...r, ref: await uniqueCode(c, 'movements', 'ref', 'MVT-', r.ref) };
          if (!VALIDATORS.includes(u.role)) next.statut = 'Demandé';
        }
        if (e === 'assets') next = { ...r, tag: await uniqueCode(c, 'assets', 'tag', 'AST-', r.tag) };
        await c.query('insert into records (entity, id, data, updated_by) values ($1, $2, $3, $4)', [e, r.id, next, u.id]);
      }
      out.push({ e, r: next });
    }
    for (const d of deletes) {
      if (!d || !ENTITIES.includes(d.e) || typeof d.id !== 'string') throw fail(400, 'Suppression refusée : élément inconnu. Rechargez la page.');
      const err = check(u.role, d.e, null, 'delete');
      if (err) throw fail(403, err);
      await c.query('delete from records where entity = $1 and id = $2', [d.e, d.id]);
    }
    for (const a of audit.slice(0, 100)) {
      await c.query('insert into audit (user_id, user_nom, action, entity, label) values ($1, $2, $3, $4, $5)',
        [u.id, u.nom, String(a.a || '').slice(0, 60), String(a.e || '').slice(0, 80), String(a.l || '').slice(0, 200)]);
    }
    return out;
  });
  res.json({ saved });
}));

/* ---------- photos (reçus de carburant, incidents) ---------- */
const MAX_PHOTO = 5 * 1024 * 1024;
app.post('/api/files', ah(async (req, res) => {
  const { entity, recordId, nom, mime, data } = req.body || {};
  if (!PHOTO_ENTITIES.includes(entity)) throw fail(400, 'Les photos ne sont acceptées que pour les pleins et les incidents.');
  if (!can(req.user.role, entity, 'c') && !can(req.user.role, entity, 'u')) throw fail(403, 'Votre rôle ne permet pas d’ajouter des photos ici.');
  if (typeof recordId !== 'string' || !recordId) throw fail(400, 'Photo refusée : enregistrement non précisé. Rechargez la page.');
  if (!/^image\/(jpeg|png|webp)$/.test(String(mime))) throw fail(400, 'Format refusé : envoyez une photo JPEG, PNG ou WebP.');
  const buf = Buffer.from(String(data || ''), 'base64');
  if (!buf.length) throw fail(400, 'Photo vide : choisissez à nouveau le fichier.');
  if (buf.length > MAX_PHOTO) throw fail(400, 'Photo trop lourde (5 Mo maximum) : reprenez-la en qualité normale.');
  const id = 'ph' + crypto.randomBytes(8).toString('hex');
  const name = String(nom || 'photo.jpg').slice(0, 120);
  await pool.query('insert into files (id, entity, record_id, nom, mime, size, data, created_by, created_by_nom) values ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
    [id, entity, recordId, name, mime, buf.length, buf, req.user.id, req.user.nom]);
  await pool.query('insert into audit (user_id, user_nom, action, entity, label) values ($1, $2, $3, $4, $5)', [req.user.id, req.user.nom, 'Photo ajoutée', entity === 'fuel' ? 'Plein' : 'Incident', name]);
  const { rows } = await pool.query('select id, entity, record_id, nom, size, created_at, created_by, created_by_nom from files where id = $1', [id]);
  res.json({ file: rows[0] });
}));

app.get('/api/files/:id', ah(async (req, res) => {
  const { rows } = await pool.query('select mime, data from files where id = $1', [req.params.id]);
  if (!rows[0]) throw fail(404, 'Photo introuvable : elle a peut-être été supprimée.');
  res.set('Cache-Control', 'private, max-age=86400').type(rows[0].mime).send(rows[0].data);
}));

app.delete('/api/files/:id', ah(async (req, res) => {
  const { rows } = await pool.query('select entity, nom, created_by from files where id = $1', [req.params.id]);
  const f = rows[0];
  if (!f) throw fail(404, 'Photo introuvable : elle a peut-être déjà été supprimée.');
  if (f.created_by !== req.user.id && !can(req.user.role, f.entity, 'd')) throw fail(403, 'Seule la personne qui a ajouté la photo ou la logistique peut la supprimer.');
  await pool.query('delete from files where id = $1', [req.params.id]);
  await pool.query('insert into audit (user_id, user_nom, action, entity, label) values ($1, $2, $3, $4, $5)', [req.user.id, req.user.nom, 'Photo supprimée', f.entity === 'fuel' ? 'Plein' : 'Incident', f.nom]);
  res.json({ ok: true });
}));

/* ---------- utilisateurs (administrateurs) ---------- */
app.get('/api/users', auth.adminOnly, ah(async (req, res) => {
  const { rows } = await pool.query('select id, email, nom, role, actif, created_at from users order by created_at');
  res.json({ users: rows });
}));

function userInput(b, creating) {
  const nom = String(b.nom || '').trim(), email = String(b.email || '').trim().toLowerCase(), role = String(b.role || '');
  if (creating && (!nom || !email)) throw fail(400, 'Nom et e-mail obligatoires.');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw fail(400, 'Adresse e-mail invalide.');
  if (role && !ROLES[role]) throw fail(400, 'Rôle inconnu.');
  if ((creating || b.password) && String(b.password || '').length < 8) throw fail(400, 'Le mot de passe doit faire au moins 8 caractères.');
  return { nom, email, role };
}

app.post('/api/users', auth.adminOnly, ah(async (req, res) => {
  const { nom, email, role } = userInput(req.body || {}, true);
  const ex = await pool.query('select 1 from users where lower(email) = $1', [email]);
  if (ex.rowCount) throw fail(400, 'Cette adresse e-mail est déjà utilisée.');
  const id = auth.newId();
  await pool.query('insert into users (id, email, nom, role, password_hash) values ($1, $2, $3, $4, $5)', [id, email, nom, role || 'lecture', await auth.hash(req.body.password)]);
  await pool.query('insert into audit (user_id, user_nom, action, entity, label) values ($1, $2, $3, $4, $5)', [req.user.id, req.user.nom, 'Création', 'Utilisateur', `${email} (${ROLES[role || 'lecture']})`]);
  res.json({ ok: true, id });
}));

app.patch('/api/users/:id', auth.adminOnly, ah(async (req, res) => {
  const b = req.body || {};
  const { nom, email, role } = userInput(b, false);
  const id = req.params.id;
  if (id === req.user.id && (b.actif === false || (role && role !== 'admin'))) throw fail(400, 'Vous ne pouvez pas retirer vos propres droits d’administrateur.');
  if (email) {
    const ex = await pool.query('select 1 from users where lower(email) = $1 and id <> $2', [email, id]);
    if (ex.rowCount) throw fail(400, 'Cette adresse e-mail est déjà utilisée.');
  }
  const cur = await pool.query('select * from users where id = $1', [id]);
  if (!cur.rowCount) throw fail(404, 'Utilisateur introuvable.');
  const u = cur.rows[0];
  await pool.query('update users set nom = $2, email = $3, role = $4, actif = $5, password_hash = $6 where id = $1', [
    id, nom || u.nom, email || u.email, role || u.role, typeof b.actif === 'boolean' ? b.actif : u.actif,
    b.password ? await auth.hash(b.password) : u.password_hash
  ]);
  await pool.query('insert into audit (user_id, user_nom, action, entity, label) values ($1, $2, $3, $4, $5)', [req.user.id, req.user.nom, b.password ? 'Réinitialisation' : 'Modification', 'Utilisateur', email || u.email]);
  res.json({ ok: true });
}));

app.post('/api/admin/reset-demo', auth.adminOnly, ah(async (req, res) => {
  await tx(async c => {
    await c.query('delete from records');
    await c.query('delete from files');
    await seedDemo(c);
    await c.query('insert into audit (user_id, user_nom, action, entity, label) values ($1, $2, $3, $4, $5)', [req.user.id, req.user.nom, 'Réinitialisation', 'Données', 'Jeu d’exemple rechargé']);
  });
  res.json({ ok: true });
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'Route inconnue.' }));

/* ---------- application web ---------- */
app.use(express.static(path.join(__dirname, '..', 'public'), { maxAge: '5m', index: 'index.html' }));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'index.html')));

app.use((err, req, res, next) => {
  if (err.status) return res.status(err.status).json({ error: err.message });
  if (err.code === '23505') return res.status(409).json({ error: 'Conflit d’enregistrement, réessayez.' });
  console.error(err);
  res.status(500).json({ error: 'L’enregistrement a échoué sur le serveur ; vos modifications n’ont pas été conservées. Réessayez.' });
});

/* ---------- démarrage ---------- */
async function ensureUsers() {
  const { rows } = await pool.query('select count(*)::int as n from users');
  if (!rows[0].n) {
    const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase(), pw = process.env.ADMIN_PASSWORD || '';
    if (email && pw.length >= 8) {
      await pool.query('insert into users (id, email, nom, role, password_hash) values ($1, $2, $3, $4, $5)', [auth.newId(), email, process.env.ADMIN_NAME || 'Administrateur', 'admin', await auth.hash(pw)]);
      console.log(`Compte administrateur créé : ${email}`);
    } else {
      console.warn('Aucun utilisateur : définissez ADMIN_EMAIL et ADMIN_PASSWORD (8 caractères minimum) puis redémarrez.');
    }
  }
  // Comptes de démonstration, un par rôle, si DEMO_PASSWORD est défini.
  const demo = process.env.DEMO_PASSWORD || '';
  if (demo.length >= 8) {
    const h = await auth.hash(demo);
    for (const role of Object.keys(ROLES).filter(r => r !== 'admin')) {
      await pool.query('insert into users (id, email, nom, role, password_hash) values ($1, $2, $3, $4, $5) on conflict (email) do nothing',
        [auth.newId(), `${role}@demo.local`, `Démo ${ROLES[role]}`, role, h]);
    }
  }
}

async function start() {
  await migrate();
  const { rows } = await pool.query('select count(*)::int as n from records');
  if (!rows[0].n && process.env.SEED_DEMO !== 'false') {
    await tx(c => seedDemo(c));
    console.log('Jeu de données d’exemple chargé.');
  }
  if (await tx(c => ensureDonors(c))) console.log('Règles des bailleurs chargées.');
  await ensureUsers();
  app.listen(PORT, () => console.log(`Parc & Actifs à l’écoute sur le port ${PORT}`));
}

start().catch(e => { console.error(e); process.exit(1); });
