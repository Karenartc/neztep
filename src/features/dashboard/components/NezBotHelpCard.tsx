import Link from "next/link";
import { Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const HELP_TOPICS = ["Trámites", "Ubicaciones", "Beneficios", "Información académica"];

export function NezBotHelpCard() {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent">
            <Bot aria-hidden="true" className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary">¿Necesitas ayuda?</p>
            <p className="mt-0.5 text-xs text-text-secondary">
              NezBot puede ayudarte a encontrar:{" "}
              {HELP_TOPICS.map((topic, i) => (
                <span key={topic}>
                  {topic}{i < HELP_TOPICS.length - 1 ? ", " : "."}
                </span>
              ))}
            </p>
          </div>
        </div>
        <Button asChild className="shrink-0" size="sm" variant="primary">
          <Link href="/chatbot">Preguntar a NezBot</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
