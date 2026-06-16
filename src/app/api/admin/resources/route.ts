import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { auth, db } from "@/lib/firebaseAdmin";
import type { AdminResourceCategory } from "@/features/admin/types";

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
      .collection("institutionalContent")
      .orderBy("updatedAt", "desc")
      .get();

    const resources = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title ?? "",
        description: data.description ?? "",
        category: data.category ?? "digital",
        slug: data.slug ?? d.id,
        isActive: data.isActive ?? true,
        contentType: data.contentType ?? "",
        url: data.url ?? "",
        createdAt: data.createdAt?.toDate?.()?.toISOString() ?? null,
        updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? null,
      };
    });

    return NextResponse.json({ resources });
  } catch (error) {
    console.error("[admin/resources GET]", error);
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
    const { title, description, category, slug, isActive, contentType, url } = body;

    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return NextResponse.json({ error: "El título es obligatorio." }, { status: 400 });
    }
    if (!slug || typeof slug !== "string" || slug.trim().length === 0) {
      return NextResponse.json({ error: "El slug es obligatorio." }, { status: 400 });
    }
    if (!description || typeof description !== "string" || description.trim().length === 0) {
      return NextResponse.json({ error: "La descripción es obligatoria." }, { status: 400 });
    }

    const institutionRef = db.collection("institutions").doc(institutionId);

    // Slug uniqueness check
    const slugCheck = await institutionRef
      .collection("institutionalContent")
      .where("slug", "==", (slug as string).trim())
      .limit(1)
      .get();

    if (!slugCheck.empty) {
      return NextResponse.json({ error: "El slug ya está en uso." }, { status: 409 });
    }

    const now = FieldValue.serverTimestamp();
    const docRef = institutionRef.collection("institutionalContent").doc();

    await docRef.set({
      title: (title as string).trim(),
      description: (description as string).trim(),
      category: (category as AdminResourceCategory) ?? "digital",
      slug: (slug as string).trim(),
      isActive: isActive !== false,
      contentType: typeof contentType === "string" ? contentType.trim() : "",
      url: typeof url === "string" ? url.trim() : "",
      institutionId,
      createdAt: now,
      updatedAt: now,
    });

    const created = await docRef.get();
    const data = created.data()!;

    return NextResponse.json(
      {
        resource: {
          id: created.id,
          title: data.title,
          description: data.description,
          category: data.category,
          slug: data.slug,
          isActive: data.isActive,
          contentType: data.contentType,
          url: data.url,
          createdAt: null,
          updatedAt: null,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[admin/resources POST]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
