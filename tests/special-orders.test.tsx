import React from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import SpecialOrdersPage from "../src/app/pedidos-especiales/page";
import { SpecialOrderRequestModal } from "../src/components/special-order-request-modal";

function fillRequiredSpecialOrderFields(
  partLabel: "Categoría" | "Repuesto" = "Repuesto",
) {
  fireEvent.change(screen.getByLabelText("Nombre"), {
    target: { value: "Ana López" },
  });
  fireEvent.change(screen.getByLabelText("Correo electrónico"), {
    target: { value: "ana@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Teléfono"), {
    target: { value: "7877 1478" },
  });
  fireEvent.change(screen.getByLabelText("Marca"), {
    target: { value: "Volkswagen" },
  });
  fireEvent.change(screen.getByLabelText("Modelo"), {
    target: { value: "Golf GTI" },
  });
  fireEvent.change(screen.getByLabelText("Año"), {
    target: { value: "2020" },
  });
  fireEvent.change(screen.getByLabelText("VIN o chasis"), {
    target: { value: "wauzzz1kzaw000001" },
  });
  fireEvent.change(screen.getByLabelText(partLabel), {
    target: { value: "Módulo ABS" },
  });
  fireEvent.change(screen.getByLabelText("Descripción"), {
    target: { value: "Necesito el módulo completo con su bomba." },
  });
}

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("special orders page", () => {
  it("opens the mobile form without focusing an input", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      addEventListener: vi.fn(),
      addListener: vi.fn(),
      dispatchEvent: vi.fn(),
      matches: query === "(max-width: 760px)",
      media: query,
      onchange: null,
      removeEventListener: vi.fn(),
      removeListener: vi.fn(),
    }));

    render(<SpecialOrdersPage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Consultar mi pedido especial" }),
    );

    const nameInput = screen.getByLabelText("Nombre");
    const dialog = screen.getByRole("dialog");

    await waitFor(() => {
      expect(document.activeElement).toBe(dialog);
    });
    expect(document.activeElement).not.toBe(nameInput);
  });

  it("summarizes the request process and opens its dedicated form", () => {
    render(<SpecialOrdersPage />);

    expect(
      screen.getByRole("heading", { name: "Pedidos especiales" }),
    ).toBeTruthy();
    expect(screen.getByText("Compártenos los datos")).toBeTruthy();
    expect(screen.getByText(/VIN o número de chasis/)).toBeTruthy();
    expect(screen.getByText("Revisamos las opciones")).toBeTruthy();
    expect(screen.getByText("Decide con confianza")).toBeTruthy();
    expect(screen.queryByText("¿Cuánto tarda en llegar?")).toBeNull();
    expect(
      screen.getByRole("heading", {
        name: "No hay pedido pequeño si es importante para ti.",
      }),
    ).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: "Consultar mi pedido especial" }),
    );

    const dialog = screen.getByRole("dialog");

    expect(dialog.hasAttribute("open")).toBe(true);
    expect(screen.queryByText("Pedido especial")).toBeNull();
    expect(screen.getByLabelText("Marca")).toBeTruthy();
    expect(screen.getByLabelText("Repuesto")).toBeTruthy();
    expect(screen.getByLabelText("Descripción").getAttribute("minlength")).toBe(
      null,
    );
    expect(
      screen.getByLabelText("Fotografías del repuesto, opcionales"),
    ).toBeTruthy();
    expect(
      screen.getByLabelText("VIN o chasis").getAttribute("placeholder"),
    ).toBe("Ej. WVWZZZ1KZBW000001");
    expect(screen.getByLabelText("Modelo")).toBeTruthy();
    expect(screen.getByLabelText("Año")).toBeTruthy();
    expect(screen.getByLabelText("Teléfono")).toBeTruthy();
    expect(screen.getByLabelText("Correo electrónico")).toBeTruthy();
    expect(screen.getByLabelText("Nombre")).toBeTruthy();

    const yearInput = screen.getByLabelText("Año");
    const yearPicker = screen
      .getByLabelText("Abrir calendario de años")
      .closest("details");

    fireEvent.focus(yearInput);

    expect(yearPicker?.hasAttribute("open")).toBe(true);
    fireEvent.pointerDown(screen.getByLabelText("Nombre"));

    expect(yearPicker?.hasAttribute("open")).toBe(false);
    fireEvent.click(screen.getByLabelText("Abrir calendario de años"));

    expect(yearPicker?.hasAttribute("open")).toBe(true);
    fireEvent.click(
      screen.getByRole("button", {
        name: String(new Date().getFullYear() + 1),
      }),
    );

    expect((yearInput as HTMLInputElement).value).toBe(
      String(new Date().getFullYear() + 1),
    );
    expect(yearPicker?.hasAttribute("open")).toBe(false);
  });

  it("submits a special-order request and shows its tracker", async () => {
    vi.stubEnv("NEXT_PUBLIC_FORM_ENDPOINT", "/api/inquiries");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        headers: { "content-type": "application/json" },
        status: 200,
      }),
    );

    vi.stubGlobal("fetch", fetchMock);
    render(<SpecialOrdersPage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Consultar mi pedido especial" }),
    );
    fillRequiredSpecialOrderFields();
    const frontPhoto = new File(["front"], "frente.jpg", {
      type: "image/jpeg",
    });
    const sidePhoto = new File(["side"], "lateral.png", {
      type: "image/png",
    });

    fireEvent.change(
      screen.getByLabelText("Fotografías del repuesto, opcionales"),
      {
        target: { files: [frontPhoto, sidePhoto] },
      },
    );

    expect(screen.getByText("2 fotografías seleccionadas")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Enviar consulta" }));

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain(
        "Solicitud enviada",
      );
    });

    const request = fetchMock.mock.calls[0][1] as RequestInit;
    const body = request.body as FormData;

    expect(body.get("kind")).toBe("special-order");
    expect(body.get("name")).toBe("Ana López");
    expect(body.get("brand")).toBe("Volkswagen");
    expect(body.get("model")).toBe("Golf GTI");
    expect(body.get("vin")).toBe("wauzzz1kzaw000001");
    expect(screen.getByText("Respuesta del equipo")).toBeTruthy();
    expect(screen.getByText("Recibe tu repuesto")).toBeTruthy();
  });

  it("keeps the form open when the photo picker is cancelled", () => {
    render(<SpecialOrdersPage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Consultar mi pedido especial" }),
    );

    const dialog = screen.getByRole("dialog");
    const photoInput = screen.getByLabelText(
      "Fotografías del repuesto, opcionales",
    );

    fireEvent(
      photoInput,
      new Event("cancel", { bubbles: true, cancelable: true }),
    );

    expect(dialog.hasAttribute("open")).toBe(true);
  });

  it("shows feedback above the form and ignores repeated submissions", async () => {
    vi.stubEnv("NEXT_PUBLIC_FORM_ENDPOINT", "/api/inquiries");

    let resolveRequest: ((response: Response) => void) | undefined;
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveRequest = resolve;
        }),
    );

    vi.stubGlobal("fetch", fetchMock);
    render(<SpecialOrdersPage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Consultar mi pedido especial" }),
    );
    fillRequiredSpecialOrderFields();

    const requestDialog = screen.getByRole("dialog");
    const submitButton = screen.getByRole("button", {
      name: "Enviar consulta",
    });
    const form = submitButton.closest("form");

    expect(form).toBeTruthy();
    fireEvent.submit(form!);
    fireEvent.submit(form!);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(requestDialog.hasAttribute("open")).toBe(false);
    expect(screen.getByRole("status").textContent).toContain(
      "Enviando solicitud",
    );

    resolveRequest?.(
      new Response(JSON.stringify({ ok: true }), {
        headers: { "content-type": "application/json" },
        status: 200,
      }),
    );

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain(
        "Solicitud enviada",
      );
    });
  });

  it("shows commercial-line feedback after dismissing its form dialog", async () => {
    vi.stubEnv("NEXT_PUBLIC_FORM_ENDPOINT", "/api/inquiries");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        headers: { "content-type": "application/json" },
        status: 200,
      }),
    );

    vi.stubGlobal("fetch", fetchMock);
    render(
      <SpecialOrderRequestModal
        autoOpen
        initialPart="Motor"
        mode="commercial"
      />,
    );

    fillRequiredSpecialOrderFields("Categoría");
    fireEvent.change(screen.getByLabelText("Descripción"), {
      target: { value: "X" },
    });

    const requestDialog = screen.getByRole("dialog");

    fireEvent.click(screen.getByRole("button", { name: "Enviar consulta" }));

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain(
        "Solicitud enviada",
      );
    });

    const request = fetchMock.mock.calls[0][1] as RequestInit;
    const body = request.body as FormData;

    expect(requestDialog.hasAttribute("open")).toBe(false);
    expect(body.get("kind")).toBe("commercial");
  });

  it("shows application validation instead of browser validation", async () => {
    render(<SpecialOrdersPage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Consultar mi pedido especial" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Enviar consulta" }));

    const nameInput = screen.getByLabelText("Nombre");

    expect(nameInput.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Escribe tu nombre.")).toBeTruthy();
    expect(screen.getByText("Escribe tu número de contacto.")).toBeTruthy();
    expect(screen.getByText("Escribe la marca de tu vehículo.")).toBeTruthy();
    expect(screen.getByText("Escribe el modelo de tu vehículo.")).toBeTruthy();
    expect(screen.getByText("Ingresa el año de tu vehículo.")).toBeTruthy();
    expect(screen.getByText("Ingresa el VIN o número de chasis.")).toBeTruthy();
    expect(screen.getByText("Escribe el repuesto que necesitas.")).toBeTruthy();
    expect(
      screen.getByText("Describe el repuesto que necesitas."),
    ).toBeTruthy();

    await waitFor(() => {
      expect(document.activeElement).toBe(nameInput);
    });
  });
});
