import { NextRequest, NextResponse } from "next/server";
import { auth, db } from "@/lib/firebaseAdmin";

export const runtime = "nodejs";

const FALLBACK_SUPPORT_EMAIL = "soporte.estudiantil@demo.neztep.cl";
const STRONG_MATCH_THRESHOLD = 3;
const STOPWORDS = new Set([
  "de", "la", "el", "los", "las", "un", "una", "que", "para", "por", "con", "y", "o",
]);

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^\w\s]/g, " ");
}

function tokenize(text: string): string[] {
  return normalize(text)
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

interface Faq {
  id: string;
  question: string;
  answer: string;
  category?: string;
  keywords?: string[];
}

function scoreFaq(faq: Faq, queryTokens: string[]): number {
  if (queryTokens.length === 0) return 0;
  let s = 0;
  const kwNorm = (faq.keywords ?? []).map((k) => normalize(k));
  const qTokens = tokenize(faq.question);
  const aTokens = tokenize(faq.answer);
  const catNorm = normalize(faq.category ?? "");

  for (const token of queryTokens) {
    if (kwNorm.some((k) => k.includes(token) || token.includes(k))) s += 3;
    if (qTokens.includes(token)) s += 2;
    if (catNorm.includes(token)) s += 2;
    if (aTokens.includes(token)) s += 1;
  }
  return s;
}

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("__session")?.value;
    if (!sessionCookie) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const institutionId = decoded.institutionId as string;
    if (!institutionId) return NextResponse.json({ error: "Sin institución." }, { status: 401 });

    const instRef = db.collection("institutions").doc(institutionId);
    const [faqSnap, instSnap] = await Promise.all([
      instRef.collection("faqChatbot").where("isActive", "==", true).get(),
      instRef.get(),
    ]);

    const faqs = faqSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const supportEmail =
      (instSnap.data()?.supportEmail as string | undefined) ?? FALLBACK_SUPPORT_EMAIL;

    return NextResponse.json({ faqs, supportEmail });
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
    if (!institutionId) return NextResponse.json({ error: "Sin institución." }, { status: 401 });

    const { query } = (await req.json()) as { query?: string };
    if (!query) return NextResponse.json({ error: "Query requerido." }, { status: 400 });

    const instRef = db.collection("institutions").doc(institutionId);
    const [faqSnap, instSnap] = await Promise.all([
      instRef.collection("faqChatbot").where("isActive", "==", true).get(),
      instRef.get(),
    ]);

    const faqs = faqSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as Faq[];
    const supportEmail =
      (instSnap.data()?.supportEmail as string | undefined) ?? FALLBACK_SUPPORT_EMAIL;

    const queryTokens = tokenize(query);
    const scored = faqs
      .map((faq) => ({ faq, score: scoreFaq(faq, queryTokens) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score);

    if (scored.length > 0 && scored[0].score >= STRONG_MATCH_THRESHOLD) {
      return NextResponse.json({
        answer: scored[0].faq.answer,
        source: scored[0].faq.question,
        suggestions: null,
        supportEmail,
      });
    }

    if (scored.length > 0) {
      const suggestions = scored.slice(0, 4).map(({ faq }) => faq.question);
      return NextResponse.json({ answer: null, source: null, suggestions, supportEmail });
    }

    return NextResponse.json({ answer: null, source: null, suggestions: null, supportEmail });
  } catch (error) {
    console.error("[chatbot POST]", error);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
