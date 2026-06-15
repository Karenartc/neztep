import { NextRequest, NextResponse } from "next/server";
import { auth, db } from "@/lib/firebaseAdmin";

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

    const [usersSnap, progressSnap, stepsSnap, faqsSnap] = await Promise.all([
      institutionRef.collection("users").where("status", "==", "active").get(),
      institutionRef.collection("userProgress").where("status", "==", "completed").get(),
      institutionRef.collection("onboardingSteps").where("status", "==", "active").get(),
      institutionRef.collection("faqChatbot").where("isActive", "==", true).get(),
    ]);

    return NextResponse.json({
      totalStudents: usersSnap.size,
      completedOnboardings: progressSnap.size,
      totalSteps: stepsSnap.size,
      totalFaqs: faqsSnap.size,
      activationRate:
        usersSnap.size > 0
          ? Math.round((progressSnap.size / usersSnap.size) * 100)
          : 0,
    });
  } catch (error) {
    console.error("[admin/stats GET]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
