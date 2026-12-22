import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";

// Base de datos local del prototipo (SQLite nativo de Node 22+, sin dependencias).
// Para producción: reemplazar por Postgres (Supabase/Neon) manteniendo la misma tabla.

export type LeadTipo = "diagnostico" | "reunion" | "recurso" | "autodiagnostico" | "newsletter";

export type Lead = {
  tipo: LeadTipo;
  nombre?: string;
  inmobiliaria?: string;
  /** Vacío cuando el contacto deja solo WhatsApp (diagnóstico). */
  email: string;
  whatsapp?: string;
  rol?: string;
  ciudad?: string;
  equipo?: string;
  desafio?: string;
  recurso?: string;
  puntaje?: number;
  origen?: string;
};

let db: DatabaseSync | null = null;

function getDb() {
  if (db) return db;
  const dir = path.join(process.cwd(), "data");
  mkdirSync(dir, { recursive: true });
  db = new DatabaseSync(path.join(dir, "adn.db"));
  db.exec(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      creado TEXT NOT NULL DEFAULT (datetime('now')),
      tipo TEXT NOT NULL,
      nombre TEXT, email TEXT NOT NULL, whatsapp TEXT,
      rol TEXT, ciudad TEXT, equipo TEXT, desafio TEXT,
      recurso TEXT, puntaje INTEGER, origen TEXT
    );
    CREATE INDEX IF NOT EXISTS leads_email ON leads(email);
  `);
  // Columnas agregadas después de crear la tabla.
  const cols = (db.prepare("PRAGMA table_info(leads)").all() as { name: string }[]).map((c) => c.name);
  if (!cols.includes("inmobiliaria")) db.exec("ALTER TABLE leads ADD COLUMN inmobiliaria TEXT");
  return db;
}

export function guardarLead(l: Lead) {
  const stmt = getDb().prepare(
    `INSERT INTO leads (tipo, nombre, inmobiliaria, email, whatsapp, rol, ciudad, equipo, desafio, recurso, puntaje, origen)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const r = stmt.run(
    l.tipo, l.nombre ?? null, l.inmobiliaria ?? null, l.email, l.whatsapp ?? null, l.rol ?? null, l.ciudad ?? null,
    l.equipo ?? null, l.desafio ?? null, l.recurso ?? null, l.puntaje ?? null, l.origen ?? null,
  );
  return Number(r.lastInsertRowid);
}

export function listarLeads(limit = 500) {
  return getDb()
    .prepare(`SELECT * FROM leads ORDER BY id DESC LIMIT ?`)
    .all(limit) as (Lead & { id: number; creado: string })[];
}
