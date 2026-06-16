"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

// ─── Types ──────────────────────────────────────────────────────────────────

interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  listItems?: string[];
  action?: { label: string; href: string };
  isWelcome?: boolean;
  suggestionItems?: string[];
  isFallback?: boolean;
  supportEmail?: string;
}

// ─── Intent detection ────────────────────────────────────────────────────────

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^\w\s]/g, " ")
    .trim();
}

const SINGLE_GREETINGS = ["hola", "buenas", "hey"];
const MULTI_GREETINGS = ["buenos dias", "buenas tardes"];
const SINGLE_HELP = ["ayuda", "temas", "opciones"];
const MULTI_HELP = ["que puedes hacer", "en que me puedes ayudar"];
const SINGLE_FAREWELLS = ["gracias", "listo", "chao", "adios"];
const MULTI_FAREWELLS = ["eso era"];

function detectIntent(text: string): "greeting" | "help" | "farewell" | null {
  const n = normalizeText(text);
  const tokens = new Set(n.split(/\s+/));

  if (SINGLE_GREETINGS.some((g) => tokens.has(g)) || MULTI_GREETINGS.some((g) => n.includes(g)))
    return "greeting";
  if (SINGLE_HELP.some((h) => tokens.has(h)) || MULTI_HELP.some((h) => n.includes(h)))
    return "help";
  if (
    SINGLE_FAREWELLS.some((f) => tokens.has(f)) ||
    MULTI_FAREWELLS.some((f) => n.includes(f))
  )
    return "farewell";

  return null;
}

const INTENT_RESPONSES: Record<"greeting" | "help" | "farewell", string> = {
  greeting:
    "Hola. Puedo ayudarte a encontrar información sobre correo institucional, portal académico, horarios, matrícula, becas, biblioteca, servicios del campus o apoyo estudiantil.",
  help: "Puedo orientarte en temas frecuentes de inicio universitario: acceso al correo, uso del portal académico, horarios, matrícula, beneficios, biblioteca, servicios del campus y canales de apoyo.",
  farewell:
    "De nada. Recuerda que puedes volver cuando necesites orientación sobre tu vida universitaria.",
};

// ─── Constants ───────────────────────────────────────────────────────────────

const FALLBACK_SUPPORT_EMAIL = "soporte.estudiantil@demo.neztep.cl";
const SUGGESTION_CHIP_COUNT = 5;

const WELCOME_MESSAGE: UiMessage = {
  id: "nezbot-welcome",
  role: "assistant",
  isWelcome: true,
  content:
    "Hola, soy NezBot. Estoy aquí para orientarte durante tu inicio universitario. Puedo ayudarte con correo institucional, portal académico, horarios, matrícula, becas, biblioteca, servicios del campus y apoyo estudiantil. ¿Qué necesitas resolver?",
};

// ─── Sub-components ──────────────────────────────────────────────────────────

function BotAvatar() {
  return (
    <span
      aria-hidden="true"
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-primary"
    >
      <Bot className="h-4 w-4" />
    </span>
  );
}

function UserBubble({ content }: { content: string }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[78%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
        {content}
      </p>
    </div>
  );
}

function BotBubble({
  message,
  onSuggestionClick,
}: {
  message: UiMessage;
  onSuggestionClick: (q: string) => void;
}) {
  if (message.isFallback) {
    const email = message.supportEmail ?? FALLBACK_SUPPORT_EMAIL;
    return (
      <div className="flex gap-2.5">
        <BotAvatar />
        <div className="flex max-w-[82%] flex-col gap-3 rounded-2xl rounded-tl-sm border border-border bg-muted px-4 py-3">
          <p className="text-sm text-text-secondary">
            No encontré una respuesta exacta para esa duda, pero puedo ayudarte de dos formas:
          </p>
          <ol className="flex flex-col gap-2 pl-4 text-sm text-text-primary" style={{ listStyleType: "decimal" }}>
            <li>
              Puedo orientarte sobre temas frecuentes como correo institucional, portal académico,
              horarios, matrícula, becas, biblioteca, credencial, servicios del campus o apoyo
              estudiantil.
            </li>
            <li>
              Si tu consulta necesita revisión más específica, puedes escribir a{" "}
              <a
                href={`mailto:${email}`}
                className="font-medium text-primary underline underline-offset-2"
              >
                {email}
              </a>{" "}
              para recibir ayuda más detallada.
            </li>
          </ol>
        </div>
      </div>
    );
  }

  if (message.suggestionItems && message.suggestionItems.length > 0) {
    return (
      <div className="flex gap-2.5">
        <BotAvatar />
        <div className="flex max-w-[82%] flex-col gap-3 rounded-2xl rounded-tl-sm border border-border bg-surface px-4 py-3">
          <p className="text-sm text-text-secondary">
            Tal vez te sirve revisar alguna de estas preguntas:
          </p>
          <ul className="flex flex-col gap-1.5">
            {message.suggestionItems.map((q) => (
              <li key={q}>
                <button
                  type="button"
                  onClick={() => onSuggestionClick(q)}
                  className="text-left text-sm font-medium text-primary underline-offset-2 hover:underline"
                >
                  {q}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  const paragraphs = message.content.split("\n\n").filter(Boolean);
  return (
    <div className="flex gap-2.5">
      <BotAvatar />
      <div className="flex max-w-[78%] flex-col gap-2 rounded-2xl rounded-tl-sm border border-border bg-surface px-4 py-3">
        <div className="flex flex-col gap-1.5">
          {paragraphs.map((para, i) => (
            <p
              key={i}
              className={cn(
                "text-sm text-text-primary",
                message.isWelcome && i === 0 && "font-semibold",
              )}
            >
              {para}
            </p>
          ))}
        </div>
        {message.listItems && message.listItems.length > 0 && (
          <ul className="flex flex-col gap-1 pl-0.5">
            {message.listItems.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-text-secondary">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                {item}
              </li>
            ))}
          </ul>
        )}
        {message.action && (
          <a
            href={message.action.href}
            className="mt-0.5 inline-flex w-fit items-center rounded-lg border border-primary/30 bg-accent px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            {message.action.label}
          </a>
        )}
      </div>
    </div>
  );
}

function SuggestionChips({
  questions,
  onSelect,
}: {
  questions: string[];
  onSelect: (q: string) => void;
}) {
  if (questions.length === 0) return null;
  return (
    <div
      role="group"
      aria-label="Preguntas frecuentes sugeridas"
      className="ml-9 flex flex-wrap gap-1.5"
    >
      {questions.map((q) => (
        <button
          key={q}
          type="button"
          onClick={() => onSelect(q)}
          className="rounded-xl border border-border bg-muted px-3 py-1.5 text-xs text-text-secondary transition-colors hover:bg-accent hover:text-primary"
        >
          {q}
        </button>
      ))}
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export function NezbotClientPage() {
  const [messages, setMessages] = useState<UiMessage[]>([WELCOME_MESSAGE]);
  const [suggestionChips, setSuggestionChips] = useState<string[]>([]);
  const [showChips, setShowChips] = useState(true);
  const [supportEmail, setSupportEmail] = useState(FALLBACK_SUPPORT_EMAIL);
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    fetch("/api/chatbot", { credentials: "include" })
      .then((res) => res.json())
      .then((data: { faqs?: Array<{ question: string }>; supportEmail?: string }) => {
        if (data.supportEmail) setSupportEmail(data.supportEmail);
        const chips = (data.faqs ?? [])
          .slice(0, SUGGESTION_CHIP_COUNT)
          .map((f) => f.question);
        setSuggestionChips(chips);
      })
      .catch(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: "nezbot-faq-error",
            role: "assistant",
            content:
              "No pude cargar las preguntas frecuentes en este momento. Intenta nuevamente o escribe al canal de apoyo institucional.",
          },
        ]);
      });
  }, []);

  async function handleSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    setShowChips(false);
    setIsSending(true);
    setInputValue("");

    const ts = Date.now();
    const userMsg: UiMessage = { id: `${ts}-user`, role: "user", content: trimmed };
    setMessages((prev) => [...prev, userMsg]);

    const intent = detectIntent(trimmed);
    if (intent) {
      setMessages((prev) => [
        ...prev,
        { id: `${ts}-bot`, role: "assistant", content: INTENT_RESPONSES[intent] },
      ]);
      setIsSending(false);
      return;
    }

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const data = (await res.json()) as {
        answer?: string | null;
        suggestions?: string[] | null;
        supportEmail?: string;
      };

      if (data.supportEmail) setSupportEmail(data.supportEmail);

      if (res.ok && data.answer) {
        setMessages((prev) => [
          ...prev,
          { id: `${ts}-bot`, role: "assistant", content: data.answer! },
        ]);
        return;
      }

      if (res.ok && data.suggestions && data.suggestions.length > 0) {
        setMessages((prev) => [
          ...prev,
          { id: `${ts}-bot`, role: "assistant", content: "", suggestionItems: data.suggestions! },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `${ts}-bot`,
          role: "assistant",
          content: "",
          isFallback: true,
          supportEmail: data.supportEmail ?? supportEmail,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `${ts}-bot`,
          role: "assistant",
          content: "",
          isFallback: true,
          supportEmail,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend(inputValue);
    }
  }

  return (
    <main className="flex flex-col gap-4">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary md:text-3xl">
            NezBot
          </h1>
          <p className="mt-1 text-sm text-text-secondary md:text-base">
            Tu asistente de orientación institucional.
          </p>
        </div>
      </header>

      <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface">
        <div
          className="min-h-[420px] max-h-[58vh] overflow-y-auto"
          aria-label="Conversación con NezBot"
          aria-live="polite"
        >
          <div className="flex flex-col gap-3 p-4">
            {messages.map((msg) =>
              msg.role === "user" ? (
                <UserBubble key={msg.id} content={msg.content} />
              ) : (
                <BotBubble key={msg.id} message={msg} onSuggestionClick={handleSend} />
              ),
            )}
            {showChips && (
              <SuggestionChips questions={suggestionChips} onSelect={handleSend} />
            )}
            {isSending && (
              <div className="flex gap-2.5" aria-live="polite" aria-label="NezBot está buscando">
                <BotAvatar />
                <p className="text-sm text-text-secondary">NezBot está buscando…</p>
              </div>
            )}
            <div ref={messagesEndRef} aria-hidden="true" />
          </div>
        </div>

        <div className="shrink-0 border-t border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Input
              type="text"
              placeholder="Escribe tu pregunta..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label="Escribe tu pregunta"
              className="min-h-12 flex-1 rounded-xl text-base"
            />
            <button
              type="button"
              onClick={() => handleSend(inputValue)}
              aria-label="Enviar mensaje"
              disabled={!inputValue.trim() || isSending}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              <Send aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
