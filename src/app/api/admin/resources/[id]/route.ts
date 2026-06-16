import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { auth, db } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";

function requireAdmin(role: string) {
  return role === "admin" || role === "superadmin";
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const role = decoded.role as string;
    if (!requireAdmin(role)) return NextResponse.json({ error: "Sin permisos." }, { status: 403 });

    const institutionId = decoded.institutionId as string;
    if (!institutionId) return NextResponse.json({ error: "Sin institución." }, { status: 401 });

    const { id } = await params;
    if (!id) return NextResponse.json({ error: "ID requerido." }, { status: 400 });

    const body = (await req.json()) as Record<string, unknown>;
    const { title, description, category, isActive, contentType, url } = body;

    const updates: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };

    if (typeof title === "string" && title.trim().length > 0) updates.title = title.trim();
    if (typeof description === "string" && description.trim().length > 0)
      updates.description = description.trim();
    if (typeof category === "string") updates.category = category;
    if (typeof isActive === "boolean") updates.isActive = isActive;
    if (typeof contentType === "string") updates.contentType = contentType.trim();
    if (typeof url === "string") updates.url = url.trim();

    const docRef = db
      .collection("institutions").doc(institutionId)
      .collection("institutionalContent").doc(id);

    const existing = await docRef.get();
    if (!existing.exists) {
      return NextResponse.json({ error: "Recurso no encontrado." }, { status: 404 });
    }

    await docRef.update(updates);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/resources/[id] PATCH]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
