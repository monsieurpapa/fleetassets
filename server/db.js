const { Pool } = require('pg');

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL manquant : ajoutez une base PostgreSQL et sa variable.');
  process.exit(1);
}

const needSsl = /sslmode=require/.test(url) || process.env.PGSSL === 'true';
const pool = new Pool({ connectionString: url, ssl: needSsl ? { rejectUnauthorized: false } : false, max: 10 });

// Schéma : utilisateurs, enregistrements métier (JSONB par entité), journal d'audit en ajout seul.
async function migrate() {
  await pool.query(`
    create table if not exists users (
      id text primary key,
      email text not null unique,
      nom text not null,
      role text not null,
      password_hash text not null,
      actif boolean not null default true,
      created_at timestamptz not null default now()
    );
    create table if not exists records (
      entity text not null,
      id text not null,
      data jsonb not null,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now(),
      updated_by text,
      primary key (entity, id)
    );
    create index if not exists records_entity_created on records (entity, created_at desc);
    create unique index if not exists movements_ref_unique on records ((data->>'ref')) where entity = 'movements';
    create unique index if not exists assets_tag_unique on records ((data->>'tag')) where entity = 'assets';
    create table if not exists files (
      id text primary key,
      entity text not null,
      record_id text not null,
      nom text,
      mime text not null,
      size int not null,
      data bytea not null,
      created_at timestamptz not null default now(),
      created_by text,
      created_by_nom text
    );
    create index if not exists files_record on files (entity, record_id);
    alter table files add column if not exists kind text;
    create table if not exists audit (
      id bigserial primary key,
      t timestamptz not null default now(),
      user_id text,
      user_nom text,
      action text not null,
      entity text,
      label text
    );
  `);
}

async function tx(fn) {
  const c = await pool.connect();
  try {
    await c.query('begin');
    const r = await fn(c);
    await c.query('commit');
    return r;
  } catch (e) {
    await c.query('rollback').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

module.exports = { pool, migrate, tx };
