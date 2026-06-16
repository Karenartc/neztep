import { NextRequest, NextResponse } from "next/server";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { auth, db } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";

function requireAdmin(role: string) {
  return role === "admin" || role === "superadmin";
}

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const role = decoded.role as string;
    if (!requireAdmin(role)) return NextResponse.json({ error: "Sin permisos." }, { status: 403 });

    const institutionId = decoded.institutionId as string;
    if (!institutionId) return NextResponse.json({ error: "Sin institución." }, { status: 401 });

    const snap = await db
      .collection("institutions").doc(institutionId)
      .collection("events")
      .orderBy("startDate", "desc")
      .get();

    const events = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title ?? "",
        description: data.description ?? "",
        location: data.location ?? "",
        startDate: data.startDate?.toDate?.()?.toISOString() ?? null,
        endDate: data.endDate?.toDate?.()?.toISOString() ?? null,
        status: data.status ?? "draft",
        isActive: data.isActive ?? true,
        createdAt: data.createdAt?.toDate?.()?.toISOString() ?? null,
        updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? null,
      };
    });

    return NextResponse.json({ events });
  } catch (error) {
    console.error("[admin/events GET]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const role = decoded.role as string;
    if (!requireAdmin(role)) return NextResponse.json({ error: "Sin permisos." }, { status: 403 });

    const institutionId = decoded.institutionId as string;
    if (!institutionId) return NextResponse.json({ error: "Sin institución." }, { status: 401 });

    const body = (await req.json()) as Record<string, unknown>;
    const { title, description, location, startDate, endDate, status } = body;

    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return NextResponse.json({ error: "El título es obligatorio." }, { status: 400 });
    }
    if (!location || typeof location !== "string" || location.trim().length === 0) {
      return NextResponse.json({ error: "La ubicación es obligatoria." }, { status: 400 });
    }
    if (!startDate || typeof startDate !== "string") {
      return NextResponse.json({ error: "La fecha es obligatoria." }, { status: 400 });
    }

    const parsedStart = new Date(startDate);
    if (Number.isNaN(parsedStart.getTime())) {
      return NextResponse.json({ error: "Fecha inválida." }, { status: 400 });
    }

    const now = FieldValue.serverTimestamp();
    const docRef = db
      .collection("institutions").doc(institutionId)
      .collection("events").doc();

    const docData: Record<string, unknown> = {
      title: (title as string).trim(),
      description: typeof description === "string" ? description.trim() : "",
      location: (location as string).trim(),
      startDate: Timestamp.fromDate(parsedStart),
      status: status === "draft" ? "draft" : "published",
      isActive: true,
      institutionId,
      createdAt: now,
      updatedAt: now,
    };

    if (typeof endDate === "string" && endDate.trim().length > 0) {
      const parsedEnd = new Date(endDate);
      if (!Number.isNaN(parsedEnd.getTime())) {
        docData.endDate = Timestamp.fromDate(parsedEnd);
      }
    }

    await docRef.set(docData);

    return NextResponse.json(
      {
        event: {
          id: docRef.id,
          title: docData.title,
          description: docData.description,
          location: docData.location,
          startDate: parsedStart.toISOString(),
          endDate: null,
          status: docData.status,
          isActive: true,
          createdAt: null,
          updatedAt: null,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[admin/events POST]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
