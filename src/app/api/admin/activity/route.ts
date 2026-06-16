import { NextRequest, NextResponse } from "next/server";
import { auth, db } from "@/lib/firebaseAdmin";
import type { AdminActivityItem } from "@/features/admin/types";

export const runtime = "nodejs";

function requireAdmin(role: string) {
  return role === "admin" || role === "superadmin";
}

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const role = decoded.role as string;
    if (!requireAdmin(role)) return NextResponse.json({ error: "Sin permisos." }, { status: 403 });

    const institutionId = decoded.institutionId as string;
    if (!institutionId) return NextResponse.json({ error: "Sin institución." }, { status: 401 });

    const institutionRef = db.collection("institutions").doc(institutionId);

    const [resourcesSnap, eventsSnap] = await Promise.all([
      institutionRef
        .collection("institutionalContent")
        .orderBy("updatedAt", "desc")
        .limit(5)
        .get(),
      institutionRef
        .collection("events")
        .orderBy("updatedAt", "desc")
        .limit(5)
        .get(),
    ]);

    const items: AdminActivityItem[] = [];

    for (const doc of resourcesSnap.docs) {
      const data = doc.data();
      const updatedAt = data.updatedAt?.toDate?.()?.toISOString() ?? null;
      const createdAt = data.createdAt?.toDate?.()?.toISOString() ?? null;
      if (!updatedAt) continue;

      const isCreated = createdAt && updatedAt === createdAt;
      items.push({
        id: `resource-${doc.id}`,
        type: isCreated ? "resource_created" : "resource_updated",
        title: data.title ?? "Sin título",
        timestamp: updatedAt,
      });
    }

    for (const doc of eventsSnap.docs) {
      const data = doc.data();
      const updatedAt = data.updatedAt?.toDate?.()?.toISOString() ?? null;
      const createdAt = data.createdAt?.toDate?.()?.toISOString() ?? null;
      if (!updatedAt) continue;

      const isCreated = createdAt && updatedAt === createdAt;
      items.push({
        id: `event-${doc.id}`,
        type: isCreated ? "event_created" : "event_updated",
        title: data.title ?? "Sin título",
        timestamp: updatedAt,
      });
    }

    items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return NextResponse.json({ activity: items.slice(0, 10) });
  } catch (error) {
    console.error("[admin/activity GET]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
