import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { DemoRequestModal } from "./demo-request-modal";

function mockFetchOk() {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: "ok" }),
    } as Response),
  );
}

function mockFetchError() {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: "Error interno." }),
    } as Response),
  );
}

async function openModal() {
  await userEvent.click(
    screen.getByRole("button", { name: /solicitar demo institucional/i }),
  );
}

async function fillRequiredFields() {
  await userEvent.type(
    screen.getByPlaceholderText(/nombre y apellido/i),
    "Karen Rodríguez",
  );
  await userEvent.type(
    screen.getByPlaceholderText(/director de carrera/i),
    "Directora de Carrera",
  );
  await userEvent.type(
    screen.getByPlaceholderText(/nombre de la institución/i),
    "Universidad Demo",
  );
  await userEvent.type(
    screen.getByPlaceholderText(/nombre@institucion\.cl/i),
    "karen@uni.cl",
  );
}

describe("DemoRequestModal", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renderiza el botón de trigger", () => {
    render(<DemoRequestModal />);
    expect(
      screen.getByRole("button", { name: /solicitar demo institucional/i }),
    ).toBeInTheDocument();
  });

  it("abre el modal al hacer clic en el botón", async () => {
    render(<DemoRequestModal />);
    await openModal();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByText(/solicita una demostración de neztep/i),
    ).toBeInTheDocument();
  });

  it("cierra el modal al presionar ESC", async () => {
    render(<DemoRequestModal />);
    await openModal();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  describe("validación de campos obligatorios", () => {
    beforeEach(async () => {
      render(<DemoRequestModal />);
      await openModal();
    });

    it("muestra errores al enviar formulario vacío", async () => {
      await userEvent.click(
        screen.getByRole("button", { name: /enviar solicitud/i }),
      );
      expect(screen.getByText(/el nombre es obligatorio/i)).toBeInTheDocument();
      expect(screen.getByText(/el cargo es obligatorio/i)).toBeInTheDocument();
      expect(
        screen.getByText(/la institución es obligatoria/i),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/el correo es obligatorio/i),
      ).toBeInTheDocument();
    });

    it("muestra error de formato cuando el correo es inválido", async () => {
      await userEvent.type(
        screen.getByPlaceholderText(/nombre y apellido/i),
        "Karen Rodríguez",
      );
      await userEvent.type(
        screen.getByPlaceholderText(/director de carrera/i),
        "Directora",
      );
      await userEvent.type(
        screen.getByPlaceholderText(/nombre de la institución/i),
        "Universidad",
      );
      await userEvent.type(
        screen.getByPlaceholderText(/nombre@institucion\.cl/i),
        "correo-invalido",
      );
      await userEvent.click(
        screen.getByRole("button", { name: /enviar solicitud/i }),
      );
      expect(
        screen.getByText(/ingresa un correo válido/i),
      ).toBeInTheDocument();
    });

    it("no muestra errores al llenar los campos correctamente", async () => {
      mockFetchOk();
      await fillRequiredFields();
      await userEvent.click(
        screen.getByRole("button", { name: /enviar solicitud/i }),
      );
      await waitFor(() => {
        expect(
          screen.queryByText(/el nombre es obligatorio/i),
        ).not.toBeInTheDocument();
      });
    });
  });

  describe("envío exitoso", () => {
    it("muestra el mensaje de confirmación tras envío exitoso", async () => {
      mockFetchOk();
      render(<DemoRequestModal />);
      await openModal();
      await fillRequiredFields();
      await userEvent.click(
        screen.getByRole("button", { name: /enviar solicitud/i }),
      );
      await waitFor(() => {
        expect(
          screen.getByText(/solicitud enviada correctamente/i),
        ).toBeInTheDocument();
        expect(
          screen.getByText(/nos pondremos en contacto/i),
        ).toBeInTheDocument();
      });
    });

    it("llama a /api/contact-demo con los datos del formulario", async () => {
      mockFetchOk();
      render(<DemoRequestModal />);
      await openModal();
      await fillRequiredFields();
      await userEvent.click(
        screen.getByRole("button", { name: /enviar solicitud/i }),
      );
      await waitFor(() => {
        expect(fetch).toHaveBeenCalledWith(
          "/api/contact-demo",
          expect.objectContaining({
            method: "POST",
            headers: { "Content-Type": "application/json" },
          }),
        );
      });
    });
  });

  describe("manejo de error", () => {
    it("muestra mensaje de error cuando el servidor falla", async () => {
      mockFetchError();
      render(<DemoRequestModal />);
      await openModal();
      await fillRequiredFields();
      await userEvent.click(
        screen.getByRole("button", { name: /enviar solicitud/i }),
      );
      await waitFor(() => {
        expect(
          screen.getByText(/no fue posible enviar la solicitud/i),
        ).toBeInTheDocument();
      });
    });

    it("deja el formulario habilitado tras un error para reintentar", async () => {
      mockFetchError();
      render(<DemoRequestModal />);
      await openModal();
      await fillRequiredFields();
      await userEvent.click(
        screen.getByRole("button", { name: /enviar solicitud/i }),
      );
      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /enviar solicitud/i }),
        ).not.toBeDisabled();
      });
    });
  });
});
