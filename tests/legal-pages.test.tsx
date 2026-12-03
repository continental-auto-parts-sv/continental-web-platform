import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import LegalNoticePage from "../src/app/aviso-legal/page";
import PrivacyPage from "../src/app/privacidad/page";

afterEach(() => {
  cleanup();
});

describe("legal pages", () => {
  it("explains how submitted information is handled", () => {
    render(<PrivacyPage />);

    expect(
      screen.getByRole("heading", { name: "Política de privacidad", level: 1 }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", {
        name: "Cómo tratamos la información en el sitio",
      }),
    ).toBeTruthy();
    expect(screen.getByText(/no utiliza cookies publicitarias/i)).toBeTruthy();
    expect(screen.getByText(/mediante Resend/i)).toBeTruthy();
    expect(screen.getByText(/no se guardan en Sanity/i)).toBeTruthy();
    expect(
      screen.getAllByRole("link", {
        name: "contacto@continentalautopartssv.com",
      }),
    ).toHaveLength(2);
  });

  it("discloses the limits of AI-generated category artwork", () => {
    render(<LegalNoticePage />);

    expect(
      screen.getByRole("heading", { name: "Aviso legal", level: 1 }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", {
        name: "Imágenes generadas o asistidas con inteligencia artificial",
      }),
    ).toBeTruthy();
    expect(
      screen.getByText(/se crearon con apoyo de herramientas de inteligencia/i),
    ).toBeTruthy();
    expect(
      screen.getByText(/no constituye una compra, reserva, contrato/i),
    ).toBeTruthy();
    expect(
      screen.getByText(/nunca sustituye la verificación técnica/i),
    ).toBeTruthy();
  });
});
