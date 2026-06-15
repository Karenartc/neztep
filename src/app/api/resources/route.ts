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
      .collection("institutionalContent")
      .where("isActive", "==", true)
      .get();

    const resources = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ resources });
  } catch (error) {
    console.error("[resources GET]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
