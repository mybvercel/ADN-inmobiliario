import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { modoBase } from "@/lib/db";

export const COOKIE = "adn_admin";
const DIAS = 14;

const huella = (t: string) => createHash("sha256").update(t).digest();
const firma = (vence: string) => createHmac("sha256", huella(`${process.env.ADMIN_KEY}:sesion`)).update(vence).digest("hex");

export const hayClave = () => Boolean(process.env.ADMIN_KEY);

export function claveCorrecta(intento: string) {
  return hayClave() && timingSafeEqual(huella(intento), huella(process.env.ADMIN_KEY!));
}

export function tokenValido(token?: string) {
  if (!hayClave() || !token) return false;
  const [vence, f] = token.split(".");
  if (!vence || !f || Number(vence) < Date.now()) return false;
  const a = Buffer.from(f), b = Buffer.from(firma(vence));
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function abrirSesion() {
  const vence = String(Date.now() + DIAS * 864e5);
  (await cookies()).set(COOKIE, `${vence}.${firma(vence)}`, {
    httpOnly: true, sameSite: "lax", secure: Boolean(process.env.VERCEL), path: "/", maxAge: DIAS * 86400,
  });
}

/**
 * Sin base en la nube (demo) el panel se abre sin clave. Con la base conectada los contactos son de gente real
 * y pide ADMIN_KEY. PANEL_CON_CLAVE manda sobre eso: 1 pide clave siempre, 0 lo deja abierto.
 */
export const panelAbierto = () => {
  const p = process.env.PANEL_CON_CLAVE;
  return p === "0" || (p !== "1" && modoBase() !== "nube");
};

/** Va al principio de cada página, acción y ruta del panel: el layout solo no alcanza para proteger los datos. */
export async function exigirAdmin() {
  await connection();
  if (panelAbierto()) return;
  if (!tokenValido((await cookies()).get(COOKIE)?.value)) redirect("/admin/login");
}
