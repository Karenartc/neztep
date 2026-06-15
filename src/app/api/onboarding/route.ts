import { NextRequest, NextResponse } from "next/server";
import { auth, db } from "@/lib/firebaseAdmin";
import { FieldValue } from "firebase-admin/firestore";
import { buildOnboardingStatusMap, countCompletedOnboardingSteps } from "@/lib/onboarding-progress";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const institutionId = decoded.institutionId as string;
    if (!institutionId) return NextResponse.json({ error: "Token sin institución." }, { status: 401 });
    const uid = decoded.uid;

    const institutionRef = db.collection("institutions").doc(institutionId);

    const [stepsSnap, progressSnap] = await Promise.all([
      institutionRef.collection("onboardingSteps")
        .where("status", "==", "active")
        .orderBy("order")
        .get(),
      institutionRef.collection("userProgress")
        .where("userId", "==", uid)
        .get(),
    ]);

    const progressMap = buildOnboardingStatusMap(
      progressSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
    );

    const steps = stepsSnap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      userStatus: progressMap.get(d.id) ?? "pending",
    }));

    return NextResponse.json({
      steps,
      progress: {
        total: steps.length,
        completed: countCompletedOnboardingSteps(
          progressSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
        ),
      },
    });
  } catch (error) {
    console.error("[onboarding GET]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const institutionId = decoded.institutionId as string;
    if (!institutionId) return NextResponse.json({ error: "Token sin institución." }, { status: 401 });
    const uid = decoded.uid;
    const body = (await req.json()) as { stepId?: string };
    const stepId = body.stepId?.trim();

    if (!stepId) return NextResponse.json({ error: "stepId requerido." }, { status: 400 });

    const institutionRef = db.collection("institutions").doc(institutionId);

    // Verify that the step exists
    const stepDoc = await institutionRef.collection("onboardingSteps").doc(stepId).get();
    if (!stepDoc.exists) {
      return NextResponse.json({ error: "Paso no encontrado." }, { status: 404 });
    }

    // Check for existing progress to avoid duplicates
    const existingProgress = await institutionRef
      .collection("userProgress")
      .where("userId", "==", uid)
      .where("stepId", "==", stepId)
      .limit(1)
      .get();

    if (!existingProgress.empty) {
      // Already completed, return ok
      return NextResponse.json({ ok: true });
    }

    await institutionRef.collection("userProgress").add({
      userId: uid,
      institutionId,
      stepId,
      status: "completed",
      completedAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[onboarding POST]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
