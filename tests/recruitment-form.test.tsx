import React from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RecruitmentForm } from "../src/components/recruitment-form";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function fillRequiredFields() {
  fireEvent.change(screen.getByLabelText("Nombre"), {
    target: { value: "Ana" },
  });
  fireEvent.change(screen.getByLabelText("Apellido"), {
    target: { value: "López" },
  });
  fireEvent.change(screen.getByLabelText("Correo electrónico"), {
    target: { value: "ana@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Teléfono"), {
    target: { value: "+503 7000 0000" },
  });
  fireEvent.change(screen.getByLabelText("Área de interés"), {
    target: { value: "vendedor" },
  });
  fireEvent.change(
    screen.getByLabelText("¿Por qué quieres trabajar con nosotros?"),
    {
      target: {
        value:
          "Tengo experiencia en atención al cliente y me interesa crecer con el equipo.",
      },
    },
  );
  fireEvent.click(screen.getByRole("checkbox"));
}

describe("recruitment form", () => {
  it("shows the available areas of interest", () => {
    render(<RecruitmentForm />);

    expect(
      screen.getAllByRole("option").map((option) => option.textContent),
    ).toEqual([
      "Seleccione",
      "Auxiliar de bodega",
      "Auxiliar de bodega automotriz",
      "Cajera",
      "Encargada de limpieza",
      "Motociclista",
      "Otros",
      "Promotora de ventas",
      "Sub Gerente",
      "Vendedor",
    ]);
  });

  it("rejects files that are not PDFs", () => {
    render(<RecruitmentForm />);

    const resume = screen.getByLabelText("Adjunta tu currículum");
    const image = new File(["not-a-pdf"], "resume.png", {
      type: "image/png",
    });

    fireEvent.change(resume, { target: { files: [image] } });

    expect(screen.getByRole("alert").textContent).toBe(
      "El currículum debe ser un archivo PDF.",
    );
  });

  it("rejects PDFs larger than 3 MB", () => {
    render(<RecruitmentForm />);

    const resume = screen.getByLabelText("Adjunta tu currículum");
    const largePdf = new File([new Uint8Array(3 * 1024 * 1024 + 1)], "cv.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(resume, { target: { files: [largePdf] } });

    expect(screen.getByRole("alert").textContent).toBe(
      "El PDF no puede pesar más de 3 MB.",
    );
  });

  it("sends a valid application through the configured endpoint", async () => {
    vi.stubEnv("NEXT_PUBLIC_FORM_ENDPOINT", "/api/inquiries");
    const fetch = vi.fn().mockResolvedValue({
      json: async () => ({ ok: true }),
      ok: true,
    });
    vi.stubGlobal("fetch", fetch);
    render(<RecruitmentForm />);
    fillRequiredFields();

    const resume = screen.getByLabelText("Adjunta tu currículum");
    const pdf = new File(["resume"], "ana-lopez.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(resume, { target: { files: [pdf] } });
    fireEvent.click(
      screen.getByRole("button", { name: "Enviar mi solicitud" }),
    );

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain(
        "Solicitud enviada",
      );
    });
    expect(screen.queryByText("Respuesta del equipo")).toBeNull();
    expect(screen.queryByText("Recibe tu repuesto")).toBeNull();
    expect(fetch).toHaveBeenCalledWith(
      "/api/inquiries",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("ignores repeated submissions while an application is sending", async () => {
    vi.stubEnv("NEXT_PUBLIC_FORM_ENDPOINT", "/api/inquiries");

    let resolveRequest: ((response: Response) => void) | undefined;
    const fetch = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveRequest = resolve;
        }),
    );

    vi.stubGlobal("fetch", fetch);
    render(<RecruitmentForm />);
    fillRequiredFields();

    const resume = screen.getByLabelText("Adjunta tu currículum");
    const pdf = new File(["resume"], "ana-lopez.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(resume, { target: { files: [pdf] } });

    const submitButton = screen.getByRole("button", {
      name: "Enviar mi solicitud",
    });
    const form = submitButton.closest("form");

    expect(form).toBeTruthy();
    fireEvent.submit(form!);
    fireEvent.submit(form!);

    expect(fetch).toHaveBeenCalledTimes(1);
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

  it("keeps the anti-spam field out of browser autofill", () => {
    const { container } = render(<RecruitmentForm />);
    const honeypot = container.querySelector<HTMLInputElement>(
      'input[name="website"]',
    );

    expect(honeypot?.hidden).toBe(true);
    expect(honeypot?.value).toBe("");
  });
});
