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

    // Build reviewedContentIds per stepId from userProgress
    const reviewedMap = new Map<string, string[]>();
    for (const doc of progressSnap.docs) {
      const data = doc.data() as { stepId?: string; reviewedContentIds?: string[] };
      if (data.stepId && Array.isArray(data.reviewedContentIds)) {
        const existing = reviewedMap.get(data.stepId) ?? [];
        // Merge arrays in case of multiple docs per step (deduplication via Set)
        const merged = Array.from(new Set([...existing, ...data.reviewedContentIds]));
        reviewedMap.set(data.stepId, merged);
      }
    }

    const steps = stepsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        userStatus: progressMap.get(d.id) ?? "pending",
        reviewedContentIds: reviewedMap.get(d.id) ?? [],
      };
    });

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

    // Check for existing progress
    const existingProgressSnap = await institutionRef
      .collection("userProgress")
      .where("userId", "==", uid)
      .where("stepId", "==", stepId)
      .limit(1)
      .get();

    if (!existingProgressSnap.empty) {
      const existingDoc = existingProgressSnap.docs[0];
      const existingStatus = existingDoc.data().status as string;

      if (existingStatus === "completed") {
        return NextResponse.json({ ok: true });
      }

      // Update in_progress doc to completed
      await existingDoc.ref.update({
        status: "completed",
        completedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      return NextResponse.json({ ok: true });
    }

    await institutionRef.collection("userProgress").add({
      userId: uid,
      institutionId,
      stepId,
      status: "completed",
      reviewedContentIds: [],
      completedAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[onboarding POST]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
