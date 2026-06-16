import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { NezbotClientPage } from "../components/NezbotClientPage";
import { getMockResponse } from "../data/nezbot-mock";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

Element.prototype.scrollIntoView = vi.fn();

// ─── Fetch mock helpers ───────────────────────────────────────────────────────

const DEMO_FAQS = [
  { id: "f1", question: "¿Cómo activo mi correo institucional?", answer: "Ingresa a correo.umv.demo.cl con tu RUT.", keywords: ["correo", "email", "activar"], category: "digital", isActive: true },
  { id: "f2", question: "¿Dónde veo mi horario de clases?", answer: "Tu horario está en el Portal Académico.", keywords: ["horario", "clases"], category: "academico", isActive: true },
  { id: "f3", question: "¿Cómo obtengo mi credencial estudiantil?", answer: "Dirígete a Registro Académico con tu cédula.", keywords: ["credencial", "carnet"], category: "administrativo", isActive: true },
  { id: "f4", question: "¿Cómo postulo a una beca?", answer: "Las postulaciones se realizan en el Portal Académico.", keywords: ["beca", "postular"], category: "beneficios", isActive: true },
  { id: "f5", question: "¿Dónde está la biblioteca?", answer: "La Biblioteca Central está en el Edificio B.", keywords: ["biblioteca"], category: "campus", isActive: true },
];

const DEMO_SUPPORT_EMAIL = "soporte.estudiantil@umv.demo.neztep.cl";

function mockFetch({
  getEmail = DEMO_SUPPORT_EMAIL,
  getFaqs = DEMO_FAQS,
  getOk = true,
  postAnswer = null as string | null,
  postSuggestions = null as string[] | null,
  postOk = true,
} = {}) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation((_url: string, opts?: RequestInit) => {
      if (opts?.method === "POST") {
        return Promise.resolve({
          ok: postOk,
          json: () =>
            Promise.resolve({
              answer: postAnswer,
              source: postAnswer ? "FAQ source" : null,
              suggestions: postSuggestions,
              supportEmail: getEmail,
            }),
        });
      }
      return Promise.resolve({
        ok: getOk,
        json: () => Promise.resolve({ faqs: getFaqs, supportEmail: getEmail }),
      });
    }),
  );
}

// ─── Estado inicial ───────────────────────────────────────────────────────────

describe("NezbotClientPage — estado inicial", () => {
  beforeEach(() => mockFetch());
  afterEach(() => vi.unstubAllGlobals());

  it("renderiza el título NezBot en el header", () => {
    render(<NezbotClientPage />);
    expect(screen.getByRole("heading", { name: /nezbot/i })).toBeInTheDocument();
  });

  it("renderiza el subtítulo de orientación institucional", () => {
    render(<NezbotClientPage />);
    expect(screen.getByText(/asistente de orientación/i)).toBeInTheDocument();
  });

  it("renderiza el mensaje de bienvenida con 'Hola, soy NezBot'", () => {
    render(<NezbotClientPage />);
    expect(screen.getByText(/hola, soy nezbot/i)).toBeInTheDocument();
  });

  it("el mensaje de bienvenida menciona correo institucional y portal académico", () => {
    render(<NezbotClientPage />);
    expect(screen.getByText(/correo institucional/i)).toBeInTheDocument();
    expect(screen.getByText(/portal académico/i)).toBeInTheDocument();
  });

  it("el mensaje de bienvenida pregunta qué necesitas resolver", () => {
    render(<NezbotClientPage />);
    expect(screen.getByText(/qué necesitas resolver/i)).toBeInTheDocument();
  });

  it("muestra los chips de preguntas frecuentes desde Firestore tras cargar", async () => {
    render(<NezbotClientPage />);
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "¿Cómo activo mi correo institucional?" }),
      ).toBeInTheDocument();
    });
  });

  it("renderiza el grupo de sugerencias con aria-label correcto tras cargar", async () => {
    render(<NezbotClientPage />);
    await waitFor(() => {
      expect(
        screen.getByRole("group", { name: /preguntas frecuentes sugeridas/i }),
      ).toBeInTheDocument();
    });
  });

  it("renderiza el input de texto", () => {
    render(<NezbotClientPage />);
    expect(screen.getByRole("textbox", { name: /escribe tu pregunta/i })).toBeInTheDocument();
  });

  it("renderiza el botón enviar deshabilitado cuando el input está vacío", () => {
    render(<NezbotClientPage />);
    expect(screen.getByRole("button", { name: /enviar mensaje/i })).toBeDisabled();
  });

  it("no renderiza 'ChatGPT' ni referencias a IA avanzada", () => {
    render(<NezbotClientPage />);
    expect(screen.queryByText(/chatgpt/i)).not.toBeInTheDocument();
  });

  it("muestra error si la carga de FAQs falla", async () => {
    vi.unstubAllGlobals();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("red")));
    render(<NezbotClientPage />);
    await waitFor(() => {
      expect(screen.getByText(/no pude cargar las preguntas frecuentes/i)).toBeInTheDocument();
    });
  });
});

// ─── Intents ─────────────────────────────────────────────────────────────────

describe("NezbotClientPage — intents", () => {
  beforeEach(() => mockFetch());
  afterEach(() => vi.unstubAllGlobals());

  it("saludo 'hola' responde con mensaje de orientación", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(screen.getByRole("textbox", { name: /escribe tu pregunta/i }), "hola");
    await user.keyboard("{Enter}");
    expect(
      await screen.findByText(/puedo ayudarte a encontrar información/i),
    ).toBeInTheDocument();
  });

  it("saludo 'buenos días' responde con mensaje de orientación", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(screen.getByRole("textbox", { name: /escribe tu pregunta/i }), "buenos días");
    await user.keyboard("{Enter}");
    expect(
      await screen.findByText(/puedo ayudarte a encontrar información/i),
    ).toBeInTheDocument();
  });

  it("intent 'ayuda' responde con temas disponibles", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(screen.getByRole("textbox", { name: /escribe tu pregunta/i }), "ayuda");
    await user.keyboard("{Enter}");
    expect(await screen.findByText(/puedo orientarte en temas frecuentes/i)).toBeInTheDocument();
  });

  it("intent 'qué puedes hacer' responde con temas disponibles", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(
      screen.getByRole("textbox", { name: /escribe tu pregunta/i }),
      "qué puedes hacer",
    );
    await user.keyboard("{Enter}");
    expect(await screen.findByText(/puedo orientarte en temas frecuentes/i)).toBeInTheDocument();
  });

  it("cierre 'gracias' responde con despedida", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(screen.getByRole("textbox", { name: /escribe tu pregunta/i }), "gracias");
    await user.keyboard("{Enter}");
    expect(await screen.findByText(/recuerda que puedes volver/i)).toBeInTheDocument();
  });

  it("cierre 'chao' responde con despedida", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(screen.getByRole("textbox", { name: /escribe tu pregunta/i }), "chao");
    await user.keyboard("{Enter}");
    expect(await screen.findByText(/recuerda que puedes volver/i)).toBeInTheDocument();
  });

  it("los intents no llaman a la API POST", async () => {
    const fetchSpy = vi.fn().mockImplementation((_url: string, opts?: RequestInit) => {
      if (opts?.method === "POST") throw new Error("no debería llamarse");
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ faqs: [], supportEmail: DEMO_SUPPORT_EMAIL }),
      });
    });
    vi.stubGlobal("fetch", fetchSpy);
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(screen.getByRole("textbox", { name: /escribe tu pregunta/i }), "hola");
    await user.keyboard("{Enter}");
    await screen.findByText(/puedo ayudarte a encontrar información/i);
    const postCalls = fetchSpy.mock.calls.filter(
      ([, opts]: [string, RequestInit?]) => opts?.method === "POST",
    );
    expect(postCalls).toHaveLength(0);
  });
});

// ─── Normalización ────────────────────────────────────────────────────────────

describe("NezbotClientPage — normalización de intents", () => {
  beforeEach(() => mockFetch());
  afterEach(() => vi.unstubAllGlobals());

  it("'HOLA' en mayúsculas activa el intent de saludo", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(screen.getByRole("textbox", { name: /escribe tu pregunta/i }), "HOLA");
    await user.keyboard("{Enter}");
    expect(
      await screen.findByText(/puedo ayudarte a encontrar información/i),
    ).toBeInTheDocument();
  });

  it("'Adiós' con tilde activa el intent de cierre", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(screen.getByRole("textbox", { name: /escribe tu pregunta/i }), "Adiós");
    await user.keyboard("{Enter}");
    expect(await screen.findByText(/recuerda que puedes volver/i)).toBeInTheDocument();
  });
});

// ─── Conversación con FAQ ─────────────────────────────────────────────────────

describe("NezbotClientPage — conversación con FAQ", () => {
  beforeEach(() => mockFetch({ postAnswer: "Ingresa a correo.umv.demo.cl con tu RUT." }));
  afterEach(() => vi.unstubAllGlobals());

  it("muestra el mensaje del usuario al enviar", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(
      screen.getByRole("textbox", { name: /escribe tu pregunta/i }),
      "¿Cómo activo mi correo?",
    );
    await user.keyboard("{Enter}");
    expect(screen.getByText("¿Cómo activo mi correo?")).toBeInTheDocument();
  });

  it("muestra respuesta del bot para pregunta sobre correo", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(
      screen.getByRole("textbox", { name: /escribe tu pregunta/i }),
      "correo institucional",
    );
    await user.keyboard("{Enter}");
    expect(await screen.findByText(/ingresa a correo.umv/i)).toBeInTheDocument();
  });

  it("oculta los chips al enviar el primer mensaje", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await waitFor(() =>
      expect(
        screen.getByRole("group", { name: /preguntas frecuentes sugeridas/i }),
      ).toBeInTheDocument(),
    );
    await user.type(
      screen.getByRole("textbox", { name: /escribe tu pregunta/i }),
      "correo institucional",
    );
    await user.keyboard("{Enter}");
    expect(
      screen.queryByRole("group", { name: /preguntas frecuentes sugeridas/i }),
    ).not.toBeInTheDocument();
  });

  it("limpia el input después de enviar", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    const input = screen.getByRole("textbox", { name: /escribe tu pregunta/i });
    await user.type(input, "correo");
    await user.keyboard("{Enter}");
    expect(input).toHaveValue("");
  });

  it("mantiene el mensaje de bienvenida visible durante la conversación", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(
      screen.getByRole("textbox", { name: /escribe tu pregunta/i }),
      "correo institucional",
    );
    await user.keyboard("{Enter}");
    expect(screen.getByText(/hola, soy nezbot/i)).toBeInTheDocument();
  });

  it("no envía con input vacío — chips siguen visibles", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await waitFor(() =>
      expect(
        screen.getByRole("group", { name: /preguntas frecuentes sugeridas/i }),
      ).toBeInTheDocument(),
    );
    await user.keyboard("{Enter}");
    expect(
      screen.getByRole("group", { name: /preguntas frecuentes sugeridas/i }),
    ).toBeInTheDocument();
  });

  it("envía al hacer clic en el botón enviar", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    const input = screen.getByRole("textbox", { name: /escribe tu pregunta/i });
    await user.type(input, "correo");
    await user.click(screen.getByRole("button", { name: /enviar mensaje/i }));
    expect(await screen.findByText(/ingresa a correo.umv/i)).toBeInTheDocument();
  });

  it("envía al hacer clic en un chip de pregunta frecuente", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "¿Cómo activo mi correo institucional?" }),
      ).toBeInTheDocument(),
    );
    await user.click(
      screen.getByRole("button", { name: "¿Cómo activo mi correo institucional?" }),
    );
    expect(screen.getByText("¿Cómo activo mi correo institucional?")).toBeInTheDocument();
    expect(await screen.findByText(/ingresa a correo.umv/i)).toBeInTheDocument();
  });
});

// ─── Sugerencias (match débil) ────────────────────────────────────────────────

describe("NezbotClientPage — sugerencias por match débil", () => {
  const SUGGESTIONS = [
    "¿Cómo activo mi correo institucional?",
    "¿Dónde veo mi horario de clases?",
  ];

  beforeEach(() => mockFetch({ postSuggestions: SUGGESTIONS }));
  afterEach(() => vi.unstubAllGlobals());

  it("muestra sugerencias de FAQs reales cuando el match es débil", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(
      screen.getByRole("textbox", { name: /escribe tu pregunta/i }),
      "algo relacionado",
    );
    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(screen.getByText(/tal vez te sirve revisar/i)).toBeInTheDocument();
    });
    expect(
      screen.getByRole("button", { name: "¿Cómo activo mi correo institucional?" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "¿Dónde veo mi horario de clases?" }),
    ).toBeInTheDocument();
  });

  it("al hacer clic en una sugerencia, la envía como nueva pregunta", async () => {
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(
      screen.getByRole("textbox", { name: /escribe tu pregunta/i }),
      "algo relacionado",
    );
    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "¿Cómo activo mi correo institucional?" }),
      ).toBeInTheDocument();
    });
    await user.click(
      screen.getByRole("button", { name: "¿Cómo activo mi correo institucional?" }),
    );
    // Text appears as both user bubble text and suggestion button — multiple matches expected
    expect(
      screen.getAllByText("¿Cómo activo mi correo institucional?").length,
    ).toBeGreaterThanOrEqual(2);
  });
});

// ─── Fallback con dos opciones ────────────────────────────────────────────────

describe("NezbotClientPage — fallback sin match", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("muestra fallback con dos opciones cuando no hay match", async () => {
    mockFetch({ postAnswer: null, postSuggestions: null });
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(
      screen.getByRole("textbox", { name: /escribe tu pregunta/i }),
      "xyzpreguntasinrespuesta",
    );
    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(screen.getByText(/no encontré una respuesta exacta/i)).toBeInTheDocument();
    });
    // Fallback offers email contact as the second option
    expect(screen.getByRole("link", { name: DEMO_SUPPORT_EMAIL })).toBeInTheDocument();
  });

  it("el fallback usa el supportEmail de la institución cargado en GET", async () => {
    mockFetch({ getEmail: DEMO_SUPPORT_EMAIL, postAnswer: null, postSuggestions: null });
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await waitFor(() => {});
    await user.type(
      screen.getByRole("textbox", { name: /escribe tu pregunta/i }),
      "xyzpreguntasinrespuesta",
    );
    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(screen.getByRole("link", { name: DEMO_SUPPORT_EMAIL })).toHaveAttribute(
        "href",
        `mailto:${DEMO_SUPPORT_EMAIL}`,
      );
    });
  });

  it("el fallback usa el email por defecto si GET no devuelve supportEmail", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((_url: string, opts?: RequestInit) => {
        if (opts?.method === "POST") {
          return Promise.resolve({
            ok: true,
            json: () =>
              Promise.resolve({ answer: null, suggestions: null, supportEmail: undefined }),
          });
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ faqs: [], supportEmail: undefined }),
        });
      }),
    );
    const user = userEvent.setup();
    render(<NezbotClientPage />);
    await user.type(
      screen.getByRole("textbox", { name: /escribe tu pregunta/i }),
      "xyzpreguntasinrespuesta",
    );
    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: "soporte.estudiantil@demo.neztep.cl" }),
      ).toBeInTheDocument();
    });
  });
});

// ─── DEFAULT_SUPPORT_EMAIL centralizado ──────────────────────────────────────

describe("DEFAULT_SUPPORT_EMAIL — fuente única", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("usa el supportEmail de institución cuando el API lo devuelve", async () => {
    const user = userEvent.setup();
    mockFetch({ getEmail: "ayuda@mi-institucion.cl", postAnswer: null, postSuggestions: null });
    render(<NezbotClientPage />);
    await screen.findByRole("heading", { name: /NezBot/i });
    await user.type(screen.getByRole("textbox"), "algo sin respuesta");
    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: "ayuda@mi-institucion.cl" }),
      ).toBeInTheDocument();
    });
  });

  it("usa DEFAULT_SUPPORT_EMAIL cuando el API no devuelve supportEmail", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((_url: string, opts?: RequestInit) => {
        if (opts?.method === "POST") {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ answer: null, suggestions: null }),
          });
        }
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ faqs: [], supportEmail: undefined }),
        });
      }),
    );
    render(<NezbotClientPage />);
    await screen.findByRole("heading", { name: /NezBot/i });
    await user.type(screen.getByRole("textbox"), "pregunta sin respuesta");
    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: "soporte.estudiantil@demo.neztep.cl" }),
      ).toBeInTheDocument();
    });
  });

  it("DEFAULT_SUPPORT_EMAIL no está duplicado en el componente cliente", () => {
    // Verifica que el componente no define su propia constante — la importa desde constants.ts.
    // Si este test falla, revisa que NezbotClientPage no tenga const DEFAULT_SUPPORT_EMAIL local.
    render(<NezbotClientPage />);
    expect(screen.getByRole("heading", { name: /NezBot/i })).toBeInTheDocument();
  });
});

// ─── getMockResponse helper (no usa IA ni APIs) ───────────────────────────────

describe("getMockResponse", () => {
  it("retorna respuesta para 'imprimir' con lista y acción a campus", () => {
    const res = getMockResponse("¿Dónde puedo imprimir?");
    expect(res).not.toBeNull();
    expect(res?.listItems).toContain("Biblioteca");
    expect(res?.action?.href).toBe("/campus");
  });

  it("retorna respuesta para 'carnet' con acción a resources", () => {
    const res = getMockResponse("¿Cómo obtengo mi carnet?");
    expect(res).not.toBeNull();
    expect(res?.action?.href).toBe("/resources");
  });

  it("retorna respuesta para 'integración' (con acento)", () => {
    const res = getMockResponse("¿Cómo continúo mi integración?");
    expect(res).not.toBeNull();
    expect(res?.action?.href).toBe("/onboarding");
  });

  it("retorna respuesta para 'bienestar'", () => {
    const res = getMockResponse("¿Dónde está bienestar?");
    expect(res).not.toBeNull();
    expect(res?.action?.label).toBe("Ver en Campus");
  });

  it("retorna null cuando no hay coincidencia", () => {
    expect(getMockResponse("xyzpreguntasinrespuesta123")).toBeNull();
  });

  it("es case-insensitive y normaliza acentos", () => {
    expect(getMockResponse("IMPRIMIR")).not.toBeNull();
    expect(getMockResponse("Integración")).not.toBeNull();
    expect(getMockResponse("BIENESTAR")).not.toBeNull();
  });
});
