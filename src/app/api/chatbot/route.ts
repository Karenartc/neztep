import { NextRequest, NextResponse } from "next/server";
import { auth, db } from "@/lib/firebaseAdmin";

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const institutionId = decoded.institutionId as string;

    const snap = await db
      .collection("institutions").doc(institutionId)
      .collection("faqChatbot")
      .where("isActive", "==", true)
      .get();

    const faqs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ faqs });
  } catch (error) {
    console.error("[chatbot GET]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const institutionId = decoded.institutionId as string;
    const { query } = await req.json();

    if (!query) return NextResponse.json({ error: "Query requerido." }, { status: 400 });

    const snap = await db
      .collection("institutions").doc(institutionId)
      .collection("faqChatbot")
      .where("isActive", "==", true)
      .get();

    const faqs = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Array<{
      id: string;
      question: string;
      answer: string;
      keywords?: string[];
    }>;

    const queryLower = query.toLowerCase();
    const matched = faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(queryLower) ||
        faq.answer.toLowerCase().includes(queryLower) ||
        (faq.keywords ?? []).some((k) => queryLower.includes(k.toLowerCase()))
    );

    if (matched.length > 0) {
      return NextResponse.json({ answer: matched[0].answer, source: matched[0].question });
    }

    return NextResponse.json({
      answer: "No encontré información sobre eso. Te recomiendo contactar directamente a la institución.",
      source: null,
    });
  } catch (error) {
    console.error("[chatbot POST]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
