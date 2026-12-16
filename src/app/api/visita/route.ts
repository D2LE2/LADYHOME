import { NextResponse } from "next/server";
import { appendFile } from "node:fs/promises";
import path from "node:path";
import { bySlug } from "@/lib/properties";

const csv = (v: string) => `"${v.replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;

/**
 * Solicitud de visita. Cada solicitud se guarda en `solicitudes-visita.csv` (carpeta web/),
 * que se abre con Excel. Próximo paso: avisar al dueño por email o WhatsApp (Resend, Twilio…).
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const s = (k: string, max = 200) => (typeof body?.[k] === "string" ? (body[k] as string).trim().slice(0, max) : "");
  const v = { name: s("name"), phone: s("phone", 40), email: s("email"), home: s("home"), moveIn: s("moveIn", 20), message: s("message", 800), lang: s("lang", 2) };
  if (v.name.length < 2 || v.phone.replace(/\D/g, "").length < 7) {
    return NextResponse.json({ ok: false }, { status: 422 });
  }
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) return NextResponse.json({ ok: false }, { status: 422 });
  const home = v.home ? bySlug(v.home)?.name.es ?? v.home : "Cualquiera";
  const at = new Date().toLocaleString("es-US", { timeZone: "America/New_York" });
  console.info("[visita]", JSON.stringify({ ...v, home, at }));
  try {
    const file = path.join(process.cwd(), "solicitudes-visita.csv");
    const row = [at, v.name, v.phone, v.email, home, v.moveIn, v.message].map(csv).join(",") + "\n";
    await appendFile(file, row, { flag: "a" }).catch(async () => {});
    // encabezado la primera vez
    const { readFile, writeFile } = await import("node:fs/promises");
    const txt = await readFile(file, "utf8");
    if (!txt.replace(/^\ufeff/, "").startsWith('"Fecha"')) await writeFile(file, '\ufeff"Fecha","Nombre","Teléfono","Email","Hogar","Mudanza","Mensaje"\n' + txt);
  } catch (e) {
    console.error("[visita] no se pudo guardar", e);
  }
  return NextResponse.json({ ok: true });
}
