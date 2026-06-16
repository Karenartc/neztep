import { NextRequest, NextResponse } from "next/server";
import { auth, db } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const institutionId = decoded.institutionId as string;

    if (!institutionId) return NextResponse.json({ error: "Sin institución." }, { status: 401 });

    const snap = await db
      .collection("institutions").doc(institutionId)
      .collection("events")
      .where("status", "==", "published")
      .orderBy("startDate", "asc")
      .get();

    const events = snap.docs
      .filter((d) => d.data().isActive !== false)
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: data.title ?? "",
          description: data.description ?? "",
          location: data.location ?? "",
          status: data.status ?? "published",
          institutionId: data.institutionId ?? "",
          startDate: data.startDate?.toDate?.()?.toISOString() ?? null,
          endDate: data.endDate?.toDate?.()?.toISOString() ?? null,
        };
      });

    return NextResponse.json({ events });
  } catch (error) {
    console.error("[events GET]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
