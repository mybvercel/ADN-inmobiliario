import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";

/**
 * Base de datos, con la misma consulta SQL en tres modos:
 *  - nube:     TURSO_DATABASE_URL + TURSO_AUTH_TOKEN (SQLite en la nube). Es el modo para producción.
 *  - local:    archivo data/adn.db con el SQLite de Node (sin dependencias).
 *  - temporal: en Vercel sin base en la nube, un archivo en /tmp que Vercel borra cuando quiere. Solo para la demo.
 */
export type Valor = string | number | null;
export type Modo = "nube" | "local" | "temporal";

/** La integración de Vercel puede anteponer un prefijo al nombre (STORAGE_TURSO_DATABASE_URL, por ejemplo). */
const variable = (nombre: string) => process.env[nombre] || Object.entries(process.env).find(([k, v]) => k.endsWith(`_${nombre}`) && v)?.[1];

export function modoBase(): Modo {
  if (variable("TURSO_DATABASE_URL")) return "nube";
  return process.env.VERCEL ? "temporal" : "local";
}

const TABLAS = [
  `CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    creado TEXT NOT NULL DEFAULT (datetime('now')),
    tipo TEXT NOT NULL,
    nombre TEXT, email TEXT NOT NULL, whatsapp TEXT,
    rol TEXT, ciudad TEXT, equipo TEXT, desafio TEXT,
    recurso TEXT, puntaje INTEGER, origen TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS leads_email ON leads(email)`,
  `CREATE TABLE IF NOT EXISTS eventos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    creado TEXT NOT NULL DEFAULT (datetime('now')),
    dia TEXT NOT NULL,
    visitante TEXT NOT NULL, sesion TEXT NOT NULL,
    tipo TEXT NOT NULL, ruta TEXT NOT NULL,
    dispositivo TEXT, fuente TEXT, lugar TEXT,
    nombre TEXT, detalle TEXT, zona TEXT, x REAL, y REAL, valor REAL
  )`,
  `CREATE INDEX IF NOT EXISTS eventos_dia ON eventos(dia, tipo)`,
  `CREATE TABLE IF NOT EXISTS textos (clave TEXT PRIMARY KEY, valor TEXT NOT NULL, actualizado TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE TABLE IF NOT EXISTS textos_historial (
    id INTEGER PRIMARY KEY AUTOINCREMENT, creado TEXT NOT NULL DEFAULT (datetime('now')),
    clave TEXT NOT NULL, antes TEXT NOT NULL, despues TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS recursos (
    slug TEXT PRIMARY KEY, estado TEXT NOT NULL, datos TEXT NOT NULL,
    creado TEXT NOT NULL DEFAULT (datetime('now')), actualizado TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
];
/** Columnas agregadas después de crear la tabla de contactos. */
const COLUMNAS_LEADS: [string, string][] = [
  ["inmobiliaria", "TEXT"],
  ["estado", "TEXT NOT NULL DEFAULT 'nuevo'"],
  ["notas", "TEXT"],
  ["turno", "TEXT"],
];

type Resultado = { filas: Record<string, Valor>[]; id: number };

/* ---------------- Modo nube: API HTTP de Turso, sin dependencias ---------------- */
async function enNube(sql: string, args: Valor[]): Promise<Resultado> {
  const base = variable("TURSO_DATABASE_URL")!.replace(/^libsql:/, "https:").replace(/\/$/, "");
  const res = await fetch(`${base}/v2/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${variable("TURSO_AUTH_TOKEN") ?? ""}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      requests: [
        {
          type: "execute",
          stmt: {
            sql,
            args: args.map((v) =>
              v === null ? { type: "null" } : typeof v === "string" ? { type: "text", value: v } : Number.isInteger(v) ? { type: "integer", value: String(v) } : { type: "float", value: v },
            ),
          },
        },
        { type: "close" },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Base en la nube: respuesta ${res.status}`);
  type Celda = { type: string; value?: string | number };
  const json = (await res.json()) as {
    results: { type: string; error?: { message: string }; response?: { result?: { cols: { name: string }[]; rows: Celda[][]; last_insert_rowid: string | null } } }[];
  };
  const r = json.results[0];
  if (r.type === "error") throw new Error(`Base en la nube: ${r.error?.message}`);
  const datos = r.response!.result!;
  const valor = (c: Celda): Valor => (c.type === "null" ? null : c.type === "integer" || c.type === "float" ? Number(c.value) : String(c.value));
  return {
    filas: datos.rows.map((f) => Object.fromEntries(f.map((c, i) => [datos.cols[i].name, valor(c)]))),
    id: Number(datos.last_insert_rowid ?? 0),
  };
}

/* ---------------- Modo local y temporal: SQLite de Node ---------------- */
let archivo: DatabaseSync | null = null;

async function enArchivo(sql: string, args: Valor[]): Promise<Resultado> {
  if (!archivo) {
    const { DatabaseSync } = await import("node:sqlite");
    const dir = process.env.DATA_DIR || (modoBase() === "temporal" ? "/tmp/adn" : path.join(process.cwd(), "data"));
    mkdirSync(/* turbopackIgnore: true */ dir, { recursive: true });
    archivo = new DatabaseSync(path.join(/* turbopackIgnore: true */ dir, "adn.db"));
    archivo.exec("PRAGMA busy_timeout = 4000");
  }
  const st = archivo.prepare(sql);
  if (/^\s*(select|pragma|with)/i.test(sql)) return { filas: st.all(...args).map((f) => ({ ...f })) as Record<string, Valor>[], id: 0 };
  return { filas: [], id: Number(st.run(...args).lastInsertRowid) };
}

const ejecutar = (sql: string, args: Valor[]) => (modoBase() === "nube" ? enNube(sql, args) : enArchivo(sql, args));

let lista: Promise<void> | null = null;
function preparar() {
  lista ??= (async () => {
    for (const t of TABLAS) await ejecutar(t, []);
    const hay = new Set((await ejecutar("PRAGMA table_info(leads)", [])).filas.map((c) => c.name));
    for (const [col, tipo] of COLUMNAS_LEADS) {
      if (hay.has(col)) continue;
      // Otro proceso pudo agregarla en el medio: en ese caso ya está.
      await ejecutar(`ALTER TABLE leads ADD COLUMN ${col} ${tipo}`, []).catch((e: Error) => {
        if (!/duplicate column/i.test(e.message)) throw e;
      });
    }
  })().catch((e) => {
    lista = null;
    throw e;
  });
  return lista;
}

export async function leer<T = Record<string, Valor>>(sql: string, args: Valor[] = []): Promise<T[]> {
  await preparar();
  return (await ejecutar(sql, args)).filas as T[];
}

export async function escribir(sql: string, args: Valor[] = []): Promise<number> {
  await preparar();
  return (await ejecutar(sql, args)).id;
}

/* ---------------- Contactos ---------------- */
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
  /** Fecha y hora pedidas para la reunión, hora de Argentina: 2027-01-05T10:00 */
  turno?: string;
};

export function guardarLead(l: Lead) {
  return escribir(
    `INSERT INTO leads (tipo, nombre, inmobiliaria, email, whatsapp, rol, ciudad, equipo, desafio, recurso, puntaje, origen, turno)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      l.tipo, l.nombre ?? null, l.inmobiliaria ?? null, l.email, l.whatsapp ?? null, l.rol ?? null, l.ciudad ?? null,
      l.equipo ?? null, l.desafio ?? null, l.recurso ?? null, l.puntaje ?? null, l.origen ?? null, l.turno ?? null,
    ],
  );
}
