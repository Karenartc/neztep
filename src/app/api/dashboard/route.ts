import { NextRequest, NextResponse } from "next/server";
import { auth, db } from "@/lib/firebaseAdmin";
import { countCompletedOnboardingSteps } from "@/lib/onboarding-progress";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const institutionId = decoded.institutionId as string;
    const uid = decoded.uid;

    if (!institutionId) return NextResponse.json({ error: "Sin institución." }, { status: 401 });

    const institutionRef = db.collection("institutions").doc(institutionId);

    const [userDoc, stepsSnap, progressSnap] = await Promise.all([
      institutionRef.collection("users").doc(uid).get(),
      institutionRef.collection("onboardingSteps").where("status", "==", "active").get(),
      institutionRef.collection("userProgress").where("userId", "==", uid).get(),
    ]);

    const userData = userDoc.data();
    const totalSteps = stepsSnap.size;
    const completedSteps = countCompletedOnboardingSteps(
      progressSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
    );
    const progressPercent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

    return NextResponse.json({
      fullName: userData?.fullName ?? null,
      career: userData?.career ?? null,
      campus: userData?.campus ?? null,
      firstLogin: userData?.firstLogin ?? false,
      progress: {
        total: totalSteps,
        completed: completedSteps,
        percent: progressPercent,
      },
    });
  } catch (error) {
    console.error("[dashboard GET]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
