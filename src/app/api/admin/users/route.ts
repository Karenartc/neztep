import { NextRequest, NextResponse } from "next/server";
import { auth, db } from "@/lib/firebaseAdmin";
import {
  mapAdminRecentUser,
  sortUsersByCreatedAtDesc,
} from "@/features/admin/lib/admin-analytics";

export const runtime = "nodejs";

const RECENT_USERS_LIMIT = 5;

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
    const usersSnap = await institutionRef.collection("users").get();

    const users = sortUsersByCreatedAtDesc(
      usersSnap.docs
        .filter((doc) => doc.data().role === "student")
        .map((doc) => mapAdminRecentUser(doc.id, doc.data())),
    ).slice(0, RECENT_USERS_LIMIT);

    return NextResponse.json({ users });
  } catch (error) {
    console.error("[admin/users GET]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
