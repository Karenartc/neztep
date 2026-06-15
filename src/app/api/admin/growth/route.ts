import { NextRequest, NextResponse } from "next/server";
import { auth, db } from "@/lib/firebaseAdmin";
import {
  buildGrowthSeries,
  mapAdminRecentUser,
} from "@/features/admin/lib/admin-analytics";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const role = decoded.role as string;

    if (role !== "admin" && role !== "superadmin") {
      return NextResponse.json({ error: "Sin permisos." }, { status: 403 });
    }

    const institutionId = decoded.institutionId as string;
    if (!institutionId) return NextResponse.json({ error: "Sin institución." }, { status: 401 });

    const institutionRef = db.collection("institutions").doc(institutionId);
    const usersSnap = await institutionRef.collection("users").where("role", "==", "student").get();

    const growth = buildGrowthSeries(
      usersSnap.docs.map((doc) => mapAdminRecentUser(doc.id, doc.data())),
    );

    return NextResponse.json({ growth });
  } catch (error) {
    console.error("[admin/growth GET]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
