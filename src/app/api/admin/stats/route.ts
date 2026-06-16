import { NextRequest, NextResponse } from "next/server";
import { auth, db } from "@/lib/firebaseAdmin";
import { toMillis } from "@/features/admin/lib/admin-analytics";

export const runtime = "nodejs";

function getRangeStart(range: string): number | null {
  const now = Date.now();
  if (range === "7d") return now - 7 * 24 * 60 * 60 * 1000;
  if (range === "30d") return now - 30 * 24 * 60 * 60 * 1000;
  if (range === "90d") return now - 90 * 24 * 60 * 60 * 1000;
  return null;
}

interface UserProgressRecord {
  userId?: string;
  stepId?: string | null;
  status?: string | null;
  createdAt?: unknown;
  completedAt?: unknown;
}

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

    const range = req.nextUrl.searchParams.get("range") ?? "all";
    const rangeStart = getRangeStart(range);

    const institutionRef = db.collection("institutions").doc(institutionId);

    const [usersSnap, progressSnap, stepsSnap, faqsSnap, resourcesSnap, eventsSnap] =
      await Promise.all([
        institutionRef.collection("users").where("status", "==", "active").get(),
        institutionRef.collection("userProgress").where("status", "==", "completed").get(),
        institutionRef.collection("onboardingSteps").where("status", "==", "active").get(),
        institutionRef.collection("faqChatbot").where("isActive", "==", true).get(),
        institutionRef.collection("institutionalContent").where("isActive", "==", true).get(),
        institutionRef.collection("events").where("status", "==", "published").get(),
      ]);

    const allStudents = usersSnap.docs.filter((doc) => doc.data().role === "student");

    const activeStudents = rangeStart
      ? allStudents.filter((doc) => {
          const createdAt = toMillis(doc.data().createdAt);
          return createdAt >= rangeStart;
        })
      : allStudents;

    const filteredProgress = rangeStart
      ? progressSnap.docs.filter((doc) => {
          const completedAt = toMillis(doc.data().completedAt);
          return completedAt >= rangeStart;
        })
      : progressSnap.docs;

    const requiredActiveSteps = stepsSnap.docs.filter((doc) => doc.data().isRequired !== false);
    const requiredActiveStepIds = new Set(requiredActiveSteps.map((doc) => doc.id));

    const progressByUser = new Map<string, UserProgressRecord[]>();
    for (const doc of filteredProgress) {
      const progress = { id: doc.id, ...doc.data() } as UserProgressRecord & { id: string };
      const userId = typeof progress.userId === "string" ? progress.userId : null;
      if (!userId) continue;
      const existing = progressByUser.get(userId) ?? [];
      existing.push(progress);
      progressByUser.set(userId, existing);
    }

    const studentsWithCompletedOnboarding = allStudents.filter((studentDoc) => {
      const userProgress = progressByUser.get(studentDoc.id) ?? [];
      const completedRequiredStepIds = new Set(
        userProgress
          .filter(
            (progress) =>
              progress.status === "completed" &&
              typeof progress.stepId === "string" &&
              requiredActiveStepIds.has(progress.stepId),
          )
          .map((progress) => progress.stepId as string),
      );
      return completedRequiredStepIds.size === requiredActiveStepIds.size;
    }).length;

    return NextResponse.json({
      totalStudents: activeStudents.length,
      completedOnboardings: filteredProgress.length,
      totalSteps: stepsSnap.size,
      totalFaqs: faqsSnap.size,
      activeResources: resourcesSnap.size,
      activeEvents: eventsSnap.size,
      activationRate:
        allStudents.length > 0 && requiredActiveSteps.length > 0
          ? Math.round((studentsWithCompletedOnboarding / allStudents.length) * 100)
          : 0,
    });
  } catch (error) {
    console.error("[admin/stats GET]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
