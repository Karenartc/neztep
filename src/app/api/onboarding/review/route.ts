import { NextRequest, NextResponse } from "next/server";
import { auth, db } from "@/lib/firebaseAdmin";
import { FieldValue } from "firebase-admin/firestore";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const institutionId = decoded.institutionId as string;
    if (!institutionId) return NextResponse.json({ error: "Token sin institución." }, { status: 401 });
    const uid = decoded.uid;

    const body = (await req.json()) as { stepId?: string; contentId?: string };
    const stepId = body.stepId?.trim();
    const contentId = body.contentId?.trim();

    if (!stepId || !contentId) {
      return NextResponse.json({ error: "stepId y contentId son requeridos." }, { status: 400 });
    }

    const institutionRef = db.collection("institutions").doc(institutionId);

    // Verify step exists
    const stepDoc = await institutionRef.collection("onboardingSteps").doc(stepId).get();
    if (!stepDoc.exists) {
      return NextResponse.json({ error: "Paso no encontrado." }, { status: 404 });
    }

    // Find existing userProgress doc for this user+step
    const existingSnap = await institutionRef
      .collection("userProgress")
      .where("userId", "==", uid)
      .where("stepId", "==", stepId)
      .limit(1)
      .get();

    if (!existingSnap.empty) {
      const existingDoc = existingSnap.docs[0];
      // Only update if not already completed (completed status is final)
      if (existingDoc.data().status !== "completed") {
        await existingDoc.ref.update({
          reviewedContentIds: FieldValue.arrayUnion(contentId),
          updatedAt: FieldValue.serverTimestamp(),
        });
      }
    } else {
      // Create in_progress progress doc
      await institutionRef.collection("userProgress").add({
        userId: uid,
        institutionId,
        stepId,
        status: "in_progress",
        reviewedContentIds: [contentId],
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[onboarding/review POST]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
