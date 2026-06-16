import { NextRequest, NextResponse } from "next/server";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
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
    const { title, description, location, startDate, endDate, status, isActive } = body;

    const updates: Record<string, unknown> = { updatedAt: FieldValue.serverTimestamp() };

    if (typeof title === "string" && title.trim().length > 0) updates.title = title.trim();
    if (typeof description === "string") updates.description = description.trim();
    if (typeof location === "string" && location.trim().length > 0)
      updates.location = location.trim();
    if (status === "published" || status === "draft") updates.status = status;
    if (typeof isActive === "boolean") updates.isActive = isActive;

    if (typeof startDate === "string" && startDate.trim().length > 0) {
      const parsed = new Date(startDate);
      if (!Number.isNaN(parsed.getTime())) {
        updates.startDate = Timestamp.fromDate(parsed);
      }
    }

    if (typeof endDate === "string") {
      if (endDate.trim().length === 0) {
        updates.endDate = null;
      } else {
        const parsed = new Date(endDate);
        if (!Number.isNaN(parsed.getTime())) {
          updates.endDate = Timestamp.fromDate(parsed);
        }
      }
    }

    const docRef = db
      .collection("institutions").doc(institutionId)
      .collection("events").doc(id);

    const existing = await docRef.get();
    if (!existing.exists) {
      return NextResponse.json({ error: "Evento no encontrado." }, { status: 404 });
    }

    await docRef.update(updates);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/events/[id] PATCH]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
