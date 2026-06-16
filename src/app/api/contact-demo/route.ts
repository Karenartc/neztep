import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function esc(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { nombre, cargo, institucion, correo, telefono, mensaje } =
      body as Record<string, string>;

    if (!nombre?.trim() || !cargo?.trim() || !institucion?.trim() || !correo?.trim()) {
      return NextResponse.json(
        { error: "Campos obligatorios faltantes." },
        { status: 400 },
      );
    }

    if (!EMAIL_RE.test(correo)) {
      return NextResponse.json(
        { error: "Correo institucional inválido." },
        { status: 400 },
      );
    }

    const fecha = new Date().toLocaleString("es-CL", {
      timeZone: "America/Santiago",
      dateStyle: "full",
      timeStyle: "short",
    });

    const html = `
      <h2 style="margin-bottom:16px;font-family:sans-serif;">Nueva solicitud de demo — Neztep</h2>
      <table style="border-collapse:collapse;font-family:sans-serif;font-size:14px;width:100%;max-width:540px;">
        <tr><td style="padding:8px 12px;font-weight:600;background:#f4f4f5;width:160px;">Nombre</td><td style="padding:8px 12px;border-bottom:1px solid #e4e4e7;">${esc(nombre)}</td></tr>
        <tr><td style="padding:8px 12px;font-weight:600;background:#f4f4f5;">Cargo</td><td style="padding:8px 12px;border-bottom:1px solid #e4e4e7;">${esc(cargo)}</td></tr>
        <tr><td style="padding:8px 12px;font-weight:600;background:#f4f4f5;">Institución</td><td style="padding:8px 12px;border-bottom:1px solid #e4e4e7;">${esc(institucion)}</td></tr>
        <tr><td style="padding:8px 12px;font-weight:600;background:#f4f4f5;">Correo</td><td style="padding:8px 12px;border-bottom:1px solid #e4e4e7;">${esc(correo)}</td></tr>
        <tr><td style="padding:8px 12px;font-weight:600;background:#f4f4f5;">Teléfono</td><td style="padding:8px 12px;border-bottom:1px solid #e4e4e7;">${telefono ? esc(telefono) : "—"}</td></tr>
        <tr><td style="padding:8px 12px;font-weight:600;background:#f4f4f5;vertical-align:top;">Mensaje</td><td style="padding:8px 12px;border-bottom:1px solid #e4e4e7;">${mensaje ? esc(mensaje).replace(/\n/g, "<br>") : "—"}</td></tr>
        <tr><td style="padding:8px 12px;font-weight:600;background:#f4f4f5;">Fecha</td><td style="padding:8px 12px;">${esc(fecha)}</td></tr>
      </table>
    `;

    const resend = new Resend(process.env.RESEND_API_KEY);

    await resend.emails.send({
      from: "Neztep <onboarding@resend.dev>",
      to: "karenrc.rrss@gmail.com",
      replyTo: correo,
      subject: "Nueva solicitud de demo institucional - Neztep",
      html,
    });

    return NextResponse.json({ status: "ok" }, { status: 200 });
  } catch (error) {
    console.error("[contact-demo POST]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
